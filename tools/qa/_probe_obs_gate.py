# -*- coding: utf-8 -*-
"""T7-QA-02 门控复验探针 · OBS-01（.title-dock 双跑）/ OBS-02（lanternBreath 门禁）
背景：v2.0 报告把这两条登记为「观察项」，修复记录称已补 has-gsap 豁免与
      html.no-motion / soft-motion 门禁，但原套件没有直接断言（只有 S2 全绿间接佐证）。
本探针直接量 computed style，给两条观察项一个运行时证据。
只读产品（经浏览器加载），不改 js/ css/ index.html/ music/。
用法：python3 tools/qa/_probe_obs_gate.py
"""
import sys, os, time, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qa_common import *  # noqa
from playwright.async_api import async_playwright

PROBE = """() => {
  const html = document.documentElement;
  const out = { hasGsap: html.classList.contains('has-gsap'), dock: null, lantern: {} };

  /* OBS-01：has-gsap 下 .title-dock 的 CSS fadeUp 必须让位（animation-name:none） */
  const dock = document.querySelector('.title-dock');
  if (dock){
    const cs = getComputedStyle(dock);
    out.dock = { animationName: cs.animationName, animationDuration: cs.animationDuration,
                 opacity: cs.opacity, display: cs.display };
  }

  /* OBS-02：lantern 选择样式专属的 .choice::before 无限循环，在各动效档下必须停 */
  const prev = html.getAttribute('data-choice');
  html.setAttribute('data-choice', 'lantern');
  const el = document.createElement('div');
  el.className = 'choice';
  el.textContent = 'QA 门禁探针';
  document.body.appendChild(el);
  const anim = () => {
    const cs = getComputedStyle(el, '::before');
    return { name: cs.animationName, dur: cs.animationDuration,
             iter: cs.animationIterationCount };
  };

  out.lantern.base = anim();                                 // 期望 lanternBreath · infinite（设计内）
  html.classList.add('no-motion');
  out.lantern.noMotion = anim();                             // off 档 → none
  html.classList.remove('no-motion');
  html.classList.add('soft-motion');
  out.lantern.softMotion = anim();                           // soft 档 → 保留入场但 iteration-count:1
  html.classList.remove('soft-motion');

  el.remove();
  if (prev === null) html.removeAttribute('data-choice');
  else html.setAttribute('data-choice', prev);
  return out;
}"""

REDUCE_PROBE = """() => {
  const html = document.documentElement;
  const prev = html.getAttribute('data-choice');
  html.setAttribute('data-choice', 'lantern');
  const el = document.createElement('div');
  el.className = 'choice';
  document.body.appendChild(el);
  const cs = getComputedStyle(el, '::before');
  const out = { name: cs.animationName, dur: cs.animationDuration,
                iter: cs.animationIterationCount, classes: html.className };
  el.remove();
  if (prev === null) html.removeAttribute('data-choice');
  else html.setAttribute('data-choice', prev);
  return out;
}"""


async def main():
    t0 = time.time()
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=LAUNCH_ARGS)
        page = await new_page(b)
        await goto_title(page)
        await skip_splash(page)
        await page.wait_for_timeout(2600)          # 等入场时间线落定
        res["title"] = await page.evaluate(PROBE)

        # 系统 reduce（未手动选档，auto）→ CSS media 降级应停 lanternBreath
        await page.emulate_media(reduced_motion="reduce")
        await page.wait_for_timeout(400)
        res["sysReduce"] = await page.evaluate(REDUCE_PROBE)
        await page.emulate_media(reduced_motion="no-preference")
        await page.context.close()
        await b.close()

    d = res["title"]
    checks = []
    checks.append(("OBS-01", "has-gsap 下 .title-dock 的 CSS fadeUp 已豁免（animation-name=none）",
                   bool(d["hasGsap"]) and bool(d["dock"]) and d["dock"]["animationName"] == "none",
                   json.dumps(d["dock"], ensure_ascii=False)))
    checks.append(("OBS-02.base", "基线（auto/full）下 lanternBreath 在跑且为无限循环（确认探针有效）",
                   d["lantern"]["base"]["name"] == "lanternBreath"
                   and d["lantern"]["base"]["iter"] == "infinite",
                   json.dumps(d["lantern"]["base"], ensure_ascii=False)))
    checks.append(("OBS-02.off", "off 档（html.no-motion）lanternBreath 停止",
                   d["lantern"]["noMotion"]["name"] == "none",
                   json.dumps(d["lantern"]["noMotion"], ensure_ascii=False)))
    checks.append(("OBS-02.soft", "soft 档（html.soft-motion）lanternBreath 只播一遍（iteration-count:1，不再无限）",
                   d["lantern"]["softMotion"]["iter"] == "1",
                   json.dumps(d["lantern"]["softMotion"], ensure_ascii=False)))
    checks.append(("OBS-02.reduce", "系统 reduce（auto 档）lanternBreath 停止",
                   res["sysReduce"]["name"] == "none",
                   json.dumps(res["sysReduce"], ensure_ascii=False)))

    bad = 0
    for cid, name, ok, detail in checks:
        print(f"  [{'PASS' if ok else 'FAIL'}] {cid} {name} :: {detail}", flush=True)
        bad += 0 if ok else 1
    out = os.path.join(OUT, "_probe_obs_gate.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"checks": [{"id": c, "name": n, "ok": o, "detail": dt} for c, n, o, dt in checks],
                   "raw": res, "secs": round(time.time() - t0, 1)}, f, ensure_ascii=False, indent=1)
    print(f"\n=== OBS 门禁探针：PASS {len(checks) - bad} / FAIL {bad} · {round(time.time() - t0, 1)}s ===")
    print("JSON →", out, flush=True)
    return bad


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
