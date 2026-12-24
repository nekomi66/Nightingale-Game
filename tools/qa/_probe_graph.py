# -*- coding: utf-8 -*-
"""v2.2 门控准备 · 剧情图导出探针（供 qa_v22 静态可达性 / 路径规划）
只读：把 nightingale.config.js 的 night7/8/9 与 memory/story6.js 的节点图
（节点 → choices[].to / ending）导出为 JSON，落 tools/qa/out/_probe_graph.json。
用法：python3 tools/qa/_probe_graph.py
"""
import sys, os, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)
        await goto_title(page, wait_ms=2200)

        graph = await page.evaluate("""() => {
          const out = { cfgNights: [], stories: {} };
          (CFG.nights || []).forEach(n => {
            const nodes = {};
            Object.keys(n.nodes || {}).forEach(k => {
              const nd = n.nodes[k];
              nodes[k] = {
                ending: nd.ending || null,
                textLen: (nd.text || []).join('').length,
                choices: (nd.choices || []).map(c => ({
                  text: c.text || c.label || '', to: c.to || null,
                  require: c.require || null, lock: c.lock || null,
                  cond: c.cond ? String(c.cond) : null
                }))
              };
            });
            out.cfgNights.push({ id: n.id, start: n.startNode, nodes });
          });
          Object.keys(window.NIGHTINGALE_STORIES || {}).forEach(f => {
            const s = window.NIGHTINGALE_STORIES[f];
            (s.nights || []).forEach(n => {
              const nodes = {};
              Object.keys(n.nodes || {}).forEach(k => {
                const nd = n.nodes[k];
                nodes[k] = {
                  ending: nd.ending || null,
                  textLen: (nd.text || []).join('').length,
                  choices: (nd.choices || []).map(c => ({
                    text: c.text || c.label || '', to: c.to || null,
                    require: c.require || null, lock: c.lock || null,
                    cond: c.cond ? String(c.cond) : null
                  }))
                };
              });
              out.stories[f + '#' + n.id] = { start: n.startNode, nodes,
                                              endings: (s.endings || []).map(e => e.id) };
            });
          });
          return out;
        }""")
        jp = os.path.join(OUT, "_probe_graph.json")
        with open(jp, "w", encoding="utf-8") as f:
            json.dump(graph, f, ensure_ascii=False, indent=1)

        for n in graph["cfgNights"]:
            ones = [k for k, v in n["nodes"].items()
                    if len(v["choices"]) == 1 and not v["ending"]]
            ends = [k for k, v in n["nodes"].items() if v["ending"]]
            print(f"{n['id']}: nodes={len(n['nodes'])} start={n['start']} "
                  f"single-exit={ones} endings={ends}")
        for k, v in graph["stories"].items():
            ends = [f"{k2}({v2['ending']})" for k2, v2 in v["nodes"].items() if v2["ending"]]
            print(f"{k}: nodes={len(v['nodes'])} start={v['start']} "
                  f"endings={v['endings']} endNodes={ends}")
        print("JSON →", jp)
        await page.context.close(); await b.close()
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
