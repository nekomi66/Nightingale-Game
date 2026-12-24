# -*- coding: utf-8 -*-
"""v2.2 门控准备 · 404 白名单复现探针（先抓真实 URL，再决定白名单）
背景：engineering 自测 qa_console 2/2 失败，疑似 KNOWN_404 缺 story8。
本探针不改套件判据，只做一件事：把「冷启动 → 进正文 → 面板六连 → 设置轮换 →
沉浸 → 存档/读档 → 记忆故事切换 → 回标题」全链路里所有
① HTTP 404 响应（含完整 URL） ② requestfailed（含完整 URL + failure 文本）
③ console.error 原文 印出来 + 落 JSON，供白名单「按实际补齐」。

用法：python3 tools/qa/_probe_404_urls.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright


async def main():
    t0 = time.time()
    out = {"http404": [], "failed": [], "consoleErr": [], "pageerror": []}
    seen = set()

    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        ctx = await b.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        page._qa_logs = []
        page.on("console", lambda m: page._qa_logs.append((m.type, m.text[:300])))
        page.on("pageerror", lambda e: page._qa_logs.append(("pageerror", str(e)[:400])))

        def on_resp(r):
            if r.status == 404:
                u = r.url.split("index.html/..")[-1]
                key = ("404", u)
                if key not in seen:
                    seen.add(key)
                    out["http404"].append({"url": u, "full": r.url[:300]})
        def on_fail(r):
            u = r.url.split("index.html/..")[-1]
            key = ("fail", u)
            if key not in seen:
                seen.add(key)
                out["failed"].append({"url": u, "err": str(r.failure)[:160]})
        page.on("response", on_resp)
        page.on("requestfailed", on_fail)

        # ① 冷启动 → 标题
        await goto_title(page, wait_ms=3000)
        await skip_splash(page)
        # ② 进正文 + 多节点推进
        await enter_game(page)
        for _ in range(12):
            n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
            if n:
                break
            await advance(page, 1, wait_ms=600)
        # ③ 面板六连
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(900)
        for act in ["settings", "saves", "memories", "achievements", "nights", "log", "clues", "map", "stats", "diag"]:
            await page.evaluate("""(a) => { const b = document.querySelector(`.menu-panel [data-act="${a}"]`); if (b) b.click(); }""", act)
            await page.wait_for_timeout(700)
            await page.keyboard.press("Escape")
            await page.wait_for_timeout(500)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
        # ④ 记忆故事列表（会触发 stories.list 序号续探）
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(800)
        await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"nights\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(1200)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
        # ⑤ 沉浸
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"immerse\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(1100)
        await page.keyboard.press("h")
        await page.wait_for_timeout(900)
        # ⑥ 切到 story6（新故事，《月夜归人》）
        r6 = await page.evaluate("""async () => {
          try {
            const id = slotIdOf('./memory/story6.js');
            await switchSlot(id);
            return { ok: true, id, cur: currentSlotId };
          } catch (e) { return { ok: false, err: String(e) }; }
        }""")
        await page.wait_for_timeout(3200)
        out["switchStory6"] = r6
        # ⑦ 重载
        await page.reload()
        await page.wait_for_timeout(3000)

        for t, x in page._qa_logs:
            if t == "error":
                out["consoleErr"].append(x)
            elif t == "pageerror":
                out["pageerror"].append(x)

        await page.context.close()
        await b.close()

    out["secs"] = round(time.time() - t0, 1)
    jp = os.path.join(OUT, "_probe_404_urls.json")
    with open(jp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)

    print("== HTTP 404 响应 ==")
    for x in out["http404"]:
        print("  ", x["url"])
    print("== requestfailed ==")
    for x in out["failed"]:
        print("  ", x["url"], "|", x["err"])
    print("== console.error ==")
    for x in out["consoleErr"]:
        print("  ", x[:200])
    print("== pageerror ==")
    for x in out["pageerror"]:
        print("  ", x[:200])
    print("\nswitchStory6:", json.dumps(out["switchStory6"], ensure_ascii=False))
    print("JSON →", jp, "·", out["secs"], "s")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
