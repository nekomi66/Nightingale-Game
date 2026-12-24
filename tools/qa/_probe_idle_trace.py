# -*- coding: utf-8 -*-
"""静置 tracing 探针 · tools/qa/_probe_idle_trace.py
进入标题页后静置 3s，统计 Paint / RasterTask / 合成帧数。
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
            device_scale_factor=3.3125, has_touch=True, is_mobile=True,
            reduced_motion="no-preference",
        )
        page = await ctx.new_page()
        await page.goto(URL, wait_until="load")
        await page.wait_for_timeout(3000)
        try:
            btn = page.locator("#splEnter")
            if await btn.count():
                await btn.first.click(timeout=5000)
        except Exception:
            pass
        await page.wait_for_timeout(3600)

        cdp = await ctx.new_cdp_session(page)
        events = []
        cdp.on("Tracing.dataCollected", lambda e: events.extend(e.get("value", [])))
        done = asyncio.Event()
        cdp.on("Tracing.tracingComplete", lambda e: done.set())

        await cdp.send("Tracing.start", {
            "categories": "disabled-by-default-devtools.timeline,cc,blink,benchmark",
            "options": "sampling-frequency=10000",
            "transferMode": "ReportEvents",
        })
        await page.wait_for_timeout(3000)
        await cdp.send("Tracing.end")
        await asyncio.wait_for(done.wait(), timeout=30)

        from collections import Counter
        c = Counter(e.get("name") for e in events if e.get("ph") == "X")
        keys = ["Paint", "RasterTask", "LayerTreeHostImpl::PrepareTiles",
                "cc::Display::DrawAndSwap", "CompositeLayers",
                "UpdateLayer", "PictureLayer::Update",
                "LayerTreeHostImpl::ActivateSyncTree", "Commit",
                "Layout", "UpdateLayoutTree", "RecalculateStyles",
                "Animation", "ScheduleAnimation", "PrePaint"]
        print("fx=%s  3s 静置 tracing（363×751 等效 390×844 @DPR3.3125）" % FX)
        for k in keys:
            if c.get(k):
                print("  %-42s %d 次  (%.1f/s)" % (k, c[k], c[k] / 3.0))
        tot = sum(v for k, v in c.items() if k in keys)
        print("  ---- 上述合计 %d" % tot)

        # 最大耗时的三类
        dur = {}
        for e in events:
            if e.get("ph") == "X" and e.get("dur"):
                dur[e["name"]] = dur.get(e["name"], 0) + e["dur"]
        top = sorted(dur.items(), key=lambda kv: -kv[1])[:12]
        print("\n  累计耗时 Top12:")
        for name, us in top:
            print("    %-40s %8.1f ms" % (name[:40], us / 1000.0))
        await b.close()


asyncio.run(main())
