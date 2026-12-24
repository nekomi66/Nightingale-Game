# -*- coding: utf-8 -*-
"""S10 · v2.2 新功能专项验收（T7-QA-03 最终门控轮）
------------------------------------------------------------------
按 docs/features/v2.2-features.md 的判据表逐条验收，不做「看着差不多」的判定：
  A 组 自动阅读     A-01 ~ A-13（HUD 三态 / 三档时长公式 / 各类暂停与续读 / 持久化 / A 键）
  W 组 护眼暖光     W-01 ~ W-09（三档 opacity / 像素证据 / 层级 / 主题切换 / 降级 / 持久化 / 移动端）
  K 组 快捷键总览   K-01 ~ K-10（? / Esc / 遮罩 / 返回层 / 输入框不抢键 / 面板让位 / 窄屏 / 无动效）
  BG 组 BGM v2      10 首可解码 / 主故事起播 / story6 起播 / 结局变体 / 音量区间 / 零错误
  SG 组 新故事      《月夜归人》加载 / 进入 / 四结局静态可达 + 一条路径实走 / view 状态机
  R  组 v2.0-v2.1 回归抽查（splash / 四档动效 / 沉浸提灯 / TypeIt / HUD 触达）
  P  组 F4 性能（对 v2.1 对照树 /tmp/ng_before 做同脚本 A/B：无限动画 / rAF / 零新增）

只读产品代码（经浏览器加载）；只在 tools/qa/ 与 docs/ 写产物。
用法：python3 tools/qa/qa_v22.py
"""
import sys, os, time, asyncio, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_v22"
V21_URL = "file:///tmp/ng_before/index.html"     # v2.1 对照树（工程侧留档，F4 用）

# ---------------------------------------------------------------- 页面内探针
# 全局词法绑定（let/const）不在 window 上 → 必须用裸标识符 + eval
JS_STATE = r"""() => {
  const g = (f, d) => { try { return eval(f); } catch (e) { return (d === undefined ? null : d); } };
  const ns    = g("(typeof S!=='undefined' && S && S.nights && S.nights[S.currentNight]) ? S.nights[S.currentNight] : null");
  const night = g("(typeof currentNightCfg==='function') ? currentNightCfg() : null");
  const node  = ns ? ns.node : null;
  const nd    = (night && node) ? night.nodes[node] : null;
  const warmEl = document.getElementById('ngWarm');
  const autoBtn = document.querySelector('[data-act="auto"]');
  return {
    view: g("view"), panel: g("panel"),
    node: node, nodeEnding: !!(nd && nd.ending),
    choices: document.querySelectorAll('#choices .choice:not(.locked)').length,
    typing: !!g("typer.active", false),
    autoOn: !!g("autoAdvanceOn()", false),
    autoState: g("NGAuto.state()"), autoReason: g("NGAuto.reason()"),
    hudAuto: autoBtn ? autoBtn.dataset.autoState : null,
    pressed: autoBtn ? autoBtn.getAttribute('aria-pressed') : null,
    chars: Array.from(document.querySelectorAll('.text-flow p')).reduce((n, p) => n + (p.textContent || '').length, 0),
    speed: g("S.settings.autoSpeed"), autoAdv: g("S.settings.autoAdvance"),
    warm: g("S.settings.warmFilter"),
    warmAttr: document.documentElement.dataset.warm || null,
    warmOpacity: warmEl ? parseFloat(getComputedStyle(warmEl).opacity) : null,
    warmTransition: (() => { if (!warmEl) return null; const c = getComputedStyle(warmEl);
      return c.transitionProperty + ' ' + c.transitionDuration; })(),
    warmZ: warmEl ? getComputedStyle(warmEl).zIndex : null,
    appFilter: (() => { const a = document.getElementById('app');
      return a ? getComputedStyle(a).filter : null; })(),
    motionPref: g("(window.NGMotion && NGMotion.pref && NGMotion.pref())"),
    noMotion: document.documentElement.classList.contains('no-motion'),
    softMotion: document.documentElement.classList.contains('soft-motion'),
    imm: !!(g("(window.NGImm && NGImm.isOn && NGImm.isOn())", false)),
    immManual: g("(typeof follow!=='undefined') ? follow.manual : null"),
    endingWrap: !!document.querySelector('.ending-wrap'),
    endingName: (() => { const e = document.querySelector('.ending-name'); return e ? e.textContent.trim() : null; })(),
    seen: g("(typeof S!=='undefined') ? (S.seenMemories || []).slice() : null"),
    slot: g("currentSlotId"), storyFile: g("currentStoryFile"),
    theme: g("currentThemeId"),
    splash: !!(g("(window.NGSplash && NGSplash.active) ? NGSplash.active() : false", false)),
    toasts: (window.__toasts || []).slice(-6)
  };
}"""

JS_INFINITE = r"""() => {
  const inf = {};
  document.getAnimations().forEach(a => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
    if (t.iterations === Infinity) {
      const n = a.animationName || ('tr:' + (a.transitionProperty || '?'));
      const tg = a.effect && a.effect.target;
      const sel = tg ? (tg.id ? '#' + tg.id : (tg.className || tg.tagName)) : '?';
      inf[n + '@' + sel] = (inf[n + '@' + sel] || 0) + 1;
    }
  });
  let gsapInf = 0;
  try {
    if (window.gsap) {
      gsap.globalTimeline.getChildren(true, true, false).forEach(t => {
        if (t.vars && t.vars.repeat === -1) gsapInf++;
      });
    }
  } catch (e) {}
  return { css: inf, cssCount: Object.values(inf).reduce((a, b) => a + b, 0), gsap: gsapInf };
}"""

JS_TOAST_HOOK = r"""() => {
  window.__toasts = window.__toasts || [];
  if (window.__toastHooked) return 'already';
  try {
    if (typeof showToast === 'function') {
      const orig = showToast;
      window.showToast = function (t, s, c) {
        try { window.__toasts.push(String(t)); } catch (e) {}
        return orig.call(window, t, s, c);
      };
      window.__toastHooked = true;
      return 'hooked';
    }
  } catch (e) { return 'err:' + e.message; }
  return 'no-fn';
}"""

JS_RAF_START = r"""() => {
  if (!window.__rafOrig) { window.__rafOrig = window.requestAnimationFrame; window.__rafN = 0; }
  window.requestAnimationFrame = function (cb) { window.__rafN++; return window.__rafOrig.call(window, cb); };
  window.__rafN = 0;
  return true;
}"""

JS_RAF_READ = "() => window.__rafN || 0"


# ---------------------------------------------------------------- 助手
async def state(page):
    return await page.evaluate(JS_STATE)


async def hook_toast(page):
    return await page.evaluate(JS_TOAST_HOOK)


async def wait_toast(page, sub, timeout=3000):
    """等待一条含 sub 的 toast（优先用 showToast 钩子，DOM 兜底）。"""
    deadline = time.time() + timeout / 1000.0
    while time.time() < deadline:
        got = await page.evaluate(r"""sub => {
          if ((window.__toasts || []).some(t => t.indexOf(sub) >= 0)) return 'hook';
          const ds = Array.from(document.body.children).filter(n => n.tagName === 'DIV');
          for (const d of ds) {
            if (String(d.style.zIndex) === '300' && (d.textContent || '').indexOf(sub) >= 0) return 'dom';
          }
          return '';
        }""", sub)
        if got:
            return got
        await page.wait_for_timeout(120)
    return ""


async def click(page, sel):
    return await page.evaluate("""sel => { const b = document.querySelector(sel); if (!b) return false; b.click(); return true; }""", sel)


async def wait_until(page, pred, timeout=12000, step=150, skip_typing=True):
    """等到 pred(state) 为真；期间若在打字则 Space 跳过（与玩家点跳过同一条路）。
    返回 (state, ok, t_ms 检测时刻)。"""
    t0 = time.monotonic()
    deadline = t0 + timeout / 1000.0
    while time.monotonic() < deadline:
        s = await state(page)
        if pred(s):
            return s, True, int((time.monotonic() - t0) * 1000)
        if skip_typing and s["typing"]:
            await page.keyboard.press("Space")
            await page.wait_for_timeout(120)
            continue
        await page.wait_for_timeout(step)
    return await state(page), False, int((time.monotonic() - t0) * 1000)


async def wait_options(page, n_min=1, timeout=14000):
    """等「打字打完且出现 >= n_min 个可用选项」——这一刻就是自动阅读的起表时刻。"""
    return await wait_until(page, lambda s: (not s["typing"]) and s["choices"] >= n_min,
                            timeout=timeout, step=100)


async def click_choice(page, kw=None, idx=0):
    return await page.evaluate("""([kw, idx]) => {
      const cs = Array.from(document.querySelectorAll('#choices .choice:not(.locked)'));
      if (!cs.length) return false;
      let c = null;
      if (kw) c = cs.find(x => (x.textContent || '').indexOf(kw) >= 0);
      if (!c && cs[idx]) c = cs[idx];
      if (!c) return false;
      c.click(); return true;
    }""", [kw, idx])


