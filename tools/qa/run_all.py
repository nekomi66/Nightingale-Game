# -*- coding: utf-8 -*-
"""《夜莺》v2.0 QA 全量汇总 · tools/qa/run_all.py
依次跑 9 个套件，汇总 PASS/FAIL 与失败明细，退出码非零当且仅当有 FAIL。
用法：python3 tools/qa/run_all.py            （全量）
      python3 tools/qa/run_all.py splash typeit （只跑指定套件）
"""
import sys, os, time, json, asyncio, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
OUT  = os.path.join(HERE, "out")

SUITES = [
    ("qa_splash",   "S1 启动页闪屏（A 版 夜空）"),
    ("qa_splash_rain", "S2 启动页 B 版（雨夜窗）"),
    ("qa_motion",   "S3 四档动效"),
    ("qa_reduced",  "S4 prefers-reduced-motion 双模式"),
    ("qa_immersive","S5 沉浸阅读"),
    ("qa_typeit",   "S6 TypeIt 长段落"),
    ("qa_mobile",   "S7 移动端 390×844"),
    ("qa_console",  "S8 控制台清零"),
    ("qa_bgm",      "S9 BGM 链路"),
    ("qa_walk",     "S10 主动扩展走查"),
]


def run_one(script):
    t0 = time.time()
    p = subprocess.run([sys.executable, os.path.join(HERE, script + ".py")],
                       capture_output=True, text=True, timeout=900)
    dt = round(time.time() - t0, 1)
    jp = os.path.join(OUT, script + ".json")
    data = None
    if os.path.exists(jp):
        with open(jp, encoding="utf-8") as f:
            data = json.load(f)
    return {"script": script, "rc": p.returncode, "secs": dt,
            "stdout_tail": p.stdout[-3000:], "json": data}


def main():
    only = set(sys.argv[1:])
    picked = [s for s in SUITES if not only or s[0] in only]
    print(f"共 {len(picked)} 个套件：{', '.join(s[0] for s in picked)}\n", flush=True)

    total_pass = total_fail = 0
    rows = []
    for script, label in picked:
        print(f"----- {script} · {label} -----", flush=True)
        r = run_one(script)
        d = r["json"] or {}
        p, f = d.get("pass", 0), d.get("fail", 0)
        total_pass += p
        total_fail += f
        rows.append((script, label, p, f, r["secs"], r["rc"]))
        print(f"===== {label} · PASS {p} / FAIL {f} · {r['secs']}s =====\n", flush=True)

    print("=" * 64)
    print(f"{'套件':<14}{'通过':>6}{'失败':>6}{'秒':>8}")
    for script, label, p, f, secs, rc in rows:
        print(f"{script:<14}{p:>6}{f:>6}{secs:>8}")
    print("-" * 64)
    print(f"{'合计':<14}{total_pass:>6}{total_fail:>6}")
    print("=" * 64)

    # 失败明细汇总
    if total_fail:
        print("\n失败明细：")
        for script, label, p, f, secs, rc in rows:
            jp = os.path.join(OUT, script + ".json")
            if not os.path.exists(jp):
                continue
            with open(jp, encoding="utf-8") as fh:
                d = json.load(fh)
            for it in d.get("items", []):
                if it["ok"] is False:
                    print(f"  [{script}] {it['id']} {it['name']}")
                    print(f"      {it['detail'][:220]}")

    sys.exit(1 if total_fail else 0)


if __name__ == "__main__":
    main()
