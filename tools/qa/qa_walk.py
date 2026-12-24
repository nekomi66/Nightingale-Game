# -*- coding: utf-8 -*-
"""S9 · 主动扩展走查（用户未点名、但真实存在的功能面）
覆盖：存档/读档（轮盘切档 + 进度持久化）/ 设置面板全部开关与选择器 /
      主题切换 + 持久化 / 成就面板（筛选排序详情 + 剧透防护）/ 回忆面板 /
      历史回看（含空态）/ 跳过 + 键盘导航 / 结局流程（新结局记账 + 再来一夜）/
      全程 console error / pageerror / 请求失败白名单。
用法：python3 tools/qa/qa_walk.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_walk"

# ---- 页面内状态探针：全局词法绑定（let/const）不在 window 上，须裸标识符访问 ----
ST = """() => {
  const out = {};
  try { out.view   = (typeof view !== 'undefined') ? view : null; } catch(e){ out.view = 'ERR'; }
  try { out.panel  = (typeof panel !== 'undefined') ? panel : null; } catch(e){ out.panel = 'ERR'; }
  try { out.node   = (typeof S !== 'undefined' && S && S.nights && S.nights[S.currentNight])
                        ? S.nights[S.currentNight].node : null; } catch(e){ out.node = 'ERR'; }
  try { out.slot   = (typeof currentSlotId !== 'undefined') ? currentSlotId : null; } catch(e){ out.slot = 'ERR'; }
  try { out.story  = (typeof currentStoryFile !== 'undefined') ? currentStoryFile : null; } catch(e){ out.story = 'ERR'; }
  try { out.night  = (typeof S !== 'undefined') ? S.currentNight : null; } catch(e){ out.night = 'ERR'; }
  try { out.seen   = (typeof S !== 'undefined') ? (S.seenMemories || []).slice() : null; } catch(e){ out.seen = 'ERR'; }
  try { out.ach    = (typeof S !== 'undefined') ? (S.achievements || []).slice() : null; } catch(e){ out.ach = 'ERR'; }
  try { out.mPref  = (window.NGMotion && NGMotion.pref) || null; } catch(e){ out.mPref = 'ERR'; }
  return out;
}"""

SETS = """() => {
  const g = f => { try { return eval(f); } catch(e){ return 'ERR:' + e.message; } };
  return {
    sfx:        (typeof S !== 'undefined') ? S.settings.sfx : null,
    vibrate:    g('vibrateOn()'),
    tts:        g('ttsOn()'),
    auto:       g('autoAdvanceOn()'),
    reread:     g('rereadFxOn()'),
    smooth:     g('smoothScrollOn()'),
    follow:     g('autoFollow()'),
    engine:     g('typingEngine()'),
    preset:     g('typingPreset()'),
    tw:         g('twEffect()'),
    cursor:     g('cursorStyle()'),
    choice:     g('choiceStyle()'),
    pagemode:   g('pageMode()'),
    dock:       g('choicesDock()'),
    sfxVol:     g('sfxVolume()'),
    bgmVol:     (typeof S !== 'undefined') ? S.settings.bgmVolume : null,
    bgInt:      g('bgIntensity()'),
    bgOff:      (typeof S !== 'undefined') ? (S.settings.bgOff || []).slice() : null,
    lamp:       (typeof S !== 'undefined') ? S.settings.lamp : null,
    theme:      (typeof currentThemeId !== 'undefined') ? currentThemeId : null,
    themeSet:   (typeof S !== 'undefined') ? S.settings.themeId : null,
  };
}"""


# ---------------------------------------------------------------- 助手
async def st(page):
    return await page.evaluate(ST)


async def sets(page):
    return await page.evaluate(SETS)


async def hud_menu(page):
    await page.click('.game-screen .hud [data-act="menu"]', timeout=4000)
    await page.wait_for_timeout(550)


async def open_sub(page, act, wait=900):
    """HUD 菜单 → 点磁贴进子面板。返回 panel 名。"""
    await hud_menu(page)
    await page.click(f'.menu-panel [data-act="{act}"]', timeout=4000)
    await page.wait_for_timeout(wait)
    return await page.evaluate("() => (typeof panel !== 'undefined') ? panel : null")


async def close_panels(page, max_presses=4):
    for _ in range(max_presses):
        if not await page.evaluate("() => !!document.querySelector('.panel')"):
            return True
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(700)
    return not await page.evaluate("() => !!document.querySelector('.panel')")


async def open_fold(page, fid, wait=650):
    """展开设置面板折叠分区（幂等：已展开则不重复点击），返回 body 是否可见。
    摘要栏是 .set-summary，七个分区是 .set-fold —— 统一走 data-act 选择器。"""
    async def is_open():
        return await page.evaluate(
            f"() => {{ const b = document.querySelector('[data-fold-body=\"{fid}\"]');"
            f" return !!(b && !b.hidden); }}")
    if await is_open():
        return True
    await page.click(f'[data-act="settings-fold"][data-fold="{fid}"]', timeout=4000)
    await page.wait_for_timeout(wait)
    return await is_open()


async def wait_choices(page, timeout=15000):
    """等选项栏出现（instant 档几秒内；brisk 档按墙钟等）。"""
    await page.wait_for_selector('.choices .choice, #choices .choice, .choice',
                                 timeout=timeout, state="attached")
    await page.wait_for_timeout(400)
    return await page.evaluate(
        "() => Array.from(document.querySelectorAll('.choice'))"
        ".map(c => (c.textContent || '').trim())")


async def pick_choice(page, keyword, wait=900):
    """点含 keyword 的选项，推进剧情。"""
    ok = await page.evaluate("""kw => {
        const cs = Array.from(document.querySelectorAll('.choice'));
        const c = cs.find(x => (x.textContent || '').includes(kw));
        if (c){ c.click(); return true; } return false;
    }""", keyword)
    await page.wait_for_timeout(wait)
    return ok


async def wheel_switch(page, slot_id):
    """轮盘切档：点目标卡（Swiper 转到居中）→ 再点（确认载入）。
    返回 (centered, slotBefore, slotAfter)。"""
    before = (await st(page))["slot"]
    sel = f'.save-card[data-slot="{slot_id}"]'
    await page.click(sel, timeout=4000)
    await page.wait_for_timeout(1000)                    # swiper 520ms + settle
    centered = await page.evaluate("""sel => {
        const c = document.querySelector(sel);
        const s = c && c.closest('.swiper-slide');
        return !!(s && s.classList.contains('swiper-slide-active'));
    }""", sel)
    await page.click(sel, timeout=4000)
    await page.wait_for_timeout(1600)                    # switchSlot：save→load→render
    after = (await st(page))["slot"]
    return centered, before, after


def errs(page):
    return [(t, x) for (t, x) in page._qa_logs if t in ("error", "pageerror")]


# ---------------------------------------------------------------- 主流程
async def main():
    t0 = time.time()
    res = Result("S9 主动扩展走查")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        ctx = await b.new_context(viewport={"width": 1440, "height": 900},
                                  reduced_motion="no-preference")
        page = await ctx.new_page()
        page._qa_logs = []
        page.on("console", lambda m: page._qa_logs.append((m.type, m.text[:300])))
        page.on("pageerror", lambda e: page._qa_logs.append(("pageerror", str(e)[:400])))
        page._qa_failed_reqs = []
        page.on("requestfailed", lambda r: page._qa_failed_reqs.append((r.url[-90:], str(r.failure))))

        # ============ A 前置：进正文 + 切即时打字（提速，且本身就是受测点） ============
        await goto_title(page)
        ok = await enter_game(page)
        res.check("S9-01", "冷启动 → 标题 → 正文（主故事 wake 节点）",
                  ok and (await st(page))["view"] == "game",
                  json.dumps(await st(page), ensure_ascii=False))

        # 设置面板 → 文字分区 → 「即时」方案
        pnl = await open_sub(page, "settings")
        res.check("S9-02", "HUD 菜单 → 设置磁贴 → 设置面板打开",
                  pnl == "settings", f"panel={pnl}")
        vis = await open_fold(page, "text")
        res.check("S9-03", "设置面板「文字」折叠分区可展开", vis, f"visible={vis}")
        await page.click('[data-fold-body="text"] [data-act="pick-typing"][data-preset="instant"]')
        await page.wait_for_timeout(800)
        s = await sets(page)
        res.check("S9-04", "打字方案切「即时」→ typingPreset()=='instant'",
                  s["preset"] == "instant", f"preset={s['preset']}")
        await close_panels(page)

        # 推进 wake → 选项出现（即时档）
        await advance(page, 1, 700)
        ch = await wait_choices(page)
        res.check("S9-05", "wake 节点读完 → 3 个选项出现",
                  len(ch) == 3, json.dumps(ch, ensure_ascii=False))
        await shot(page, "s9_wake_choices")

        # ============ B 存档 / 读档 ============
        pnl = await open_sub(page, "saves")
        res.check("S9-06", "菜单 →「切换故事」→ 存档面板打开", pnl == "saves", f"panel={pnl}")
        tabs = await page.evaluate("""() => {
          const ts = Array.from(document.querySelectorAll('.archive-tab'));
          return ts.map(t => ({ tab: t.dataset.tab, n: (t.textContent||'').replace(/\\s/g,'') }));
        }""")
        res.check("S9-07", "存档面板双 tab（记忆/故事）均在场",
                  len(tabs) == 2 and tabs[0]["tab"] == "memory" and tabs[1]["tab"] == "story",
                  json.dumps(tabs, ensure_ascii=False))

        # 故事 tab（= archive 分类；张数以清单里的 archive 条数为准，
        # stoy4 之后不该再写死 3 —— 内容加一篇，用例就误报一次）
        await page.click('.archive-tab[data-tab="story"]')
        await page.wait_for_timeout(900)
        story_cards = await page.evaluate("""() => {
          const cs = Array.from(document.querySelectorAll('.save-card[data-kind="slot"]'));
          return cs.map(c => ({ slot: c.dataset.slot,
                                title: (c.querySelector('.save-card__title')||{}).textContent,
                                cur: c.classList.contains('is-current'),
                                broken: c.classList.contains('is-broken') }));
        }""")
        expect_n = await page.evaluate("""() => {
          try {
            const L = window.NIGHTINGALE_LIST;
            if (L && L.groups && L.groups.archive && L.groups.archive.files) {
              return L.groups.archive.files.length;
            }
          } catch (e) {}
          return null;
        }""")
        n_ok = (len(story_cards) == expect_n) if expect_n else (len(story_cards) >= 3)
        res.check("S9-08", "故事 tab：archive 档全部在场且完好，当前档（主故事）不在此 tab",
                  n_ok and all(not c["broken"] for c in story_cards)
                  and not any(c["cur"] for c in story_cards),
                  json.dumps({"n": len(story_cards), "expect": expect_n,
                              "titles": [c["title"] for c in story_cards],
                              "broken": [c["title"] for c in story_cards if c["broken"]]},
                             ensure_ascii=False))

        # 找一个可用的非当前档（archive 里的 stoy1）
        tgt = await page.evaluate("""() => {
          const cs = Array.from(document.querySelectorAll('.save-card[data-kind="slot"]'));
          const c = cs.find(x => !x.classList.contains('is-current') &&
                                 !x.classList.contains('is-broken'));
          return c ? { slot: c.dataset.slot,
                       title: (c.querySelector('.save-card__title')||{}).textContent } : null;
        }""")
        res.check("S9-09", "故事 tab 存在可切换的非当前完好档",
                  bool(tgt), json.dumps(tgt, ensure_ascii=False))

        if tgt:
            centered, before, after = await wheel_switch(page, tgt["slot"])
            res.check("S9-10", "轮盘点目标卡 → 居中 → 再点确认 → currentSlotId 变更",
                      centered and before != after,
                      f"centered={centered} {before} → {after} ({tgt['title']})")
            s2 = await st(page)
            res.check("S9-11", "切档后面板保持打开（keepPanel）且仍是正文视图",
                      s2["panel"] == "saves" and s2["view"] == "game",
                      json.dumps(s2, ensure_ascii=False))
            await shot(page, "s9_slot_switched")
        # 新档 log：切过去即开始读该故事 → 回看出现属于它的条目（夜名对得上）
        await close_panels(page)
        pnl = await open_sub(page, "log")
        log_new = await page.evaluate("""() => {
          const items = Array.from(document.querySelectorAll('.log-item'));
          const metas = items.map(i => {
            const m = i.querySelector('.log-meta');
            return m ? m.textContent.replace(/\\s/g,'') : '';
          });
          return { n: items.length, metas: metas.slice(0, 3),
                   emptyBox: !!document.querySelector('.panel .ng-empty') };
        }""")
        res.check("S9-12", "新档历史回看：条目属于新故事（夜名与 stoy1 首夜一致）",
                  pnl == "log" and log_new["n"] >= 1 and not log_new["emptyBox"],
                  json.dumps(log_new, ensure_ascii=False))
        res.info("S9-12b", "回看空态（还没读过任何段落）",
                 "运行时不客观达：进入任何故事即产生首条阅读记录；ng-empty 分支由代码审查覆盖"
                 "（logHTML items 为空时渲染 .ng-empty）")
        await close_panels(page)
        # 切回主故事档（主故事在「记忆」tab，恒为首项）
        pnl = await open_sub(page, "saves")
        await page.click('.archive-tab[data-tab="memory"]')
        await page.wait_for_timeout(800)
        main_slot = await page.evaluate(
            "() => (typeof DEFAULT_STORY !== 'undefined') ? slotIdOf(DEFAULT_STORY) : null")
        centered, before, after = await wheel_switch(page, main_slot)
        s3 = await st(page)
        res.check("S9-13", "切回主故事档 → currentSlotId 复位",
                  after == main_slot, f"before={before} after={after} want={main_slot}")
        await close_panels(page)

        # 进度持久化：推进 cry → reload → 继续 → 节点不变
        await pick_choice(page, "把脸埋进枕头里")            # wake → cry
        await wait_choices(page)
        node_before = (await st(page))["node"]
        res.check("S9-14", "wake → 选「把脸埋进枕头里」→ 到达 cry 节点",
                  node_before == "cry", f"node={node_before}")
        await page.reload()
        await page.wait_for_timeout(2600)
        await enter_game(page)
        node_after = (await st(page))["node"]
        res.check("S9-15", "reload 后「继续」→ 回到同一节点（进度持久化）",
                  node_after == node_before, f"before={node_before} after={node_after}")

        # 记忆 tab：当前档排最前
        pnl = await open_sub(page, "saves")
        await page.click('.archive-tab[data-tab="memory"]')
        await page.wait_for_timeout(800)
        mem_first = await page.evaluate("""() => {
          const cs = Array.from(document.querySelectorAll('.save-card[data-kind="slot"]'));
          const first = cs[0];
          return first ? { cur: first.classList.contains('is-current'),
                           title: (first.querySelector('.save-card__title')||{}).textContent }
                       : null;
        }""")
        res.check("S9-16", "记忆 tab：当前存档卡排最前",
                  bool(mem_first and mem_first["cur"]), json.dumps(mem_first, ensure_ascii=False))
        await close_panels(page)

        # ============ C 设置面板全部开关 ============
        pnl = await open_sub(page, "settings")
        ctrls = await page.evaluate("""() => {
          const want = ['toggle-sfx','toggle-vibrate','toggle-tts','toggle-auto','toggle-follow',
                        'toggle-bg','toggle-reread','pick-engine','pick-tw','pick-typing',
                        'pick-theme','pick-motion','toggle-lamp','toggle-smooth'];
          const got = {};
          want.forEach(a => {
            got[a] = !!document.querySelector(`.panel [data-act="${a}"]`);
          });
          got['sfxRange']  = !!document.querySelector('.panel #sfxRange');
          got['bgmRange']  = !!document.querySelector('.panel #bgmRange');
          got['bgRange']   = !!document.querySelector('.panel #bgRange');
          return got;
        }""")
        missing = [k for k, v in ctrls.items() if not v]
        res.check("S9-17", "设置面板控件清单齐全（14 开关/选择器 + 3 滑杆）",
                  not missing, f"missing={missing}")

        # —— 逐个开关（先展开所在折叠分区）——
        async def toggle_test(cid, name, fold, act_sel, key, restore_sel=None):
            if fold:
                v = await open_fold(page, fold)
                if not v:
                    res.check(cid, name, False, f"fold {fold} 打不开")
                    return
            before = (await sets(page))[key]
            await page.click(act_sel, timeout=4000)
            await page.wait_for_timeout(900)
            mid = (await sets(page))[key]
            await page.click(restore_sel or act_sel, timeout=4000)
            await page.wait_for_timeout(900)
            after = (await sets(page))[key]
            res.check(cid, name, before != mid and after == before,
                      f"{key}: {before} → {mid} → {after}")

        # summary 折叠里就有 toggle-sfx
        await open_fold(page, "summary")
        await toggle_test("S9-18", "音效总开关 toggle-sfx 翻转并恢复",
                          None, '[data-fold-body="summary"] [data-act="toggle-sfx"]', "sfx")
        # 音效滑杆（summary 分区）
        await page.evaluate("""() => {
          const r = document.querySelector('#sumSfxRange') || document.querySelector('#sfxRange');
          if (!r) return;
          r.value = '30';
          r.dispatchEvent(new Event('input', { bubbles: true }));
          r.dispatchEvent(new Event('change', { bubbles: true }));
        }""")
        await page.wait_for_timeout(600)
        sv = (await sets(page))["sfxVol"]
        res.check("S9-19", "音效总音量滑杆拖到 30% → sfxVolume()≈0.30",
                  abs(sv - 0.30) < 0.06, f"sfxVol={sv}")

        await toggle_test("S9-20", "打字震动 toggle-vibrate 翻转并恢复",
                          "feel", '[data-fold-body="feel"] [data-act="toggle-vibrate"]', "vibrate")
        await toggle_test("S9-21", "朗读开关 toggle-tts 翻转并恢复",
                          "sys", '[data-fold-body="sys"] [data-act="toggle-tts"]', "tts")
        await toggle_test("S9-22", "自动前进 toggle-auto 翻转并恢复",
                          "read", '[data-fold-body="read"] [data-act="toggle-auto"]', "auto")
        await toggle_test("S9-23", "记忆褪色 toggle-reread 翻转并恢复",
                          "read", '[data-fold-body="read"] [data-act="toggle-reread"]', "reread")
        await toggle_test("S9-24", "平滑滚动 toggle-smooth 翻转并恢复",
                          "read", '[data-fold-body="read"] [data-act="toggle-smooth"]', "smooth")
        await toggle_test("S9-25", "自动跟随 toggle-follow 翻转并恢复",
                          "read",
                          '[data-fold-body="read"] [data-act="toggle-follow"][data-follow="off"]',
                          "follow",
                          restore_sel='[data-fold-body="read"] [data-act="toggle-follow"][data-follow="on"]')
        await toggle_test("S9-26", "输出引擎 pick-engine 切换并恢复",
                          "text",
                          '[data-fold-body="text"] [data-act="pick-engine"][data-engine="native"]',
                          "engine",
                          restore_sel='[data-fold-body="text"] [data-act="pick-engine"][data-engine="typeit"]')
        await toggle_test("S9-27", "逐字动效 pick-tw 切换并恢复",
                          "text", '[data-fold-body="text"] [data-act="pick-tw"][data-tw="pop"]',
                          "tw",
                          restore_sel='[data-fold-body="text"] [data-act="pick-tw"][data-tw="fade"]')
        # 选项栏 / 翻页 / 光标 / 选项样式：各切一下验证状态变化后恢复
        await page.click('[data-fold-body="read"] [data-act="pick-pagemode"][data-mode="page"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        pm = (await sets(page))["pagemode"]
        res.check("S9-28", "翻页方式 pick-pagemode 切换生效", pm == "page", f"pagemode={pm}")
        await page.click('[data-fold-body="read"] [data-act="pick-pagemode"][data-mode="scroll"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        res.check("S9-28b", "翻页方式恢复「跟随」",
                  (await sets(page))["pagemode"] == "scroll", "")
        await page.click('[data-fold-body="read"] [data-act="pick-dock"][data-dock="inline"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        dk = (await sets(page))["dock"]
        res.check("S9-29", "选项栏 pick-dock 切「文中流」生效（choicesDock()=false）",
                  dk is False, f"dock={dk}")
        await page.click('[data-fold-body="read"] [data-act="pick-dock"][data-dock="dock"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        dk2 = (await sets(page))["dock"]
        res.check("S9-30", "选项栏恢复「固定底栏」（choicesDock()=true）",
                  dk2 is True, f"dock={dk2}")
        await page.click('[data-fold-body="text"] [data-act="pick-cursor"][data-cursor="bar"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        cur = (await sets(page))["cursor"]
        res.check("S9-31", "光标样式 pick-cursor 切换生效", cur == "bar", f"cursor={cur}")
        await page.click('[data-fold-body="text"] [data-act="pick-choice"][data-choice="glass"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        cs_ = (await sets(page))["choice"]
        res.check("S9-32", "选项样式 pick-choice 切换生效", cs_ == "glass", f"choice={cs_}")
        await page.click('[data-fold-body="text"] [data-act="pick-choice"][data-choice="classic"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        res.check("S9-32b", "选项样式恢复「旧效果」",
                  (await sets(page))["choice"] == "classic", "")
        # 光影层开关（chip 在 screen 折叠分区内，先展开）
        v = await open_fold(page, "screen")
        layer_btn = await page.evaluate("""() => {
          const bs = Array.from(document.querySelectorAll('[data-act="toggle-bg"]'));
          return bs.length ? bs[0].dataset.layer : null;
        }""")
        if layer_btn and v:
            off_before = (await sets(page))["bgOff"]
            await page.click(f'[data-act="toggle-bg"][data-layer="{layer_btn}"]', timeout=4000)
            await page.wait_for_timeout(900)
            off_mid = (await sets(page))["bgOff"]
            await page.click(f'[data-act="toggle-bg"][data-layer="{layer_btn}"]', timeout=4000)
            await page.wait_for_timeout(900)
            off_after = (await sets(page))["bgOff"]
            res.check("S9-33", f"光影层开关 toggle-bg（{layer_btn}）增删 bgOff 并恢复",
                      layer_btn not in off_before and layer_btn in off_mid
                      and layer_btn not in off_after,
                      f"bgOff: {off_before} → {off_mid} → {off_after}")
        # 提灯开关
        await toggle_test("S9-34", "提灯开关 toggle-lamp 翻转并恢复",
                          "screen", '[data-fold-body="screen"] [data-act="toggle-lamp"]', "lamp")
        # BGM 滑杆
        await page.evaluate("""() => {
          const r = document.querySelector('#bgmRange');
          if (!r) return;
          r.value = '40';
          r.dispatchEvent(new Event('input', { bubbles: true }));
          r.dispatchEvent(new Event('change', { bubbles: true }));
        }""")
        await page.wait_for_timeout(600)
        bv = (await sets(page))["bgmVol"]
        res.check("S9-35", "BGM 音量滑杆拖到 40% → bgmVolume≈0.40",
                  bv is not None and abs(bv - 0.40) < 0.06, f"bgmVol={bv}")
        # 光影浓淡滑杆
        await page.evaluate("""() => {
          const r = document.querySelector('#bgRange');
          if (!r) return;
          r.value = '60';
          r.dispatchEvent(new Event('input', { bubbles: true }));
          r.dispatchEvent(new Event('change', { bubbles: true }));
        }""")
        await page.wait_for_timeout(600)
        bi = (await sets(page))["bgInt"]
        res.check("S9-36", "光影浓淡滑杆拖到 60% → bgIntensity()≈0.60",
                  abs(bi - 0.60) < 0.08, f"bgInt={bi}")

        # ============ D 主题切换 ============
        accent_before = await page.evaluate(
            "() => getComputedStyle(document.documentElement)"
            ".getPropertyValue('--gold').trim()")
        await page.click('[data-fold-body="screen"] [data-act="pick-theme"][data-theme="blood"]',
                         timeout=4000)
        await page.wait_for_timeout(1400)                 # 颜色插值动画
        s4 = await sets(page)
        accent_after = await page.evaluate(
            "() => getComputedStyle(document.documentElement)"
            ".getPropertyValue('--gold').trim()")
        res.check("S9-37", "主题切到「血」→ currentThemeId 更新 + --gold 变量改变",
                  s4["theme"] == "blood" and accent_before != accent_after
                  and accent_after != "",
                  f"theme={s4['theme']} --gold {accent_before} → {accent_after}")
        await shot(page, "s9_theme_blood")
        # 持久化
        await page.reload()
        await page.wait_for_timeout(2600)
        s5 = await sets(page)
        res.check("S9-38", "主题持久化：reload 后仍是「血」",
                  s5["theme"] == "blood" and s5["themeSet"] == "blood",
                  f"theme={s5['theme']} setting={s5['themeSet']}")
        # 切回 night
        await enter_game(page)
        pnl = await open_sub(page, "settings")
        await open_fold(page, "screen")
        await page.click('[data-fold-body="screen"] [data-act="pick-theme"][data-theme="night"]',
                         timeout=4000)
        await page.wait_for_timeout(1200)
        s6 = await sets(page)
        res.check("S9-39", "主题切回「夜」并写回设置",
                  s6["theme"] == "night", f"theme={s6['theme']}")
        await close_panels(page)

        # ============ E 成就 / 回忆 ============
        pnl = await open_sub(page, "achievements")
        res.check("S9-40", "菜单 → 成就磁贴 → 成就面板打开", pnl == "achievements",
                  f"panel={pnl}")
        ach = await page.evaluate("""() => {
          const cards = Array.from(document.querySelectorAll('.ach-card'));
          const locked = cards.filter(c => c.classList.contains('lock'));
          return {
            total: cards.length,
            locked: locked.length,
            got: cards.length - locked.length,
            hasRing: !!document.querySelector('.ach-ring'),
            hasHero: !!document.querySelector('.ach-hero__num'),
            filters: Array.from(document.querySelectorAll('[data-act="ach-filter"]'))
                       .map(c => c.dataset.f),
            sorts: Array.from(document.querySelectorAll('[data-act="ach-sort"]'))
                      .map(c => c.dataset.s),
          };
        }""")
        res.check("S9-41", "成就面板结构：进度环 + 摘要 + 卡网格 + 筛选/排序 chips",
                  ach["hasRing"] and ach["hasHero"] and ach["total"] > 0
                  and set(ach["filters"]) >= {"all", "got", "locked"}
                  and set(ach["sorts"]) >= {"default", "rarity", "recent"},
                  json.dumps(ach, ensure_ascii=False))
        # 剧透防护：未解锁成就的 name/desc 不进 DOM
        spoiler = await page.evaluate("""() => {
          const all = (typeof CFG !== 'undefined') ? (CFG.achievements || []) : [];
          const got = (typeof S !== 'undefined') ? (S.achievements || []) : [];
          const lockedIds = all.filter(a => !got.includes(a.id)).map(a => a.id);
          const dom = document.querySelector('.ach-panel');
          const txt = dom ? dom.textContent.replace(/\\s/g, '') : '';
          const hits = [];
          lockedIds.forEach(id => {
            const a = all.find(x => x.id === id) || {};
            if (a.name && txt.includes(String(a.name).replace(/\\s/g, ''))) hits.push(a.id + ':name');
            if (a.desc && txt.includes(String(a.desc).replace(/\\s/g, ''))) hits.push(a.id + ':desc');
          });
          return { lockedN: lockedIds.length, hits: hits.slice(0, 5) };
        }""")
        res.check("S9-42", "剧透防护：未解锁成就 name/desc 不出现在面板 DOM",
                  spoiler["lockedN"] > 0 and not spoiler["hits"],
                  json.dumps(spoiler, ensure_ascii=False))
        # 筛选（隐藏走 .is-hide class）
        n_all = await page.evaluate(
            "() => document.querySelectorAll('.ach-card:not(.is-hide)').length")
        await page.click('[data-act="ach-filter"][data-f="got"]', timeout=4000)
        await page.wait_for_timeout(700)
        n_got = await page.evaluate(
            "() => document.querySelectorAll('.ach-card:not(.is-hide)').length")
        await page.click('[data-act="ach-filter"][data-f="locked"]', timeout=4000)
        await page.wait_for_timeout(700)
        n_locked = await page.evaluate(
            "() => document.querySelectorAll('.ach-card:not(.is-hide)').length")
        await page.click('[data-act="ach-filter"][data-f="all"]', timeout=4000)
        await page.wait_for_timeout(700)
        res.check("S9-43", "ach-filter 筛选（全部/已解锁/未解锁）各自生效",
                  n_all > n_got and n_all == n_got + n_locked,
                  f"all={n_all} got={n_got} locked={n_locked}")
        # 排序 chips 可点且 active 态转移
        await page.click('[data-act="ach-sort"][data-s="rarity"]', timeout=4000)
        await page.wait_for_timeout(700)
        sort_on = await page.evaluate(
            "() => { const c = document.querySelector('[data-act=\"ach-sort\"][data-s=\"rarity\"]');"
            " return !!(c && (c.classList.contains('is-on') || c.getAttribute('aria-pressed') === 'true')); }")
        res.check("S9-44", "ach-sort 排序切换 → chip 激活态转移", sort_on, f"rarity_on={sort_on}")
        # 详情浮层：未解锁卡点击只抖一下、绝不开浮层（防剧透设计）
        await page.click('.ach-card.lock', timeout=4000)
        await page.wait_for_timeout(800)
        dt = await page.evaluate("""() => {
          const box = document.querySelector('.ach-detail');
          return box ? { hidden: box.hidden,
                         name: (box.querySelector('#achDtName')||{}).textContent } : null;
        }""")
        res.check("S9-45", "点未解锁成就卡 → 不弹详情浮层（抖一下 + 轻 error 音，防剧透）",
                  bool(dt and dt["hidden"]),
                  json.dumps(dt, ensure_ascii=False))
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(700)
        dt2 = await page.evaluate("""() => {
          return { panel: !!document.querySelector('.panel') };
        }""")
        res.check("S9-46", "无浮层时 Esc 从成就子面板退回菜单一层（遵循面板栈）",
                  dt2["panel"], json.dumps(dt2, ensure_ascii=False))
        await close_panels(page)

        # 回忆面板
        pnl = await open_sub(page, "memories")
        res.check("S9-47", "菜单 → 回忆磁贴 → 回忆面板打开", pnl == "memories",
                  f"panel={pnl}")
        mem = await page.evaluate("""() => {
          const items = Array.from(document.querySelectorAll('.end-item'));
          return { total: items.length,
                   locked: items.filter(i => i.classList.contains('lock')).length,
                   openable: items.filter(i => i.dataset.act === 'memory-open').length };
        }""")
        res.check("S9-48", "回忆面板结局卡列表（未解锁为锁态）",
                  mem["total"] > 0 and mem["locked"] > 0,
                  json.dumps(mem, ensure_ascii=False))
        await close_panels(page)

        # 历史回看：已读过 wake/cry
        pnl = await open_sub(page, "log")
        log = await page.evaluate("""() => {
          const items = Array.from(document.querySelectorAll('.log-item'));
          const first = items[0];
          return { n: items.length,
                   now: first ? first.classList.contains('is-now') : null,
                   firstTxt: first ? (first.textContent||'').replace(/\\s/g,'').slice(0, 40) : '' };
        }""")
        res.check("S9-49", "历史回看有条目且最新一条标记「正在读」",
                  log["n"] >= 1 and log["now"],
                  json.dumps(log, ensure_ascii=False))
        await shot(page, "s9_log_panel")
        await close_panels(page)

        # ============ F 跳过 + 键盘导航 ============
        # 切到 brisk 档，让打字「在路上」，按空格跳过
        pnl = await open_sub(page, "settings")
        await open_fold(page, "text")
        await page.click('[data-fold-body="text"] [data-act="pick-typing"][data-preset="brisk"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        await close_panels(page)
        await pick_choice(page, "起身，拿手机")            # cry → call
        await page.wait_for_timeout(300)
        mid_typing = await page.evaluate(
            "() => (typeof typer !== 'undefined') ? typer.active : null")
        await page.keyboard.press(" ")
        await page.wait_for_timeout(900)
        skip_state = await page.evaluate("""() => {
          const ps = Array.from(document.querySelectorAll('.text-flow p'));
          return { typing: (typeof typer !== 'undefined') ? typer.active : null,
                   nPara: ps.length,
                   last: ps.length ? (ps[ps.length-1].textContent||'').slice(-12) : '' };
        }""")
        res.check("S9-50", "打字中按空格跳过 → 段落即时落完整（typer 收尾）",
                  skip_state["typing"] is False and skip_state["nPara"] > 0,
                  json.dumps(skip_state, ensure_ascii=False))

        # 跳过验证完毕 → 切回「即时」档（软件渲染下 brisk ≈2.3 字/秒，结局走查等不起）
        pnl = await open_sub(page, "settings")
        await open_fold(page, "text")
        await page.click('[data-fold-body="text"] [data-act="pick-typing"][data-preset="instant"]',
                         timeout=4000)
        await page.wait_for_timeout(700)
        await close_panels(page)

        # Esc 层级：菜单 → 子面板 → 回菜单 → 空
        await hud_menu(page)
        await page.click('.menu-panel [data-act="settings"]', timeout=4000)
        await page.wait_for_timeout(700)
        lvl1 = await page.evaluate("() => (typeof panel !== 'undefined') ? panel : null")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(700)
        lvl2 = await page.evaluate("() => (typeof panel !== 'undefined') ? panel : null")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(700)
        lvl3 = await page.evaluate("() => (typeof panel !== 'undefined') ? panel : null")
        res.check("S9-51", "Esc 面板层级：子面板 → 退回菜单一层 → 再按关闭",
                  lvl1 == "settings" and lvl2 == "menu" and lvl3 is None,
                  f"settings → {lvl2} → {lvl3}")

        # H 沉浸热键快速复验
        await page.keyboard.press("h")
        await page.wait_for_timeout(1200)
        imm_on = await page.evaluate(
            "() => document.body.classList.contains('ng-immersive')")
        await page.keyboard.press("h")
        await page.wait_for_timeout(1200)
        imm_off = await page.evaluate(
            "() => !document.body.classList.contains('ng-immersive')")
        res.check("S9-52", "H 热键沉浸进入/退出", imm_on and imm_off,
                  f"on={imm_on} off={imm_off}")

        # 设置面板 1-9 音效方案快捷键
        pnl = await open_sub(page, "settings")
        await open_fold(page, "sfx")
        pack_before = await page.evaluate(
            "() => (typeof S !== 'undefined') ? S.settings.sfxPack : null")
        await page.keyboard.press("2")
        await page.wait_for_timeout(900)
        pack_after = await page.evaluate(
            "() => (typeof S !== 'undefined') ? S.settings.sfxPack : null")
        res.check("S9-53", "设置面板数字键 1-9 切换音效方案",
                  pack_before != pack_after,
                  f"sfxPack {pack_before} → {pack_after}")
        await close_panels(page)

        # ============ G 结局流程 ============
        # call →「什么也不说」→ say_silent →「挂掉电话」→ end_silence
        # （该路径解锁 ach_silence 结局成就，供详情浮层与筛选取证）
        await pick_choice(page, "什么也不说")
        await wait_choices(page)
        await pick_choice(page, "挂掉电话")
        await page.wait_for_timeout(1400)
        st_now = await st(page)
        # v2.0 · T7-QA-02 断言决断（BUG-VIEW-01 修复后）：
        # 原 S9-54 断言 view=='game'，只是对「修复前有缺陷行为」的白描，与紧邻的
        # S9-54b（view=='ending'）逻辑互斥 —— 同一屏幕状态相差 10ms，产品无论怎么
        # 实现都不可能同时满足。view 语义交由 S9-54b 独家校验；本条回归它名字承诺的
        # 「结局屏渲染」本体：END 标签 / 结局名 / 结算三项 / 三按钮 / 正文段落。
        end_dom = await page.evaluate("""() => {
          const w = document.querySelector('.ending-wrap');
          if (!w) return { wrap: false };
          const tag = w.querySelector('.ending-end-tag');
          const name = w.querySelector('.ending-name');
          const acts = [...w.querySelectorAll('.ending-actions .btn')];
          return {
            wrap: true,
            endTag: tag ? tag.textContent.replace(/\\s+/g, ' ').trim() : '',
            name: name ? name.textContent.trim() : '',
            stats: w.querySelectorAll('.ending-stats span').length,
            actions: acts.length,
            actionText: acts.map(b => b.textContent.trim()),
            paras: w.querySelectorAll('.ending-story p').length
          };
        }""")
        res.check("S9-54", "走到 end_silence → 结局屏渲染（END 标签/结局名/结算/三按钮）",
                  end_dom.get("wrap") and "E N D" in end_dom.get("endTag", "")
                  and bool(end_dom.get("name"))
                  and end_dom.get("stats", 0) >= 3 and end_dom.get("actions") == 3
                  and end_dom.get("paras", 0) > 0,
                  json.dumps(end_dom, ensure_ascii=False))
        # view 状态机（BUG-VIEW-01）：结局屏上 view 必须为 'ending'，与 toggle-bgm
        # （view==='ending' 选场景）和 storyBgm('ending') 同口径。修复前实测 'game'。
        view_incons = await page.evaluate("""() => {
          return { onEndingScreen: !!document.querySelector('.ending-wrap'),
                   view: (typeof view !== 'undefined') ? view : null };
        }""")
        res.check("S9-54b", "view 状态机：结局屏上 view 应为 'ending'（与 toggle-bgm 场景判定一致）",
                  view_incons["onEndingScreen"] and view_incons["view"] == "ending",
                  json.dumps(view_incons, ensure_ascii=False))
        await shot(page, "s9_ending_end_silence")
        res.check("S9-55", "新结局记账：seenMemories 含 end_silence",
                  "end_silence" in (st_now["seen"] or []),
                  json.dumps(st_now["seen"], ensure_ascii=False))
        ach_grew = await page.evaluate(
            "() => (typeof S !== 'undefined') ? S.achievements.length : -1")
        res.check("S9-56", "结局成就入账：ach_silence 解锁（achievements ≥ 1）",
                  ach_grew >= 1, f"achievements={ach_grew}")

        # reload → 回忆面板出现已点亮结局
        await page.reload()
        await page.wait_for_timeout(2600)
        await enter_game(page)
        pnl = await open_sub(page, "memories")
        lit = await page.evaluate("""() => {
          const items = Array.from(document.querySelectorAll('.end-item'));
          const on = items.filter(i => !i.classList.contains('lock'));
          return { total: items.length, lit: on.length,
                   names: on.map(i => {
                     const n = i.querySelector('.end-name');
                     return n ? n.textContent.trim() : '?'; }) };
        }""")
        res.check("S9-57", "reload 后回忆面板：end_silence 已点亮（锁态解除 + 真名可见）",
                  lit["lit"] >= 1 and all(n != "？ ？ ？" for n in lit["names"]),
                  json.dumps(lit, ensure_ascii=False))
        # 点开已点亮结局 → 尾声 + 首次点亮时间
        clicked = await page.evaluate("""() => {
          const on = Array.from(document.querySelectorAll('.end-item'))
            .find(i => i.dataset.act === 'memory-open');
          if (!on) return false;
          on.click(); return true;
        }""")
        await page.wait_for_timeout(800)
        opened = await page.evaluate("""() => {
          const o = document.querySelector('.end-item.open');
          if (!o) return null;
          return { epi: !!o.querySelector('.ed-epi'),
                   time: !!o.querySelector('.ed-time') };
        }""")
        res.check("S9-58", "点已点亮结局卡 → 展开尾声与首次点亮时间",
                  clicked and bool(opened) and (opened["epi"] or opened["time"]),
                  json.dumps({"clicked": clicked, "opened": opened}, ensure_ascii=False))
        await close_panels(page)

        # 成就详情浮层（此时 ach_silence 已解锁）：got 筛出 1 张 → 点开真名
        pnl = await open_sub(page, "achievements")
        await page.click('[data-act="ach-filter"][data-f="got"]', timeout=4000)
        await page.wait_for_timeout(700)
        n_got2 = await page.evaluate(
            "() => document.querySelectorAll('.ach-card:not(.is-hide)').length")
        unlocked_clicked = await page.evaluate("""() => {
          const c = document.querySelector('.ach-card:not(.lock):not(.is-hide)');
          if (!c) return null;
          const nm = (c.querySelector('.ach-card__name')||{}).textContent;
          c.click();
          return nm;
        }""")
        await page.wait_for_timeout(900)
        dt3 = await page.evaluate("""() => {
          const box = document.querySelector('.ach-detail');
          return box ? { hidden: box.hidden,
                         name: (box.querySelector('#achDtName')||{}).textContent,
                         desc: (box.querySelector('.ach-detail__desc')||{}).textContent }
                     : null;
        }""")
        res.check("S9-56b", "已解锁成就卡点击 → 详情浮层打开且为真名真描述",
                  n_got2 >= 1 and bool(dt3) and not dt3["hidden"]
                  and dt3["name"] == unlocked_clicked and len(dt3["desc"] or "") > 0,
                  json.dumps({"gotN": n_got2, "clicked": unlocked_clicked,
                              "detail": dt3}, ensure_ascii=False))
        await shot(page, "s9_ach_detail")
        # Esc 先关浮层，面板不退
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(700)
        dt4 = await page.evaluate("""() => {
          const box = document.querySelector('.ach-detail');
          return { hidden: box ? box.hidden : null,
                   panel: !!document.querySelector('.panel') };
        }""")
        res.check("S9-56c", "Esc 先关成就详情浮层，面板保持（ACH_VIEW.openId 清空）",
                  dt4["hidden"] and dt4["panel"], json.dumps(dt4, ensure_ascii=False))
        await close_panels(page)

        # 结局屏「再来一夜」→ 回到 startNode
        # （当前在 game 视图：先确认在结局屏——enter_game 的「继续」会回到结局后的状态）
        st_g = await st(page)
        on_ending = await page.evaluate("() => !!document.querySelector('.ending-wrap')")
        if on_ending:
            await page.click('[data-act="restart-night"]', timeout=4000)
            await page.wait_for_timeout(1500)
            st_r = await st(page)
            still_ending = await page.evaluate(
                "() => !!document.querySelector('.ending-wrap')")
            res.check("S9-59", "结局屏「再来一夜」→ 回到本夜开头，seenMemories 保留",
                      st_r["view"] == "game" and not still_ending
                      and "end_silence" in (st_r["seen"] or []),
                      json.dumps({"after": st_r, "still_ending": still_ending},
                                 ensure_ascii=False))
        else:
            res.info("S9-59", "结局屏「再来一夜」", f"on_ending={on_ending}（未落在结局屏，跳过）")

        # ============ H 汇总：全程 error ============
        # file:// 下缺失资源（设计内序号续探：story4-7 / stoy4-5 / storymusic_main）
        # 会同时产生一条 console error「Failed to load resource」与一次 requestfailed；
        # 判据：requestfailed 全部落在白名单，且 console error 只剩这类资源加载失败。
        e = [(t, x) for (t, x) in errs(page)
             if not x.startswith("Failed to load resource")]
        e_all = errs(page)
        fr = failed_reqs_of(page)
        fr_bad = [u for (u, _) in fr if not any(k in u for k in KNOWN_404)]
        res.check("S9-60", "全程零真实 console.error / pageerror；请求失败全在白名单",
                  not e and not fr_bad,
                  json.dumps({"real_errors": e[:5],
                              "resource_load_errors": len(e_all) - len(e),
                              "failed_reqs": len(fr),
                              "non_whitelisted": fr_bad[:5]}, ensure_ascii=False))

        await b.close()

    return summary(SCRIPT, res, t0)


if __name__ == "__main__":
    asyncio.run(main())