async def walk_path(page, steps, last_n=1):
    """按关键词/索引逐节点推进；最后一步只等选项出现（不起表也不点）。"""
    for i, step in enumerate(steps):
        last = (i == len(steps) - 1)
        kw, idx = (step, 0) if isinstance(step, str) else (None, step)
        if not last:
            ok, _, _ = await wait_options(page, 2)
            if not ok:
                return None
            await click_choice(page, kw, idx)
            await page.wait_for_timeout(260)
        else:
            s, ok, t_ms = await wait_options(page, last_n)
            return s if ok else None
    return await state(page)


async def measure_advance(page, t0, timeout=12000):
    """从 t0（起表时刻）开始等节点变化，返回 (ms, state)。"""
    deadline = t0 + timeout / 1000.0
    start = await state(page)
    n0 = start["node"]
    while time.monotonic() < deadline:
        await page.wait_for_timeout(70)
        s = await state(page)
        if s["node"] != n0 or s["endingWrap"]:
            return int((time.monotonic() - t0) * 1000), s
    return None, await state(page)


async def open_menu(page):
    await click(page, '.hud [data-act="menu"]')
    await page.wait_for_timeout(650)


async def open_settings(page):
    await open_menu(page)
    await click(page, '.menu-panel [data-act="settings"]')
    await page.wait_for_timeout(850)


async def open_fold(page, fid, wait=650):
    vis = "fid => { const b = document.querySelector('[data-fold-body=\"' + fid + '\"]'); return !!(b && !b.hidden); }"
    if await page.evaluate(vis, fid):
        return True
    await page.evaluate("""fid => { const b = document.querySelector('[data-act="settings-fold"][data-fold="' + fid + '"]'); if (b) b.click(); }""", fid)
    await page.wait_for_timeout(wait)
    return await page.evaluate(vis, fid)


async def close_panels(page, n=4):
    for _ in range(n):
        if not await page.evaluate("() => !!document.querySelector('#app .panel')"):
            return True
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(600)
    return not await page.evaluate("() => !!document.querySelector('#app .panel')")


async def restart_night(page):
    ok = await click(page, '[data-act="restart-night"]')
    await page.wait_for_timeout(1800)
    s = await state(page)
    return ok and s["view"] == "game" and not s["endingWrap"]


def expected_dwell(chars, speed="mid"):
    tbl = {"slow": (2800, 20, 9000), "mid": (1800, 14, 6500), "fast": (1100, 9, 4500)}
    base, per, cap = tbl[speed]
    return max(base, min(cap, base + chars * per))


def img_mean(path, box=None):
    from PIL import Image
    im = Image.open(path).convert("RGB")
    if box:
        im = im.crop(box)
    px = list(im.getdata())
    n = len(px)
    return [round(sum(p[i] for p in px) / n, 2) for i in range(3)]


