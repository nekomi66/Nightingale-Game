# -*- coding: utf-8 -*-
"""S8 · BGM 链路
覆盖：10 首 mp3 文件层（ffprobe + 时长 40~60s + 体积按音频方案取红线）/
      体积红线两套：单声道 96k（v2 · encode_bgm.sh）700KB/6144KB；
                    立体声 128k（v3.9 · encode_bgm_piano.sh）850KB/8192KB —— 
                    按实际文件的声道数自动选，不是放宽，是两套产线各有各的账 /
      浏览器解码（fetch+decodeAudioData）/
      主故事 BGM 配置（storymusic_main.js / bgm/main.mp3，BUG-BGM-01 闭环）/
      切到 story1 后 BGM 真实起播（src/音量/loop/无 error）/
      结局变体（loop:false 不叠曲）/ BGM 开关 / 音量滑杆即时生效 / 零错误。
用法：python3 tools/qa/qa_bgm.py
"""
import sys, os, time, asyncio, json, subprocess, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

SCRIPT = "qa_bgm"
BGM_DIR = os.path.join(ROOT, "music", "bgm")

DIAG = "() => window.NGSfx ? NGSfx.diag() : null"


def ffprobe_file(path):
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    st = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0",
                         "-show_entries", "stream=codec_name,sample_rate,channels",
                         "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    return float(dur or 0), st


