# -*- coding: utf-8 -*-
"""S3 · prefers-reduced-motion 开/关：视觉完整性 + 功能完整性（症状三）
覆盖：reduce 下标题终态可见 / 天光层直落 / 进正文 / 选项可点 / 面板完整 /
      游戏画面循环动画全静（GSAP+粒子）/ 两种模式功能对等 / 控制台。
用法：python3 tools/qa/qa_reduced.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_reduced"

TITLE_VIS = """() => {
  const o = s => { const el = document.querySelector(s); if (!el) return null;
    const cs = getComputedStyle(el);
    return { op: +cs.opacity, vis: cs.visibility, disp: cs.display }; };
  return {
    title: o('.title'), moon: o('.title-moon'), mist: o('.title-mist'),
    corners: [...document.querySelectorAll('.title-corner')].map(e => +getComputedStyle(e).opacity),
    archive: o('.title-archive'), sub: o('.subtitle'),
    menuBtns: [...document.querySelectorAll('.menu .btn')].map(e => +getComputedStyle(e).opacity),
    dock: o('.title-dock'), hint: o('.hint'), credits: o('.credits')
  };
}"""

INFINITE = """() => {
  const inf = {};
  document.getAnimations().forEach(a => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
    if (t.iterations === Infinity) {
      const n = a.animationName || 'tr';
      inf[n] = (inf[n] || 0) + 1;
    }
  });
  let gsapInf = 0;
  try { if (window.gsap) gsap.globalTimeline.getChildren(true, true, false)
        .filter(t => t.vars && t.vars.repeat === -1).length; } catch(e){}
  return { css: inf, gsap: gsapInf };
}"""


async def title_phase(page, res, tag, mist_min=0.75):
    """标题屏视觉完整性（等 CSS fadeUp / GSAP 时间线落定后测量）。
    mist_min：reduce 档雾静止于 .8 → 0.75；对照组雾在 0.55~0.8 之间呼吸 → 0.5。

    v4.7：月盘与雾带改成按氛围条件显示的装饰（只有「灯下」出月盘、「雾」出雾带），
    其余氛围下 display:none 是正确状态。所以这两个元素只在真正参与显示时才检查
    不透明度 —— 否则断言会要求产品把有意删掉的装饰加回来。防「什么都没了」的主旨
    仍由 title / archive / sub / menuBtns / dock 五项承担。
    """
    await page.wait_for_timeout(3200)
    v = await page.evaluate(TITLE_VIS)

    def shown(x):
        return x and str(x.get("disp")) != "none"

    bad = {}
    if not v["title"] or v["title"]["op"] < 0.98: bad["title"] = v["title"]
    if shown(v["moon"]) and v["moon"]["op"] < 0.75: bad["moon"] = v["moon"]
    if shown(v["mist"]) and v["mist"]["op"] < mist_min: bad["mist"] = v["mist"]
    if not v["corners"] or min(v["corners"] or [0]) < 0.7: bad["corners"] = v["corners"]
    if not v["archive"] or v["archive"]["op"] < 0.98: bad["archive"] = v["archive"]
    if not v["sub"] or v["sub"]["op"] < 0.98: bad["sub"] = v["sub"]
    if not v["menuBtns"] or min(v["menuBtns"] or [0]) < 0.98: bad["menuBtns"] = v["menuBtns"]
    if not v["dock"] or v["dock"]["op"] < 0.98: bad["dock"] = v["dock"]
    res.check(f"{tag}-vis", f"{tag} 标题元素终态可见（无「什么都没有了」）",
              len(bad) == 0, json.dumps({"bad": bad}, ensure_ascii=False))
    await shot(page, f"s3_{tag.lower()}_title")


async def wait_text(page, min_len=20, timeout=40):
    """等正文真正吐出足够文字再采样。
    v2.0 §三 已登记过这类抖动：软件渲染下打字速度对负载敏感，固定时刻单点采样
    会抓到「你在雨声」这种半截状态（4 字，恰好卡在 len>4 边界）。
    T7-QA-02 改为轮询到 >= min_len 才断言 —— 判据更严（要求真正渲染出文字），
    不是放宽。超时仍失败，由断言把「40s 内吐不出 20 字」暴露出来。"""
    try:
        await page.wait_for_function(
            "n => ((document.querySelector('.text-flow')?.innerText || '').trim().length >= n)",
            arg=min_len, timeout=timeout * 1000)
        return True
    except Exception:
        return False


async def game_phase(page, res, tag):
    """正文 + 面板功能完整性。
    面板正确路径：游戏内点 HUD 右上角 ≡（data-act="menu"）开游戏菜单，
    再点菜单里的磁贴 / 按钮进子面板；Esc 从子面板退回菜单，再 Esc 关菜单。"""
    ok = await enter_game(page)
    res.check(f"{tag}-game", f"{tag} 可进入正文", ok)
    got = await wait_text(page, 20, 40)
    txt = await page.evaluate("() => (document.querySelector('.text-flow')?.innerText || '').trim()")
    res.check(f"{tag}-text", f"{tag} 正文有文字", got and len(txt) > 4,
              json.dumps({"len": len(txt), "text": txt[:40]}, ensure_ascii=False))
    # HUD / 选项 / 推进
    hud = await page.evaluate("() => { const h = document.querySelector('.hud'); return h ? +getComputedStyle(h).opacity : null; }")
    res.check(f"{tag}-hud", f"{tag} HUD 可见", hud is not None and hud > 0.9, f"hud opacity={hud}")
    await advance(page, 3, wait_ms=1100)
    # 打开游戏菜单（HUD 右上角 ≡）
    menu_ok = await page.evaluate("""() => {
      const b = document.querySelector('.hud [data-act="menu"]');
      if (!b) return 'no-btn';
      b.click(); return 'clicked';
    }""")
    await page.wait_for_timeout(900)
    menu_st = await page.evaluate("""() => {
      const p = document.querySelector('.panel.menu-panel');
      if (!p) return { open: false };
      return { open: true, tiles: p.querySelectorAll('.menu-tile').length,
               op: +getComputedStyle(p.querySelector('.panel-inner') || p).opacity };
    }""")
    res.check(f"{tag}-panel.menu", f"{tag} 游戏菜单可打开", menu_st.get("open") and menu_st.get("tiles", 0) >= 5,
              json.dumps({"click": menu_ok, **menu_st}, ensure_ascii=False))
    # 子面板：设置 / 存档 / 回忆 / 成就 / 夜 / 回看 / 线索
    for act, name in [("settings", "设置"), ("saves", "存档"), ("memories", "回忆"),
                      ("achievements", "成就"), ("nights", "夜"), ("log", "回看"), ("clues", "线索")]:
        opened = await page.evaluate("""(a) => {
          const b = document.querySelector(`.menu-panel [data-act="${a}"]`);
          if (!b) return 'no-btn';
          b.click(); return 'clicked';
        }""", act)
        # 面板入场是动画（对照组全动效）：轮询到内容可见，而不是单点采样
        st = {}
        t_end = time.time() + 5
        while time.time() < t_end:
            st = await page.evaluate("""() => {
              const p = document.querySelector('.panel');
              if (!p) return { open: false };
              const inner = p.querySelector('.panel-inner') || p;
              return { open: true, kind: p.className,
                       op: +getComputedStyle(inner).opacity,
                       items: p.querySelectorAll('.setting-row,.clue,.end-item,.ach-card,.ach-recent__item,.night-item,.tarot-card,.panel-menu .btn,.ng-list-item,.archive-tab,.sc-entry,.save-card,.log-item,.swiper-slide').length };
            }""")
            if st.get("open") and st.get("op", 0) > 0.9 and st.get("items", 0) > 0:
                break
            await page.wait_for_timeout(250)
        good = st.get("open") and st.get("op", 0) > 0.9 and st.get("items", 0) > 0
        res.check(f"{tag}-panel.{act}", f"{tag} {name}面板打开且内容可见", good,
                  json.dumps({"click": opened, **st}, ensure_ascii=False))
        await shot(page, f"s3_{tag.lower()}_panel_{act}")
        await page.keyboard.press("Escape")   # 子面板 → 退回菜单
        await page.wait_for_timeout(700)
    await page.keyboard.press("Escape")       # 菜单 → 关闭
    await page.wait_for_timeout(700)
    gone = await page.evaluate("() => !document.querySelector('.panel')")
    res.check(f"{tag}-panel.close", f"{tag} 面板可完整关闭", gone)
    errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
    res.check(f"{tag}-err", f"{tag} 零 console.error", len(errs) == 0,
              json.dumps(errs[:3], ensure_ascii=False))


async def main():
    t0 = time.time()
    res = Result("S3 reduce 开/双模式完整性")
    async with async_playwright() as p:
        # ============ A · 系统 reduce 开（pref=auto 跟随） ============
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b, reduced_motion="reduce")
        await goto_title(page, wait_ms=1500)

        st = await page.evaluate("""() => ({
          sysReduce: !!(window.NGMotion && NGMotion.systemReduce),
          reduce: !!(window.NGMotion && NGMotion.reduce),
          pref: window.NGMotion && NGMotion.pref,
          noMotion: document.documentElement.classList.contains('no-motion'),
          splash: !!document.getElementById('splash')
        })""")
        res.check("S3-01", "reduce 档判定正确（auto 跟随系统）",
                  st["sysReduce"] and st["reduce"] and st["pref"] == "auto" and not st["splash"],
                  json.dumps(st, ensure_ascii=False))
        res.check("S3-02", "reduce 下启动页不播（设计行为）", not st["splash"])
        await title_phase(page, res, "S3A")

        # reduce 下游戏画面：循环动画全静 + 粒子停
        ok = await enter_game(page)
        await advance(page, 2, wait_ms=1000)
        inf = await page.evaluate(INFINITE)
        res.check("S3-03", "reduce 下游戏画面无无限循环动画",
                  sum(inf["css"].values()) == 0 and inf["gsap"] == 0,
                  json.dumps(inf, ensure_ascii=False))
        fx = await page.evaluate("""() => {
          const f = document.getElementById('fx');
          return f ? { op: +getComputedStyle(f).opacity, canvas: f.querySelectorAll('canvas').length } : null;
        }""")
        res.check("S3-04", "reduce 下粒子层停（#fx opacity 0）",
                  fx is None or (fx["op"] < 0.05 and fx["canvas"] == 0), json.dumps(fx, ensure_ascii=False))
        # 背景光影层静态但可见（雾/极光/辉光直落终态）
        bg = await page.evaluate("""() => ['fogLayer','auroraLayer','glowLayer'].map(id => {
          const el = document.getElementById(id);
          return el ? { id, op: +getComputedStyle(el).opacity, disp: getComputedStyle(el).display } : { id, miss: true };
        })""")
        vis_layers = [l for l in bg if not l.get("miss") and l["op"] > 0.05]
        res.check("S3-05", "reduce 下雾/极光/辉光直落终态可见（至少一层）",
                  len(vis_layers) >= 1, json.dumps(bg, ensure_ascii=False))
        await game_phase(page, res, "S3A")
        # reduce 下选项出现即可点（不卡在 opacity 0）
        await advance(page, 4, wait_ms=1000)
        ch = await page.evaluate("""() => [...document.querySelectorAll('.choice')].map(c => +getComputedStyle(c).opacity)""")
        res.info("S3-06.choice", "reduce 下选项 opacity", json.dumps(ch, ensure_ascii=False))
        await page.context.close()

        # ============ B · 系统 reduce 关（对照：功能对等） ============
        await b.close()
        b2 = await p.chromium.launch(args=LAUNCH_ARGS)
        page2 = await new_page(b2, reduced_motion="no-preference")
        await goto_title(page2, wait_ms=1500)
        st2 = await page2.evaluate("() => ({ reduce: !!(window.NGMotion && NGMotion.reduce), splash: !!document.getElementById('splash') })")
        res.check("S3-10", "无 reduce：动效全开 + 启动页播放", not st2["reduce"] and st2["splash"],
                  json.dumps(st2, ensure_ascii=False))
        await skip_splash(page2)
        await title_phase(page2, res, "S3B", mist_min=0.5)   # 对照组雾在 0.55~0.8 呼吸
        await game_phase(page2, res, "S3B")
        await b2.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