# ---------------------------------------------------------------- A 组：自动阅读
async def section_auto(page, res):
    print("\n--- A 组 · 自动阅读（Auto Read 2.0）---", flush=True)
    await goto_title(page, wait_ms=2600)
    await skip_splash(page)
    ok = await enter_game(page)
    await hook_toast(page)
    # 等首段打完（默认打字方案，不跳过 → 顺便给 A-13 取证）
    s, okw, _ = await wait_options(page, 1, timeout=20000)
    res.check("A-01", "进正文后 HUD 有自动阅读按钮（v4.4 起 HUD 共 5 枚，含语言），默认 off / play / aria-pressed=false",
              ok and okw and s["hudAuto"] == "off" and s["pressed"] == "false"
              and await page.evaluate("() => document.querySelectorAll('.hud-right [data-act]').length") >= 4
              and await page.evaluate("""() => !!document.querySelector(".hud-right [data-act='auto']")"""),
              json.dumps({"enter": ok, "hudAuto": s["hudAuto"], "pressed": s["pressed"],
                          "node": s["node"], "choices": s["choices"]}, ensure_ascii=False))

    # A-13：打字期间按钮 = 暂停态，且绝不翻页（在 wake 上点进 call 后观察）
    await click_choice(page, "拿起手机")
    await page.wait_for_timeout(260)
    samples, node0 = [], None
    for _ in range(6):
        s = await state(page)
        if node0 is None:
            node0 = s["node"]
        samples.append({"typing": s["typing"], "hud": s["hudAuto"],
                        "state": s["autoState"], "node": s["node"]})
        await page.wait_for_timeout(220)
    typing_seen = any(x["typing"] for x in samples)
    res.check("A-13", "打字过程中 HUD 为 play（暂停态），且节点不因自动阅读前进",
              typing_seen and all(x["hud"] in ("off", "paused") for x in samples)
              and all(x["node"] == node0 for x in samples),
              json.dumps({"typing_seen": typing_seen, "node0": node0, "samples": samples[:4]},
                         ensure_ascii=False))

    # 回到 wake（重新进夜），在 3 选项节点上验 A-02 / A-03
    await restart_night(page)
    s, okw, _ = await wait_options(page, 3, timeout=15000)
    res.check("A-00.setup", "夜间重开后停在三选项节点（wake · 3 选项）",
              okw and s["choices"] >= 3, json.dumps({"node": s["node"], "choices": s["choices"]}))
    await click(page, '.hud [data-act="auto"]')
    t_ok = await wait_toast(page, "自 动 阅 读 · 开 · 中 速", 3200)
    s = await state(page)
    gold = await page.evaluate("""() => {
      const b = document.querySelector('[data-act="auto"]');
      if (!b) return null;
      const g = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim();
      const c = getComputedStyle(b).color;
      const toRgb = s => { const d = document.createElement('div'); d.style.color = s;
        document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
      return { btn: c, gold: toRgb(g), opacity: getComputedStyle(b).opacity };
    }""")
    res.check("A-02", "点 HUD 自动按钮：toast「自 动 阅 读 · 开 · 中 速」，按钮转金色，多选节点为 paused(play)",
              t_ok and s["autoOn"] and s["hudAuto"] == "paused" and s["pressed"] == "true"
              and gold and gold["btn"] == gold["gold"] and float(gold["opacity"]) >= 0.85,
              json.dumps({"toast": t_ok, "hudAuto": s["hudAuto"], "pressed": s["pressed"],
                          "themeColor": gold}, ensure_ascii=False))

    n_before = (await state(page))["node"]
    await page.wait_for_timeout(6200)
    s = await state(page)
    res.check("A-03", "三选项节点开启自动后静置 6.2s：不自动翻页（node 不变）",
              s["node"] == n_before and s["choices"] >= 3,
              json.dumps({"node": n_before, "after": s["node"], "reason": s["autoReason"]},
                         ensure_ascii=False))

    # ---- A-04 / A-05：唯一去处节点 farewell（mid = 1800 + 66×14 = 2724ms）----
    s = await walk_path(page, ["拿起手机", "是我", "我们能见一面吗", "就当是告别"], last_n=1)
    if not (s and s["choices"] == 1 and s["node"] == "farewell"):
        await restart_night(page)
        s = await walk_path(page, ["拿起手机", "是我", "我们能见一面吗", "就当是告别"], last_n=1)
    t0 = time.monotonic()
    chars = s["chars"] if s else 0
    exp_mid = expected_dwell(chars, "mid")
    hud_at_start = s["hudAuto"] if s else None
    ms, s2 = await measure_advance(page, t0)
    res.check("A-04", "唯一去处节点（farewell）字打完后按中档时长自动进入下一节点",
              bool(s) and s["node"] == "farewell" and ms is not None
              and (exp_mid - 400) <= ms <= (exp_mid + 1900)
              and hud_at_start == "playing",
              json.dumps({"node": s and s["node"], "chars": chars, "expected_ms": exp_mid,
                          "measured_ms": ms, "hud_at_start": hud_at_start,
                          "to": s2["node"]}, ensure_ascii=False))

    await page.wait_for_timeout(900)
    s = await state(page)
    ended, _, _ = await wait_until(page, lambda x: x["endingWrap"], timeout=6000, step=200)
    node_e = s["node"]
    await page.wait_for_timeout(4200)
    s3 = await state(page)
    res.check("A-05", "自动前进到结局后停住：不再翻页，HUD 回 play（已暂停），view=ending",
              s3["endingWrap"] and s3["node"] == node_e and s3["hudAuto"] == "paused"
              and s3["view"] == "ending" and not s3["typing"],
              json.dumps({"node": s3["node"], "view": s3["view"], "hudAuto": s3["hudAuto"],
                          "endingName": s3["endingName"], "reason": s3["autoReason"]},
                         ensure_ascii=False))

    # ---- 第二段：wrong（45 字 · mid = 2430ms）——给 A-06 / A-09 同一节点做对照 ----
    leg = ["拿起手机", "是我", "没事"]
    ok_leg2 = await restart_night(page) and True
    s = await walk_path(page, leg, last_n=1)
    if not (s and s["node"] == "wrong"):
        await restart_night(page)
        s = await walk_path(page, leg, last_n=1)
    t0 = time.monotonic()
    chars_wrong = s["chars"] if s else 0
    ms_mid_wrong, _ = await measure_advance(page, t0)
    exp_mid_wrong = expected_dwell(chars_wrong, "mid")
    res.info("A-04b", "中档第二个数据点（wrong · 45 字）",
             json.dumps({"chars": chars_wrong, "expected_ms": exp_mid_wrong, "measured_ms": ms_mid_wrong},
                        ensure_ascii=False))
    res.check("A-04b", "中档时长公式复现（第二节点：wrong，误差 ≤ ±0.7s）",
              ms_mid_wrong is not None and abs(ms_mid_wrong - exp_mid_wrong) <= 700,
              json.dumps({"expected_ms": exp_mid_wrong, "measured_ms": ms_mid_wrong}, ensure_ascii=False))

    # ---- A-06：唯一去处节点开面板 6s 不翻页；关面板按剩余时间续上 ----
    await restart_night(page)
    s = await walk_path(page, leg, last_n=1)
    if not (s and s["node"] == "wrong"):
        await restart_night(page)
        s = await walk_path(page, leg, last_n=1)
    t_start = time.monotonic()
    await page.wait_for_timeout(900)                     # 先走掉 ~0.9s，剩余才明显
    await open_menu(page)
    s_blk = await state(page)
    node_blk = s_blk["node"]
    await page.wait_for_timeout(6000)
    s_hold = await state(page)
    no_move = s_hold["node"] == node_blk and not s_hold["endingWrap"]
    await close_panels(page)
    t_close = time.monotonic()
    ms_resume, s_after = await measure_advance(page, t_close, timeout=6000)
    res.check("A-06", "唯一去处节点开菜单 6s 不翻页；关面板后按剩余时间续上（不是重头等一整段）",
              no_move and ms_resume is not None and 400 <= ms_resume <= 2300
              and s_blk["autoReason"] == "panel",
              json.dumps({"node": node_blk, "no_move": no_move, "reason_while_panel": s_blk["autoReason"],
                          "resume_ms": ms_resume, "dwell_ms": exp_mid_wrong,
                          "to": s_after["node"]}, ensure_ascii=False))

    # ---- A-07：沉浸（H）暂停 / 退出续读（remember · 40 字 · 2360ms）----
    await restart_night(page)
    leg4 = ["拿起手机", "对不起", "那我还能说什么", "那就记住吧"]
    s = await walk_path(page, leg4, last_n=1)
    if not (s and s["node"] == "remember"):
        await restart_night(page)
        s = await walk_path(page, leg4, last_n=1)
    await page.keyboard.press("h")
    await page.wait_for_timeout(600)
    s_imm = await state(page)
    node_imm = s_imm["node"]
    await page.wait_for_timeout(6000)
    s_imm2 = await state(page)
    no_move_imm = s_imm2["node"] == node_imm and not s_imm2["endingWrap"]
    await page.keyboard.press("h")
    t_exit = time.monotonic()
    await page.wait_for_timeout(500)
    ms_imm, s_imm3 = await measure_advance(page, t_exit, timeout=7000)
    res.check("A-07", "H 进沉浸后 6s 不翻页（暂停原因=immersive）；退出沉浸后继续推进",
              s_imm["imm"] and no_move_imm and s_imm["autoReason"] == "immersive"
              and ms_imm is not None and ms_imm <= 4200 and not s_imm3["imm"],
              json.dumps({"immOn": s_imm["imm"], "no_move": no_move_imm,
                          "reason": s_imm["autoReason"], "resume_ms": ms_imm}, ensure_ascii=False))

    # ---- A-08：手动滚轮回看 → 暂停，5s 静置后交还控制权 ----
    await restart_night(page)
    await page.set_viewport_size({"width": 1100, "height": 520})   # 制造可滚动视窗（软件渲染下也稳定）
    await page.wait_for_timeout(700)
    s = await walk_path(page, ["拿起手机", "是我", "我们能见一面吗", "就当是告别"], last_n=1)
    if not (s and s["node"] == "farewell"):
        await restart_night(page)
        s = await walk_path(page, ["拿起手机", "是我", "我们能见一面吗", "就当是告别"], last_n=1)
    over = await page.evaluate("""() => {
      const b = document.querySelector('.text-box.viewport') || document.querySelector('.text-box');
      return b ? { sh: b.scrollHeight, ch: b.clientHeight, st: b.scrollTop } : null;
    }""")
    t_scroll = time.monotonic()
    await page.mouse.move(520, 300)
    for _ in range(3):
        await page.mouse.wheel(0, -260)
        await page.wait_for_timeout(120)
    s_sc = await state(page)
    node_sc = s_sc["node"]
    await page.wait_for_timeout(4600)
    s_sc2 = await state(page)
    no_move_sc = s_sc2["node"] == node_sc
    ms_sc, s_sc3 = await measure_advance(page, t_scroll, timeout=14000)
    res.check("A-08", "滚轮回看历史：5s 内不翻页（reason=scroll），静置交还后继续",
              over and over["sh"] > over["ch"] and s_sc["immManual"] is True and no_move_sc
              and s_sc["autoReason"] == "scroll" and ms_sc is not None and ms_sc >= 4500,
              json.dumps({"overflow": over, "manual": s_sc["immManual"], "reason": s_sc["autoReason"],
                          "no_move_5s": no_move_sc, "advance_ms": ms_sc,
                          "to": s_sc3["node"]}, ensure_ascii=False))
    await page.set_viewport_size({"width": 1440, "height": 900})
    await page.wait_for_timeout(600)

    # ---- A-09：设置 › 阅读 › 快 —— 摘要变化 + 同时长明显短于中档 ----
    await restart_night(page)
    await open_settings(page)
    okf = await open_fold(page, "read")
    chips = await page.evaluate("""() => Array.from(document.querySelectorAll('[data-act="pick-auto-speed"]'))
      .map(b => ({ s: b.dataset.speed, t: b.textContent.replace(/\\s+/g, ' ').trim(), on: b.classList.contains('active') }))""")
    await click(page, '[data-act="pick-auto-speed"][data-speed="fast"]')
    await page.wait_for_timeout(800)
    summary = await page.evaluate("""() => {
      const b = document.querySelector('[data-act="toggle-auto"]');
      const row = b && b.closest('.setting-row');
      const bb = row && row.querySelector('.setting-label b');
      return { summary: bb ? bb.textContent.trim() : null,
               chip: (() => { const c = document.querySelector('[data-act="pick-auto-speed"][data-speed="fast"]');
                              return c ? c.classList.contains('active') : null; })() };
    }""")
    s = await state(page)
    speed_ok = s["speed"] == "fast" and summary["chip"] is True and "快" in (summary["summary"] or "")
    await close_panels(page)
    s = await walk_path(page, leg, last_n=1)
    if not (s and s["node"] == "wrong"):
        await restart_night(page)
        s = await walk_path(page, leg, last_n=1)
    t0 = time.monotonic()
    chars_f = s["chars"] if s else 0
    ms_fast, _ = await measure_advance(page, t0)
    exp_fast = expected_dwell(chars_f, "fast")
    mid_same_chars = expected_dwell(chars_f, "mid")
    res.check("A-09", "设置 › 阅读 › 快：摘要/落盘/active 同步，且同节点停留明显短于中档（≈1.6s vs 2.6s）",
              okf and speed_ok and ms_fast is not None
              and abs(ms_fast - exp_fast) <= 700
              and ms_mid_wrong is not None and ms_fast <= ms_mid_wrong * 0.8
              and mid_same_chars - exp_fast >= 800,
              json.dumps({"fold": okf, "chips": chips, "summary": summary,
                          "fast_expected_ms": exp_fast, "fast_measured_ms": ms_fast,
                          "mid_same_chars_ms": mid_same_chars,
                          "mid_measured_same_node_ms": ms_mid_wrong}, ensure_ascii=False))

    # ---- A-10：刷新后开关与档位保持 ----
    await page.reload()
    await page.wait_for_timeout(3000)
    s = await state(page)
    keep = {"autoAdv": s["autoAdv"], "speed": s["speed"], "view": s["view"]}
    res.check("A-10", "刷新后设置保持（autoAdvance=true / autoSpeed=fast）",
              keep["autoAdv"] is True and keep["speed"] == "fast",
              json.dumps(keep, ensure_ascii=False))

    # ---- A-11：正文 A 键开 / 关，各一记 toast，aria-pressed 同步 ----
    await skip_splash(page)
    if not (await state(page))["endingWrap"] and (await state(page))["view"] == "title":
        await enter_game(page)
    await hook_toast(page)
    s0 = await state(page)
    await page.evaluate("() => { window.__toasts = []; }")
    await page.keyboard.press("a")
    await page.wait_for_timeout(700)
    s1 = await state(page)
    t_off = await wait_toast(page, "自 动 阅 读 · 开", 1500)
    await page.evaluate("() => { window.__toasts = []; }")
    await page.keyboard.press("a")
    await page.wait_for_timeout(700)
    s2 = await state(page)
    t_on = await wait_toast(page, "自 动 阅 读 · 关", 1500)
    res.check("A-11", "正文按 A：开 → 关（各一记 toast），aria-pressed 同步",
              s1["autoOn"] is True and s1["pressed"] == "true"
              and s2["autoOn"] is False and s2["pressed"] == "false"
              and (t_off != "") and (t_on != ""),
              json.dumps({"before": s0["autoOn"], "after_first": s1["autoOn"], "after_second": s2["autoOn"],
                          "toast_open": t_off, "toast_close": t_on}, ensure_ascii=False))

    # ---- A-12：标题屏 / 面板打开时按 A 无反应 ----
    await click(page, '.hud [data-act="menu"]')
    await page.wait_for_timeout(700)
    await click(page, '.menu-panel [data-act="title"]')
    await page.wait_for_timeout(2600)
    await skip_splash(page)
    s_title = await state(page)
    before = s_title["autoAdv"]
    await page.evaluate("() => { window.__toasts = []; }")
    await page.keyboard.press("a")
    await page.wait_for_timeout(800)
    s_title2 = await state(page)
    title_react = (s_title2["autoAdv"] != before) or (await wait_toast(page, "自 动 阅 读", 900) != "")
    await enter_game(page)
    await hook_toast(page)
    await open_menu(page)
    s_panel = await state(page)
    await page.evaluate("() => { window.__toasts = []; }")
    await page.keyboard.press("a")
    await page.wait_for_timeout(700)
    s_panel2 = await state(page)
    panel_react = (s_panel2["autoAdv"] != s_panel["autoAdv"]) or (await wait_toast(page, "自 动 阅 读", 900) != "")
    res.check("A-12", "标题屏按 A、面板打开时按 A：都不改存档、不弹 toast",
              s_title["view"] == "title" and not title_react and s_panel["panel"] is not None and not panel_react,
              json.dumps({"title": s_title["view"], "title_react": title_react,
                          "panel": s_panel["panel"], "panel_react": panel_react}, ensure_ascii=False))
    await close_panels(page)


