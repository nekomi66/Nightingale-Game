# -*- coding: utf-8 -*-
"""《夜莺》v2.0 QA 公共库 · tools/qa/qa_common.py
只读项目代码 + 在 tools/qa/ 与 docs/ 写产物；不改 js/ css/ index.html/ music/。
"""
import json, os, sys, time, asyncio, io

ROOT   = str(__import__("pathlib").Path(__file__).resolve().parents[2])
GAME   = __import__("pathlib").Path(ROOT, "index.html").as_uri()
# v4.4：开屏有两版（night 夜空 / rain 雨夜窗），每次冷启动随机。
# 现有判据全部是照 night 写的，所以这里默认钉住 —— 否则同一份用例
# 有一半概率撞上 rain，断言全红。rain 由 qa_splash_rain.py 单独覆盖。
SPLASH_PIN = "?splash=night"
SHOTS  = os.path.join(ROOT, "tools/qa/shots")
OUT    = os.path.join(ROOT, "tools/qa/out")
os.makedirs(SHOTS, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

LAUNCH_ARGS = [
    "--allow-file-access-from-files",
    "--autoplay-policy=no-user-gesture-required",
    "--mute-audio",                      # 无声卡环境也能解码播放
]

# v1.9d 基线即存在的白名单 404（设计内的序号续探，不计报错）
# v2.0 · T7-QA-02：BUG-BGM-01 修复后 music/storymusic_main.js 已存在，
# 从白名单移除 —— 该文件再 404 就是真实资源失败，不能再被吞掉。
#
# v2.2 · T7-QA-03 重定白名单（先复现、后白名单：见 out/_probe_404_urls.json）
#   实测唯一真实 404 集合 = memory/story7.js · memory/story8.js ·
#                            archive/stoy4.js · archive/stoy5.js
#   （stories.list.js 只有 6 记忆 + 3 档案，strict:false 续探补摸下一序号）
#   · 新增 "story8"：v2.2 补了 story6（《月夜归人》）后续探又多摸一号
#   · 移除 "story6"：story6.js 已存在 → 它再 404 就是真实资源失败，
#     留着等于把新故事 404 静默吞掉（比漏报更危险）
#   · 不加 "storymusic6"：music/storymusic6.js 已存在、实测无 404，
#     加进去会把真实音乐配置失败吞掉
def _scan_expected_404():
    """v4.6：按 stories.list.js 现算「续探会摸到、但本来就没有」的序号。

    以前是写死的元组，故事一多就过期 —— 加 stoy5 那次就是：
    续探摸到 stoy6/7，名单还停在 stoy5/6，于是 S7-10 假红。
    规则：每组「最大已声明序号 +1 / +2」（SCAN_LIMIT.missStop = 2）。
    """
    import re as _re
    try:
        with open(os.path.join(ROOT, 'stories.list.js'), encoding='utf-8') as f:
            txt = f.read()
    except Exception:
        return ("story7", "story8", "stoy6", "stoy7")
    out = []
    for prefix, group in (("story", "memory"), ("stoy", "archive")):
        m = _re.search(r"\b" + group + r"\s*:\s*\{(.*?)\n\s*\}", txt, _re.S)
        if not m:
            out += [prefix + "7", prefix + "8"]
            continue
        nums = [int(n) for n in _re.findall(r"order\s*:\s*(\d+)", m.group(1))]
        top = max(nums) if nums else 0
        out += [prefix + str(top + 1), prefix + str(top + 2)]
    return tuple(out)


KNOWN_404 = _scan_expected_404()

# 允许的业务 warning 白名单（类型, 关键子串）—— 需在报告中逐条说明
WARN_WHITELIST = (
    ("warning", "粒子层未启用"),
    ("warning", "TypeIt"),                # 看门狗兜底（若触发=缺陷，另行判定）
    ("warning", "favicon"),
    ("warning", "AudioContext"),
    ("warning", "autoplay"),
)


class Result:
    """结果收集器：check(id, name, ok, detail='')"""
    def __init__(self, suite):
        self.suite = suite
        self.items = []
    def check(self, cid, name, ok, detail=""):
        self.items.append({"id": cid, "name": name,
                           "ok": bool(ok), "detail": str(detail)[:600]})
        mark = "PASS" if ok else "FAIL"
        print(f"  [{mark}] {cid} {name}" + (f" :: {detail}" if detail else ""), flush=True)
        return bool(ok)
    def info(self, cid, name, detail=""):
        self.items.append({"id": cid, "name": name, "ok": None, "detail": str(detail)[:600]})
        print(f"  [INFO] {cid} {name} :: {detail}", flush=True)
    @property
    def passed(self):  return sum(1 for i in self.items if i["ok"] is True)
    @property
    def failed(self):  return sum(1 for i in self.items if i["ok"] is False)
    def dump(self, script):
        p = os.path.join(OUT, f"{script}.json")
        with open(p, "w", encoding="utf-8") as f:
            json.dump({"suite": self.suite, "script": script,
                       "pass": self.passed, "fail": self.failed,
                       "items": self.items}, f, ensure_ascii=False, indent=1)
        return p


async def shot(page, name, quality=52, full=True):
    """截图 → tools/qa/shots/<name>.jpg，返回路径。体积受控（JPEG q52）。"""
    path = os.path.join(SHOTS, name + ".jpg")
    kw = {"path": path, "type": "jpeg", "quality": quality}
    if not full:
        kw["full_page"] = False
    await page.screenshot(**kw)
    return path


def lum_stats(path, box=None):
    """PIL 亮度统计：mean/max/p99/near-white 占比。box=(l,t,r,b) 像素或比例(0-1)。"""
    from PIL import Image
    im = Image.open(path).convert("L")
    if box:
        W, H = im.size
        l, t, r, b = box
        if r <= 1.0 and b <= 1.0:      # 比例
            l, t, r, b = l*W, t*H, r*W, b*H
        im = im.crop((int(l), int(t), int(r), int(b)))
    px = list(im.getdata())
    n = len(px)
    mean = sum(px) / n
    mx = max(px)
    srt = sorted(px)
    p99 = srt[min(n-1, int(n*0.99))]
    near = sum(1 for v in px if v >= 235) / n      # 近白像素占比
    hot  = sum(1 for v in px if v >= 250) / n      # 纯白像素占比
    return {"mean": round(mean,1), "max": mx, "p99": p99,
            "near_white": round(near,4), "hot": round(hot,4)}


def near_white_frac(path, thresh=235):
    from PIL import Image
    im = Image.open(path).convert("L")
    px = im.getdata(); n = len(px)
    return sum(1 for v in px if v >= thresh) / n


async def new_page(browser, viewport=None, reduced_motion=None, ctx_extra=None):
    ctx = await browser.new_context(
        viewport=viewport or {"width": 1440, "height": 900},
        reduced_motion=reduced_motion,          # None/'reduce'/'no-preference'
        device_scale_factor=1,
    )
    page = await ctx.new_page()
    page._qa_logs = []
    page.on("console", lambda m: page._qa_logs.append((m.type, m.text[:300])))
    page.on("pageerror", lambda e: page._qa_logs.append(("pageerror", str(e)[:400])))
    page._qa_failed_reqs = []
    page.on("requestfailed", lambda r: page._qa_failed_reqs.append((r.url[-90:], str(r.failure))))
    return page


def errors_of(page):
    return [(t, x) for (t, x) in page._qa_logs if t == "error"]

def pageerrors_of(page):
    return [(t, x) for (t, x) in page._qa_logs if t == "pageerror"]

def warnings_of(page):
    return [(t, x) for (t, x) in page._qa_logs if t == "warning"]

def failed_reqs_of(page):
    return list(page._qa_failed_reqs)


async def goto_title(page, wait_ms=2600, splash="night"):
    """冷启动 → 等配置/标题就绪。返回标题屏是否可见。

    splash: 钉住哪个开屏变体（"night"/"rain"）；None = 交给随机。
    """
    url = GAME + (("?splash=" + splash) if splash else "")
    await page.goto(url)
    # 等 boot：config 就绪 + #app 有内容
    await page.wait_for_function(
        "() => window.NIGHTINGALE_CONFIG && document.querySelector('#app') && "
        "document.querySelector('#app').children.length > 0", timeout=15000)
    await page.wait_for_timeout(wait_ms)
    return await page.evaluate(
        "() => !!(document.querySelector('.title') && document.querySelector('.title-actions'))")


async def skip_splash(page):
    """若启动页在播 → 跳过并等退场完成。返回是否跳过过。"""
    was = await page.evaluate("() => !!(window.NGSplash && NGSplash.active())")
    if was:
        await page.evaluate("() => window.NGSplash.skip()")
        await page.wait_for_timeout(2400)
    return was


async def enter_game(page, wait_ms=2600):
    """标题 → 点「开始/继续」→ 等正文出现。公告弹窗延后弹出，边等边关。"""
    await skip_splash(page)
    import time as _t
    deadline = _t.time() + 10
    clicked = False
    while _t.time() < deadline:
        try:
            closed = await page.evaluate("""() => {
              const b = document.querySelector('.notice-panel [data-act="close-notice"]');
              if (b && b.offsetParent) { b.click(); return true; } return false;
            }""")
            if closed:
                await page.wait_for_timeout(350)
        except Exception:
            pass
        try:
            await page.click('.title-actions .btn.primary', timeout=1200)
            clicked = True
            break
        except Exception:
            await page.wait_for_timeout(400)
    if not clicked:
        await page.evaluate(
            "() => { const b = document.querySelector('.title-actions .btn.primary'); if (b) b.click(); }")
    await page.wait_for_timeout(wait_ms)
    return await page.evaluate(
        "() => !!(document.querySelector('.game-screen') && document.querySelector('.text-flow'))")


async def advance(page, times=1, wait_ms=900):
    """点屏幕推进剧情 times 次。"""
    for _ in range(times):
        await page.mouse.click(720, 620)
        await page.wait_for_timeout(wait_ms)


def fmt_stats(d):
    return (f"mean={d['mean']} max={d['max']} p99={d['p99']} "
            f"near-white={d['near_white']*100:.2f}% hot={d['hot']*100:.2f}%")


async def screencast_window(page, seconds, out_dir, quality=70, prefix="cast"):
    """CDP screencast 捕获 seconds 秒内的合成器帧 → out_dir/<prefix>_NNN.jpg。
    返回帧文件列表。比 page.screenshot 可靠：不受主线程卡顿影响，逐帧捕获。"""
    st = await screencast_begin(page, out_dir, quality=quality, prefix=prefix)
    try:
        await page.wait_for_timeout(int(seconds * 1000))
    finally:
        files = await screencast_end(st)
    return files


async def screencast_begin(page, out_dir, quality=70, prefix="cast"):
    """开始 screencast；配合 screencast_end 使用。"""
    import base64
    os.makedirs(out_dir, exist_ok=True)
    cdp = await page.context.new_cdp_session(page)
    files = []
    def on_frame(params):
        data = params.get("data")
        if data:
            idx = len(files)
            path = os.path.join(out_dir, f"{prefix}_{idx:03d}.jpg")
            with open(path, "wb") as f:
                f.write(base64.b64decode(data))
            files.append(path)
        asyncio.ensure_future(
            cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
    cdp.on("Page.screencastFrame", on_frame)
    await cdp.send("Page.startScreencast",
                   {"format": "jpeg", "quality": quality, "everyNthFrame": 1})
    return {"cdp": cdp, "files": files, "on_frame": on_frame}


async def screencast_end(st):
    try: await st["cdp"].send("Page.stopScreencast")
    except Exception: pass
    st["cdp"].remove_listener("Page.screencastFrame", st["on_frame"])
    return list(st["files"])


def summary(script, res, t0):
    dt = round(time.time() - t0, 1)
    print(f"\n=== {res.suite} · PASS {res.passed} / FAIL {res.failed} · {dt}s ===", flush=True)
    p = res.dump(script)
    print("JSON →", p, flush=True)
    return res.passed, res.failed
