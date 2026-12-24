# -*- coding: utf-8 -*-
"""层与纹理面积探针 · tools/qa/_probe_layers.py
用 CDP LayerTree 量 mobile 档的实际合成层数量与纹理总面积。
用法：python3 _probe_layers.py [fx]   默认 mobile
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FX = (sys.argv[1] if len(sys.argv) > 1 else "mobile")
URL = "file://" + os.path.join(ROOT, "index.html") + "?fx=" + FX


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--enable-gpu-rasterization"])
        ctx = await b.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=3.3125,
            has_touch=True, is_mobile=True,
            reduced_motion="no-preference",
        )
        page = await ctx.new_page()
        await page.goto(URL, wait_until="load")
        await page.wait_for_timeout(3000)

        # 真实流程：点「进入」→ 等开屏销毁 → 再量
        try:
            btn = page.locator("#splEnter")
            if await btn.count():
                await btn.first.click(timeout=5000)
        except Exception as e:
            print("  (进入按钮点击失败: %s)" % e)
        await page.wait_for_timeout(3200)

        cdp = await ctx.new_cdp_session(page)
        await cdp.send("LayerTree.enable")
        layers = {}

        def on_change(ev):
            for L in ev.get("layers", []):
                layers[L["layerId"]] = L

        cdp.on("LayerTree.layerTreeDidChange", on_change)
        # 触发一次合成
        await page.evaluate("window.scrollTo(0,1);window.scrollTo(0,0)")
        await page.wait_for_timeout(1200)

        rows = []
        for L in layers.values():
            w = L.get("width", 0) or 0
            h = L.get("height", 0) or 0
            rows.append({
                "id": L["layerId"],
                "w": w, "h": h,
                "px": w * h,
                "draws": L.get("drawsContent", False),
                "reasons": ",".join(L.get("invalidationReasons") or []),
            })
        rows.sort(key=lambda r: -r["px"])
        total = sum(r["px"] for r in rows)
        print("fx=%s  layers=%d  totalPx=%.2fM  ~%.1f MB (RGBA @DPR)"
              % (FX, len(rows), total / 1e6, total * 4 * (3.3125 ** 2) / 1048576))
        # 尺寸分档
        big = [r for r in rows if r["px"] >= 300000]
        mid = [r for r in rows if 20000 <= r["px"] < 300000]
        small = [r for r in rows if r["px"] < 20000]
        print("  分档: 全屏级(>=0.3Mpx) %d 个 / 中(2万~30万) %d 个 / 小(<2万) %d 个"
              % (len(big), len(mid), len(small)))
        print("  面积占比: 全屏级 %.1f%% / 中 %.1f%% / 小 %.1f%%"
              % (100 * sum(r["px"] for r in big) / total,
                 100 * sum(r["px"] for r in mid) / total,
                 100 * sum(r["px"] for r in small) / total))
        print("%-5s %-7s %-7s %-8s %-8s %s" % ("id", "w", "h", "kpx", "draws", "reasons"))
        for r in rows[:14]:
            print("%-5s %-7s %-7s %-8.0f %-8s %s"
                  % (str(r["id"])[:5], str(r["w"]), str(r["h"]),
                     r["px"] / 1000, str(r["draws"]), str(r["reasons"])[:44]))

        # 额外：页面内自测的 canvas 与 fixed 层数量
        info = await page.evaluate("""() => {
          const all = [...document.querySelectorAll('*')];
          const fixed = all.filter(el => {
            const s = getComputedStyle(el);
            return s.position === 'fixed' && s.display !== 'none' && parseFloat(s.opacity||'1') > 0;
          }).map(el => {
            const r = el.getBoundingClientRect();
            return {sel: el.id ? '#'+el.id : '.'+(el.className||'').toString().split(' ')[0],
                    w: Math.round(r.width), h: Math.round(r.height),
                    blend: getComputedStyle(el).mixBlendMode,
                    wc: getComputedStyle(el).willChange};
          });
          return {fixedCount: fixed.length, fixed: fixed.slice(0, 20),
                  canvases: document.querySelectorAll('canvas').length,
                  innerH: innerHeight, innerW: innerWidth};
        }""")
        print("\nfixed(visible) = %d, canvas = %d, viewport = %dx%d"
              % (info["fixedCount"], info["canvases"], info["innerW"], info["innerH"]))
        for f in info["fixed"]:
            print("  %-18s %5dx%-5d blend=%-10s will-change=%s"
                  % (f["sel"], f["w"], f["h"], f["blend"], f["wc"]))
        await b.close()


asyncio.run(main())
