#!/usr/bin/env python3
# =========================================================
#  《夜莺》· 钢琴采样内嵌包生成器  v2.0
#  ---------------------------------------------------------
#  为什么需要这个文件：
#    手机上的 WebView 用 file:// 打开时，fetch / XHR 都不允许
#    读同目录的 mp3（CORS 视为不透明源）。采样再好也加载不到，
#    只能退回合成钢琴。
#
#  解决：把 17 个 mp3 原样 base64 内嵌成 JS 数据文件。
#     · http(s)：仍然直接 fetch music/piano/*.mp3，不加载这些文件
#     · file://：按需 <script> 引入，atob → decodeAudioData
#
#  v2.0 起拆成三片（这是「预加载优化」的核心）：
#     piano-samples.js     a 片 · 中音区 8 个（C3…A4）≈ 400KB
#     piano-samples-b.js   b 片 · 低音区 4 个（C2…A2）≈ 270KB
#     piano-samples-c.js   c 片 · 高音区 5 个（C5…C6）≈ 200KB
#   开机只注入 a 片：绝大多数事件落在 C3–A4，第一声不必等全部 17 个。
#
#  用法（换采样后重跑一次）：
#      python3 tools/build-piano-data.py
# =========================================================
import base64
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PIANO = os.path.join(ROOT, 'music', 'piano')

# 顺序必须与 js/sfx-piano.js 的 PARTS 一致
PARTS = [
    ('a', '',     ['C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4']),
    ('b', '-b',   ['C2', 'Ds2', 'Fs2', 'A2']),
    ('c', '-c',   ['C5', 'Ds5', 'Fs5', 'A5', 'C6']),
]

HEAD = [
    '/* 自动生成，不要手改 —— 见 tools/build-piano-data.py */',
    '/* Salamander Grand Piano V3 · Alexander Holm · CC BY 3.0 */',
    '/* 分片内嵌包：window.NG_PIANO_DATA 逐片累加，先到先用 */',
    '(function () {',
    "  var D = window.NG_PIANO_DATA || (window.NG_PIANO_DATA = {});",
]

TAIL = ['})();', '']

total_all = 0
for _pid, suffix, notes in PARTS:
    out = os.path.join(PIANO, 'piano-samples%s.js' % suffix)
    lines = list(HEAD)
    total = 0
    for note in notes:
        path = os.path.join(PIANO, note + '.mp3')
        with open(path, 'rb') as f:
            raw = f.read()
        total += len(raw)
        b64 = base64.b64encode(raw).decode('ascii')
        lines.append("  D['%s'] = '%s';" % (note, b64))
    lines += TAIL

    with open(out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))

    total_all += total
    print('写入 %-46s %d 个 / mp3 %6.1f KB / js %6.1f KB'
          % (os.path.basename(out), len(notes), total / 1024,
             os.path.getsize(out) / 1024))

print('合计：17 个采样 / mp3 %.1f KB' % (total_all / 1024))
