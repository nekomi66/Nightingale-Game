# -*- coding: utf-8 -*-
"""S4 · 沉浸阅读 + 提灯（v2.0 新功能）
覆盖：进入/退出（HUD 按钮 / H 热键 / 退出钮 / 设置开关）/ 提灯跟随指针 /
      闲置漂移 / 顶部 peek / 时钟与 HUD 让位 / 提灯独立开关 /
      沉浸中选项可点 / 持久化 / reduce 下静止光 / 退出无残留 / 控制台。
用法：python3 tools/qa/qa_immersive.py
"""
import sys, os, time, asyncio, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_immersive"

IMM_STATE = """() => {
  const scr = document.querySelector('.game-screen');
  const lamp = document.getElementById('ngLamp');
  const veil = document.getElementById('ngImmVeil');
  const exit = document.getElementById('ngImmExit');
  const op = el => el ? +getComputedStyle(el).opacity : null;
  const m = lamp && lamp.style.transform ? lamp.style.transform : '';
  const mm = m.match(/translate3d\\(([-\\d.]+)px,\\s*([-\\d.]+)px/);
  /* S 是脚本级 let 绑定（不在 window 上），用 typeof 安全取 */
  const hasS = typeof S !== 'undefined' && !!S;
  return {
    on: !!(scr && scr.classList.contains('is-immersive')),
    bodyImm: document.body.classList.contains('ng-immersive'),
    peek: document.body.classList.contains('ng-imm-peek'),
    veilOn: !!(veil && veil.classList.contains('on')), veilOp: op(veil),
    lampOn: !!(lamp && lamp.classList.contains('on')), lampOp: op(lamp),
    lampDisp: lamp ? getComputedStyle(lamp).display : null,
    lampXY: mm ? [parseFloat(mm[1]), parseFloat(mm[2])] : null,
    exitOn: !!(exit && exit.classList.contains('on')), exitOp: op(exit),
    hudOp: scr ? op(scr.querySelector('.hud')) : null,
    hudPE: scr ? getComputedStyle(scr.querySelector('.hud')).pointerEvents : null,
    clockOp: (() => { const c = document.querySelector('.clock-widget'); return c ? op(c) : null; })(),
    setting: hasS ? !!S.settings.immersive : null,
    lampSetting: hasS ? !(S.settings.lamp === false) : null,
  };
}"""


async def enter_imm(page):
    return await page.evaluate(
        "() => { const b = document.querySelector('.hud [data-act=\"immerse\"]'); "
        "if (!b) return 'no-btn'; b.click(); return 'clicked'; }")


async def wait_choices(page, max_clicks=14):
    """推进到选项出现，返回选项数量。出现后再等底栏过渡（.4s）走完。"""
    for _ in range(max_clicks):
        n = await page.evaluate(
            "() => document.querySelectorAll('.choices .choice:not(.locked)').length")
        if n:
            await page.wait_for_timeout(1400)   # 等 dock 滑上来 + 选项 stagger 落定
            return n
        await advance(page, 1, wait_ms=700)
    return 0