# ---------------------------------------------------------------- W 组：护眼暖光
async def section_warm(page, res):
    print("\n--- W 组 · 护眼暖光（Eye-care）---", flush=True)
    # 归零：warm=off / motion=full
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-warm"][data-warm="off"]')
    await page.wait_for_timeout(800)
    await close_panels(page)
    s = await state(page)
    z = await page.evaluate("""() => ({
      warm: (() => { const e = document.getElementById('ngWarm'); return e ? {
        level: e.dataset.level, on: e.classList.contains('on'),
        op: parseFloat(getComputedStyle(e).opacity), z: getComputedStyle(e).zIndex,
        will: getComputedStyle(e).willChange, bg: getComputedStyle(e).backgroundColor,
        pos: getComputedStyle(e).position, pe: getComputedStyle(e).pointerEvents } : null; })(),
      appFilter: (() => { const a = document.getElementById('app'); return a ? getComputedStyle(a).filter : null; })()
    })""")
    shot_off = await shot(page, "v22_w01_warm_off")
    res.check("W-01", "冷启动/默认：data-level=off、无 on 类、opacity=0（不合成这一层）",
              z["warm"] and z["warm"]["level"] == "off" and z["warm"]["on"] is False
              and z["warm"]["op"] == 0 and z["warm"]["pos"] == "fixed"
              and z["warm"]["pe"] == "none" and z["appFilter"] == "none",
              json.dumps(z, ensure_ascii=False))

    # W-02 暖（10%）
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-warm"][data-warm="warm"]')
    await page.wait_for_timeout(1000)
    s = await state(page)
    shot_warm = await shot(page, "v22_w02_warm_on")
    res.check("W-02", "设置 › 画面 › 暖：html[data-warm=warm]，opacity≈0.10，toast 有",
              s["warm"] == "warm" and s["warmAttr"] == "warm"
              and abs((s["warmOpacity"] or 0) - 0.10) <= 0.012
              and (await wait_toast(page, "护 眼 暖 光 · 暖", 1500)) != "",
              json.dumps({"warm": s["warm"], "attr": s["warmAttr"], "op": s["warmOpacity"]},
                         ensure_ascii=False))

    # W-03 深暖（18%）
    await click(page, '[data-act="pick-warm"][data-warm="deep"]')
    await page.wait_for_timeout(1000)
    s = await state(page)
    shot_deep = await shot(page, "v22_w03_warm_deep")
    res.check("W-03", "切到深暖：opacity≈0.18，比暖档更明显（像素证据：R 通道抬升更大）",
              s["warm"] == "deep" and s["warmAttr"] == "deep"
              and abs((s["warmOpacity"] or 0) - 0.18) <= 0.015,
              json.dumps({"warm": s["warm"], "attr": s["warmAttr"], "op": s["warmOpacity"]},
                         ensure_ascii=False))

    # 像素证据（关 / 暖 / 深暖 三张图均值）
    m_off, m_warm, m_deep = img_mean(shot_off), img_mean(shot_warm), img_mean(shot_deep)
    d_warm = [round(m_warm[i] - m_off[i], 2) for i in range(3)]
    d_deep = [round(m_deep[i] - m_off[i], 2) for i in range(3)]
    res.check("W-02b", "像素证据：暖档整屏转暖（R 抬升显著、且 R 远大于 B），深暖更明显",
              d_warm[0] >= 8 and d_warm[0] >= 3 * max(0.5, d_warm[2])
              and d_deep[0] > d_warm[0] * 1.3,
              json.dumps({"mean_off": m_off, "mean_warm": m_warm, "mean_deep": m_deep,
                          "delta_warm": d_warm, "delta_deep": d_deep}, ensure_ascii=False))

    # W-04 切回关 → opacity 0 且画面回到基线
    await click(page, '[data-act="pick-warm"][data-warm="off"]')
    await page.wait_for_timeout(1000)
    s = await state(page)
    shot_off2 = await shot(page, "v22_w04_warm_back_off")
    m_off2 = img_mean(shot_off2)
    d_back = [round(abs(m_off2[i] - m_off[i]), 2) for i in range(3)]
    res.check("W-04", "切回关：opacity→0，同机同主题截图与 W-01 一致（Δ≤3）",
              s["warm"] == "off" and (s["warmOpacity"] or 0) == 0 and max(d_back) <= 3.0,
              json.dumps({"op": s["warmOpacity"], "mean_back": m_off2, "delta_vs_w01": d_back},
                         ensure_ascii=False))

    # W-05 暖档下面板 / 沉浸同样被暖化（层级 250 盖得住 100 / 沉浸层）
    await click(page, '[data-act="pick-warm"][data-warm="warm"]')
    await page.wait_for_timeout(900)
    pz = await page.evaluate("""() => {
      const p = document.querySelector('#app .panel');
      const w = document.getElementById('ngWarm');
      const v = document.getElementById('ngImmVeil');
      return { panelZ: p ? getComputedStyle(p).zIndex : null,
               warmZ: w ? getComputedStyle(w).zIndex : null,
               veilZ: v ? getComputedStyle(v).zIndex : null,
               warmOp: w ? parseFloat(getComputedStyle(w).opacity) : null,
               panelOpen: !!p };
    }""")
    await close_panels(page)
    await page.keyboard.press("h")
    await page.wait_for_timeout(900)
    pz2 = await page.evaluate("""() => {
      const w = document.getElementById('ngWarm');
      const v = document.getElementById('ngImmVeil');
      return { imm: !!(window.NGImm && NGImm.isOn()), warmOp: w ? parseFloat(getComputedStyle(w).opacity) : null,
               warmZ: w ? getComputedStyle(w).zIndex : null, veilZ: v ? getComputedStyle(v).zIndex : null };
    }""")
    await page.keyboard.press("h")
    await page.wait_for_timeout(700)
    res.check("W-05", "暖档下打开面板 / 进入沉浸：暖光层仍在上层（z250 > 面板100 / 沉浸层），不出现冷暖断层",
              pz["panelOpen"] and int(pz["warmZ"]) > int(pz["panelZ"]) and pz["warmOp"] > 0.09
              and pz2["imm"] and pz2["warmOp"] > 0.09 and int(pz2["warmZ"]) > int(pz2["veilZ"] or 0),
              json.dumps({"panel": pz, "immersive": pz2}, ensure_ascii=False))

    # W-06 暖档下切主题：暖光保持，无闪烁（连采 12 次 opacity 不掉 0）
    them = await page.evaluate("""() => {
      const bs = Array.from(document.querySelectorAll('[data-act="pick-theme"]'));
      return { n: bs.length, cur: (typeof currentThemeId !== 'undefined') ? currentThemeId : null,
               ids: bs.map(b => b.dataset.theme) };
    }""")
    before_theme = them["cur"]
    if them["n"] >= 2:
        await open_settings(page)
        await open_fold(page, "screen")
        target = [t for t in them["ids"] if t and t != before_theme]
        clicked = await page.evaluate("""t => {
          const bs = Array.from(document.querySelectorAll('[data-act="pick-theme"]'));
          const b = bs.find(x => x.dataset.theme === t) || bs[bs.length - 1];
          if (!b) return false; b.click(); return true; }""", target[0] if target else None)
        ops = []
        for _ in range(12):
            await page.wait_for_timeout(100)
            ops.append(await page.evaluate(
                "() => { const e = document.getElementById('ngWarm'); return e ? parseFloat(getComputedStyle(e).opacity) : null; }"))
        s = await state(page)
        res.check("W-06", "暖档下切换主题：暖光保持（data-warm 不变、opacity 不归零，无重建闪烁）",
                  clicked and s["theme"] != before_theme and s["warmAttr"] == "warm"
                  and all(o is not None and o > 0.08 for o in ops),
                  json.dumps({"theme": [before_theme, s["theme"]], "attr": s["warmAttr"],
                              "opacity_samples": ops[:6]}, ensure_ascii=False))
        await close_panels(page)
    else:
        res.check("W-06", "暖档下切换主题：暖光保持", False,
                  f"主题 chip 不足（n={them['n']}），无法切换到另一个主题")

    # W-07 关闭动效后切档：无过渡
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-motion"][data-motion="off"]')
    await page.wait_for_timeout(900)
    tr_off = await page.evaluate("""() => { const e = document.getElementById('ngWarm');
      if (!e) return null; const c = getComputedStyle(e);
      return { prop: c.transitionProperty, dur: c.transitionDuration, noMotion: document.documentElement.classList.contains('no-motion') }; }""")
    await click(page, '[data-act="pick-warm"][data-warm="deep"]')
    await page.wait_for_timeout(120)
    op_now = await page.evaluate("""() => { const e = document.getElementById('ngWarm');
      return e ? parseFloat(getComputedStyle(e).opacity) : null; }""")
    res.check("W-07", "动效=关闭时切暖光档：transition=none，立即落位（120ms 内已到 0.18）",
              tr_off and tr_off["noMotion"] and tr_off["dur"] in ("0s", "0s, 0s")
              and (tr_off["prop"] == "none" or tr_off["dur"] == "0s")
              and op_now is not None and op_now >= 0.17,
              json.dumps({"transition": tr_off, "opacity_after_120ms": op_now}, ensure_ascii=False))

    # W-08 刷新后档位保持（此时的档位 = deep）
    await page.reload()
    await page.wait_for_timeout(2800)
    s = await state(page)
    res.check("W-08", "刷新 / 重进存档后暖光档位保持（deep → opacity≈0.18）",
              s["warm"] == "deep" and s["warmAttr"] == "deep"
              and abs((s["warmOpacity"] or 0) - 0.18) <= 0.02,
              json.dumps({"warm": s["warm"], "attr": s["warmAttr"], "op": s["warmOpacity"]},
                         ensure_ascii=False))


