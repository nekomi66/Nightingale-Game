# -*- coding: utf-8 -*-
"""S2 · 四档动效偏好（症状二：动画未预期运行 / 卡顿；症状三相关：full 覆盖力）
覆盖：默认档 / 四档切换 / localStorage 持久化（ng.motion 重载保持）/
      off 档残留动画（CSS+GSAP）/ soft 档 / 运行中切档不停循环 /
      系统 reduce + full 档下启动页被双重门禁杀掉（enterTitle 双调证据）。
用法：python3 tools/qa/qa_motion.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_motion"

JS_STATE = """() => ({
  pref: window.NGMotion && NGMotion.pref,
  reduce: window.NGMotion && NGMotion.reduce,
  soft: window.NGMotion && NGMotion.soft,
  sysReduce: window.NGMotion && NGMotion.systemReduce,
  ls: (() => { try { return localStorage.getItem('ng.motion'); } catch(e){ return 'ERR'; } })(),
  noMotion: document.documentElement.classList.contains('no-motion'),
  softMotion: document.documentElement.classList.contains('soft-motion'),
  hasGsap: document.documentElement.classList.contains('has-gsap')
})"""

JS_INFINITE = """() => {
  /* 无限 CSS 动画（按 animationName 聚合） */
  const inf = {};
  document.getAnimations().forEach(a => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
    if (t.iterations === Infinity) {
      const n = a.animationName || ('tr:' + (a.transitionProperty || '?'));
      const tg = a.effect && a.effect.target;
      const sel = tg ? (tg.id ? '#' + tg.id : (tg.className || tg.tagName)) : '?';
      const k = n + '@' + sel;
      inf[k] = (inf[k] || 0) + 1;
    }
  });
  /* GSAP 无限 tween（repeat:-1） */
  let gsapInf = 0, gsapNames = [];
  try {
    if (window.gsap) {
      gsap.globalTimeline.getChildren(true, true, false).forEach(t => {
        if (t.vars && t.vars.repeat === -1) {
          gsapInf++;
          const tg = t.targets && t.targets()[0];
          gsapNames.push((tg && (tg.id || tg.className)) ? String(tg.id || tg.className) : '?');
        }
      });
    }
  } catch (e) {}
  return { cssInfinite: inf, gsapInfinite: gsapInf, gsapNames: gsapNames };
}"""


async def set_pref_via_panel(page, pref, timeout_s=8):
    """走设置面板点 chip（真实玩家路径）：先开面板，再点档位，轮询确认生效。
    带超时自愈：面板没点开 / chip 没生效就重试，避免高负载下点击丢失造成误报。"""
    deadline = time.time() + timeout_s
    # 1) 确保设置面板已开（chip 在 DOM 里）
    while time.time() < deadline:
        if await page.evaluate(
                "() => !!document.querySelector('[data-act=\"pick-motion\"]')"):
            break
        await page.evaluate("""() => {
          const b = document.querySelector('[data-act="settings"]');
          if (b) b.click();
        }""")
        await page.wait_for_timeout(700)
    # 2) 点 chip 并轮询确认 NGMotion.pref() 生效
    while time.time() < deadline:
        await page.evaluate(
            "() => { const b=[...document.querySelectorAll('[data-act=\"pick-motion\"]')]"
            ".find(x=>x.dataset.motion==='" + pref + "'); if(b) b.click(); }")
        await page.wait_for_timeout(400)
        cur = await page.evaluate(
            "() => (window.NGMotion && NGMotion.pref) || null")
        if cur == pref:
            await page.wait_for_timeout(600)   # 等 rebuild / 类名落位
            return True
    return False


async def main():
    t0 = time.time()
    res = Result("S2 四档动效偏好")
    async with async_playwright() as p:
        # ============ A · 无系统 reduce ============
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)

        await goto_title(page, wait_ms=1200)
        # 启动页会盖住设置面板：先跳过一次（sessionStorage 打标，本后续会话不再播）
        await skip_splash(page)
        await page.wait_for_timeout(800)
        st = await page.evaluate(JS_STATE)
        res.check("S2-01", "默认档 = auto（未写过 ng.motion）",
                  st["pref"] == "auto" and st["ls"] is None and not st["noMotion"] and not st["softMotion"],
                  json.dumps(st, ensure_ascii=False))

        # 基线：auto 档下的常驻动画
        inf_auto = await page.evaluate(JS_INFINITE)
        res.info("S2-02.base", "auto 档常驻动画基线",
                 f"CSS 无限 {sum(inf_auto['cssInfinite'].values())} 条 {list(inf_auto['cssInfinite'].keys())[:6]}；GSAP 无限 {inf_auto['gsapInfinite']} 条 {inf_auto['gsapNames']}")

        # ---- 四档切换 + 持久化 ----
        for pref in ["full", "soft", "off"]:
            await set_pref_via_panel(page, pref)
            st = await page.evaluate(JS_STATE)
            ok = (st["pref"] == pref and st["ls"] == pref)
            if pref == "off":
                ok = ok and st["reduce"] and st["noMotion"] and not st["soft"]
            if pref == "soft":
                ok = ok and st["soft"] and st["softMotion"] and not st["reduce"] and not st["noMotion"]
            if pref == "full":
                ok = ok and not st["reduce"] and not st["soft"] and not st["noMotion"] and not st["softMotion"]
            res.check(f"S2-10.{pref}", f"切到 {pref}：状态/类名/localStorage 一致", ok,
                      json.dumps(st, ensure_ascii=False))
            # 重载保持
            await page.reload()
            await page.wait_for_function("() => window.NIGHTINGALE_CONFIG", timeout=15000)
            await page.wait_for_timeout(1200)
            st2 = await page.evaluate(JS_STATE)
            res.check(f"S2-11.{pref}", f"{pref} 档重载保持（localStorage ng.motion）",
                      st2["pref"] == pref and st2["ls"] == pref,
                      json.dumps(st2, ensure_ascii=False))
            # 设置面板 chip 高亮保持
            chip = await page.evaluate("""(p) => {
              const b = document.querySelector('[data-act="settings"]');
              if (b) b.click();
              return null;
            }""", pref)
            await page.wait_for_timeout(900)
            active = await page.evaluate("""() => {
              const b = [...document.querySelectorAll('[data-act="pick-motion"]')].find(x => x.classList.contains('active'));
              return b ? b.dataset.motion : null;
            }""")
            res.check(f"S2-12.{pref}", f"{pref} 档重载后面板 chip 高亮保持", active == pref,
                      f"active={active}")
            await page.keyboard.press("Escape")
            await page.wait_for_timeout(400)

        # ---- off 档（重载后生效）残留动画 ----
        await page.wait_for_timeout(1500)   # 等 .title-dock 的 CSS fadeUp（1.5s 延迟）落定
        inf_off = await page.evaluate(JS_INFINITE)
        res.info("S2-13.off", "off 档常驻动画",
                 f"CSS 无限 {sum(inf_off['cssInfinite'].values())} 条 {list(inf_off['cssInfinite'].keys())}；GSAP 无限 {inf_off['gsapInfinite']} 条")
        res.check("S2-13", "off 档无残留无限动画（等同 reduce）",
                  sum(inf_off["cssInfinite"].values()) == 0 and inf_off["gsapInfinite"] == 0,
                  f"CSS 残留 {sum(inf_off['cssInfinite'].values())} 条 {list(inf_off['cssInfinite'].keys())}；GSAP 残留 {inf_off['gsapInfinite']} 条 {inf_off['gsapNames']}")

        # off 档功能完整性：标题元素终态可见（moon/mist 设计终态 .92/.8；dock 的 CSS fadeUp 1.5s 延迟已等落定）
        # mist 的 GSAP 呼吸若未被叫停（见 BUG-MOT-02）会在 .55~.8 间漂移，
        # 单点采样会误报 —— 改采 3s 内最大值：循环被正确叫停时 opacity 恒为终态 .8，
        # 最大值同样 ≥.75；本条只判「终态可见」，循环残留由 S2-13/16/17 确定性捕获。
        async def _vis_max(seconds=3.0):
            best = {}
            t_end = time.time() + seconds
            while time.time() < t_end:
                cur = await page.evaluate("""() => {
                  const o = s => { const el = document.querySelector(s); if (!el) return null;
                    const cs = getComputedStyle(el); return { op: cs.opacity, disp: cs.display }; };
                  return { title: o('.title'), moon: o('.title-moon'), mist: o('.title-mist'),
                           menu: o('.menu'), dock: o('.title-dock'), sub: o('.subtitle') };
                }""")
                for k, v in cur.items():
                    if v and (k not in best or float(v["op"]) > float(best[k]["op"])):
                        best[k] = v
                await page.wait_for_timeout(250)
            return best
        vis = await _vis_max()
        bad = {}
        for k, v in vis.items():
            if not v: continue
            # v4.7：月盘（.title-moon）与雾带（.title-mist）改成「按氛围条件显示」的
            # 装饰 —— 五套氛围里只有「灯下」出月盘、只有「雾」出雾带，其余 display:none
            # 是正确状态。原来无条件要求 op≥.75 会逼着产品把已经删掉的装饰加回来。
            # 现在只在这两个元素确实参与显示时才要求不透明度达标，防空白的主旨不变。
            if k in ("moon", "mist"):
                if str(v.get("disp")) == "none":
                    continue
                if float(v["op"]) < 0.75: bad[k] = v
                continue
            if float(v["op"]) < 0.98: bad[k] = v
        res.check("S2-14", "off 档标题元素终态可见（title/menu/dock/sub≥.98；moon/mist 显示时≥.75）",
                  len(bad) == 0, json.dumps({"bad": bad, "all": vis}, ensure_ascii=False))

        # ---- soft 档（重载后）残留动画 ----
        await page.evaluate("() => window.NGMotion.setPref('soft')")
        await page.reload()
        await page.wait_for_function("() => window.NIGHTINGALE_CONFIG", timeout=15000)
        await page.wait_for_timeout(1500)
        inf_soft = await page.evaluate(JS_INFINITE)
        res.info("S2-15.soft", "soft 档常驻动画",
                 f"CSS 无限 {sum(inf_soft['cssInfinite'].values())} 条 {list(inf_soft['cssInfinite'].keys())}；GSAP 无限 {inf_soft['gsapInfinite']} 条 {inf_soft['gsapNames']}")
        res.check("S2-15", "soft 档无残留循环（只留一次性淡入）",
                  sum(inf_soft["cssInfinite"].values()) == 0 and inf_soft["gsapInfinite"] == 0,
                  f"CSS 残留 {list(inf_soft['cssInfinite'].keys())}；GSAP 残留 {inf_soft['gsapNames']}")

        # ---- 运行中切档：已有循环是否被叫停 ----
        # 先重载回 auto，等标题呼吸 + 背景循环都起来
        await page.evaluate("() => window.NGMotion.setPref('auto')")
        await page.reload()
        await page.wait_for_function("() => window.NIGHTINGALE_CONFIG", timeout=15000)
        await page.wait_for_timeout(2200)
        inf_run0 = await page.evaluate(JS_INFINITE)
        await page.evaluate("() => window.NGMotion.setPref('off')")
        await page.wait_for_timeout(1200)
        inf_run1 = await page.evaluate(JS_INFINITE)
        res.info("S2-16.run", "运行中 auto→off 前后常驻动画",
                 f"前：CSS {sum(inf_run0['cssInfinite'].values())} / GSAP {inf_run0['gsapInfinite']} {inf_run0['gsapNames']}；"
                 f"后：CSS {sum(inf_run1['cssInfinite'].values())} / GSAP {inf_run1['gsapInfinite']} {inf_run1['gsapNames']}")
        res.check("S2-16", "运行中切 off：已启动的循环被叫停",
                  inf_run1["gsapInfinite"] == 0 and sum(inf_run1["cssInfinite"].values()) == 0,
                  f"切换后 GSAP 仍有 {inf_run1['gsapInfinite']} 条 {inf_run1['gsapNames']}；CSS 仍有 {sum(inf_run1['cssInfinite'].values())} 条 {list(inf_run1['cssInfinite'].keys())}")

        await page.evaluate("() => window.NGMotion.setPref('auto')")
        await page.reload()
        await page.wait_for_function("() => window.NIGHTINGALE_CONFIG", timeout=15000)
        await page.wait_for_timeout(2200)
        await page.evaluate("() => window.NGMotion.setPref('soft')")
        await page.wait_for_timeout(1200)
        inf_soft2 = await page.evaluate(JS_INFINITE)
        res.check("S2-17", "运行中切 soft：已启动的循环被叫停",
                  inf_soft2["gsapInfinite"] == 0 and sum(inf_soft2["cssInfinite"].values()) == 0,
                  f"切换后 GSAP 仍有 {inf_soft2['gsapInfinite']} 条 {inf_soft2['gsapNames']}；CSS 仍有 {list(inf_soft2['cssInfinite'].keys())}")

        # ---- 切档后游戏功能不受影响（进正文） ----
        await page.evaluate("() => window.NGMotion.setPref('off')")
        ok = await enter_game(page)
        res.check("S2-18", "off 档可正常进入正文", ok)
        txt = await page.evaluate("() => (document.querySelector('.text-flow')?.innerText || '').slice(0, 40)")
        res.check("S2-19", "off 档正文有文字", len(txt.strip()) > 4, txt)
        errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
        res.check("S2-20", "A 段零 console.error", len(errs) == 0, json.dumps(errs[:3], ensure_ascii=False))
        await page.context.close()

        # ============ B · 系统 reduce + full 档 ============
        await b.close()
        b2 = await p.chromium.launch(args=LAUNCH_ARGS)
        ctx = await b2.new_context(viewport={"width": 1440, "height": 900},
                                   reduced_motion="reduce")
        page2 = await ctx.new_page()
        page2._qa_logs = []
        page2.on("console", lambda m: page2._qa_logs.append((m.type, m.text[:300])))
        page2.on("pageerror", lambda e: page2._qa_logs.append(("pageerror", str(e)[:400])))
        # 预置 full 档（模拟玩家在设置里选过「完整」）
        await page2.add_init_script("try { localStorage.setItem('ng.motion', 'full'); } catch(e) {}")
        await goto_title(page2, wait_ms=1500)

        st = await page2.evaluate(JS_STATE)
        res.check("S2-30", "系统 reduce + full 档：reduce 被覆盖为 false",
                  st["sysReduce"] is True and st["reduce"] is False and st["pref"] == "full",
                  json.dumps(st, ensure_ascii=False))

        splash_active = await page2.evaluate("() => !!(window.NGSplash && NGSplash.active())")
        splash_dom = await page2.evaluate("() => !!document.getElementById('splash')")
        res.check("S2-31", "系统 reduce + full 档：启动页应播放（full 覆盖系统偏好）",
                  splash_active or splash_dom,
                  f"NGSplash.active={splash_active}，#splash 存在={splash_dom}（splash.js 自带 reduce 门禁 + CSS media 门禁双重拦截）")

        # enterTitle 双调证据（startSplash 里 started===false 分支又调一次 enterApp）
        tl = await page2.evaluate("() => (window.NGTrace ? NGTrace.timeline() : []).filter(r => r.事件 === 'enterTitle').length")
        res.info("S2-32.trace", "系统 reduce + full 档 enterTitle 调用次数", f"{tl} 次（正常应为 1）")

        # full 档下 GSAP 动画确实在跑（标题呼吸循环）
        inf_full = await page2.evaluate(JS_INFINITE)
        res.check("S2-33", "系统 reduce + full 档：GSAP 循环动画在跑",
                  inf_full["gsapInfinite"] > 0,
                  f"GSAP 无限 {inf_full['gsapInfinite']} 条 {inf_full['gsapNames']}")

        # full 档功能：能进正文
        ok = await enter_game(page2)
        res.check("S2-34", "系统 reduce + full 档可正常进入正文", ok)
        errs = [e for e in errors_of(page2) if "ERR_FILE_NOT_FOUND" not in e[1]]
        res.check("S2-35", "B 段零 console.error", len(errs) == 0, json.dumps(errs[:3], ensure_ascii=False))
        await b2.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