async def main():
    t0 = time.time()
    res = Result("S4 沉浸阅读 + 提灯")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)

        # ============ A · 完整动效（full） ============
        page = await new_page(b)
        await goto_title(page)
        await skip_splash(page)
        ok = await enter_game(page)
        res.check("S4-01", "可进入正文", ok)

        st = await page.evaluate(IMM_STATE)
        res.check("S4-02", "默认不进入沉浸", not st["on"] and not st["bodyImm"]
                  and not st["veilOn"] and not st["lampOn"] and st["setting"] is False,
                  json.dumps(st, ensure_ascii=False))

        # —— 进入沉浸（HUD 提灯钮）——
        r = await enter_imm(page)
        await page.wait_for_timeout(1400)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-10", "HUD 按钮可进入沉浸（类/幕布/退出钮/设置同步）",
                  r == "clicked" and st["on"] and st["bodyImm"] and st["veilOn"]
                  and st["exitOn"] and st["setting"] is True,
                  json.dumps({"click": r, **st}, ensure_ascii=False))
        await shot(page, "s4_immersive_on")

        # —— HUD / 时钟让位 ——
        res.check("S4-11", "沉浸下 HUD 淡出且不吃点击",
                  st["hudOp"] is not None and st["hudOp"] < 0.06 and st["hudPE"] == "none",
                  json.dumps({"hudOp": st["hudOp"], "hudPE": st["hudPE"]}, ensure_ascii=False))
        res.check("S4-12", "沉浸下时钟挂件隐藏",
                  st["clockOp"] is None or st["clockOp"] < 0.06, f"clockOp={st['clockOp']}")

        # —— 提灯点亮 ——
        res.check("S4-13", "提灯点亮（opacity 1 且参与渲染）",
                  st["lampOn"] and st["lampOp"] is not None and st["lampOp"] > 0.95
                  and st["lampDisp"] != "none", json.dumps(
                      {"lampOn": st["lampOn"], "lampOp": st["lampOp"], "lampDisp": st["lampDisp"]},
                      ensure_ascii=False))

        # —— 提灯跟随指针 ——
        await page.mouse.move(360, 320)
        await page.wait_for_timeout(1500)
        st2 = await page.evaluate(IMM_STATE)
        d1 = None if not st2["lampXY"] else (abs(st2["lampXY"][0] - 360), abs(st2["lampXY"][1] - 320))
        res.check("S4-14", "提灯跟随指针（移动到 360,320 后靠近目标）",
                  st2["lampXY"] is not None and d1[0] < 260 and d1[1] < 260,
                  json.dumps({"lampXY": st2["lampXY"], "dist": d1}, ensure_ascii=False))
        await page.mouse.move(1150, 640)
        await page.wait_for_timeout(1500)
        st3 = await page.evaluate(IMM_STATE)
        moved_x = None if not st3["lampXY"] else st3["lampXY"][0] - st2["lampXY"][0]
        res.check("S4-15", "提灯向右下跟随（x 显著增大）",
                  moved_x is not None and moved_x > 300,
                  json.dumps({"from": st2["lampXY"], "to": st3["lampXY"], "dx": moved_x},
                             ensure_ascii=False))

        # —— 闲置漂移（2.8s 不动 → 自己巡游）——
        await page.wait_for_timeout(3200)
        a = await page.evaluate(IMM_STATE)
        await page.wait_for_timeout(1100)
        c = await page.evaluate(IMM_STATE)
        drift = None if not (a["lampXY"] and c["lampXY"]) else (
            abs(a["lampXY"][0] - c["lampXY"][0]) + abs(a["lampXY"][1] - c["lampXY"][1]))
        res.check("S4-16", "闲置 2.8s 后提灯自动巡游（无指针也动）",
                  drift is not None and drift > 4,
                  json.dumps({"a": a["lampXY"], "b": c["lampXY"], "drift": drift},
                             ensure_ascii=False))

        # —— 顶部 peek：退出钮浮出 ——
        await page.mouse.move(720, 18)
        await page.wait_for_timeout(500)
        pk = await page.evaluate(IMM_STATE)
        res.check("S4-17", "鼠标移到顶部 → 退出钮浮出（peek）",
                  pk["peek"] and pk["exitOp"] is not None and pk["exitOp"] > 0.85,
                  json.dumps({"peek": pk["peek"], "exitOp": pk["exitOp"]}, ensure_ascii=False))
        await page.mouse.move(720, 500)
        await page.wait_for_timeout(2400)
        pk2 = await page.evaluate(IMM_STATE)
        res.check("S4-18", "peek 1.8s 后自动收回", not pk2["peek"],
                  json.dumps({"peek": pk2["peek"]}, ensure_ascii=False))

        # —— H 热键退出 / 再进入 ——
        await page.keyboard.press("h")
        await page.wait_for_timeout(1200)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-20", "H 热键退出沉浸", not st["on"] and not st["bodyImm"]
                  and not st["veilOn"] and not st["lampOn"] and st["setting"] is False,
                  json.dumps(st, ensure_ascii=False))
        hud_back = await page.evaluate(
            "() => +getComputedStyle(document.querySelector('.game-screen .hud')).opacity")
        res.check("S4-21", "退出后 HUD 恢复可见", hud_back > 0.95, f"hudOp={hud_back}")
        await page.keyboard.press("h")
        await page.wait_for_timeout(1200)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-22", "H 热键可再次进入沉浸", st["on"] and st["veilOn"],
                  json.dumps({"on": st["on"], "veilOn": st["veilOn"]}, ensure_ascii=False))

        # —— 沉浸中选项可点（底栏不藏选项）——
        n = await wait_choices(page)
        ch = await page.evaluate("""() => {
          const d = document.querySelector('.choices.dock');
          if (!d) return { dock: false };
          const cs = getComputedStyle(d);
          return { dock: true, op: +cs.opacity, pe: cs.pointerEvents,
                   n: d.querySelectorAll('.choice').length };
        }""")
        res.check("S4-23", "沉浸态选项出现且可点击（底栏不藏）",
                  n > 0 and ch.get("dock") and ch.get("op", 0) > 0.9
                  and ch.get("pe") == "auto" and ch.get("n", 0) > 0,
                  json.dumps({"choices": n, **ch}, ensure_ascii=False))
        await shot(page, "s4_immersive_choices")
        # 点第一个选项 → 剧情推进
        before = await page.evaluate("() => (document.querySelector('.text-flow')?.innerText || '').trim()")
        await page.evaluate("() => { const c = document.querySelector('.choices .choice:not(.locked)'); if (c) c.click(); }")
        await page.wait_for_timeout(2800)
        after = await page.evaluate("""() => ({
          len: (document.querySelector('.text-flow')?.innerText || '').trim().length,
          txt: (document.querySelector('.text-flow')?.innerText || '').trim().slice(0, 20),
          imm: !!document.querySelector('.game-screen.is-immersive') })""")
        res.check("S4-24", "沉浸态可点选项并继续阅读（节点切换、沉浸保持）",
                  after["imm"] and (after["len"] > 4 or after["txt"] != before[:20]),
                  json.dumps({"before": before[:20], "after": after}, ensure_ascii=False))

        # —— 退出按钮退出 ——
        await page.mouse.move(1380, 18)
        await page.wait_for_timeout(600)
        r = await page.evaluate("() => { const b = document.getElementById('ngImmExit'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(1200)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-25", "退出按钮可退出沉浸",
                  r == "clicked" and not st["on"] and not st["veilOn"] and not st["lampOn"],
                  json.dumps({"click": r, **{k: st[k] for k in ("on", "veilOn", "lampOn", "setting")}},
                             ensure_ascii=False))

        # —— 设置开关：进入 + 提灯独立开关 ——
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(900)
        r = await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"settings\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(1000)
        st = await page.evaluate("""() => {
          const p = document.querySelector('.panel');
          if (!p) return { open: false };
          return { open: true, kind: p.className,
                   op: +getComputedStyle(p.querySelector('.panel-inner') || p).opacity,
                   rows: p.querySelectorAll('.setting-row').length }; }""")
        res.check("S4-26", "设置面板可打开（菜单 → 设置）",
                  r == "clicked" and st.get("open") and st.get("rows", 0) > 0,
                  json.dumps({"click": r, **st}, ensure_ascii=False))
        r = await page.evaluate("() => { const b = document.querySelector('.panel [data-act=\"immerse\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(1300)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-27", "设置面板开关可进入沉浸",
                  r == "clicked" and st["on"] and st["lampOn"],
                  json.dumps({"click": r, "on": st["on"], "lampOn": st["lampOn"]}, ensure_ascii=False))
        # 关提灯（沉浸保持）
        r = await page.evaluate("() => { const b = document.querySelector('.panel [data-act=\"toggle-lamp\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(900)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-28", "提灯可独立关闭（沉浸保持、灯灭）",
                  r == "clicked" and st["on"] and not st["lampOn"] and st["lampSetting"] is False,
                  json.dumps({"click": r, "on": st["on"], "lampOn": st["lampOn"],
                              "lampSetting": st["lampSetting"]}, ensure_ascii=False))
        await shot(page, "s4_immersive_lamp_off")
        # 再开提灯
        await page.evaluate("() => { const b = document.querySelector('.panel [data-act=\"toggle-lamp\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(900)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-29", "提灯可重新点亮", st["lampOn"] and st["lampSetting"] is True,
                  json.dumps({"lampOn": st["lampOn"]}, ensure_ascii=False))
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(900)

        # —— 持久化：重载后沉浸保持 ——
        await page.reload()
        await page.wait_for_timeout(2600)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-30", "设置持久化（重载后 S.settings.immersive 仍为真）",
                  st["setting"] is True,
                  json.dumps({"setting": st["setting"]}, ensure_ascii=False))
        ok2 = await enter_game(page)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-31", "重载进正文后沉浸自动恢复（sync 生效）",
                  ok2 and st["on"] and st["veilOn"] and st["lampOn"],
                  json.dumps({"ok": ok2, "on": st["on"], "veilOn": st["veilOn"], "lampOn": st["lampOn"]},
                             ensure_ascii=False))

        # —— 退出无残留 ——
        await page.keyboard.press("h")
        await page.wait_for_timeout(1300)
        st = await page.evaluate(IMM_STATE)
        res.check("S4-32", "退出沉浸无残留（类/幕布/灯/设置全清）",
                  not st["on"] and not st["bodyImm"] and not st["veilOn"]
                  and not st["lampOn"] and st["setting"] is False,
                  json.dumps({k: st[k] for k in ("on", "bodyImm", "veilOn", "lampOn", "setting")},
                             ensure_ascii=False))
        res.info("S4-33.transform", "退出后提灯内联 transform 残留（设计注释称不留内联样式，实测量无害：不透明度 0 且下次进入即覆写）",
                 json.dumps({"lampXY": st["lampXY"]}, ensure_ascii=False))

        errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page)
        res.check("S4-40", "A 段零 console.error / pageerror",
                  len(errs) == 0 and len(pes) == 0,
                  json.dumps({"errs": errs[:3], "pageerrors": pes[:3]}, ensure_ascii=False))
        await page.context.close()
        await b.close()

        # ============ B · 系统 reduce：提灯为静止光 ============
        b2 = await p.chromium.launch(args=LAUNCH_ARGS)
        page2 = await new_page(b2, reduced_motion="reduce")
        await goto_title(page2, wait_ms=1200)
        ok = await enter_game(page2)
        res.check("S4-50", "reduce 模式可进入正文", ok)
        r = await enter_imm(page2)
        await page2.wait_for_timeout(1500)
        st = await page2.evaluate(IMM_STATE)
        res.check("S4-51", "reduce 下沉浸可进入（灯亮、幕布开）",
                  r == "clicked" and st["on"] and st["lampOn"] and st["veilOn"],
                  json.dumps({"click": r, "on": st["on"], "lampOn": st["lampOn"]}, ensure_ascii=False))
        # 静止：1.6s 内 transform 不变
        a = await page2.evaluate(IMM_STATE)
        await page2.wait_for_timeout(1600)
        c = await page2.evaluate(IMM_STATE)
        same = a["lampXY"] and c["lampXY"] and a["lampXY"] == c["lampXY"]
        cx = c["lampXY"][0] if c["lampXY"] else None
        vw = await page2.evaluate("() => window.innerWidth")
        res.check("S4-52", "reduce 下提灯静止（不跟随、位置在视窗中央）",
                  bool(same) and cx is not None and abs(cx - vw / 2) < 8,
                  json.dumps({"a": a["lampXY"], "b": c["lampXY"], "vw": vw}, ensure_ascii=False))
        await shot(page2, "s4_immersive_reduce")
        # reduce 下 HUD 仍让位、选项仍可点
        st = await page2.evaluate(IMM_STATE)
        res.check("S4-53", "reduce 下 HUD 仍让位", st["hudOp"] is not None and st["hudOp"] < 0.06,
                  f"hudOp={st['hudOp']}")
        n = await wait_choices(page2)
        ch = await page2.evaluate("""() => {
          const d = document.querySelector('.choices.dock');
          if (!d) return { dock: false };
          const cs = getComputedStyle(d);
          return { dock: true, op: +cs.opacity, pe: cs.pointerEvents,
                   n: d.querySelectorAll('.choice').length }; }""")
        res.check("S4-54", "reduce 下沉浸态选项可点",
                  n > 0 and ch.get("dock") and ch.get("op", 0) > 0.9 and ch.get("pe") == "auto",
                  json.dumps({"choices": n, **ch}, ensure_ascii=False))
        # H 退出
        await page2.keyboard.press("h")
        await page2.wait_for_timeout(1200)
        st = await page2.evaluate(IMM_STATE)
        res.check("S4-55", "reduce 下 H 可退出沉浸", not st["on"] and not st["lampOn"],
                  json.dumps({"on": st["on"], "lampOn": st["lampOn"]}, ensure_ascii=False))
        errs = [e for e in errors_of(page2) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page2)
        res.check("S4-56", "B 段零 console.error / pageerror",
                  len(errs) == 0 and len(pes) == 0,
                  json.dumps({"errs": errs[:3], "pageerrors": pes[:3]}, ensure_ascii=False))
        await b2.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
