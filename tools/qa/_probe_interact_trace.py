# -*- coding: utf-8 -*-
"""交互场景 tracing 探针 · tools/qa/_probe_interact_trace.py
分阶段实测：存档面板（打开/滑动/settle）、设置面板（打开/切选项/静置）。
每阶段独立 tracing，输出 Paint / RasterTask / UpdateLayer / 样式重算。
"""
import asyncio, os, sys
from collections import Counter
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FX = (sys.argv[1] if len(sys.argv) > 1 else "mobile")
URL = "file://" + os.path.join(ROOT, "index.html") + "?fx=" + FX

KEYS = ["Paint", "RasterTask", "PrePaint", "UpdateLayoutTree", "RecalculateStyles",
        "UpdateLayer", "PictureLayer::Update", "Commit",
        "LayerTreeHostImpl::ActivateSyncTree", "LayerTreeHostImpl::PrepareTiles",
        "CompositeLayers", "Animation", "Layout"]

async def trace_stage(cdp, page, label, seconds, actions):
    """跑一个阶段：actions(page) 期间 tracing，返回 Counter"""
    events = []
    cdp.on("Tracing.dataCollected", lambda e: events.extend(e.get("value", [])))
    done = asyncio.Event()
    cdp.on("Tracing.tracingComplete", lambda e: done.set())
    await cdp.send("Tracing.start", {
        "categories": "disabled-by-default-devtools.timeline,cc,blink,benchmark",
        "options": "sampling-frequency=10000", "transferMode": "ReportEvents"})
    await actions(page)
    await page.wait_for_timeout(seconds)
    await cdp.send("Tracing.end")
    await asyncio.wait_for(done.wait(), timeout=30)
    c = Counter(e.get("name") for e in events if e.get("ph") == "X")
    print("\n[%s]  追踪 %.1fs" % (label, seconds))
    for k in KEYS:
        if c.get(k):
            print("    %-38s %4d 次 (%.1f/s)" % (k, c[k], c[k] / seconds))
    # 栅格化总耗时
    rt = sum(e.get("dur", 0) for e in events
             if e.get("ph") == "X" and e.get("name") == "RasterTask")
    pt = sum(e.get("dur", 0) for e in events
             if e.get("ph") == "X" and e.get("name") == "Paint")
    print("    %-38s %8.1f ms" % ("RasterTask 累计耗时", rt / 1000.0))
    print("    %-38s %8.1f ms" % ("Paint 累计耗时", pt / 1000.0))
    return c

async def touch_swipe(cdp, x, y, dy, steps=6, hold_ms=16):
    await cdp.send("Input.dispatchTouchEvent", {
        "type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]})
    for i in range(1, steps + 1):
        await asyncio.sleep(hold_ms / 1000.0)
        await cdp.send("Input.dispatchTouchEvent", {
            "type": "touchMove", "touchPoints": [{"x": x, "y": y + dy * i // steps, "id": 1}]})
    await asyncio.sleep(0.03)
    await cdp.send("Input.dispatchTouchEvent",
                   {"type": "touchEnd", "touchPoints": []})

async def js_click(page, selector):
    """程序化触发 click（绕过 splash 等覆盖层的 pointer 拦截；事件委托照常工作）"""
    await page.evaluate(
        "s => { const el = document.querySelector(s); if (el) el.click(); }", selector)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--enable-gpu-rasterization"])
        ctx = await b.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=3.3125, has_touch=True, is_mobile=True,
            reduced_motion="no-preference")
        page = await ctx.new_page()
        await page.goto(URL, wait_until="load")
        await page.wait_for_timeout(3000)
        for sel in ("#splrEnter", "#splEnter"):
            try:
                btn = page.locator(sel)
                if await btn.count():
                    await btn.first.click(timeout=4000)
                    break
            except Exception:
                pass
        await page.wait_for_timeout(4200)
        cdp = await ctx.new_cdp_session(page)

        # ── 存档场景 ──────────────────────────────
        await trace_stage(cdp, page, "A1 打开存档面板", 1.6, lambda pg:
            js_click(pg, 'button.dock-btn[data-act="saves"]'))
        await trace_stage(cdp, page, "A2 轮盘滑动", 1.8, lambda pg:
            touch_swipe(cdp, 195, 430, -170))
        await trace_stage(cdp, page, "A3 settle 后静置", 1.5, lambda pg: asyncio.sleep(0))
        await trace_stage(cdp, page, "A4 关闭存档面板", 1.2, lambda pg:
            pg.keyboard.press("Escape"))

        # ── 设置场景 ──────────────────────────────
        await trace_stage(cdp, page, "B1 打开设置面板", 1.6, lambda pg:
            js_click(pg, 'button.dock-btn[data-act="settings"]'))
        await trace_stage(cdp, page, "B2 切换选项(提灯)", 1.4, lambda pg:
            js_click(pg, '.chip[data-act="toggle-lamp"]'))
        await trace_stage(cdp, page, "B3 切换选项(动效档)", 1.4, lambda pg:
            js_click(pg, '.chip[data-motion="full"]'))
        await trace_stage(cdp, page, "B4 切主题(pick-theme)", 2.0, lambda pg:
            js_click(pg, '.theme-swatch[data-theme]:not(.active), .theme-swatch[data-theme]')
        )
        await trace_stage(cdp, page, "B5 静置", 1.5, lambda pg: asyncio.sleep(0))
        await b.close()

asyncio.run(main())
