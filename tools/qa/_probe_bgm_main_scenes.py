# -*- coding: utf-8 -*-
"""T7-QA-02 门控复验探针 · BUG-BGM-01 三场景（标题 / 正文 / 结局）主故事链路
背景：S8-12 只断言了「正文」起播；BUG-BGM-01 的原始期望是标题/正文/结局三场景。
本探针补最后两段运行时证据（不改套件判据）：
  ① 从主故事正文回标题 → 标题 BGM 是否铺起（storymusic_main.title）
  ② 主故事内宣告 ending → 结局变体（loop=false / 音量 .25 档）
只读产品（经浏览器加载），不改 js/ css/ index.html/ music/。
用法：python3 tools/qa/_probe_bgm_main_scenes.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

DIAG = "() => window.NGSfx ? NGSfx.diag() : null"


async def main():
    t0 = time.time()
    out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)
        await goto_title(page)
        await skip_splash(page)

        # ① 正文（主故事）
        ok = await enter_game(page)
        await page.wait_for_timeout(3000)
        out["game"] = await page.evaluate(DIAG)

        # ② 回标题：HUD 菜单 → 返回主界面
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(900)
        r = await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"title\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(3200)
        out["title"] = await page.evaluate(DIAG)
        out["titleView"] = await page.evaluate("() => (typeof view !== 'undefined') ? view : null")

        # ③ 再进正文 → 主故事内宣告结局变体
        ok2 = await enter_game(page)
        await page.wait_for_timeout(1800)
        call = await page.evaluate("() => { try { NGSfx.bgm('ending'); return 'ok'; } catch(e){ return String(e); } }")
        await page.wait_for_timeout(4000)
        out["ending"] = await page.evaluate(DIAG)
        out["endingCall"] = call
        out["entered"] = {"game": ok, "again": ok2, "backToTitle": r}
        await page.context.close()
        await b.close()

    def brief(scene):
        d = out[scene] or {}
        bg = d.get("bgm") or {}
        return {"loaded": d.get("loaded"), "configured": d.get("bgmConfigured"),
                "scene": bg.get("scene"), "url": (bg.get("url") or "").split("/")[-1],
                "paused": bg.get("paused"), "loop": bg.get("loop"),
                "volume": bg.get("volume"), "readyState": bg.get("readyState"),
                "lastError": bg.get("lastError")}

    g, t, e = brief("game"), brief("title"), brief("ending")
    checks = [
        ("BGM-MAIN.game", "主故事正文 BGM 起播（main.mp3 · loop · .1246）",
         g["loaded"] and g["configured"] and g["url"] == "main.mp3"
         and g["paused"] is False and g["loop"] is True
         and abs((g["volume"] or 0) - 0.12464) < 0.01 and not g["lastError"], json.dumps(g, ensure_ascii=False)),
        ("BGM-MAIN.title", "主故事回标题后标题 BGM 铺起（main.mp3 · loop · .10496）",
         out["titleView"] == "title" and t["loaded"] and t["configured"]
         and t["url"] == "main.mp3" and t["paused"] is False and t["loop"] is True
         and abs((t["volume"] or 0) - 0.10496) < 0.012 and not t["lastError"], json.dumps(t, ensure_ascii=False)),
        ("BGM-MAIN.ending", "主故事结局变体（main.mp3 · loop=false · .164）",
         e["scene"] == "ending" and e["url"] == "main.mp3" and e["loop"] is False
         and e["paused"] is False and abs((e["volume"] or 0) - 0.164) < 0.012
         and not e["lastError"], json.dumps(e, ensure_ascii=False)),
    ]
    bad = 0
    for cid, name, ok, detail in checks:
        print(f"  [{'PASS' if ok else 'FAIL'}] {cid} {name} :: {detail}", flush=True)
        bad += 0 if ok else 1
    jp = os.path.join(OUT, "_probe_bgm_main_scenes.json")
    with open(jp, "w", encoding="utf-8") as f:
        json.dump({"checks": [{"id": c, "name": n, "ok": o, "detail": dt} for c, n, o, dt in checks],
                   "raw": out, "secs": round(time.time() - t0, 1)}, f, ensure_ascii=False, indent=1)
    print(f"\n=== 主故事三场景 BGM 探针：PASS {len(checks) - bad} / FAIL {bad} · {round(time.time() - t0, 1)}s ===")
    print("JSON →", jp, flush=True)
    return bad


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
