# -*- coding: utf-8 -*-
"""S2 · 启动页 B 版「雨夜 · 窗」
覆盖：变体命中 / 部件齐全 / 场景在画 / 起雾与擦除 / 门的揭示条件 /
      双击重新起雾 / 退场白光时序 / 无残留 / 中英双语 / 减少动态降级 /
      竖屏与桌面的排版边界。
用法：python3 tools/qa/qa_splash_rain.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_splash_rain"
URL = GAME + "?splash=rain"


async def drag(page, pts, steps=14):
    """按坐标拖一条折线 —— 模拟手指抹玻璃。"""
    x0, y0 = pts[0]
    await page.mouse.move(x0, y0)
    await page.mouse.down()
    for x1, y1 in pts[1:]:
        for i in range(1, steps + 1):
            k = i / steps
            await page.mouse.move(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k)
        x0, y0 = x1, y1
    await page.mouse.up()


async def main():
    t0 = time.time()
    res = Result("S2 启动页 B 版 · 雨夜窗")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)

        # ================= 1 · 竖屏冷启动 =================
        page = await new_page(b, viewport={"width": 390, "height": 844})
        await page.goto(URL)
        await page.wait_for_timeout(2200)
        res.check("R1-00", "冷启动进入 B 版开屏",
                  await page.evaluate("() => !!(window.NGSplash && NGSplash.active() && NGSplash.variant() === 'rain')"),
                  await page.evaluate("() => window.NGSplash && NGSplash.variant()"))

        parts = await page.evaluate("""() => {
          const q = s => document.querySelectorAll(s).length;
          const cs = el => el ? getComputedStyle(el) : null;
          const en = document.querySelector('#splrEnter');
          return {
            scene: q('#splrScene'), fog: q('#splrFog'), beads: q('#splrBeads'),
            copy: q('#splrCopy'), title: q('#splrTitle span'), en: q('.splr-en'),
            tagline: q('.splr-tagline'), door: q('#splrDoor'), enter: q('#splrEnter'),
            hint: q('#splrHint'), corners: q('.splr-corner'), sound: q('#splrSound'),
            enterOp: en ? parseFloat(cs(en).opacity) : -1,
            enterPE: en ? cs(en).pointerEvents : '?',
            doorBg: cs(document.querySelector('#splrDoor')) ? cs(document.querySelector('#splrDoor')).pointerEvents : '?'
          };
        }""")
        for k, want in [("scene", 1), ("fog", 1), ("beads", 1), ("copy", 1), ("title", 2),
                        ("en", 1), ("tagline", 1), ("door", 1), ("enter", 1),
                        ("hint", 1), ("corners", 2), ("sound", 1)]:
            res.check(f"R1-02.{k}", f"部件 {k} = {want}", parts.get(k) == want, f"实测 {parts.get(k)}")
        res.check("R1-04", "初始入口不可见且不可点",
                  parts["enterOp"] < 0.05 and parts["enterPE"] == "none",
                  f"opacity={parts['enterOp']} pointer-events={parts['enterPE']}")
        res.check("R1-05", "初始雾完整（擦除量 0）",
                  await page.evaluate("() => NGSplashRain.cleared()") == 0)

        # 场景 canvas 真的在画：两次采样像素指纹必须不同
        sig1 = await page.evaluate("""() => {
          const c = document.getElementById('splrScene');
          const g = c.getContext('2d');
          const d = g.getImageData(Math.floor(c.width/2), Math.floor(c.height/3), 64, 64).data;
          let s = 0; for (let i = 0; i < d.length; i += 17) s = (s * 31 + d[i]) % 999983;
          return s;
        }""")
        await page.wait_for_timeout(420)
        sig2 = await page.evaluate("""() => {
          const c = document.getElementById('splrScene');
          const g = c.getContext('2d');
          const d = g.getImageData(Math.floor(c.width/2), Math.floor(c.height/3), 64, 64).data;
          let s = 0; for (let i = 0; i < d.length; i += 17) s = (s * 31 + d[i]) % 999983;
          return s;
        }""")
        res.check("R1-03", "雨夜场景在逐帧绘制（像素指纹变化）", sig1 != sig2, f"{sig1} → {sig2}")

        # 雾层确实盖在标题之上：fog 的 z-index 高于 copy
        zs = await page.evaluate("""() => ({
          copy: +getComputedStyle(document.getElementById('splrCopy')).zIndex,
          fog: +getComputedStyle(document.getElementById('splrFog')).zIndex,
          door: +getComputedStyle(document.getElementById('splrDoor')).zIndex
        })""")
        res.check("R1-02.z", "标题在雾下面、门在雾上面（copy < fog < door）",
                  zs["copy"] < zs["fog"] < zs["door"], json.dumps(zs))

        # ---------- 抹一道 ----------
        before = await page.evaluate("() => NGSplashRain.cleared()")
        await drag(page, [(60, 300), (330, 312)])
        await page.wait_for_timeout(200)
        after = await page.evaluate("() => NGSplashRain.cleared()")
        hint = await page.evaluate("() => document.getElementById('splrHintTxt').textContent")
        res.check("R1-06", "手指抹过 → 擦除量增加", after > before + 1000, f"{before} → {after}")
        res.check("R1-06.b", "提示改成「往下抹 · 门在下面」", "门" in hint, hint)

        # 还没抹到门，入口应当仍然藏着
        rev0 = await page.evaluate("() => NGSplashRain.revealed()")
        res.check("R1-06.c", "只抹标题区不会误开门", rev0 is False)

        # ---------- 抹到门 ----------
        door = await page.evaluate("() => NGSplashRain.door()")
        for dy in (-40, 0, 40):
            await drag(page, [(70, door["y"] + dy), (330, door["y"] + dy + 10)])
        await page.wait_for_timeout(1100)
        st = await page.evaluate("""() => {
          const en = document.querySelector('#splrEnter');
          const cs = getComputedStyle(en);
          return { rev: NGSplashRain.revealed(), op: parseFloat(cs.opacity),
                   pe: cs.pointerEvents, cls: document.getElementById('splash').className,
                   tab: en.getAttribute('tabindex') };
        }""")
        res.check("R1-07", "抹到门 → 入口浮出", st["rev"] is True and st["op"] > 0.9,
                  f"revealed={st['rev']} opacity={st['op']}")
        res.check("R1-08", "揭示后入口可点", st["pe"] == "auto" and st["tab"] is None,
                  f"pointer-events={st['pe']} tabindex={st['tab']}")
        res.check("R1-09", "揭示后 door-open 挂在 #splash 上", "door-open" in st["cls"], st["cls"])
        await shot(page, "r1_revealed")

        # ---------- 退场 ----------
        await page.evaluate("""() => {
          window.__qaT = {}; const t0 = performance.now(); window.__qaT.t0 = t0;
          const obs = new MutationObserver(() => {
            const r = document.getElementById('splash');
            const now = performance.now() - t0;
            if (r) {
              if (r.classList.contains('leaving') && window.__qaT.leaving === undefined) window.__qaT.leaving = Math.round(now);
              if (r.classList.contains('dimming') && window.__qaT.dimming === undefined) window.__qaT.dimming = Math.round(now);
              if (r.style.display === 'none' && window.__qaT.none === undefined) window.__qaT.none = Math.round(now);
            } else if (window.__qaT.destroy === undefined) {
              window.__qaT.destroy = Math.round(now); obs.disconnect();
            }
          });
          obs.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['class','style']});
        }""")
        cast = await screencast_begin(page, SHOTS, quality=64, prefix="r1_cast")
        await page.click("#splrEnter")
        await page.wait_for_timeout(2400)
        frames = await screencast_end(cast)
        rows = [{"f": os.path.basename(f), "st": lum_stats(f)} for f in frames]
        peak = max(rows, key=lambda r: r["st"]["mean"])
        res.check("R1-12", "退场无近白爆闪（near-white < 5%）",
                  all(r["st"]["near_white"] < 0.05 for r in rows),
                  f"最坏帧 {peak['f']} near={peak['st']['near_white']*100:.2f}%")
        res.check("R1-12.b", "退场无纯白爆闪（hot < 1%）",
                  all(r["st"]["hot"] < 0.01 for r in rows),
                  f"最坏 {max(r['st']['hot'] for r in rows)*100:.2f}%")

        await page.wait_for_timeout(500)
        tl = await page.evaluate("() => window.__qaT || {}")
        for cid, key, want, tol in [("R1-11", "leaving", 300, 260),
                                    ("R1-11.b", "dimming", 400, 300),
                                    ("R1-11.c", "none", 1000, 520),
                                    ("R1-11.d", "destroy", 1800, 720)]:
            v = tl.get(key)
            res.check(cid, f"退场时序 {key}≈{want}ms", v is not None and abs(v - want) <= tol,
                      f"{key} @ {v}ms")

        after_state = await page.evaluate("""() => ({
          splash: !!document.getElementById('splash'),
          light: !!document.getElementById('splLight'),
          title: !!document.querySelector('.title'),
          hold: document.documentElement.classList.contains('splash-hold')
        })""")
        res.check("R1-13", "退场后 splash / splLight 摘除、主标题在场",
                  (not after_state["splash"]) and (not after_state["light"]) and after_state["title"],
                  json.dumps(after_state, ensure_ascii=False))
        res.check("R1-13.b", "退场后 splash-hold 已摘除", not after_state["hold"])
        errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page)
        res.check("R1-14", "全程零 pageerror", len(pes) == 0, json.dumps(pes[:3], ensure_ascii=False))
        res.check("R1-14.b", "全程零 console.error（排除白名单 404）", len(errs) == 0,
                  json.dumps(errs[:3], ensure_ascii=False))

        # ================= 2 · 点门即揭示 =================
        page2 = await new_page(b, viewport={"width": 390, "height": 844})
        await page2.goto(URL)
        await page2.wait_for_timeout(2000)
        d2 = await page2.evaluate("() => NGSplashRain.door()")
        await page2.mouse.click(d2["x"], d2["y"])
        await page2.wait_for_timeout(260)
        res.check("R1-15", "直接点在门上也算抹到", await page2.evaluate("() => NGSplashRain.revealed()"))

        # ---------- 双击重新起雾 ----------
        await page2.mouse.click(195, 250)
        await page2.wait_for_timeout(110)
        await page2.mouse.click(195, 250)
        await page2.wait_for_timeout(400)
        st2 = await page2.evaluate("""() => ({
          rev: NGSplashRain.revealed(), cleared: NGSplashRain.cleared(),
          cls: document.getElementById('splash').className,
          hint: document.getElementById('splrHintTxt').textContent
        })""")
        res.check("R1-16", "双击 → 雾重新盖上、入口收回",
                  st2["rev"] is False and st2["cleared"] == 0 and "door-open" not in st2["cls"],
                  json.dumps(st2, ensure_ascii=False))

        # ================= 3 · 英文 =================
        page3 = await new_page(b, viewport={"width": 390, "height": 844})
        await page3.goto(URL + "&lang=en-US")
        await page3.wait_for_timeout(2200)
        en = await page3.evaluate("""() => ({
          loc: NGI18N.locale,
          title: document.querySelector('.splr-title').textContent.trim(),
          hint: document.getElementById('splrHintTxt').textContent.trim(),
          enter: document.getElementById('splrEnter').textContent.trim(),
          corner: document.querySelector('.splr-corner.bl').textContent.trim(),
          sound: document.getElementById('splrSoundTxt').textContent.trim()
        })""")
        res.check("R1-17", "英文：标题 / 提示 / 入口 / 角落全部英文化",
                  en["title"] == "Nightingale" and "开门" not in en["hint"]
                  and en["enter"].startswith("Enter") and "Nightingale" in en["corner"],
                  json.dumps(en, ensure_ascii=False))
        zh_left = await page3.evaluate("""() => {
          const out = [];
          document.querySelectorAll('.splr-title, .splr-en, .splr-tagline, .splr-hint-txt, .splr-enter, .splr-corner').forEach(e => {
            const t = (e.textContent || '').trim();
            if (/[\\u4e00-\\u9fff]/.test(t)) out.push(t.slice(0, 24));
          });
          return out;
        }""")
        res.check("R1-17.b", "英文：开屏无中文残留", len(zh_left) == 0, json.dumps(zh_left, ensure_ascii=False))

        # ================= 4 · 减少动态 =================
        page4 = await new_page(b, viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        await page4.goto(URL)
        await page4.wait_for_timeout(1200)
        red = await page4.evaluate("() => ({splash: !!document.getElementById('splash'), title: !!document.querySelector('.title')})")
        res.check("R1-18", "减少动态：不播开屏，直接落标题",
                  (not red["splash"]) and red["title"], json.dumps(red))

        # ================= 5 · 排版边界 =================
        page5 = await new_page(b, viewport={"width": 1440, "height": 900})
        await page5.goto(URL)
        await page5.wait_for_timeout(2200)
        lay = await page5.evaluate("""() => {
          const t = document.querySelector('.splr-title').getBoundingClientRect();
          const d = document.querySelector('.splr-door').getBoundingClientRect();
          const vw = innerWidth, vh = innerHeight;
          return { tw: Math.round(t.width), vw, th: Math.round(t.height),
                   doorTop: Math.round(d.top), doorBottom: Math.round(d.bottom), vh,
                   doorCx: Math.round(d.left + d.width / 2) };
        }""")
        res.check("R1-19", "桌面：标题不溢出（≤ 视口 92%）", lay["tw"] <= lay["vw"] * 0.92,
                  f"标题 {lay['tw']} / 视口 {lay['vw']}")
        res.check("R1-19.b", "桌面：门完整落在视口内",
                  0 < lay["doorTop"] and lay["doorBottom"] < lay["vh"],
                  f"门 top={lay['doorTop']} bottom={lay['doorBottom']} vh={lay['vh']}")
        res.check("R1-19.c", "桌面：门水平居中",
                  abs(lay["doorCx"] - lay["vw"] / 2) < 4, f"门中心 {lay['doorCx']} vs {lay['vw']/2}")

        page6 = await new_page(b, viewport={"width": 375, "height": 667}, ctx_extra=None)
        await page6.goto(URL)
        await page6.wait_for_timeout(2000)
        lay2 = await page6.evaluate("""() => {
          const d = document.querySelector('.splr-door').getBoundingClientRect();
          const t = document.querySelector('.splr-title').getBoundingClientRect();
          return { dTop: Math.round(d.top), dBot: Math.round(d.bottom), vh: innerHeight,
                   tBot: Math.round(t.bottom), tw: Math.round(t.width), vw: innerWidth };
        }""")
        res.check("R1-20", "小屏：门不出屏、不与标题重叠",
                  0 < lay2["dTop"] and lay2["dBot"] < lay2["vh"] and lay2["dTop"] > lay2["tBot"],
                  json.dumps(lay2))
        res.check("R1-20.b", "小屏：标题不溢出", lay2["tw"] <= lay2["vw"] * 0.92,
                  f"{lay2['tw']} / {lay2['vw']}")

        await shot(page6, "r1_375x667")
        await b.close()
    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
