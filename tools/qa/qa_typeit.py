# -*- coding: utf-8 -*-
"""S5 · TypeIt 打字链路（v2.0 看门狗修复验证）
覆盖：引擎就绪 / 长段落完整呈现（逐字比对配置源）/ .tw 全覆盖 on 无透明残留 /
      .hl 高亮结构保留 / 标点 punct / 打完才出选项 / 不误杀（零看门狗 warning）/
      点击跳过立即补全无半截 / 即显预设 / 引擎切换（TypeIt↔原生）DOM 同形 /
      hardCap 低帧率误杀边界（白盒直驱）/ 零 pageerror。
用法：python3 tools/qa/qa_typeit.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_typeit"

# 当前节点源文（去标签） vs DOM 实测
CMP_SRC = """() => {
  const night = currentNightCfg(); const ns = currentNightState();
  const node = night && night.nodes ? night.nodes[ns.node] : null;
  const src = (node && node.text) ? node.text.slice() : [];
  const strip = h => String(h).replace(/<[^>]*>/g, '');
  return { node: ns.node, src: src.map(strip),
           dom: [...document.querySelectorAll('.text-flow p')].map(p => p.textContent) };
}"""

TYPER_STATE = """() => ({
  active: (typeof typer !== 'undefined') ? !!typer.active : null,
  typing: document.querySelectorAll('.text-flow p.typing').length,
  tw: document.querySelectorAll('.text-flow .tw').length,
  twOn: document.querySelectorAll('.text-flow .tw.on').length,
  twPunct: document.querySelectorAll('.text-flow .tw.punct').length,
  hl: [...document.querySelectorAll('.text-flow .hl')].map(e => e.textContent),
  choices: document.querySelectorAll('.choices .choice').length
})"""

WATCHDOG_KEYS = ("TypeIt 停顿超过", "超过硬上限", "TypeIt 段落失败", "TypeIt 打字异常")

# v2.0 · T7-QA-02 加固（只加诊断，不改判据）：记录多节点走查期间的 rAF 间隔分布。
# 3.2s 空闲看门狗若触发，先看当时主线程是否真出现过 >3.2s 的帧空档 ——
# 有 = 环境/负载抖动（软件渲染），无 = 产品侧误杀，需要按缺陷登记。
RAF_MON = """() => {
  window.__rafW = { gaps: [], max: 0, last: null, n: 0, over3200: 0 };
  const rec = now => {
    const R = window.__rafW;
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
  const R = window.__rafW || { gaps: [], max: 0, over3200: 0, n: 0 };
  const g = R.gaps.slice().sort((a, b) => a - b);
  const q = p => g.length ? g[Math.min(g.length - 1, Math.floor(g.length * p))] : 0;
  return { n: R.n, max: Math.round(R.max), over3200: R.over3200,
           p50: Math.round(q(0.5)), p95: Math.round(q(0.95)), p99: Math.round(q(0.99)) };
}"""


async def wait_typed(page, timeout=90):
    """等当前节点全部打完：无 p.typing 且 typer 空闲。"""
    try:
        await page.wait_for_function(
            "() => document.querySelectorAll('.text-flow p.typing').length === 0 "
            "&& (typeof typer === 'undefined' || !typer.active)", timeout=timeout * 1000)
        return True
    except Exception:
        return False


async def open_settings_preset(page, act, attr, val):
    """菜单 → 设置 → 点 chip。"""
    await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(900)
    await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"settings\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(1100)
    r = await page.evaluate("""([a, k, v]) => {
      const b = document.querySelector(`.panel [data-act="${a}"][data-${k}="${v}"]`);
      if (!b) return 'no-btn'; b.click(); return 'clicked'; }""", [act, attr, val])
    await page.wait_for_timeout(900)
    return r


async def main():
    t0 = time.time()
    res = Result("S5 TypeIt 打字链路")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)
        await goto_title(page)
        await skip_splash(page)

        st = await page.evaluate("""() => ({
          engine: typingEngine(), ready: typeitReady(),
          hasTypeIt: typeof window.TypeIt === 'function',
          preset: typingPreset() })""")
        res.check("S5-01", "TypeIt 引擎就绪（默认引擎 + 库加载 + 标准预设）",
                  st["engine"] == "typeit" and st["ready"] and st["hasTypeIt"]
                  and st["preset"] == "standard", json.dumps(st, ensure_ascii=False))

        ok = await enter_game(page)
        res.check("S5-02", "可进入正文", ok)

        # —— 完整呈现：等 wake 节点 4 段全部打完 ——
        done = await wait_typed(page, timeout=120)
        res.check("S5-10", "首节点可等待打字完成（120s 内）", done)
        cmp_ = await page.evaluate(CMP_SRC)
        ts = await page.evaluate(TYPER_STATE)
        same = (cmp_["src"] == cmp_["dom"])
        res.check("S5-11", "首节点文字与配置源逐字一致（完整呈现、无缺字）",
                  same, json.dumps({"node": cmp_["node"], "src": cmp_["src"],
                                    "dom": cmp_["dom"]}, ensure_ascii=False))
        res.check("S5-12", ".tw 逐字 span 全部点亮（无透明残留字）",
                  ts["tw"] > 0 and ts["tw"] == ts["twOn"],
                  json.dumps({"tw": ts["tw"], "twOn": ts["twOn"]}, ensure_ascii=False))
        res.check("S5-13", "中文标点带 punct 类（停顿可视）",
                  ts["twPunct"] > 0, f"twPunct={ts['twPunct']}")
        res.check("S5-14", ".hl 行内高亮文本正确", len(ts["hl"] or []) > 0
                  and "".join(ts["hl"]) == "她的名字",
                  json.dumps({"hl": ts["hl"]}, ensure_ascii=False))
        # 双后端同形性（白盒）：同一段 HTML，原生 vs TypeIt 的 .hl 结构
        par = await page.evaluate("""() => {
          const html = '<span class="hl">她的名字</span>。';
          const e1 = document.createElement('p');
          const n = makeTyper(e1, html); let c; while ((c = n())) c.classList.add('on');
          const natHl = e1.querySelectorAll('.hl').length;
          const natHlText = [...e1.querySelectorAll('.hl')].map(e => e.textContent);
          const plan = planTypeIt(html);
          const tiHtml = plan.map(p => p.html).join('');
          const e2 = document.createElement('p'); e2.innerHTML = tiHtml;
          const tiHl = e2.querySelectorAll('.hl').length;
          const tiHlText = [...e2.querySelectorAll('.hl')].map(e => e.textContent);
          return { natHl, natHlText, tiHl, tiHlText };
        }""")
        res.check("S5-14b", "两后端 .hl 结构同形（原生单容器 vs TypeIt 每字重开）",
                  par["natHl"] == par["tiHl"] and par["natHlText"] == par["tiHlText"],
                  json.dumps(par, ensure_ascii=False))
        res.check("S5-15", "全部打完后选项才出现（onDone → appendChoices）",
                  ts["choices"] > 0, f"choices={ts['choices']}")
        await shot(page, "s5_first_node_done")

        # —— 不误杀：零看门狗 warning ——
        wd = [w for w in warnings_of(page) if any(k in w[1] for k in WATCHDOG_KEYS)]
        res.check("S5-16", "正常打字零看门狗 warning（不误杀）", len(wd) == 0,
                  json.dumps(wd[:3], ensure_ascii=False))

        # —— 推进数节点，持续校验完整 + 不误杀 ——
        walked, all_ok, bad_nodes = 0, True, []
        await page.evaluate(RAF_MON)
        for i in range(4):
            n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
            if not n:
                await advance(page, 1, wait_ms=800)
                n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
                if not n:
                    break
            await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
            await page.wait_for_timeout(1000)
            d = await wait_typed(page, timeout=120)
            walked += 1
            if not d:
                all_ok = False
                bad_nodes.append({"i": i, "why": "timeout"})
                continue
            c = await page.evaluate(CMP_SRC)
            t2 = await page.evaluate(TYPER_STATE)
            if c["src"] != c["dom"] or not (t2["tw"] and t2["tw"] == t2["twOn"]):
                all_ok = False
                bad_nodes.append({"i": i, "node": c["node"], "src": c["src"], "dom": c["dom"],
                                  "tw": t2["tw"], "twOn": t2["twOn"]})
        res.check("S5-17", f"连续推进 {walked} 个节点：文字完整 + .tw 全覆盖",
                  all_ok and walked >= 2, json.dumps({"walked": walked, "bad": bad_nodes},
                                                     ensure_ascii=False))
        wd = [w for w in warnings_of(page) if any(k in w[1] for k in WATCHDOG_KEYS)]
        raf = await page.evaluate(RAF_STATS)
        res.check("S5-18", "多节点走查零看门狗 warning", len(wd) == 0,
                  json.dumps({"warnings": wd[:3], "raf": raf}, ensure_ascii=False))

        # —— 点击跳过：立即补全、无半截、无段尾多字 ——
        await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
        await page.wait_for_timeout(900)
        mid = await page.evaluate(TYPER_STATE)
        await page.mouse.click(720, 620)     # 点正文 → skip
        await page.wait_for_timeout(1200)
        after = await page.evaluate(TYPER_STATE)
        c = await page.evaluate(CMP_SRC)
        res.check("S5-20", "点击跳过立即补全（无半截、与源文一致、段尾无多字）",
                  after["typing"] == 0 and c["src"] == c["dom"] and after["tw"] == after["twOn"],
                  json.dumps({"mid": mid, "after": after, "src": c["src"], "dom": c["dom"]},
                             ensure_ascii=False))
        await shot(page, "s5_after_skip")

        # —— 即显预设 ——
        r = await open_settings_preset(page, "pick-typing", "preset", "instant")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(800)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
        st = await page.evaluate("() => ({ preset: typingPreset(), instant: typingOpts().instant })")
        res.check("S5-21", "即显预设可选中", r == "clicked" and st["preset"] == "instant" and st["instant"],
                  json.dumps({"click": r, **st}, ensure_ascii=False))
        await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
        await page.wait_for_timeout(1500)
        c = await page.evaluate(CMP_SRC)
        t2 = await page.evaluate(TYPER_STATE)
        res.check("S5-22", "即显模式整段立刻浮现且完整",
                  t2["typing"] == 0 and c["src"] == c["dom"] and t2["tw"] == t2["twOn"] and t2["tw"] > 0,
                  json.dumps({"src": c["src"], "dom": c["dom"], "tw": t2["tw"], "twOn": t2["twOn"]},
                             ensure_ascii=False))

        # —— 切回标准 + 原生引擎：DOM 同形 ——
        await open_settings_preset(page, "pick-typing", "preset", "standard")
        r = await open_settings_preset(page, "pick-engine", "engine", "native")
        st = await page.evaluate("() => ({ engine: typingEngine() })")
        res.check("S5-23", "可切换原生引擎", r == "clicked" and st["engine"] == "native",
                  json.dumps({"click": r, **st}, ensure_ascii=False))
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(800)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
        await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
        d = await wait_typed(page, timeout=90)
        c = await page.evaluate(CMP_SRC)
        t2 = await page.evaluate(TYPER_STATE)
        res.check("S5-24", "原生引擎同样完整呈现 + .tw 同形结构",
                  d and c["src"] == c["dom"] and t2["tw"] > 0 and t2["tw"] == t2["twOn"],
                  json.dumps({"done": d, "src": c["src"], "dom": c["dom"],
                              "tw": t2["tw"], "twOn": t2["twOn"]}, ensure_ascii=False))
        # 切回 TypeIt
        r = await open_settings_preset(page, "pick-engine", "engine", "typeit")
        st = await page.evaluate("() => ({ engine: typingEngine() })")
        res.check("S5-25", "可切回 TypeIt 引擎", r == "clicked" and st["engine"] == "typeit",
                  json.dumps({"click": r, **st}, ensure_ascii=False))
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(800)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)

        # —— hardCap 边界（白盒直驱引擎，元素挂在正文里便于测量）——
        hc = await page.evaluate("""() => {
          const host = document.querySelector('.text-flow') || document.body;
          const el = document.createElement('p');
          el.className = 'narration';
          el.setAttribute('data-qa-hc', '1');
          host.appendChild(el);
          const html = '<span class="hl">' + '阿'.repeat(80) + '</span>' + '，'.repeat(20);
          const src = html.replace(/<[^>]*>/g, '');
          window.__qaHC = { warn: null, el };
          const origWarn = console.warn;
          console.warn = function (...a) {
            const s = a.map(x => String(x)).join(' ');
            if (s.indexOf('硬上限') >= 0 || s.indexOf('停顿超过') >= 0) window.__qaHC.warn = s;
            return origWarn.apply(console, a);
          };
          runTyperTypeIt([el], [html], ++typer.runId, {
            baseDelay: 45, punctDelay: 380, commaDelay: 200, paraDelay: 240, jitter: .22 });
          return { srcLen: src.length, total: 80 * 45 + 20 * 200 };
        }""")
        # 等它打完 / 被杀（最多 100s）
        s = {"text": -1, "warn": None}
        for _ in range(100):
            await page.wait_for_timeout(1000)
            s = await page.evaluate("""() => {
              const el = window.__qaHC && window.__qaHC.el;
              return { text: el ? el.textContent.length : -1,
                       warn: window.__qaHC && window.__qaHC.warn,
                       active: (typeof typer !== 'undefined') ? typer.active : null }; }""")
            if s["text"] >= hc["srcLen"]:
                break
        res.check("S5-30", "hardCap 边界：100 字段落在本机帧率下不被误杀",
                  s["warn"] is None and s["text"] == hc["srcLen"],
                  json.dumps({"srcLen": hc["srcLen"], "total": hc["total"],
                              "warn": s["warn"], "text": s["text"]}, ensure_ascii=False))
        res.info("S5-31.hardcap", "hardCap 阈值与实际耗时（低帧率环境若 warn 非空即误杀证据）",
                 json.dumps({"srcLen": hc["srcLen"], "pauseTotal": hc["total"],
                             "warn": s["warn"], "finalLen": s["text"]}, ensure_ascii=False))
        await page.evaluate("() => { const el = document.querySelector('[data-qa-hc]'); if (el) el.remove(); }")

        # —— 控制台 ——
        errs = [e for e in errors_of(page)
                if "ERR_FILE_NOT_FOUND" not in e[1] or "story6" in e[1] or "stoy4" in e[1]
                or "story7" in e[1] or "stoy5" in e[1] or "storymusic_main" in e[1]]
        errs = [e for e in errs if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page)
        res.check("S5-40", "零 console.error（白名单 404 除外）/ pageerror",
                  len(errs) == 0 and len(pes) == 0,
                  json.dumps({"errs": errs[:3], "pageerrors": pes[:3]}, ensure_ascii=False))
        await page.context.close()
        await b.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
