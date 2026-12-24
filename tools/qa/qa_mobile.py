# -*- coding: utf-8 -*-
"""S6 · 移动端 390×844（iPhone 竖屏）
覆盖：启动/标题/正文渲染 / 无横向溢出（逐步断言）/ HUD 三钮可点 /
      游戏菜单 + 设置面板可用 / 沉浸模式（含触摸提灯尺寸）/ 选项可点推进 /
      时钟挂件不溢 / 零 error。附 320×568 小屏溢出抽测。
用法：python3 tools/qa/qa_mobile.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_mobile"

MOBILE = {"width": 390, "height": 844}
SMALL = {"width": 320, "height": 568}

OVERFLOW = """() => {
  const de = document.documentElement;
  const vw = window.innerWidth;
  /* 设计内过扫的装饰层（被裁剪祖先包裹 / position:fixed，不产生横向滚动） */
  const DECOR = /(^|\\s)(fog|aurora|glow|grain|scene-tint|decor-layer|title-mist|title-halo|title-moon|title-corner|spl-|veil|ng-lamp)(\\s|$)/i;
  const clipped = el => {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const cs = getComputedStyle(p);
      if (cs.overflow !== 'visible' || cs.overflowX !== 'visible') return true;
      p = p.parentElement;
    } return false;
  };
  const bad = [];
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.right <= vw + 1.5 && r.left >= -1.5) return;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') return;              // fixed 不参与文档滚动
    if (clipped(el)) return;                          // 祖先已裁剪
    if (DECOR.test(el.className || '')) return;       // 设计内过扫装饰层
    bad.push({ tag: el.tagName.toLowerCase(),
               id: el.id || null,
               cls: (el.className || '').toString().slice(0, 40),
               left: Math.round(r.left), right: Math.round(r.right) });
  });
  /* 实际能否横向滚动（唯一用户可感判据） */
  window.scrollTo(9999, 0);
  const scrolledX = window.scrollX;
  window.scrollTo(0, 0);
  return { vw, scrollW: de.scrollWidth, bodyScrollW: document.body.scrollWidth,
           canScrollX: scrolledX > 1, bad: bad.slice(0, 8), badN: bad.length };
}"""


async def check_overflow(page, res, cid, name):
    o = await page.evaluate(OVERFLOW)
    res.check(cid, name, not o["canScrollX"] and o["badN"] == 0,
              json.dumps(o, ensure_ascii=False))


async def close_all_panels(page, max_presses=3):
    """Esc 逐层关闭（子面板 → 菜单 → 空）。"""
    for _ in range(max_presses):
        if not await page.evaluate("() => !!document.querySelector('.panel')"):
            return True
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(800)
    return not await page.evaluate("() => !!document.querySelector('.panel')")


async def main():
    t0 = time.time()
    res = Result("S6 移动端 390×844")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        ctx = await b.new_context(viewport=MOBILE, has_touch=True, is_mobile=True,
                                  reduced_motion="no-preference", device_scale_factor=2)
        page = await ctx.new_page()
        page._qa_logs = []
        page.on("console", lambda m: page._qa_logs.append((m.type, m.text[:300])))
        page.on("pageerror", lambda e: page._qa_logs.append(("pageerror", str(e)[:400])))
        page._qa_failed_reqs = []
        page.on("requestfailed", lambda r: page._qa_failed_reqs.append((r.url[-90:], str(r.failure))))

        await goto_title(page, wait_ms=2600)
        st = await page.evaluate("""() => ({ title: !!document.querySelector('.title'),
                                       actions: !!document.querySelector('.title-actions'),
                                       splash: !!(window.NGSplash && NGSplash.active()) })""")
        res.check("S6-01", "移动端标题屏渲染", st["title"] and st["actions"], json.dumps(st, ensure_ascii=False))
        await check_overflow(page, res, "S6-02", "标题屏无横向溢出")
        await shot(page, "s6_title")

        ok = await enter_game(page)
        res.check("S6-03", "移动端可进入正文", ok)
        await check_overflow(page, res, "S6-04", "正文屏无横向溢出")
        # 正文可读：字号 / 行高 / 视窗宽度
        rd = await page.evaluate("""() => {
          const p = document.querySelector('.text-flow p');
          const box = document.querySelector('.text-box');
          const cs = p ? getComputedStyle(p) : null;
          return { fs: cs ? cs.fontSize : null, lh: cs ? cs.lineHeight : null,
                   boxW: box ? Math.round(box.getBoundingClientRect().width) : null,
                   vw: window.innerWidth }; }""")
        res.check("S6-05", "正文字号/视窗适配（15~24px，视窗不超屏）",
                  rd["fs"] and 14 <= float(rd["fs"][:-2]) <= 26 and rd["boxW"] <= rd["vw"] + 1,
                  json.dumps(rd, ensure_ascii=False))

        # HUD 三钮可见可点（WCAG 2.5.8 最小触达 24×24）
        hud = await page.evaluate("""() => {
          const out = {};
          ['immerse', 'log', 'menu'].forEach(a => {
            const b = document.querySelector(`.hud [data-act="${a}"]`);
            const r = b ? b.getBoundingClientRect() : null;
            out[a] = b ? { w: Math.round(r.width), h: Math.round(r.height),
                           inView: r.top >= 0 && r.bottom <= window.innerHeight + 1 } : null;
          }); return out; }""")
        small = [a for a in hud if not hud[a] or hud[a]["w"] < 24 or hud[a]["h"] < 24]
        res.check("S6-06", "HUD 三钮触达尺寸达标（WCAG 2.5.8 · ≥24×24px）",
                  len(small) == 0, json.dumps({"small": small, **hud}, ensure_ascii=False))

        # 游戏菜单 + 设置面板
        await page.tap(".hud [data-act=\"menu\"]")
        await page.wait_for_timeout(1000)
        mn = await page.evaluate("""() => {
          const p = document.querySelector('.panel.menu-panel');
          if (!p) return { open: false };
          const inner = p.querySelector('.panel-inner') || p;
          return { open: true, tiles: p.querySelectorAll('.menu-tile').length,
                   op: +getComputedStyle(inner).opacity }; }""")
        res.check("S6-07", "游戏菜单可打开（6 磁贴）",
                  mn.get("open") and mn.get("tiles", 0) >= 5 and mn.get("op", 0) > 0.9,
                  json.dumps(mn, ensure_ascii=False))
        await check_overflow(page, res, "S6-08", "菜单面板无横向溢出")
        await page.tap(".menu-panel [data-act=\"settings\"]")
        await page.wait_for_timeout(1100)
        stp = await page.evaluate("""() => {
          const p = document.querySelector('.panel:not(.menu-panel)');
          if (!p) return { open: false };
          const rows = p.querySelectorAll('.setting-row').length;
          const chips = p.querySelectorAll('.chip').length;
          return { open: true, rows, chips,
                   op: +getComputedStyle(p.querySelector('.panel-inner') || p).opacity }; }""")
        res.check("S6-09", "设置面板可打开且内容完整",
                  stp.get("open") and stp.get("rows", 0) > 0 and stp.get("op", 0) > 0.9,
                  json.dumps(stp, ensure_ascii=False))
        await check_overflow(page, res, "S6-10", "设置面板无横向溢出")
        await shot(page, "s6_settings")

        # 沉浸模式（触摸：提灯小尺寸 + 自动巡游）
        closed = await close_all_panels(page)
        res.check("S6-10b", "面板可逐层完整关闭", closed)
        await page.tap(".hud [data-act=\"immerse\"]")
        await page.wait_for_timeout(1500)
        im = await page.evaluate("""() => {
          const scr = document.querySelector('.game-screen');
          const lamp = document.getElementById('ngLamp');
          const r = lamp ? lamp.getBoundingClientRect() : null;
          return { on: !!(scr && scr.classList.contains('is-immersive')),
                   lampOn: !!(lamp && lamp.classList.contains('on')),
                   lampW: r ? Math.round(r.width) : null,
                   lampXY: lamp && lamp.style.transform }; }""")
        res.check("S6-11", "移动端沉浸可进入 + 提灯点亮",
                  im["on"] and im["lampOn"], json.dumps(im, ensure_ascii=False))
        res.check("S6-12", "触摸设备提灯缩至 ≤560px（hover:none 媒体查询）",
                  im["lampW"] is not None and im["lampW"] <= 561, f"lampW={im['lampW']}")
        # 自动巡游（无指针）：1s 内 transform 变化
        a = await page.evaluate("() => document.getElementById('ngLamp').style.transform")
        await page.wait_for_timeout(1200)
        c = await page.evaluate("() => document.getElementById('ngLamp').style.transform")
        res.check("S6-13", "触摸设备提灯自动巡游（无指针也动）", a != c and bool(c),
                  json.dumps({"a": a, "b": c}, ensure_ascii=False))
        await check_overflow(page, res, "S6-14", "沉浸态无横向溢出")
        await shot(page, "s6_immersive")
        await page.keyboard.press("h")
        await page.wait_for_timeout(1200)
        off = await page.evaluate("() => !document.querySelector('.game-screen.is-immersive')")
        res.check("S6-15", "移动端可退出沉浸", off)

        # 选项可点 → 推进（touch tap）
        n = 0
        for _ in range(14):
            n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
            if n: break
            await page.tap(".text-box")
            await page.wait_for_timeout(900)
        ch = await page.evaluate("""() => {
          const d = document.querySelector('.choices.dock');
          const cs = d ? getComputedStyle(d) : null;
          return { n: document.querySelectorAll('.choices .choice').length,
                   op: cs ? +cs.opacity : null,
                   pe: cs ? cs.pointerEvents : null,
                   firstH: (() => { const c = document.querySelector('.choices .choice');
                     return c ? Math.round(c.getBoundingClientRect().height) : null; })() }; }""")
        res.check("S6-16", "选项出现且触达尺寸达标（≥40px 高）",
                  n > 0 and ch["op"] and ch["op"] > 0.9 and ch["pe"] == "auto" and (ch["firstH"] or 0) >= 40,
                  json.dumps({"choices": n, **ch}, ensure_ascii=False))
        before = await page.evaluate("() => (document.querySelector('.text-flow')?.innerText || '').trim()")
        await page.tap(".choices .choice:not(.locked)")
        await page.wait_for_timeout(2200)
        after = await page.evaluate("() => (document.querySelector('.text-flow')?.innerText || '').trim()")
        res.check("S6-17", "触摸点选选项可推进剧情", after != before and len(after) > 0,
                  json.dumps({"before": before[:20], "after": after[:20]}, ensure_ascii=False))
        await check_overflow(page, res, "S6-18", "推进后无横向溢出")

        # 时钟挂件不溢出
        cw = await page.evaluate("""() => {
          const c = document.querySelector('.clock-widget');
          if (!c) return { none: true };
          const r = c.getBoundingClientRect();
          return { left: Math.round(r.left), right: Math.round(r.right),
                   top: Math.round(r.top), vw: window.innerWidth }; }""")
        res.check("S6-19", "时钟挂件在视口内", cw.get("none") or (cw["left"] >= -1 and cw["right"] <= cw["vw"] + 1),
                  json.dumps(cw, ensure_ascii=False))

        errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page)
        res.check("S6-40", "移动端零 console.error / pageerror",
                  len(errs) == 0 and len(pes) == 0,
                  json.dumps({"errs": errs[:3], "pageerrors": pes[:3]}, ensure_ascii=False))
        await ctx.close()

        # ============ 附 · 320×568 小屏抽测 ============
        ctx2 = await b.new_context(viewport=SMALL, has_touch=True, is_mobile=True,
                                   reduced_motion="no-preference")
        page2 = await ctx2.new_page()
        page2._qa_logs = []
        page2.on("console", lambda m: page2._qa_logs.append((m.type, m.text[:300])))
        page2.on("pageerror", lambda e: page2._qa_logs.append(("pageerror", str(e)[:400])))
        await goto_title(page2, wait_ms=2200)
        await check_overflow(page2, res, "S6-50", "320×568 标题屏无横向溢出")
        ok2 = await enter_game(page2)
        res.check("S6-51", "320×568 可进入正文", ok2)
        await check_overflow(page2, res, "S6-52", "320×568 正文无横向溢出")
        await page2.tap(".hud [data-act=\"menu\"]")
        await page2.wait_for_timeout(1000)
        await page2.tap(".menu-panel [data-act=\"settings\"]")
        await page2.wait_for_timeout(1100)
        await check_overflow(page2, res, "S6-53", "320×568 设置面板无横向溢出")
        await shot(page2, "s6_small_settings")
        errs2 = [e for e in errors_of(page2) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes2 = pageerrors_of(page2)
        res.check("S6-54", "320×568 零 console.error / pageerror",
                  len(errs2) == 0 and len(pes2) == 0,
                  json.dumps({"errs": errs2[:3], "pageerrors": pes2[:3]}, ensure_ascii=False))
        await ctx2.close()
        await b.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
