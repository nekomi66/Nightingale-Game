# -*- coding: utf-8 -*-
"""S1 · 启动页全程（症状一：白屏爆闪 / 闪屏）
覆盖：部件齐全 / 入场无纯黑首帧 / 天空层渲染 / 退场时序 / #splLight 亮度探针 /
      近白爆闪帧 / 双标题残影 / 跳过路径 / 声音开关 / 退场后无残留动画。
用法：python3 tools/qa/qa_splash.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_splash"


async def main():
    t0 = time.time()
    res = Result("S1 启动页全程")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)   # 默认 no-preference → splash 应播放

        # ---------- 冷启动 ----------
        ok = await goto_title(page, wait_ms=1200)
        res.check("S1-00", "冷启动到达标题屏", ok)

        playing = await page.evaluate("() => !!(window.NGSplash && NGSplash.active())")
        res.check("S1-01", "启动页播放中（NGSplash.active）", playing)

        # ---------- 部件清单 ----------
        parts = await page.evaluate("""() => {
          const q = s => document.querySelectorAll(s).length;
          return {
            world: q('#splWorld'), sky: q('.spl-sky'), fog: q('.spl-fog'),
            halo: q('.spl-halo'), dust: q('#splDust'), whispers: q('.spl-w'),
            veil: q('#splVeil'), titleSpans: q('#splTitle span'),
            en: q('.spl-en'), wave: q('#splWave'), tagline: q('.spl-tagline'),
            enter: q('#splEnter'), hint: q('#splHint'), lamp: q('#splLamp'),
            vignette: q('.spl-vignette'), grain: q('.spl-grain'),
            corners: q('.spl-corner'), sound: q('#splSound'),
            splLight: q('#splLight'), skyBg: getComputedStyle(document.querySelector('.spl-sky')).backgroundImage.slice(0, 60)
          };
        }""")
        for k, want in [("world",1),("sky",1),("fog",2),("halo",1),("dust",1),
                        ("whispers",14),("veil",1),("titleSpans",2),("en",1),
                        ("wave",1),("tagline",1),("enter",1),("hint",1),
                        ("lamp",1),("vignette",1),("grain",1),("corners",2),
                        ("sound",1)]:
            res.check(f"S1-02.{k}", f"部件 {k} = {want}", parts.get(k) == want,
                      f"实测 {parts.get(k)}")
        res.check("S1-02.skyBg", "天空层有渐变背景（月/雾/尘埃/光晕合成）",
                  parts.get("skyBg","").startswith("radial-gradient") or "linear-gradient" in parts.get("skyBg",""),
                  parts.get("skyBg",""))

        # ---------- 入场：定时截图 ----------
        # 400ms：不得纯黑（splSkyIn 底光 .42）；1200ms：标题应已在场；2500ms：整屏落定
        await shot(page, "s1_enter_400")
        await page.wait_for_timeout(800)
        await shot(page, "s1_enter_1200")
        await page.wait_for_timeout(1300)
        await shot(page, "s1_enter_2500")

        st400 = lum_stats(os.path.join(SHOTS, "s1_enter_400.jpg"))
        st1200 = lum_stats(os.path.join(SHOTS, "s1_enter_1200.jpg"))
        st2500 = lum_stats(os.path.join(SHOTS, "s1_enter_2500.jpg"))
        res.check("S1-03", "入场 400ms 无纯黑首帧（底光 ≥ .42）",
                  st400["mean"] > 8, fmt_stats(st400))
        res.info("S1-03.b", "1200ms / 2500ms 帧亮度", f"{fmt_stats(st1200)} | {fmt_stats(st2500)}")

        # 星尘 canvas 在绘制（arc 调用计数增长）
        n1 = await page.evaluate("() => window.__qaArc || 0")
        await page.evaluate("""() => {
          const c = document.querySelector('#splDust');
          if (c && !window.__qaArcHooked) {
            const g = c.getContext('2d'); const arc = g.arc.bind(g);
            window.__qaArc = 0; window.__qaArcHooked = true;
            g.arc = function(...a){ window.__qaArc++; return arc(...a); };
          }
        }""")
        await page.wait_for_timeout(1000)
        n2 = await page.evaluate("() => window.__qaArc || 0")
        res.check("S1-04", "星尘 canvas 在绘制（arc 计数增长）", n2 > n1 + 10,
                  f"{n1} → {n2}")

        # 提灯存在且会动（transform 变化）
        p1 = await page.evaluate("() => document.getElementById('splLamp').style.transform")
        await page.wait_for_timeout(900)
        p2 = await page.evaluate("() => document.getElementById('splLamp').style.transform")
        res.check("S1-05", "提灯 transform 在更新（自动巡游）", p1 != p2 and p1 != "",
                  f"{p1} → {p2}")

        # ---------- 声音开关 ----------
        before = await page.evaluate("() => document.getElementById('splSound').getAttribute('aria-pressed')")
        await page.click('#splSound')
        await page.wait_for_timeout(200)
        after = await page.evaluate("() => [document.getElementById('splSound').getAttribute('aria-pressed'), document.getElementById('splSoundTxt').textContent]")
        res.check("S1-06", "启动页声音开关可切", before != after[0],
                  f"{before} → {after[0]} / {after[1]}")

        # ---------- Esc 不应跳过（v3.0 设计：仅按钮/Enter/空格） ----------
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(500)
        still = await page.evaluate("() => !!(window.NGSplash && NGSplash.active())")
        res.check("S1-07", "Esc 不跳过启动页（防手滑）", still)

        # ---------- 退场：点击「推 门 而 入」 ----------
        # 时序记录：leaving/dimming/display:none/destroy 的墙钟时刻
        await page.evaluate("""() => {
          window.__qaT = {};
          const root = document.getElementById('splash');
          const t0 = performance.now();
          window.__qaT.t0 = t0;
          const obs = new MutationObserver(() => {
            const r = document.getElementById('splash');
            const now = performance.now() - t0;
            if (r) {
              if (r.classList.contains('leaving') && window.__qaT.leaving === undefined) window.__qaT.leaving = Math.round(now);
              if (r.classList.contains('dimming') && window.__qaT.dimming === undefined) window.__qaT.dimming = Math.round(now);
              if (r.style.display === 'none' && window.__qaT.none === undefined) window.__qaT.none = Math.round(now);
            } else if (window.__qaT.destroy === undefined) {
              window.__qaT.destroy = Math.round(now);
              obs.disconnect();
            }
          });
          obs.observe(document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style']});
        }""")

        # #splLight 过渡规格：轮询直到 .on 触发过渡（主线程卡顿下过渡入场极晚）
        await page.evaluate("""() => {
          window.__qaLight = 'not-found';
          const t0 = performance.now();
          const probe = () => {
            const el = document.getElementById('splLight');
            if (el) {
              const a = el.getAnimations()[0];
              if (a) {
                window.__qaLight = {
                  prop: a.transitionProperty || '?',
                  dur: a.effect && a.effect.getTiming ? a.effect.getTiming().duration : '?',
                  at: Math.round(performance.now() - t0)
                };
                clearInterval(window.__qaLightProbe);
                return;
              }
            }
            if (performance.now() - t0 > 2600) {
              clearInterval(window.__qaLightProbe);
            }
          };
          window.__qaLightProbe = setInterval(probe, 20);
        }""")

        # 合成器级逐帧捕获（CDP screencast，不受 6fps 主线程卡顿影响）
        cast = await screencast_begin(page, SHOTS, quality=68, prefix="s1_cast")
        await page.click('#splEnter')
        await page.wait_for_timeout(2500)
        frames = await screencast_end(cast)

        # 逐帧亮度统计（全屏 + #splLight 中心区）
        rows = []
        for f in frames:
            st = lum_stats(f)
            stc = lum_stats(f, box=(0.30, 0.25, 0.70, 0.72))
            rows.append({"f": os.path.basename(f), "mean": st["mean"], "max": st["max"],
                         "near": st["near_white"], "hot": st["hot"],
                         "c_mean": stc["mean"], "c_near": stc["near_white"]})
        # 退场前的基线帧（点击前的最后几帧）
        base_mean = sum(r["mean"] for r in rows[:max(1,len(rows)//4)]) / max(1, len(rows)//4)
        peak = max(rows, key=lambda r: r["mean"])
        res.info("S1-10.frames", "退场合成器逐帧（mean / near-white / hot | 中心区）",
                 " | ".join(f"{r['f'][-7:-4]}:{r['mean']:.0f}/{r['near']*100:.1f}%/ctr{r['c_mean']:.0f}" for r in rows))
        res.check("S1-10", "无近白爆闪帧（全屏 near-white < 5%）",
                  all(r["near"] < 0.05 for r in rows),
                  f"最坏帧 {peak['f']} near-white={peak['near']*100:.2f}%（基线 mean={base_mean:.1f}，峰值 mean={peak['mean']:.1f}）")
        res.check("S1-11", "无纯白爆闪帧（全屏 hot < 1%）",
                  all(r["hot"] < 0.01 for r in rows),
                  f"最坏帧 hot={max(r['hot'] for r in rows)*100:.2f}%")
        res.check("S1-11.b", "暖光确实播放（峰值帧 mean > 基线 ×1.4）",
                  peak["mean"] > base_mean * 1.4,
                  f"峰值 {peak['f']} mean={peak['mean']:.1f} vs 基线 {base_mean:.1f}；中心区 near-white 峰值 {max(r['c_near'] for r in rows)*100:.2f}%（局部暖光，非全屏白）")
        # 证据帧：前 / 峰值 / 后 各存一张
        import shutil
        for tag, r in [("before", rows[0]), ("peak", peak), ("after", rows[-1])]:
            shutil.copy(os.path.join(SHOTS, r["f"]), os.path.join(SHOTS, f"s1_exit_{tag}.jpg"))
        light_info = await page.evaluate("() => window.__qaLight")
        dur_ms = None
        try: dur_ms = float(str(light_info.get("dur")).replace("ms", "")) if isinstance(light_info, dict) else None
        except Exception: dur_ms = None
        res.check("S1-12", "#splLight 过渡规格正确（opacity ≈.26s）",
                  isinstance(light_info, dict) and light_info.get("prop") == "opacity"
                  and dur_ms is not None and abs(dur_ms - 260) < 80,
                  f"实测 {light_info}")

        # ---------- 时序校验（墙钟，低帧率放宽） ----------
        await page.wait_for_timeout(900)
        tl = await page.evaluate("() => window.__qaT || {}")
        res.check("S1-13", "退场时序 leaving≈300ms", abs((tl.get("leaving") or -999) - 300) <= 260,
                  f"leaving @ {tl.get('leaving')}ms")
        res.check("S1-14", "退场时序 dimming≈400ms", abs((tl.get("dimming") or -999) - 400) <= 300,
                  f"dimming @ {tl.get('dimming')}ms")
        res.check("S1-15", "退场时序 display:none≈1000ms", abs((tl.get("none") or -999) - 1000) <= 500,
                  f"none @ {tl.get('none')}ms")
        res.check("S1-16", "退场时序 destroy≈1800ms", abs((tl.get("destroy") or -999) - 1800) <= 700,
                  f"destroy @ {tl.get('destroy')}ms")

        # ---------- 无双标题残影 ----------
        await page.wait_for_timeout(600)
        await shot(page, "s1_after_exit")
        after_state = await page.evaluate("""() => ({
          splash: !!document.getElementById('splash'),
          light: !!document.getElementById('splLight'),
          titleVisible: !!document.querySelector('.title'),
          splashHold: document.documentElement.classList.contains('splash-hold'),
          anims: document.getAnimations().length
        })""")
        res.check("S1-17", "退场后 splash/splLight 均摘除", not after_state["splash"] and not after_state["light"],
                  json.dumps(after_state, ensure_ascii=False))
        res.check("S1-18", "退场后 splash-hold 已摘除", not after_state["splashHold"])
        # 标题屏合法的常驻动画只有 .title-mote 浮尘（设计如此，css/title.css）
        anim_list = await page.evaluate("""() => document.getAnimations().map(a => ({
          n: a.animationName || ('tr:' + (a.transitionProperty||'?')),
          t: a.effect && a.effect.target ? (a.effect.target.id || a.effect.target.className || a.effect.target.tagName) : '?',
          i: a.effect && a.effect.getTiming ? a.effect.getTiming().iterations : 1
        }))""")
        bad = [a for a in anim_list if ("spl" in str(a["t"]).lower() or "splash" in str(a["t"]).lower())]
        res.check("S1-19", "退场后无 splash 残留动画", len(bad) == 0,
                  f"残留 {len(bad)} 条；标题屏常驻动画 {len(anim_list)} 条（.title-mote 浮尘为设计内）")
        res.check("S1-20", "退场后主标题在场", after_state["titleVisible"])

        # ---------- 控制台（404 白名单：设计内序号续探） ----------
        errs = errors_of(page)
        real_errs = [e for e in errs if "ERR_FILE_NOT_FOUND" not in e[1]]
        res.check("S1-21", "全程零 console.error（排除白名单 404）", len(real_errs) == 0,
                  json.dumps(real_errs[:3], ensure_ascii=False))
        f404 = [u for u, _ in failed_reqs_of(page) if "ERR_FILE_NOT_FOUND" in str(_)]
        unexpected = [u for u in f404 if not any(k in u for k in KNOWN_404)]
        res.check("S1-21.b", "404 全部命中白名单（story6/7·stoy4/5；storymusic_main 已有文件，不再豁免）",
                  len(unexpected) == 0, f"白名单外 404：{unexpected}")
        pes = pageerrors_of(page)
        res.check("S1-22", "全程零 pageerror", len(pes) == 0, json.dumps(pes[:3], ensure_ascii=False))

        await b.close()
    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