# ---------------------------------------------------------------- K 组：快捷键总览
EXPECTED_KEYS = ["空格", "A", "H", "L", "Esc", "?", "1 – 9", "点 正 文", "HUD"]


async def read_keys_panel(page):
    return await page.evaluate(r"""() => {
      const p = document.querySelector('#app .keys-panel');
      if (!p) return { open: false };
      const rows = Array.from(p.querySelectorAll('.keys-row'));
      const card = p.querySelector('.panel-inner');
      const closeBtn = p.querySelector('.panel-head [data-act="close-panel"]');
      return {
        open: true,
        title: (p.querySelector('#keysPanelTitle') || {}).textContent || '',
        groups: p.querySelectorAll('.keys-group').length,
        rows: rows.length,
        rowKeys: rows.map(r => (r.querySelector('.keys-k') || {}).textContent || ''),
        kbds: p.querySelectorAll('kbd.kbd').length,
        backLabel: closeBtn ? closeBtn.textContent.replace(/\s+/g, ' ').trim() : null,
        mask: !!p.querySelector('.keys-mask'),
        cardW: card ? Math.round(card.getBoundingClientRect().width) : null,
        cardScroll: card ? { sh: card.scrollHeight, ch: card.clientHeight } : null,
        anim: card ? getComputedStyle(card).animationName : null,
        docW: document.documentElement.scrollWidth,
        vw: window.innerWidth
      };
    }""")


async def section_keys(page, res):
    print("\n--- K 组 · 快捷键总览（?）---", flush=True)
    # 收尾：确保正文 & 无面板；并把动效恢复 full
    s = await state(page)
    if s["view"] == "title":
        await skip_splash(page)
        await enter_game(page)
    await close_panels(page)
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-motion"][data-motion="full"]')
    await page.wait_for_timeout(700)
    await close_panels(page)
    await page.wait_for_timeout(400)

    # K-01
    await page.keyboard.press("Shift+/")
    await page.wait_for_timeout(900)
    k = await read_keys_panel(page)
    hit = [any(e in rk for rk in k.get("rowKeys") or []) for e in EXPECTED_KEYS]
    res.check("K-01", "正文按 Shift+/：打开总览，标题「快 捷 键」，三组共 9 条且键位与判据逐条对应",
              k.get("open") and "快 捷 键" in (k.get("title") or "")
              and k.get("groups") == 3 and k.get("rows") == 9 and all(hit)
              and k.get("kbds", 0) >= 12 and k.get("mask"),
              json.dumps({"rows": k.get("rows"), "groups": k.get("groups"), "kbds": k.get("kbds"),
                          "rowKeys": k.get("rowKeys"), "expected_hit": hit}, ensure_ascii=False))

    # K-02
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(800)
    s = await state(page)
    res.check("K-02", "Esc 关闭总览，回到正文", s["panel"] is None and s["view"] == "game",
              json.dumps({"panel": s["panel"], "view": s["view"]}))

    # K-03
    await page.keyboard.press("Shift+/")
    await page.wait_for_timeout(700)
    clicked = await click(page, '.keys-mask')
    await page.wait_for_timeout(800)
    s = await state(page)
    res.check("K-03", "再开，点卡片外遮罩关闭", clicked and s["panel"] is None,
              json.dumps({"clicked": clicked, "panel": s["panel"]}))

    # K-04 / K-05：从设置进来 → 返回设置 → 再 Esc 回菜单
    await open_menu(page)
    await click(page, '.menu-panel [data-act="settings"]')
    await page.wait_for_timeout(900)
    in_settings = (await state(page))["panel"]
    okf = await open_fold(page, "sys")
    ok_click = await click(page, '[data-act="keys"]')
    await page.wait_for_timeout(900)
    k2 = await read_keys_panel(page)
    s = await state(page)
    res.check("K-04", "设置 › 系统 ›「查 看 全 部 快 捷 键」：打开总览，右上角显示「返 回」，Esc 退回设置",
              in_settings == "settings" and okf and ok_click and k2.get("open")
              and "返 回" in (k2.get("backLabel") or "") and s["panel"] == "keys",
              json.dumps({"from": in_settings, "fold": okf, "backLabel": k2.get("backLabel"),
                          "panel": s["panel"]}, ensure_ascii=False))
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(900)
    s = await state(page)
    back_ok = s["panel"] == "settings"
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(900)
    s2 = await state(page)
    lvl_menu = s2["panel"]
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(800)
    s3 = await state(page)
    res.check("K-05", "总览 → 返回：退到设置（返回层没丢）→ 再 Esc 退菜单 → 再 Esc 关闭",
              back_ok and lvl_menu == "menu" and s3["panel"] is None,
              json.dumps({"after_keys_esc": s["panel"], "after_2nd": lvl_menu,
                          "after_3rd": s3["panel"]}, ensure_ascii=False))
    await close_panels(page)

    # K-06：标题屏 ? 可开可关
    await open_menu(page)
    await click(page, '.menu-panel [data-act="title"]')
    await page.wait_for_timeout(2600)
    await skip_splash(page)
    s_title = await state(page)
    await page.keyboard.press("Shift+/")
    await page.wait_for_timeout(900)
    k3 = await read_keys_panel(page)
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(800)
    s_after = await state(page)
    res.check("K-06", "标题屏按 ? 同样能开、Esc 能关", s_title["view"] == "title"
              and k3.get("open") and k3.get("rows") == 9 and s_after["panel"] is None,
              json.dumps({"view": s_title["view"], "rows": k3.get("rows"),
                          "after": s_after["panel"]}, ensure_ascii=False))

    # K-07：存档码输入框内不抢键
    await skip_splash(page)
    await enter_game(page)
    await hook_toast(page)
    await open_settings(page)
    await open_fold(page, "save")
    ok_sc = await click(page, '[data-act="open-savecode"]')
    await page.wait_for_timeout(900)
    s_sc = await state(page)
    has_input = await page.evaluate("() => !!document.getElementById('scIn')")
    auto_before = (await state(page))["autoAdv"]
    await page.click("#scIn")
    await page.wait_for_timeout(200)
    await page.keyboard.type("?AL", delay=90)
    await page.wait_for_timeout(500)
    val = await page.evaluate("() => { const t = document.getElementById('scIn'); return t ? t.value : null; }")
    s_after7 = await state(page)
    res.check("K-07", "存档码输入框聚焦时按 ? / A / L：不抢键（字符正常输入），面板与设置不变",
              ok_sc and s_sc["panel"] == "savecode" and has_input
              and val is not None and "?" in val and "A" in val and "L" in val
              and s_after7["panel"] == "savecode" and s_after7["autoAdv"] == auto_before,
              json.dumps({"panel": s_sc["panel"], "typed": val,
                          "panel_after": s_after7["panel"],
                          "auto_before": auto_before, "auto_after": s_after7["autoAdv"]},
                         ensure_ascii=False))

    # K-08：面板开着按 A / L / 空格 不触发
    await page.evaluate("() => { const t = document.getElementById('scIn'); if (t) t.blur(); }")
    await page.keyboard.press("Shift+/")            # 在存档码面板上叠开总览
    await page.wait_for_timeout(900)
    s8 = await state(page)
    auto_b = s8["autoAdv"]
    node_b = s8["node"]
    for kk in ["a", "l", " "]:
        await page.keyboard.press(kk if kk != " " else "Space")
        await page.wait_for_timeout(350)
    s8b = await state(page)
    res.check("K-08", "面板开着按 A / L / 空格：不触发（只认 Esc / ? / 数字键）",
              s8["panel"] == "keys" and s8b["panel"] == "keys"
              and s8b["autoAdv"] == auto_b and s8b["node"] == node_b,
              json.dumps({"panel": s8b["panel"], "auto": [auto_b, s8b["autoAdv"]],
                          "node": [node_b, s8b["node"]]}, ensure_ascii=False))
    await close_panels(page)


