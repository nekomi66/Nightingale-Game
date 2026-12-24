# -*- coding: utf-8 -*-
"""T7-QA-02 复现探针 · 3.2s 空闲看门狗（S5-18）分类
目的：判定 S5-18「多节点走查零看门狗 warning」复现失败是
  (A) 产品回归 —— 3.2s idle 看门狗在慢帧下误杀健康段落，还是
  (B) 测试/环境抖动 —— 软件渲染突发慢帧导致单点采样越过阈值，非产品可复现缺陷。
本探针只读产品代码（经浏览器加载），不改 js/ css/ index.html/ music/。
用法：python3 tools/qa/_probe_idle_watchdog.py [轮次]
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

ROUNDS = int(sys.argv[1]) if len(sys.argv) > 1 else 3

# 帧间隔监控：记录 rAF 间隔分布 + 是否出现 >3s 的空档
RAF_MON = """() => {
  window.__raf = { gaps: [], max: 0, last: null, n: 0, over3200: 0 };
  const rec = now => {
    const R = window.__raf;
    if (R.last != null){
      const g = now - R.last;
      R.gaps.push(g); R.n++;
      if (g > R.max) R.max = g;
      if (g > 3200) R.over3200++;
    }
    R.last = now;
    requestAnimationFrame(rec);
  };
  requestAnimationFrame(rec);
  return true;
}"""

RAF_STATS = """() => {
  const R = window.__raf || { gaps: [], max: 0, over3200: 0, n: 0 };
  const g = R.gaps.slice().sort((a,b)=>a-b);
  const q = p => g.length ? g[Math.min(g.length-1, Math.floor(g.length*p))] : 0;
  return { n: R.n, max: Math.round(R.max), over3200: R.over3200,
           p50: Math.round(q(0.5)), p95: Math.round(q(0.95)), p99: Math.round(q(0.99)) };
}"""

WATCHDOG_KEYS = ("TypeIt 停顿超过", "超过硬上限", "TypeIt 段落失败", "TypeIt 打字异常")

CMP_SRC = """() => {
  const night = currentNightCfg(); const ns = currentNightState();
  const node = night && night.nodes ? night.nodes[ns.node] : null;
  const src = (node && node.text) ? node.text.slice() : [];
  const strip = h => String(h).replace(/<[^>]*>/g, '');
  return { node: ns.node, src: src.map(strip),
           dom: [...document.querySelectorAll('.text-flow p')].map(p => p.textContent) };
}"""

async def wait_typed(page, timeout=120):
    try:
        await page.wait_for_function(
            "() => document.querySelectorAll('.text-flow p.typing').length === 0 "
            "&& (typeof typer === 'undefined' || !typer.active)", timeout=timeout * 1000)
        return True
    except Exception:
        return False


async def one_round(p, rnd):
    b = await p.chromium.launch(args=LAUNCH_ARGS)
    page = await new_page(b)
    await goto_title(page)
    await skip_splash(page)
    await page.evaluate(RAF_MON)
    ok = await enter_game(page)
    if not ok:
        print(f"  [R{rnd}] 进正文失败", flush=True)
        await b.close(); return None

    nodes_done = 0
    events = []
    # 走查 5 个节点，观察是否触发看门狗
    for i in range(5):
        typed = await wait_typed(page, timeout=120)
        c = await page.evaluate(CMP_SRC)
        # 收集本轮产生的看门狗 warning（增量）
        wds = [w for w in warnings_of(page) if any(k in w[1] for k in WATCHDOG_KEYS)]
        events.append({"i": i, "typed": typed, "node": c["node"],
                       "srcLen": sum(len(s) for s in c["src"]),
                       "domLen": sum(len(s) for s in c["dom"]),
                       "match": c["src"] == c["dom"], "wdSoFar": len(wds)})
        nodes_done += 1
        n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
        if not n:
            break
        await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
        await page.wait_for_timeout(700)

    raf = await page.evaluate(RAF_STATS)
    wds = [w[1] for w in warnings_of(page) if any(k in w[1] for k in WATCHDOG_KEYS)]
    await b.close()
    return {"rnd": rnd, "nodes": nodes_done, "events": events,
            "raf": raf, "watchdogs": wds, "wdCount": len(wds)}


async def main():
    t0 = time.time()
    print(f"=== S5-18 空闲看门狗复现探针 · {ROUNDS} 轮 ===", flush=True)
    results = []
    async with async_playwright() as p:
        for r in range(1, ROUNDS + 1):
            print(f"\n----- 第 {r} 轮 -----", flush=True)
            res = await one_round(p, r)
            results.append(res)
            if res:
                print(f"  节点 {res['nodes']} · 看门狗 {res['wdCount']} 次 · raf={res['raf']}", flush=True)
                for e in res["events"]:
                    print(f"    [{e['i']}] typed={e['typed']} node={e['node']} src={e['srcLen']} dom={e['domLen']} match={e['match']} wd={e['wdSoFar']}", flush=True)
                for w in res["watchdogs"]:
                    print(f"    !! {w}", flush=True)

    tot_wd = sum(r["wdCount"] for r in results if r)
    print(f"\n=== 汇总：{ROUNDS} 轮 · 看门狗总触发 {tot_wd} 次 ===", flush=True)
    out = os.path.join(OUT, "_probe_idle_watchdog.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"rounds": results, "totalWatchdog": tot_wd,
                   "secs": round(time.time() - t0, 1)}, f, ensure_ascii=False, indent=1)
    print(f"明细 → {out}", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
