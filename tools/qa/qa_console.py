# -*- coding: utf-8 -*-
"""S7 · 控制台卫生审计
覆盖：冷启动 / 进正文 / 多节点走查 / 全部面板 / 设置开关轮换 /
      沉浸 / 保存重载 / 结局流程 全链路 console.error、warning、pageerror、
      requestfailed 清单；error 清零（白名单 404 逐条说明）；warning 白名单化。
用法：python3 tools/qa/qa_console.py
"""
import sys, os, time, asyncio, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_console"

# v1.9d 基线即存在的设计内 404：序号续探（strict:false）会补探未覆盖的序号
# v2.0 · T7-QA-02：storymusic_main 已随 BUG-BGM-01 修复补齐，移出白名单
# v2.2 · T7-QA-03：按实测补齐 story8、移除已存在的 story6（详见 qa_common.py 注释）
# v4.6：白名单统一到 qa_common.KNOWN_404（按清单现算）


def failed_reqs_all_whitelisted(page):
    """requestfailed 是否全部落在白名单内（console 错误文本不含 URL，只能关联计数）。"""
    fr = failed_reqs_of(page)
    return all(any(k in u for k in KNOWN_404) for u, _ in fr), len(fr)


async def walk_game(page, res, tag):
    """走查：推进数节点 + 面板六连 + 设置开关轮换。"""
    # 推进到有选项
    for _ in range(14):
        n = await page.evaluate("() => document.querySelectorAll('.choices .choice:not(.locked)').length")
        if n: break
        await advance(page, 1, wait_ms=700)
    # 菜单 → 各面板
    await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(900)
    for act in ["settings", "saves", "memories", "achievements", "nights", "log", "clues"]:
        await page.evaluate("""(a) => { const b = document.querySelector(`.menu-panel [data-act="${a}"]`); if (b) b.click(); }""", act)
        await page.wait_for_timeout(800)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(700)
    # 设置开关轮换：动效四档、提灯、朗读、自动前进、主题
    await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(900)
    await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"settings\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(1000)
    for sel in ["[data-act=\"pick-motion\"][data-motion=\"soft\"]",
                "[data-act=\"pick-motion\"][data-motion=\"off\"]",
                "[data-act=\"pick-motion\"][data-motion=\"full\"]",
                "[data-act=\"toggle-lamp\"]",
                "[data-act=\"toggle-tts\"]",
                "[data-act=\"toggle-auto\"]",
                "[data-act=\"pick-typing\"][data-preset=\"brisk\"]"]:
        try:
            await page.evaluate("""(s) => { const b = document.querySelector('.panel ' + s); if (b) b.click(); }""", sel)
            await page.wait_for_timeout(500)
        except Exception:
            pass
    # 主题切换（色板）
    try:
        themes = await page.evaluate("() => document.querySelectorAll('.panel [data-act=\"pick-theme\"]').length")
        if themes:
            await page.evaluate("() => { const bs = document.querySelectorAll('.panel [data-act=\"pick-theme\"]'); bs[bs.length - 1].click(); }")
            await page.wait_for_timeout(700)
    except Exception:
        pass
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(700)
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(700)
    # 沉浸 + H
    await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"immerse\"]'); if (b) b.click(); }")
    await page.wait_for_timeout(1200)
    await page.keyboard.press("h")
    await page.wait_for_timeout(1000)


async def main():
    t0 = time.time()
    res = Result("S7 控制台卫生审计")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)
        await goto_title(page, wait_ms=2600)
        await skip_splash(page)
        ok = await enter_game(page)
        res.check("S7-01", "可进入正文", ok)
        await walk_game(page, res, "A")

        # 重载（持久化路径）
        await page.reload()
        await page.wait_for_timeout(2800)
        st = await page.evaluate("""() => ({ game: !!document.querySelector('.game-screen'),
                                       title: !!document.querySelector('.title') })""")
        res.info("S7-02.reload", "重载后视图", json.dumps(st, ensure_ascii=False))
        if not st["game"]:
            await enter_game(page)

        # —— 汇总分类 ——
        logs = list(page._qa_logs)
        errs, warns, pes = [], [], []
        for t, x in logs:
            if t == "error":
                errs.append((t, x))
            elif t == "warning":
                warns.append((t, x))
            elif t == "pageerror":
                pes.append((t, x))
        err_404 = [x for t, x in errs if "ERR_FILE_NOT_FOUND" in x]
        err_real = [x for t, x in errs if "ERR_FILE_NOT_FOUND" not in x]
        fr_ok, fr_n = failed_reqs_all_whitelisted(page)

        res.check("S7-10", "零 console.error（真实错误；404 全部落在白名单内）",
                  len(err_real) == 0 and fr_ok,
                  json.dumps({"realErrs": err_real[:5], "err404Count": len(err_404),
                              "failedReqCount": fr_n}, ensure_ascii=False))
        res.check("S7-11", "零 pageerror（未捕获异常）", len(pes) == 0,
                  json.dumps(pes[:5], ensure_ascii=False))
        res.info("S7-12.404", "白名单 404 说明：序号续探（stories.list strict:false）补探未覆盖序号，"
                              + " / ".join(KNOWN_404) + " 为设计内探测（按清单最大序号 +1/+2 现算）；"
                              "已实际存在的文件不在白名单（其 404 必须报错）",
                 json.dumps({"consoleErr404": len(err_404), "failedReq": fr_n}, ensure_ascii=False))
        # warning 分类：已知无害（引擎自愈/兜底类）vs 意外
        warn_kinds = {}
        for t, x in warns:
            key = re.sub(r"\d+", "N", x)[:60]
            warn_kinds[key] = warn_kinds.get(key, 0) + 1
        res.info("S7-13.warnings", "warning 清单（需逐条白名单说明）",
                 json.dumps(warn_kinds, ensure_ascii=False))
        # requestfailed
        fr = failed_reqs_of(page)
        fr_real = [f for f in fr if not any(k in f[0] for k in KNOWN_404)]
        res.check("S7-14", "请求失败仅余白名单 404（无真实网络/资源失败）",
                  len(fr_real) == 0, json.dumps({"real": fr_real[:5], "all": len(fr)},
                                                ensure_ascii=False))
        await shot(page, "s7_console_audit")
        await page.context.close()
        await b.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