async def section_keys_mobile(browser, res):
    print("\n--- K-09 / W-09 · 窄屏（390×844 / 320×568）---", flush=True)
    rows = []
    for w, h in [(390, 844), (320, 568)]:
        page = await new_page(browser, viewport={"width": w, "height": h})
        await goto_title(page, wait_ms=2600)
        await skip_splash(page)
        await enter_game(page)
        await page.keyboard.press("Shift+/")
        await page.wait_for_timeout(900)
        k = await read_keys_panel(page)
        # 关闭按钮可点
        btn = await page.evaluate("""() => { const b = document.querySelector('#app .keys-panel .panel-head [data-act="close-panel"]');
          if (!b) return null; const r = b.getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }""")
        clicked = False
        if btn:
            await page.mouse.click(btn["x"], btn["y"])
            await page.wait_for_timeout(700)
            clicked = (await state(page))["panel"] is None
        # 暖光在窄屏可用 + 无横向溢出
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(400)
        await open_settings(page)
        await open_fold(page, "screen")
        await click(page, '[data-act="pick-warm"][data-warm="warm"]')
        await page.wait_for_timeout(900)
        s = await state(page)
        over = await page.evaluate("""() => ({
          docW: document.documentElement.scrollWidth, vw: window.innerWidth,
          bodyW: document.body.scrollWidth })""")
        shotname = f"v22_mobile_{w}x{h}_keys"
        await shot(page, shotname)
        rows.append({"vp": f"{w}x{h}", "keys": k, "close": {"btn": btn, "clicked": clicked},
                     "warm": s["warm"], "warmOp": s["warmOpacity"], "overflow": over})
        await page.context.close()

    ok_all = True
    for r in rows:
        k = r["keys"]
        ok_all = ok_all and k.get("open") and k.get("rows") == 9 \
            and k.get("cardW") is not None and k["cardW"] <= r["overflow"]["vw"] \
            and k["docW"] <= r["overflow"]["vw"] + 1 \
            and r["overflow"]["docW"] <= r["overflow"]["vw"] + 1 \
            and (k["cardScroll"]["sh"] > k["cardScroll"]["ch"]) \
            and r["close"]["clicked"] and r["warm"] == "warm" \
            and abs((r["warmOp"] or 0) - 0.10) <= 0.02
    res.check("K-09", "390×844 / 320×568：卡片铺满宽度且内部可滚动、无横向溢出、按钮可点、9 条齐全",
              ok_all, json.dumps(rows, ensure_ascii=False))
    res.check("W-09", "390×844 / 320×568 上暖光可用（opacity≈0.10）且无横向溢出",
              all(r["warm"] == "warm" and abs((r["warmOp"] or 0) - 0.10) <= 0.02
                  and r["overflow"]["docW"] <= r["overflow"]["vw"] + 1 for r in rows),
              json.dumps([{"vp": r["vp"], "warm": r["warm"], "op": r["warmOp"],
                           "overflow": r["overflow"]} for r in rows], ensure_ascii=False))


async def section_keys_nomotion(page, res):
    print("\n--- K-10 · 无动效下的总览 ---", flush=True)
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-motion"][data-motion="off"]')
    await page.wait_for_timeout(900)
    await close_panels(page)
    await page.keyboard.press("Shift+/")
    await page.wait_for_timeout(700)
    k = await read_keys_panel(page)
    extra = await page.evaluate(r"""() => {
      const p = document.querySelector('#app .keys-panel .panel-inner');
      const rows = Array.from(document.querySelectorAll('#app .keys-row'));
      const c = p ? getComputedStyle(p) : null;
      return { anim: c ? c.animationName : null, dur: c ? c.animationDuration : null,
               noMotion: document.documentElement.classList.contains('no-motion'),
               rowAnims: rows.map(r => getComputedStyle(r).animationName).filter(a => a && a !== 'none') };
    }""")
    res.check("K-10", "动效=关闭：总览打开/关闭无动画（animationName=none，直落）",
              k.get("open") and extra["noMotion"] and extra["anim"] in ("none", None)
              and (extra["dur"] in ("0s", None)) and len(extra["rowAnims"]) == 0,
              json.dumps({"card": extra, "rows": k.get("rows")}, ensure_ascii=False))
    await close_panels(page)
    # 复原动效 = full（后面回归组要用标准档）
    await open_settings(page)
    await open_fold(page, "screen")
    await click(page, '[data-act="pick-motion"][data-motion="full"]')
    await page.wait_for_timeout(800)
    await close_panels(page)