async def main():
    t0 = time.time()
    res = Result("S8 BGM 链路")
    files = sorted(glob.glob(os.path.join(BGM_DIR, "*.mp3")))

    # ============ 1 · 文件层 ============
    # v2.0 · T7-QA-02 断言口径更新：BUG-BGM-01 修复新增 bgm/main.mp3，
    # 资产由 8 首变 9 首（music/README.md 与 tools/make_bgm.py 均已自述 9 首）。
    # v2.2 · T7-QA-03：BGM 整体重制新增 bgm/6.mp3（《月夜归人》），资产 9 → 10 首；
    # 体积红线同时从「合计 ≤6MB」提到「合计 ≤6144KB」（docs/audio/bgm-v2-changelog.md §0）。
    # 体积红线跟着音频方案走（两套产线各有各的账，都不许超）：
    #   v2   · 单声道 96kbps  → 单首 ≤700KB   · 合计 ≤6144KB
    #   v3.9 · 立体声 128kbps → 单首 ≤850KB   · 合计 ≤8192KB
    sizes = {os.path.basename(f): os.path.getsize(f) for f in files}
    total_b = sum(sizes.values())
    max_b = max(sizes.values()) if sizes else 0
    ch = 1
    try:
        _, st0 = ffprobe_file(files[0])
        if st0:
            ch = int(st0.split(",")[-1])
    except Exception:
        ch = 1
    stereo = (ch == 2)
    per_kb = 850 if stereo else 700
    total_kb = 8192 if stereo else 6144
    res.check("S8-01", f"music/bgm 共 10 首 mp3（含 main.mp3 · 6.mp3 · "
                       f"{'立体声 128k' if stereo else '单声道 96k'} · "
                       f"单首 ≤{per_kb}KB · 合计 ≤{total_kb}KB）",
              len(files) == 10 and "main.mp3" in sizes and "6.mp3" in sizes
              and max_b <= per_kb * 1024 and total_b <= total_kb * 1024,
              json.dumps({"count": len(files), "totalKB": round(total_b / 1024, 1),
                          "maxKB": round(max_b / 1024, 1),
                          "channels": ch, "perKB": per_kb, "limitKB": total_kb,
                          "files": [f"{k}:{round(v / 1024, 1)}KB" for k, v in sizes.items()]},
                         ensure_ascii=False))
    bad = []
    for f in files:
        dur, st = ffprobe_file(f)
        if not (40 <= dur <= 60) or "mp3" not in st:
            bad.append({"file": os.path.basename(f), "dur": dur, "stream": st})
    res.check("S8-02", "10 首均为可解码 mp3 且时长 40~60s", len(bad) == 0,
              json.dumps(bad, ensure_ascii=False))
    res.info("S8-03.files", "文件层解码信息",
             json.dumps({os.path.basename(f): ffprobe_file(f) for f in files}, ensure_ascii=False))

    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        ctx = await b.new_context(viewport={"width": 1280, "height": 800})
        page = await ctx.new_page()
        page._qa_logs = []
        page.on("console", lambda m: page._qa_logs.append((m.type, m.text[:300])))
        page.on("pageerror", lambda e: page._qa_logs.append(("pageerror", str(e)[:400])))
        page._qa_failed_reqs = []
        page.on("requestfailed", lambda r: page._qa_failed_reqs.append((r.url[-90:], str(r.failure))))

        # ============ 2 · 浏览器加载/解码（Audio 元素，与游戏同路径）============
        await goto_title(page, wait_ms=2000)
        await skip_splash(page)
        dec = await page.evaluate("""async (files) => {
          const out = [];
          for (const f of files) {
            await new Promise(resolve => {
              const a = new Audio();
              let settled = false;
              const done = ok => { if (settled) return; settled = true;
                out.push({ file: f.split('/').pop(), ok,
                           dur: a.duration && isFinite(a.duration) ? +a.duration.toFixed(1) : null });
                resolve(); };
              a.addEventListener('loadedmetadata', () => {
                if (a.duration && isFinite(a.duration) && a.duration >= 35) done(true);
                else done(false);
              });
              a.addEventListener('canplaythrough', () => done(true));
              a.addEventListener('error', () => done(false));
              setTimeout(() => done(false), 6000);
              a.preload = 'auto';
              a.src = f;
            });
          } return out;
        }""", ["music/bgm/" + os.path.basename(f) for f in files])
        bad_dec = [d for d in dec if not d.get("ok") or not (35 <= (d.get("dur") or 0) <= 65)]
        res.check("S8-10", "浏览器可加载 10 首（Audio 元素 · metadata 可读 · 时长 35~65s）",
                  len(bad_dec) == 0, json.dumps({"bad": bad_dec}, ensure_ascii=False))
        res.info("S8-10b.decode", "逐首加载明细", json.dumps(dec, ensure_ascii=False))

        # ============ 3 · 主故事（默认开局）BGM 状态 ============
        ok = await enter_game(page)
        res.check("S8-11", "可进入正文（主故事）", ok)
        await page.wait_for_timeout(3000)
        d = await page.evaluate(DIAG)
        res.check("S8-12", "主故事 BGM 应可播放（README 映射 music/storymusic_main.js）",
                  d.get("bgmConfigured") and d["bgm"]["url"] and not d["bgm"]["paused"],
                  json.dumps({"loaded": d.get("loaded"), "bgmConfigured": d.get("bgmConfigured"),
                              "bgmUrls": d.get("bgmUrls"), "bgm": d.get("bgm")}, ensure_ascii=False))
        res.info("S8-12b.main", "主故事 BGM 实况（loaded=false 即 storymusic_main.js 缺失）",
                 json.dumps({"loaded": d.get("loaded"), "bgmConfigured": d.get("bgmConfigured"),
                             "bgmUrls": d.get("bgmUrls"), "bgm": d.get("bgm")}, ensure_ascii=False))

        # ============ 4 · 切到 story1（带 BGM 配置的故事）============
        sw = await page.evaluate("""async () => {
          const id = slotIdOf('./memory/story1.js');
          await switchSlot(id);
          return { id, cur: currentSlotId, file: currentStoryFile }; }""")
        await page.wait_for_timeout(3500)
        d = await page.evaluate(DIAG)
        res.check("S8-13", "切换到 story1 后音效配置加载（loaded + bgmConfigured）",
                  sw["cur"] == sw["id"] and d.get("loaded") and d.get("bgmConfigured")
                  and len(d.get("bgmUrls") or []) >= 2,
                  json.dumps({"switch": sw, "loaded": d.get("loaded"),
                              "bgmConfigured": d.get("bgmConfigured"),
                              "bgmUrls": d.get("bgmUrls")}, ensure_ascii=False))
        bg = d.get("bgm") or {}
        res.check("S8-14", "story1 游戏 BGM 起播（bgm/1.mp3 · loop=true · 淡入 .424）",
                  "1.mp3" in bg.get("url", "") and bg.get("loop") is True
                  and bg.get("paused") is False and bg.get("readyState", 0) >= 1
                  and not bg.get("lastError"),
                  json.dumps(bg, ensure_ascii=False))
        vol = bg.get("volume")
        res.check("S8-15", "游戏 BGM 音量对正（.24 × 玩家 .8 × 故事 .85 × 补偿 2.6 ≈ .424）",
                  vol is not None and 0.36 <= vol <= 0.48, f"volume={vol}")
        await shot(page, "s8_bgm_game")

        # ============ 5 · BGM 开关（game 视图真实路径：设置里关 → 开）============
        await page.evaluate("() => { const b = document.querySelector('.hud [data-act=\"menu\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(900)
        await page.evaluate("() => { const b = document.querySelector('.menu-panel [data-act=\"settings\"]'); if (b) b.click(); }")
        await page.wait_for_timeout(1100)
        r = await page.evaluate("() => { const b = document.querySelector('.panel [data-act=\"toggle-bgm\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(1200)
        d = await page.evaluate(DIAG)
        bg = d.get("bgm") or {}
        res.check("S8-16", "关闭 BGM：当前曲停下（paused）",
                  r == "clicked" and bg.get("paused") is True,
                  json.dumps({"click": r, "bgm": bg}, ensure_ascii=False))
        r = await page.evaluate("() => { const b = document.querySelector('.panel [data-act=\"toggle-bgm\"]'); if (!b) return 'no-btn'; b.click(); return 'clicked'; }")
        await page.wait_for_timeout(2600)
        d = await page.evaluate(DIAG)
        bg = d.get("bgm") or {}
        res.check("S8-17", "重开 BGM：当前场景（game）立刻接上（loop=true）",
                  r == "clicked" and bg.get("paused") is False and bg.get("loop") is True
                  and "1.mp3" in bg.get("url", "") and not bg.get("lastError"),
                  json.dumps({"click": r, "bgm": bg}, ensure_ascii=False))

        # ============ 6 · 结局变体（引擎在结局屏调的同一公共接口）============
        r = await page.evaluate("() => { try { NGSfx.bgm('ending'); return 'ok'; } catch (e) { return String(e); } }")
        await page.wait_for_timeout(4000)   # 结局 fade 3.2s
        d = await page.evaluate(DIAG)
        bg = d.get("bgm") or {}
        res.check("S8-18", "结局 BGM 变体（同一首 · loop=false 播完即止 · 音量更高 .460）",
                  r == "ok" and bg.get("scene") == "ending" and "1.mp3" in bg.get("url", "")
                  and bg.get("loop") is False and bg.get("paused") is False
                  and 0.38 <= bg.get("volume", 0) <= 0.55,
                  json.dumps({"call": r, "bgm": bg}, ensure_ascii=False))
        await shot(page, "s8_bgm_ending")

        # ============ 7 · 音量滑杆即时生效 ============
        r = await page.evaluate("""() => {
          const sl = document.getElementById('bgmRange');
          if (!sl) return 'no-slider';
          sl.value = '50';
          sl.dispatchEvent(new Event('input', { bubbles: true }));
          sl.dispatchEvent(new Event('change', { bubbles: true }));
          return 'set'; }""")
        await page.wait_for_timeout(600)
        d = await page.evaluate(DIAG)
        bg = d.get("bgm") or {}
        # 结局档 .26 × 玩家 50% × 故事 .85 × 补偿 2.6 ≈ .287
        res.check("S8-19", "BGM 音量滑杆即时生效（拖到 50% → 约 .287）",
                  r == "set" and 0.23 <= bg.get("volume", 0) <= 0.35,
                  json.dumps({"set": r, "volume": bg.get("volume")}, ensure_ascii=False))

        # ============ 8 · 错误清零 ============
        d = await page.evaluate(DIAG)
        bg = d.get("bgm") or {}
        res.check("S8-20", "全链路 BGM.lastError 为空（无素材/解码/策略错误）",
                  not bg.get("lastError"), json.dumps(bg.get("lastError"), ensure_ascii=False))
        errs = [e for e in errors_of(page) if "ERR_FILE_NOT_FOUND" not in e[1]]
        pes = pageerrors_of(page)
        res.check("S8-21", "零 console.error（白名单 404 除外）/ pageerror",
                  len(errs) == 0 and len(pes) == 0,
                  json.dumps({"errs": errs[:3], "pageerrors": pes[:3]}, ensure_ascii=False))
        fr = [f for f in failed_reqs_of(page) if "bgm" in f[0]]
        res.check("S8-22", "BGM 文件请求零失败", len(fr) == 0,
                  json.dumps(fr[:3], ensure_ascii=False))
        await ctx.close()
        await b.close()

    summary(SCRIPT, res, t0)
    return res.failed


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