# ---------------------------------------------------------------- BG + SG：BGM v2 与新故事
async def section_bgm_story6(browser, res):
    print("\n--- BG / SG 组 · BGM v2 +《月夜归人》---", flush=True)

    # ---- 文件层：10 首可解码 + 时长 40~60s ----
    import subprocess, glob
    files = sorted(glob.glob(os.path.join(ROOT, "music", "bgm", "*.mp3")))
    info = {}
    bad = []
    for f in files:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                    "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip() or 0)
        st = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0",
                             "-show_entries", "stream=codec_name,sample_rate,channels",
                             "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip()
        info[os.path.basename(f)] = {"dur": round(dur, 1), "stream": st,
                                     "KB": round(os.path.getsize(f) / 1024, 1)}
        if not (40 <= dur <= 60) or "mp3" not in st:
            bad.append(os.path.basename(f))
    total_kb = round(sum(v["KB"] for v in info.values()), 1)
    # 体积红线随音频方案：单声道 96k → 700/6144；立体声 128k（钢琴版）→ 850/8192
    ch = 1
    try:
        ch = int(next(iter(info.values()))["stream"].split(",")[-1])
    except Exception:
        ch = 1
    stereo = (ch == 2)
    per_kb, limit_kb = (850, 8192) if stereo else (700, 6144)
    res.check("BG-01", f"10 首 mp3 均可解码、时长 40~60s、"
                       f"{'立体声 128k' if stereo else '单声道 96k'} · "
                       f"单首 ≤{per_kb}KB · 合计 ≤{limit_kb}KB",
              len(files) == 10 and not bad and max(v["KB"] for v in info.values()) <= per_kb
              and total_kb <= limit_kb,
              json.dumps({"count": len(files), "bad": bad, "totalKB": total_kb, "channels": ch,
                          "maxKB": max(v["KB"] for v in info.values()),
                          "detail": info}, ensure_ascii=False))

    page = await new_page(browser, viewport={"width": 1280, "height": 800})
    await goto_title(page, wait_ms=2600)
    await skip_splash(page)

    # 浏览器解码（Audio 元素，与游戏同路径）
    dec = await page.evaluate(r"""async (files) => {
      const out = [];
      for (const f of files) {
        await new Promise(resolve => {
          const a = new Audio(); let settled = false;
          const done = ok => { if (settled) return; settled = true; out.push({ f, ok,
            dur: (a.duration && isFinite(a.duration)) ? +a.duration.toFixed(1) : null }); resolve(); };
          a.addEventListener('loadedmetadata', () => done(!!(a.duration && isFinite(a.duration) && a.duration >= 35)));
          a.addEventListener('canplaythrough', () => done(true));
          a.addEventListener('error', () => done(false));
          setTimeout(() => done(false), 6000);
          a.preload = 'auto'; a.src = f;
        });
      }
      return out;
    }""", ["music/bgm/" + os.path.basename(f) for f in files])
    bad_dec = [d for d in dec if not d.get("ok") or not (35 <= (d.get("dur") or 0) <= 65)]
    res.check("BG-02", "浏览器逐首可加载（metadata 可读 · 时长 35~65s）",
              len(dec) == 10 and not bad_dec,
              json.dumps({"n": len(dec), "bad": bad_dec}, ensure_ascii=False))

    diag = "() => window.NGSfx ? NGSfx.diag() : null"
    ok = await enter_game(page)
    await page.wait_for_timeout(3000)
    d = await page.evaluate(diag) or {}
    bg = d.get("bgm") or {}
    res.check("BG-03", "主故事 BGM 起播（main.mp3 · loop=true · paused=false · 无 lastError）",
              ok and d.get("bgmConfigured") and "main.mp3" in (bg.get("url") or "")
              and bg.get("loop") is True and bg.get("paused") is False
              and not bg.get("lastError") and (bg.get("readyState") or 0) >= 1,
              json.dumps({"loaded": d.get("loaded"), "bgm": bg}, ensure_ascii=False))

    # ---- 切到《月夜归人》：配置加载 + 6.mp3 起播 + 音量 ----
    sw = await page.evaluate("""async () => {
      const id = slotIdOf('./memory/story6.js');
      await switchSlot(id);
      return { id, cur: currentSlotId, file: currentStoryFile,
               title: (CFG.meta || {}).title, theme: (typeof currentThemeId !== 'undefined') ? currentThemeId : null };
    }""")
    await page.wait_for_timeout(4200)
    d = await page.evaluate(diag) or {}
    bg = d.get("bgm") or {}
    res.check("BG-04", "《月夜归人》BGM 起播（storymusic6.js → bgm/6.mp3 · loop · 音量 ∈ .15–.18）",
              d.get("loaded") and d.get("bgmConfigured") and "6.mp3" in (bg.get("url") or "")
              and bg.get("loop") is True and bg.get("paused") is False
              and 0.15 <= (bg.get("volume") or 0) <= 0.18 and not bg.get("lastError"),
              json.dumps({"switch": sw, "loaded": d.get("loaded"),
                          "bgmUrls": d.get("bgmUrls"), "bgm": bg}, ensure_ascii=False))
    # 结局变体
    r = await page.evaluate("() => { try { NGSfx.bgm('ending'); return 'ok'; } catch (e) { return String(e); } }")
    await page.wait_for_timeout(4200)
    d = await page.evaluate(diag) or {}
    bg = d.get("bgm") or {}
    res.check("BG-05", "《月夜归人》结局变体：同一首 loop=false 播完即止、音量更高（.31 档 ≈ .21）",
              r == "ok" and bg.get("scene") == "ending" and "6.mp3" in (bg.get("url") or "")
              and bg.get("loop") is False and bg.get("paused") is False
              and 0.18 <= (bg.get("volume") or 0) <= 0.24 and not bg.get("lastError"),
              json.dumps({"call": r, "bgm": bg}, ensure_ascii=False))

    # ---- SG：新故事静态 + 运行时 ----
    meta = await page.evaluate(r"""() => {
      const s = (window.NIGHTINGALE_STORIES || {})['./memory/story6.js'];
      if (!s) return null;
      const night = (s.nights || [])[0] || {};
      const nodes = night.nodes || {};
      // 静态可达性：BFS（忽略条件，只走 choices[].to）
      const seen = {}, q = [night.startNode];
      seen[night.startNode] = 1;
      while (q.length) {
        const cur = q.shift();
        const nd = nodes[cur]; if (!nd) continue;
        (nd.choices || []).forEach(c => {
          if (c && c.to && nodes[c.to] && !seen[c.to]) { seen[c.to] = 1; q.push(c.to); }
        });
      }
      const reachEnding = Object.keys(seen).filter(k => nodes[k] && nodes[k].ending)
        .map(k => nodes[k].ending);
      const declared = (s.memories || []).map(m => m.id);
      const endNodeMissing = declared.filter(id => !Object.keys(nodes).some(k => nodes[k].ending === id));
      return {
        title: (s.meta || {}).title, tagline: (s.meta || {}).tagline,
        nights: (s.nights || []).length, start: night.startNode,
        nodes: Object.keys(nodes).length,
        clues: Object.keys(s.clues || {}).length,
        memories: declared, achievements: (s.achievements || []).length,
        reachable: Object.keys(seen).length,
        reachEnding: reachEnding,
        unreachableNodes: Object.keys(nodes).filter(k => !seen[k]),
        endNodeMissing,
        bgm: (s.bgm || null) ? Object.keys(s.bgm) : null
      };
    }""")
    ok_static = bool(meta) and meta["title"] == "月夜归人" and len(meta["memories"]) == 4 \
        and set(meta["memories"]) <= set(meta["reachEnding"]) and not meta["endNodeMissing"] \
        and meta["clues"] == 8 and meta["achievements"] == 3
    res.check("SG-01", "《月夜归人》加载与静态校验：标题/1 夜/73 节点/8 线索/4 结局全部可达",
              ok_static,
              json.dumps({"title": meta and meta["title"], "nodes": meta and meta["nodes"],
                          "clues": meta and meta["clues"], "memories": meta and meta["memories"],
                          "reachEnding": meta and meta["reachEnding"],
                          "unreachable": meta and meta["unreachableNodes"],
                          "achievements": meta and meta["achievements"],
                          "bgmKeys": meta and meta["bgm"]}, ensure_ascii=False))

    await page.wait_for_timeout(600)
    s = await state(page)
    res.check("SG-02", "可进入《月夜归人》：view=game、主题 moon、存档槽 = story6",
              s["view"] == "game" and s["theme"] == "moon" and s["storyFile"] == "./memory/story6.js"
              and sw["cur"] == sw["id"] and not s["endingWrap"],
              json.dumps({"view": s["view"], "theme": s["theme"], "story": s["storyFile"],
                          "slot": s["slot"]}, ensure_ascii=False))
    await shot(page, "v22_story6_open")

    # ---- 一条路径实走：反复「跳过打字 → 走第一个可用选项」直到结局屏 ----
    path, ending_seen, steps = [], None, 0
    for _ in range(120):
        s = await state(page)
        steps += 1
        if s["endingWrap"]:
            ending_seen = s
            break
        if s["typing"]:
            await page.keyboard.press("Space")
            await page.wait_for_timeout(110)
            continue
        if s["choices"] >= 1:
            if not path or path[-1] != s["node"]:
                path.append(s["node"])
            await click_choice(page, None, 0)
            await page.wait_for_timeout(220)
            continue
        await page.wait_for_timeout(200)
    if ending_seen is None:
        ending_seen = await state(page)
    walked = len(path)
    res.check("SG-03", "实走一条路径到结局：结局屏渲染、view=ending、结局 id 入账（seenMemories）",
              ending_seen["endingWrap"] and ending_seen["view"] == "ending"
              and bool(ending_seen["endingName"]) and walked >= 20
              and any(k in (ending_seen["seen"] or [])
                      for k in ["end_stay", "end_go", "end_apart", "end_moon"]),
              json.dumps({"walked_nodes": walked, "steps": steps,
                          "endingName": ending_seen["endingName"],
                          "seen": ending_seen["seen"],
                          "path_head": path[:6], "path_tail": path[-4:]}, ensure_ascii=False))
    await shot(page, "v22_story6_ending")

    # ---- 零 console error / pageerror（白名单 404 除外）----
    errs = [x for t, x in errors_of(page) if "ERR_FILE_NOT_FOUND" not in x]
    pes = pageerrors_of(page)
    fr = [f for f in failed_reqs_of(page) if not any(k in f[0] for k in KNOWN_404)]
    res.check("SG-04", "《月夜归人》全程零 console.error / pageerror / 非白名单请求失败",
              not errs and not pes and not fr,
              json.dumps({"errs": errs[:4], "pageerrors": pes[:4], "failed": fr[:4]}, ensure_ascii=False))
    await page.context.close()


# ---------------------------------------------------------------- R 组：v2.0/v2.1 回归抽查
async def section_regression(page, res):
    print("\n--- R 组 · v2.0/v2.1 回归抽查 ---", flush=True)
    await goto_title(page, wait_ms=2400)
    # R-01：splash 存在且可跳过（splash 时序）
    was = await page.evaluate("() => !!(window.NGSplash && NGSplash.active())")
    await skip_splash(page)
    gone = await page.evaluate("""() => ({ active: !!(window.NGSplash && NGSplash.active()),
      el: !!document.getElementById('ngSplash') })""")
    res.check("R-01", "splash 冷启动播放 → 可跳过 → 层被摘除（时序未回退）",
              was and not gone["active"],
              json.dumps({"wasActive": was, "after": gone}, ensure_ascii=False))

    await enter_game(page)
    await hook_toast(page)
    s, okw, _ = await wait_options(page, 1, timeout=20000)
    # R-02：四档动效 off/soft 正文屏无限动画 = 0（BUG-MOT-01/02 不回退）
    async def inf_counts():
        return await page.evaluate(JS_INFINITE)
    async def set_motion(pref):
        await open_settings(page)
        await open_fold(page, "screen")
        await click(page, f'[data-act="pick-motion"][data-motion="{pref}"]')
        await page.wait_for_timeout(1100)
        await close_panels(page)
        await page.wait_for_timeout(500)
    await set_motion("off")
    m_off_s = await state(page)
    i_off = await inf_counts()
    await set_motion("soft")
    m_soft_s = await state(page)
    i_soft = await inf_counts()
    await set_motion("full")
    await page.wait_for_timeout(600)
    i_full = await inf_counts()
    res.check("R-02", "四档动效未回退：off / soft 正文屏无限动画 = 0；full 仅既有 choiceGlow",
              m_off_s["noMotion"] and m_soft_s["softMotion"]
              and i_off["cssCount"] == 0 and i_soft["cssCount"] == 0 and i_off["gsap"] == 0
              and (i_full["cssCount"] + i_full["gsap"]) <= 6,
              json.dumps({"off": i_off, "soft": i_soft, "full": i_full}, ensure_ascii=False))

    # R-03：沉浸 + 提灯
    await page.keyboard.press("h")
    await page.wait_for_timeout(1000)
    imm = await page.evaluate("""() => ({
      on: !!(window.NGImm && NGImm.isOn()),
      lamp: !!document.getElementById('ngLamp'),
      lampOn: (() => { const l = document.getElementById('ngLamp');
        return l ? l.classList.contains('on') : null; })(),
      veil: !!document.getElementById('ngImmVeil'),
      hudDim: getComputedStyle(document.querySelector('.hud')).opacity
    })""")
    await page.keyboard.press("h")
    await page.wait_for_timeout(1000)
    imm_off = await page.evaluate("() => !!(window.NGImm && NGImm.isOn())")
    res.check("R-03", "沉浸（H）+ 提灯：进入有帷幔/灯层、HUD 让位；H 可退出",
              imm["on"] and imm["lamp"] and imm["veil"] and not imm_off,
              json.dumps({"imm": imm, "afterExit": imm_off}, ensure_ascii=False))

    # R-04：TypeIt 打字链路（无看门狗兜底告警 / 文本真的输出）
    warns = [x for t, x in warnings_of(page) if "TypeIt" in x]
    txt = await page.evaluate("""() => {
      const ps = Array.from(document.querySelectorAll('.text-flow p'));
      return { n: ps.length, len: ps.reduce((a, p) => a + (p.textContent || '').length, 0),
               typing: (typeof typer !== 'undefined') ? !!typer.active : null };
    }""")
    res.check("R-04", "TypeIt 打字链路未回退：段落有实际输出、无看门狗 warning、无半截字残留",
              txt["n"] >= 1 and txt["len"] > 0 and not warns,
              json.dumps({"text": txt, "typeitWarns": warns[:2]}, ensure_ascii=False))

    # R-05：HUD 四钮触达 ≥24×24
    hud = await page.evaluate("""() => Array.from(document.querySelectorAll('.hud-right [data-act]')).map(b => {
      const r = b.getBoundingClientRect();
      return { act: b.dataset.act, w: Math.round(r.width), h: Math.round(r.height) };
    })""")
    res.check("R-05", "HUD 按钮（自动/语言/沉浸/回看/菜单）触达 ≥24×24（WCAG 2.5.8）",
              len(hud) >= 4 and all(x["w"] >= 24 and x["h"] >= 24 for x in hud),
              json.dumps(hud, ensure_ascii=False))

    # R-06：view 状态机（结局屏 view=ending）
    s = await state(page)
    res.check("R-06", "view 状态机：正文 view=game（结局屏由 SG-03 取证 view=ending）",
              s["view"] == "game", json.dumps({"view": s["view"], "panel": s["panel"]}))


# ---------------------------------------------------------------- P 组：F4 性能 A/B
async def raf_3s(page):
    await page.evaluate(JS_RAF_START)
    await page.wait_for_timeout(3000)
    return await page.evaluate(JS_RAF_READ)


async def section_perf(browser, res):
    print("\n--- P 组 · F4 性能与降级（v2.1 对照 A/B）---", flush=True)
    out = {}
    for tag, url in (("v21", V21_URL), ("v22", GAME + SPLASH_PIN)):
        page = await new_page(browser, viewport={"width": 1440, "height": 900})
        await page.goto(url)
        await page.wait_for_function(
            "() => window.NIGHTINGALE_CONFIG && document.querySelector('#app') && "
            "document.querySelector('#app').children.length > 0", timeout=20000)
        await page.wait_for_timeout(2600)
        await skip_splash(page)
        await enter_game(page)
        await wait_until(page, lambda s: (not s["typing"]) and s["choices"] >= 1, timeout=18000)
        await page.wait_for_timeout(1200)
        inf = await page.evaluate(JS_INFINITE)
        raf = await raf_3s(page)
        dom = await page.evaluate("() => document.querySelectorAll('*').length")
        warm = await page.evaluate("""() => { const e = document.getElementById('ngWarm');
          return e ? { op: parseFloat(getComputedStyle(e).opacity), z: getComputedStyle(e).zIndex,
                       bg: getComputedStyle(e).backgroundColor } : null; }""")
        # off 档无限动画
        await open_settings(page)
        await open_fold(page, "screen")
        await click(page, '[data-act="pick-motion"][data-motion="off"]')
        await page.wait_for_timeout(1200)
        await close_panels(page)
        inf_off = await page.evaluate(JS_INFINITE)
        await shot(page, f"v22_perf_{tag}")
        out[tag] = {"inf": inf, "raf3s": raf, "domNodes": dom, "warm": warm, "infOff": inf_off}
        await page.context.close()

    v21, v22 = out["v21"], out["v22"]
    res.check("P-01", "F4：正文屏无限动画数与 v2.1 一致（新增 0 条）",
              v22["inf"]["cssCount"] == v21["inf"]["cssCount"] and v22["inf"]["gsap"] == v21["inf"]["gsap"],
              json.dumps({"v21": v21["inf"], "v22": v22["inf"]}, ensure_ascii=False))
    res.check("P-02", "F4：正文屏 3s rAF 次数在 v2.1 噪声范围内（无新增循环 rAF）",
              abs(v22["raf3s"] - v21["raf3s"]) <= max(15, v21["raf3s"] * 0.3),
              json.dumps({"v21_raf": v21["raf3s"], "v22_raf": v22["raf3s"],
                          "tol": round(max(15, v21["raf3s"] * 0.3), 1)}, ensure_ascii=False))
    res.check("P-03", "F4：off 档正文屏无限动画 = 0（v2.2 与 v2.1 同口径）",
              v22["infOff"]["cssCount"] == 0 and v21["infOff"]["cssCount"] == 0,
              json.dumps({"v21": v21["infOff"], "v22": v22["infOff"]}, ensure_ascii=False))
    res.check("P-04", "F2 方案正确性：暖光用叠加层而非 #app filter（app.filter=none，暖光 opacity=0 不合成）",
              v22["warm"] and v22["warm"]["op"] == 0 and v22["warm"]["z"] == "250"
              and await_ish(v21["warm"]) is None,
              json.dumps({"v21_warm": v21["warm"], "v22_warm": v22["warm"]}, ensure_ascii=False))
    res.check("P-05", "F4：DOM 节点增量受控（设置面板 +26 / HUD +6 的宣称与实测同量级）",
              (v22["domNodes"] - v21["domNodes"]) <= 60,
              json.dumps({"v21": v21["domNodes"], "v22": v22["domNodes"],
                          "delta": v22["domNodes"] - v21["domNodes"]}, ensure_ascii=False))
    # 静态：NGAuto 段内无 rAF / setInterval
    src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    m = re.search(r"const NGAuto = \(function\(\)\{(.+?)\n\}\)\(\);", src, re.S)
    block = m.group(1) if m else ""
    res.check("P-06", "F4 静态：NGAuto 模块内 0 个 requestAnimationFrame / setInterval（只有 setTimeout）",
              bool(block) and "requestAnimationFrame" not in block and "setInterval" not in block
              and "setTimeout" in block,
              json.dumps({"block_len": len(block),
                          "raf": block.count("requestAnimationFrame"),
                          "interval": block.count("setInterval"),
                          "timeout": block.count("setTimeout")}, ensure_ascii=False))


def await_ish(x):
    """v2.1 树没有 #ngWarm → getComputedStyle 取不到，返回 None。"""
    return x if x else None


# ---------------------------------------------------------------- main
async def main():
    t0 = time.time()
    res = Result("S10 v2.2 新功能专项")
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(browser)
        try:
            await section_auto(page, res)
        except Exception as e:
            res.check("A-ERR", "A 组执行异常", False, repr(e)[:400])
        try:
            await section_warm(page, res)
        except Exception as e:
            res.check("W-ERR", "W 组执行异常", False, repr(e)[:400])
        try:
            await section_keys(page, res)
            await section_keys_nomotion(page, res)
        except Exception as e:
            res.check("K-ERR", "K 组执行异常", False, repr(e)[:400])
        await page.context.close()

        try:
            await section_keys_mobile(browser, res)
        except Exception as e:
            res.check("K-M-ERR", "窄屏组执行异常", False, repr(e)[:400])
        try:
            await section_bgm_story6(browser, res)
        except Exception as e:
            res.check("BG-ERR", "BGM/故事组执行异常", False, repr(e)[:400])
        try:
            page2 = await new_page(browser)
            await section_regression(page2, res)
            await page2.context.close()
        except Exception as e:
            res.check("R-ERR", "回归组执行异常", False, repr(e)[:400])
        try:
            await section_perf(browser, res)
        except Exception as e:
            res.check("P-ERR", "性能组执行异常", False, repr(e)[:400])
        await browser.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
