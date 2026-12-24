#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《夜莺》· 背景音乐离线合成器（v2 · 整体重制）
=================================================================
纯程序合成，零素材、零版权风险。产物：build/bgm/<name>.wav
再由 tools/encode_bgm.sh 编码成 music/bgm/<name>.mp3
（44.1kHz / 单声道 / 96kbps / −18 LUFS / 峰值 ≤ −3dBFS）。

设计依据：docs/design-v1.8.md §B7.2 + docs/audio/bgm-v2-design.md

    [和声谱] → [音色库] → [干/湿总线] → [早期反射混响] → [循环化] → [母带] → WAV

v2 与 v1.8 的差别（对应「原来的背景音乐实在有点不好听」的五条诊断）：
  1. **有调性、有和声**：每首一条真正的和声进行（i–VI–III–VII 之类），
     低音走根音、pad 走和弦音，不再是「五声音阶随机取音」；
  2. **有旋律**：全系列共用一条「夜莺主导动机」（4 音叹息句 + 上邻音装饰），
     每首以移调 / 倒影 / 扩增 / 碎片 / 大调化 / 逆行变奏出现；
  3. **音色重做**：pad 用加性合成 + 高频滚降（不再是锯齿低通 900Hz 的闷响），
     拨弦带拨片噪声与逐泛音衰减，钟用「调制指数先衰」的 FM，长笛带气声与颤音；
  4. **空间重做**：混响 IR = 预延迟 + 离散早期反射 + 双频段衰减尾巴，
     并按声部做送出量（旋律湿、低音干）—— 不再是纯噪声指数衰减的一团糊；
  5. **有动态**：分段配器（薄 → 厚 → 薄）、逐音力度/时值人性化、母线软限幅。

无缝循环（§B7.2 四条铁律，一条不破）：
  1. 先定长度 L（= 小节数 × 拍数 × 60/BPM，再对齐到整数样本）；
     所有振荡器 / LFO / 失谐 / 颤音频率统一量化成 k/L
     ⇒ 音调层与调制层在 t=L 处相位与 t=0 完全一致；
  2. 事件（拨弦 / 钟 / 长笛 / 噪声）的尾巴按 **索引取模** 加进环形缓冲
     ⇒ 等同「尾音折回头部」，不会在接缝处多叠一次能量；
  3. 混响用 **循环卷积**（FFT 长度 = n）⇒ 混响尾巴天然绕回开头；
  4. 噪声层做 **等功率环形交叉淡化**（80ms）⇒ 循环点听不出接缝；
  5. 不做首尾淡入淡出（会制造 PRD 禁止的静音断层）。
  另：所有滤波（高通 / 搁架）都用 **频域圆周滤波**，母带限幅用 **瞬时软削波**，
  两者都不带记忆，因此不会在接缝处留下滤波瞬态。

自检：接缝样本差 |y[0] − y[-1]| < 0.02；首尾 50ms RMS 差 < 0.15；
      另报 LUFS（BS.1770 K 加权）/ 真峰 / 峰均比，全部达标才返回 0。

曲目（10 首）：
    1  抑郁生活的一天   A 小调 60BPM 12 小节 48.0s
    2  上学的一天       C 大调 72BPM 15 小节 50.0s
    3  末班车           D 小调 65BPM 14 小节 51.7s
    4  被遗忘的世界     F 小调 50BPM 10 小节 48.0s
    5  少了一样         D 小调 58BPM 11 小节 45.5s
    6  月夜归人         D 小调 60BPM 12 小节 48.0s   ← v2 新增
    stoy1 睡眠药店      G 小调 68BPM 3/4 16 小节 42.4s
    stoy2 暗夜行        A 多利亚 72BPM 15 小节 50.0s
    stoy3 杯底          C 大调 60BPM 11 小节 44.0s
    main  夜莺·听雨     A 小调 56BPM 12 小节 51.4s

用法：
    python3 tools/make_bgm.py --all          # 10 首全做
    python3 tools/make_bgm.py 3 6 main       # 只做指定几首
    python3 tools/make_bgm.py --all --check  # 只自检，不写文件
"""

from __future__ import annotations

import argparse
import math
import os
import struct
import sys
import zlib

import numpy as np
from scipy import signal

SR = 44100             # 采样率（编码阶段也用这个）
NOISE_XFADE = 0.08     # 噪声环形交叉淡化（秒）
SEAM_MAX = 0.02        # 接缝样本差上限
RMS_MAX = 0.15         # 首尾 RMS 差上限
LUFS_TARGET = -18.0    # 响度目标（与 encode_bgm.sh 的 loudnorm 一致）
TP_CEIL = -3.2         # 真峰上限（比编码器的 −3 留 0.2dB 余量）
BYTES_PER_SEC = 12000  # 96kbps = 12KB/s，用于体积预估

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'build', 'bgm')

# 总线推子（相对电平）：声部里的 amp 表达「这个声部内部谁更响」，
# 推子表达「四路总线之间的比例」。这两个数合起来才是混音。
# 目标（单声道 / 手机外放）：125–250Hz 不超过总能量的 1/3；旋律在 400–1000Hz
# 里比 pad 高 2dB 以上 —— 这两个指标由 `--check` 之外的分析脚本实测校准。
FADER = {'pad': 0.55, 'bass': 0.50, 'lead': 3.00, 'fx': 1.00}

# 全专辑统一的「音区地图」：同一个功能永远落在同一个八度里，
# 十首曲子才像一张唱片，而不是十个 Demo。跨调时按八度就近折回。
BASS_REGION = (33, 45)     # A1–A2 · 55–110Hz   低音
PAD_REGION = (52, 64)      # E3–E4 · 165–330Hz  和声床（暖）
MEL_REGION = (67, 79)      # G4–G5 · 392–784Hz  旋律（清晰）
PAD_HP = 150.0             # pad 高通：把 150Hz 以下让给低音


# ---------------------------------------------------------------------------
# 0 · 音高 / 音阶 / 和弦
# ---------------------------------------------------------------------------
NAME2PC = {
    'C': 0, 'C#': 1, 'DB': 1, 'D': 2, 'D#': 3, 'EB': 3, 'E': 4, 'FB': 4,
    'E#': 5, 'F': 5, 'F#': 6, 'GB': 6, 'G': 7, 'G#': 8, 'AB': 8, 'A': 9,
    'A#': 10, 'BB': 10, 'B': 11, 'CB': 11,
}


def m(name: str) -> int:
    """音名 → MIDI 号：'A1' → 33（55Hz）、'C4' → 60"""
    s = str(name).strip().upper()
    i = len(s)
    while i > 0 and (s[i - 1].isdigit() or s[i - 1] == '-'):
        i -= 1
    octv = int(s[i:]) if i < len(s) else 4
    return 12 * (octv + 1) + NAME2PC[s[:i]]


def hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((float(midi) - 69.0) / 12.0))


SCALES = {
    'minor':  (0, 2, 3, 5, 7, 8, 10),     # 自然小调（夜莺的底色）
    'major':  (0, 2, 4, 5, 7, 9, 11),
    'dorian': (0, 2, 3, 5, 7, 9, 10),     # 多利亚：小调 + 大六度（「暖」的来源）
    'harm':   (0, 2, 3, 5, 7, 8, 11),     # 和声小调：只用于属和弦
}

QUAL = {
    'min':   (0, 3, 7),
    'maj':   (0, 4, 7),
    'min7':  (0, 3, 7, 10),
    'maj7':  (0, 4, 7, 11),
    '7':     (0, 4, 7, 10),
    'min9':  (0, 3, 7, 10, 14),
    'maj9':  (0, 4, 7, 11, 14),
    '9':     (0, 4, 7, 10, 14),
    '6':     (0, 4, 7, 9),
    'min6':  (0, 3, 7, 9),
    'sus2':  (0, 2, 7),
    'sus4':  (0, 5, 7),
    '7sus4': (0, 5, 7, 10),
    'add9':  (0, 4, 7, 14),
    'm7b5':  (0, 3, 6, 10),
}


class Key:
    """级数 → MIDI：deg(1)=主音，deg(8)=高八度主音，deg(2)=上主音"""

    def __init__(self, tonic, scale='minor'):
        self.tonic = m(tonic) if isinstance(tonic, str) else int(tonic)
        self.scale = SCALES[scale] if isinstance(scale, str) else tuple(scale)

    def deg(self, d, octave=0) -> int:
        d = int(d)
        idx = (d - 1) % 7
        octs = (d - 1) // 7
        return self.tonic + self.scale[idx] + 12 * (octs + octave)


def canon(name: str, lo: int, hi: int) -> int:
    """把音名折进指定音区（按八度就近），保证跨调时功能-音区一致"""
    midi = m(name)
    while midi < lo:
        midi += 12
    while midi > hi:
        midi -= 12
    return midi


def voicing(root_name: str, qual: str, max_voices: int = 4):
    """和弦 → pad 用中低音区排列：根音高八度起排，把 440Hz 以上留给旋律

    频率分工（单声道 / 手机外放的前提）：
        55–110Hz  低音（根音 + 一点饱和谐波）
        110–300Hz pad 基频（暖）
        440–900Hz 旋律（清晰、低音量下也听得见）
        2k–9k     雨 / 风 / 瓷（空气）
    """
    base = canon(root_name, *PAD_REGION)
    tones = [base + i for i in QUAL[qual] if base + i <= base + 16]
    return tones[:max_voices]          # 只用 4 个声部：第 9 音留给旋律，pad 不抢


# ---------------------------------------------------------------------------
# 1 · DSP 基元
# ---------------------------------------------------------------------------
def qf(freq: float, length: float) -> float:
    """把频率量化成 k/L —— 保证 t=L 与 t=0 同相位（无缝循环第 1 条铁律）"""
    if length <= 0 or freq <= 0:
        return 1.0 / max(length, 1e-6)
    k = max(1, int(round(freq * length)))
    return k / length


def circ_add(buf: np.ndarray, seg: np.ndarray, start: int) -> None:
    """把一段音频按索引取模加到环形缓冲里（尾巴自动绕回开头）

    注意用 shape[0] 而不是 size：立体声总线是 (n,2)，size 会翻倍
    （v3.9 钢琴版踩过这个坑：取模基准错了，负偏移直接切片出空段）。
    """
    n = buf.shape[0]
    if n == 0 or seg.shape[0] == 0:
        return
    if seg.shape[0] > n:
        seg = seg[:n]
    mlen = seg.shape[0]
    s = start % n
    e = s + mlen
    if e <= n:
        buf[s:e] += seg
    else:
        k = n - s
        buf[s:] += seg[:k]
        buf[:mlen - k] += seg[k:]


def fft_filter(x: np.ndarray, btype: str, fc: float, order: int = 2) -> np.ndarray:
    """圆周滤波（频域相乘）—— 循环缓冲上唯一不留接缝瞬态的做法"""
    n = x.size
    if n == 0:
        return x
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    b, a = signal.butter(order, min(0.98, max(1e-4, fc / (SR / 2.0))), btype=btype)
    _, h = signal.freqz(b, a, worN=freqs, fs=SR)
    return np.fft.irfft(np.fft.rfft(x) * h, n)


def lowpass(x, fc, order=2):
    return fft_filter(x, 'lowpass', fc, order)


def highpass(x, fc, order=2):
    return fft_filter(x, 'highpass', fc, order)


def bandpass(x, lo, hi, order=2):
    n = x.size
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    nyq = SR / 2.0
    lo = max(1.0, min(lo, nyq * 0.98))
    hi = max(lo + 1.0, min(hi, nyq * 0.98))
    b, a = signal.butter(order, [lo / nyq, hi / nyq], btype='bandpass')
    _, h = signal.freqz(b, a, worN=freqs, fs=SR)
    return np.fft.irfft(np.fft.rfft(x) * h, n)


def pink(n: int, rng: np.random.Generator) -> np.ndarray:
    """粉噪（1/f）—— 比白噪更「像空气」，且 FFT 生成天然循环"""
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1.0 / SR)
    spec[0] = 0.0
    spec[1:] /= np.sqrt(f[1:])
    y = np.fft.irfft(spec, n)
    peak = np.max(np.abs(y)) or 1.0
    return y / peak


def noise_loop(L: float, band=(300.0, 900.0), seed: int = 7,
               xfade: float = NOISE_XFADE, slope: float = 1.0) -> np.ndarray:
    """粉噪 + 圆周边带通 + 等功率环形交叉淡化（峰值归一）"""
    n = int(round(L * SR))
    rng = np.random.default_rng(seed)
    fade = max(64, int(xfade * SR))
    x = pink(n + fade, rng)
    y = bandpass(x, band[0], band[1])
    if slope != 1.0:
        y = y * (1.0 + 0.25 * np.sin(2 * np.pi * qf(0.11, L) * np.arange(n + fade) / SR))
    w = np.linspace(0.0, 1.0, fade)
    a = np.sin(0.5 * np.pi * w)          # 等功率跨接：接缝处不出现能量凹陷
    b = np.cos(0.5 * np.pi * w)
    y[:fade] = y[:fade] * a + y[n:n + fade] * b
    y = y[:n]
    peak = np.max(np.abs(y)) or 1.0
    return y / peak


def env_ar(n: int, dur_n: int, attack: float, release: float) -> np.ndarray:
    """attack / 持续 / release 包络（n = dur_n + release 样本）"""
    e = np.ones(n)
    a = min(n, max(0, int(attack * SR)))
    r = min(n, max(0, int(release * SR)))
    if a > 1:
        e[:a] = np.sin(np.linspace(0.0, np.pi / 2, a)) ** 2
    if r > 1:
        e[-r:] *= np.cos(np.linspace(0.0, np.pi / 2, r)) ** 2
    return e


def _peak_norm(x: np.ndarray) -> np.ndarray:
    p = np.max(np.abs(x)) or 1.0
    return x / p


# ---------------------------------------------------------------------------
# 2 · 音色库（每个 voice 返回峰值归一信号，电平由调用方给）
# ---------------------------------------------------------------------------
def pad_seg(notes, dur, amp, bright, xfade, L, seed=0):
    """和弦 pad：加性合成 + 失谐边带 + 高频滚降 + 极慢呼吸

    与 v1 的区别：不用锯齿波（锯齿 = 全谐波 + 低通后仍发毛），
    改为奇偶谐波按 1/n^1.15 递减、2.6kHz 以上二次滚降 —— 同样的「厚」，
    但没有锯齿的刺。失谐用 sin(f)·(1+m·cos(d·t)) 实现，
    正好等于一对 ±d 的边带，省 2/3 的振荡器。
    """
    n = int(round(dur * SR))
    if n < 8:
        return np.zeros(max(n, 0))
    t = np.arange(n) / SR
    xf = min(xfade, dur * 0.45)
    k = max(2, int(xf * SR))
    env = np.ones(n)
    env[:k] = np.sin(np.linspace(0.0, np.pi / 2, k))
    env[-k:] *= np.cos(np.linspace(0.0, np.pi / 2, k))

    rng = np.random.default_rng(seed)
    x = np.zeros(n)
    for note in notes:
        f0 = qf(hz(note), L)
        d = qf(0.30 + 0.30 * rng.random(), L)        # 失谐量（必须 k/L，拍音才循环）
        for h in range(1, 8):
            fh = qf(f0 * h, L)
            if fh > 9000.0:
                break
            a = (bright ** (h - 1)) / (h ** 1.15)
            a /= (1.0 + (fh / 2600.0) ** 2)          # 高频二次滚降：去毛刺、留暖
            ph = rng.uniform(0.0, 2 * np.pi)
            x += a * np.sin(2 * np.pi * fh * t + ph) * (1.0 + 0.55 * np.cos(2 * np.pi * d * t))
    x *= 1.0 + 0.05 * np.sin(2 * np.pi * qf(0.11, L) * t)   # 呼吸（量化 → 循环）
    x *= env
    rms = math.sqrt(float(np.mean(x * x))) or 1.0
    return x * (amp / rms)


def bass_note(f, dur, L, amp=1.0, attack=0.16, release=0.45, drive=1.5):
    """低音：正弦基频 + 2/3 次谐波 + tanh 轻度饱和 + 260Hz 低通

    饱和是为了手机外放：小喇叭放不出 55Hz，靠 2/3 次谐波「听见」低音。
    但饱和出来的高次谐波必须再滤掉 —— 否则 200–400Hz 全是嗡嗡，
    中频一糊，旋律就没了位置。
    """
    f = qf(f, L)
    nn = int(round(dur * SR))
    rel = max(0.05, release)
    total = int(round((dur + rel) * SR))
    t = np.arange(total) / SR
    x = (np.sin(2 * np.pi * f * t)
         + 0.52 * np.sin(2 * np.pi * qf(2 * f, L) * t)
         + 0.20 * np.sin(2 * np.pi * qf(3 * f, L) * t))
    x = np.tanh(drive * x) / math.tanh(drive)
    x *= env_ar(total, nn, attack, rel)
    x = lowpass(x, 260.0, 2)
    return _peak_norm(x) * amp


def piano_note(f, dur, L, amp=1.0, tau=2.6, bright=0.55, seed=0):
    """钢琴 / 电钢：逐泛音衰减 + 弦失谐拍音 + 击槌噪声 + 微音高包络"""
    f0 = qf(f, L)
    total = int(round((dur + 1.8) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    x = np.zeros(total)
    for k in range(1, 13):
        fk = qf(f0 * k * math.sqrt(1.0 + 0.00035 * k * k), L)   # 弦的非谐性
        if fk > 11000.0:
            break
        a = (bright ** (k - 1)) / (k ** 1.30)
        tk = tau / (1.0 + 0.55 * (k - 1))
        x += a * np.exp(-t / tk) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 2 * np.pi))
    # 弦的微失谐 → 拍音（两个「弦」相差约 0.4Hz）
    x *= 1.0 + 0.18 * np.cos(2 * np.pi * qf(0.4, L) * t)
    # 击槌：6ms 低通噪声
    ham = rng.standard_normal(total) * np.exp(-t / 0.004)
    x += 0.05 * lowpass(ham, 2600.0)
    x *= (1.0 - np.exp(-t / 0.0035))
    x *= np.exp(-t / (tau * 1.15))
    tail = int(0.25 * SR)
    if total > tail:
        x[-tail:] *= np.cos(np.linspace(0.0, np.pi / 2, tail))
    return _peak_norm(x) * amp


def pluck_note(f, dur, L, amp=1.0, tau=1.1, bright=0.7, seed=0, mute=0.0):
    """拨弦：拨片噪声 + 逐泛音快衰减 + 起音瞬间音高上滑（真实拨弦的关键）"""
    f0 = qf(f, L)
    total = int(round((min(dur, 3.0) + 0.9) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    bend = 0.006 * np.exp(-t / 0.035)                     # 起音高 6 音分，35ms 回落
    phase = 2 * np.pi * f0 * (t + bend * t)
    x = np.zeros(total)
    for k in range(1, 10):
        fk = qf(f0 * k, L)
        if fk > 12000.0:
            break
        a = (bright ** (k - 1)) / (k ** 1.15)
        tk = tau / (1.0 + 0.9 * (k - 1))
        x += a * np.exp(-t / tk) * np.sin(phase * k + rng.uniform(0, 2 * np.pi))
    pick = rng.standard_normal(total) * np.exp(-t / 0.006)
    x += 0.09 * bandpass(pick, 1200.0, 6000.0)
    x *= (1.0 - np.exp(-t / 0.003))
    if mute > 0:
        x *= np.exp(-t / max(0.08, tau * (1.0 - 0.5 * mute)))
    tail = int(0.2 * SR)
    if total > tail:
        x[-tail:] *= np.cos(np.linspace(0.0, np.pi / 2, tail))
    return _peak_norm(x) * amp


def bell_note(f, dur, L, amp=1.0, tau=2.6, index=1.0, seed=0):
    """钟：FM，调制指数**先于振幅**衰减 —— 起音亮、尾巴纯，这是钟的真样子"""
    f0 = qf(f, L)
    total = int(round((dur + 1.4) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    mod = (0.9 * index * np.exp(-t / 0.25) * np.sin(2 * np.pi * qf(f0 * 2.76, L) * t)
           + 0.5 * index * np.exp(-t / 0.16) * np.sin(2 * np.pi * qf(f0 * 5.40, L) * t))
    x = np.sin(2 * np.pi * f0 * t + mod)
    x *= np.exp(-t / tau) * (1.0 - np.exp(-t / 0.004))
    strike = rng.standard_normal(total) * np.exp(-t / 0.005)
    x += 0.05 * bandpass(strike, 1800.0, 8000.0)
    return _peak_norm(x) * amp


def glass_note(f, dur, L, amp=1.0, tau=1.0, seed=0):
    """钢片琴 / 玻璃：近谐波高泛音 + 极快衰减 + 一点空气噪声"""
    f0 = qf(f, L)
    total = int(round((dur + 0.8) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    x = np.zeros(total)
    for k, ratio, a in ((1, 1.0, 1.0), (2, 2.0, 0.42), (3, 3.01, 0.20),
                        (4, 4.98, 0.10), (5, 6.9, 0.05)):
        fk = qf(f0 * ratio, L)
        if fk > 13000.0:
            break
        x += a * np.exp(-t / (tau / (1.0 + 0.5 * (k - 1)))) * \
            np.sin(2 * np.pi * fk * t + rng.uniform(0, 2 * np.pi))
    x *= (1.0 - np.exp(-t / 0.0025))
    return _peak_norm(x) * amp


def flute_note(f, dur, L, amp=1.0, breath=0.16, vib=0.004, tau=0.0, seed=0):
    """长笛 / 夜莺的嗓子：基频 + 少量 2/3 次谐波 + 气声 + 延迟颤音

    颤音频率与基频都量化成 k/L —— 于是 t=L 处相位仍然归零，循环无缝。
    """
    f0 = qf(f, L)
    total = int(round((dur + 0.25) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    vib_depth = vib * (1.0 - np.exp(-np.maximum(0.0, t - 0.18) / 0.25))
    phase = 2 * np.pi * f0 * t + (vib_depth * f0 / max(1e-6, qf(4.7, L))) * \
        np.sin(2 * np.pi * qf(4.7, L) * t)
    x = (np.sin(phase) + 0.26 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase))
    air = rng.standard_normal(total)
    air = bandpass(air, max(300.0, f0 * 1.2), min(11000.0, f0 * 3.4))
    e = env_ar(total, total, 0.05, 0.22)
    x = x * e
    x += breath * air * e
    return _peak_norm(x) * amp


def cello_note(f, dur, L, amp=1.0, bright=0.5, seed=0):
    """大提琴 / 低弦：慢起弓 + 轻微颤音 + 低通（1/n 谐波但砍掉刺）"""
    f0 = qf(f, L)
    total = int(round((dur + 0.4) * SR))
    t = np.arange(total) / SR
    rng = np.random.default_rng(seed)
    vib = 0.0032 * (1.0 - np.exp(-np.maximum(0.0, t - 0.25) / 0.4))
    phase = 2 * np.pi * f0 * t + (vib * f0 / max(1e-6, qf(4.4, L))) * \
        np.sin(2 * np.pi * qf(4.4, L) * t)
    x = np.zeros(total)
    for k in range(1, 12):
        fk = qf(f0 * k, L)
        if fk > 6000.0:
            break
        a = (bright ** (k - 1)) / (k ** 1.05)
        x += a * np.sin(k * phase + rng.uniform(0, 2 * np.pi))
    x *= env_ar(total, total, 0.28, 0.32)
    return _peak_norm(x) * amp


def thump(f_hi, f_lo, dur, L, amp=1.0, attack=0.006, decay=0.18, noise=0.25, seed=0):
    """脚步 / 心跳：低频正弦从 f_hi 落到 f_lo + 一点低频噪声"""
    hi, lo = qf(f_hi, L), qf(f_lo, L)
    total = int(round(dur * SR))
    t = np.arange(total) / SR
    sweep = lo + (hi - lo) * np.exp(-t / 0.05)
    phase = 2 * np.pi * np.cumsum(sweep) / SR
    x = np.sin(phase) * np.exp(-np.maximum(0.0, t - attack) / decay) * \
        (1.0 - np.exp(-t / max(1e-4, attack)))
    if noise > 0:
        rng = np.random.default_rng(seed)
        nz = lowpass(rng.standard_normal(total), 700.0)
        x += noise * nz * np.exp(-t / (decay * 0.7))
    return _peak_norm(x) * amp


# ---------------------------------------------------------------------------
# 3 · 夜莺主导动机（全系列共用，逐曲变奏）
# ---------------------------------------------------------------------------
# 级数用「1 = 主音」表示；时值单位 = 拍。
# M 是那条「叹息句」：五级 → 三级（下跳小三度）→ 四级（上邻音）→ 二级（悬着不落）。
# 第一次陈述前加一个上邻音的「装饰音」（grace），那是夜莺的鸟舌。
M = [(5, 1.5), (3, 0.5), (4, 1.0), (2, 2.0)]                    # E C D B（A 小调）


def retro(seq):
    """逆行（回望）：音高顺序反过来"""
    return [(d, w) for d, w in reversed(seq)]


def invert(seq, axis=4):
    """倒影：级数 d → 2·axis − d"""
    return [(2 * axis - d, w) for d, w in seq]


def augment(seq, k=2.0):
    """节奏扩增"""
    return [(d, w * k) for d, w in seq]


# 答句 = M 的倒影（音高 3 5 4 6 = C E D F），只把首音时值收短，好接下一句
MA = [(d, 0.5 if i == 0 else w) for i, (d, w) in enumerate(invert(M))]
CAD = [(3, 0.5), (2, 0.5), (1, 3.0)]                            # C B A（落回主音）
ORN = [(6, 0.25), (5, 0.75), (3, 0.5), (4, 0.5), (2, 2.0)]      # F E C D B（花腔版）
FRAG2 = M[:2]
FRAG3 = M[:3]


# ---------------------------------------------------------------------------
# 4 · 曲目容器
# ---------------------------------------------------------------------------
class Track:
    """一首曲子的工作台：定网格 → 叠声部 → 混响 → 母带"""

    def __init__(self, tid: str, bpm: float, bars: int, beats: int = 4,
                 tonic: str = 'A1', scale: str = 'minor'):
        self.tid = tid
        self.bpm = float(bpm)
        self.bars = int(bars)
        self.beats = int(beats)
        self.beat = 60.0 / self.bpm
        length = self.bars * self.beats * self.beat
        self.n = int(round(length * SR))
        self.L = self.n / SR                    # 对齐到整数样本后的真实循环长度
        self.key = Key(tonic, scale)
        self.mkey = Key(canon(tonic, *MEL_REGION), scale)   # 旋律音区（全专辑一致）
        self.bus = {'pad': np.zeros(self.n), 'bass': np.zeros(self.n),
                    'lead': np.zeros(self.n), 'fx': np.zeros(self.n)}
        self.wet = np.zeros(self.n)
        self.chords = []                        # [(起始小节, 小节数, 音高列表)]
        self.rng = np.random.default_rng(zlib.crc32(tid.encode('utf-8')) & 0xFFFF)

    # ---- 网格 ----
    def T(self, bar: float, beat: float = 0.0) -> float:
        return (float(bar) * self.beats + float(beat)) * self.beat

    # ---- 叠加（分总线：pad / bass / lead / fx；推子在这里就作用）----
    def add(self, sig, t, send=0.2, gain=1.0, bus='fx'):
        if sig is None or sig.size == 0:
            return
        idx = int(round(t * SR))
        gain = float(gain) * FADER[bus]
        if gain <= 0:
            return
        circ_add(self.bus[bus], sig * (gain * (1.0 - send)), idx)
        if send > 0:
            circ_add(self.wet, sig * (gain * send), idx)

    def notes_at(self, bar: int):
        for pos, nb, notes in self.chords:
            if pos <= bar < pos + nb:
                return notes
        return self.chords[0][2] if self.chords else [60]

    # ---- 和声床 ----
    def pad(self, prog, amp=0.5, bright=0.55, send=0.28, bass_amp=0.55,
            bass_oct=True, xfade=0.9, seed=0):
        """prog = [(根音名, 和弦性质, 小节数), ...]，小节数之和须等于 bars"""
        pos = 0
        for root, qual, nb in prog:
            t0 = self.T(pos)
            dur = nb * self.beats * self.beat
            notes = voicing(root, qual)
            self.chords.append((pos, nb, notes))
            # 全曲动态弧：u=0 与 u=1 都是「薄」，中间最厚 —— 循环点上自动化连续，
            # 于是 48 秒里有一次起伏，反复听也不会一直是同一块颜色。
            u = pos / float(max(1, self.bars))
            arc = 0.5 - 0.5 * math.cos(2.0 * math.pi * u)
            seg = pad_seg(notes, dur + xfade, amp * (0.91 + 0.15 * arc),
                          bright * (0.92 + 0.18 * arc), xfade, self.L, seed=seed + pos * 7)
            self.add(seg, t0 - xfade * 0.5, send, bus='pad')
            # 低音：提前 0.15s 起音、长起音长释放 —— 换和弦时前后两音交叉，
            # 低频不会在每小节线上「空一下」（v2 第一版就栽在这里）。
            r = canon(root, *BASS_REGION)
            self.add(bass_note(hz(r), dur + 0.15, self.L, bass_amp * (0.95 + 0.08 * arc),
                               attack=0.34, release=0.55), t0 - 0.15, 0.05, bus='bass')
            if bass_oct:
                self.add(bass_note(hz(r + 12), dur + 0.15, self.L, bass_amp * 0.18,
                                   attack=0.34, release=0.55), t0 - 0.15, 0.05, bus='bass')
            pos += nb
        if pos != self.bars:
            raise ValueError('%s 的和声进行只覆盖 %d 小节，谱面是 %d 小节' % (self.tid, pos, self.bars))

    # ---- 旋律 ----
    def mel(self, seq, bar=0, beat=0.0, voice=None, amp=0.28, send=0.45,
            oct_shift=0, bscale=1.0, grace=True, humanize=0.006, key=None, bus='lead'):
        """按 (级数, 拍数) 序列演奏；seq 里级数为 0 表示休止"""
        seq = list(seq)
        if not seq:
            return
        k = key or self.mkey

        def f_of(d):
            return hz(k.deg(d)) * (2.0 ** oct_shift)

        t = self.T(bar, beat)
        if grace and seq[0][0]:
            gd = seq[0][0] + 1                       # 上邻音装饰（夜莺的鸟舌）
            gl = 0.115 * self.beat * bscale
            self.add(voice(f_of(gd), 0.30, self.L), t - gl, send, amp * 0.34, bus)
        for d, w in seq:
            dur = w * self.beat * bscale
            if d:
                jitter = float(self.rng.uniform(-humanize, humanize))
                vel = amp * float(self.rng.uniform(0.90, 1.08))
                self.add(voice(f_of(d), dur, self.L), t + jitter, send, vel, bus)
            t += dur

    def arp(self, bar, nbars, step, voice, amp=0.10, send=0.4,
            pattern=(0, 2, 1, 3), oct_shift=0, gate=2.2, bus='lead'):
        """分解和弦（走路 / 翅膀）：按 pattern 在和弦音里循环"""
        t0 = self.T(bar)
        t1 = self.T(bar + nbars)
        notes = self.notes_at(bar)
        i = 0
        while t0 < t1 - 1e-6:
            midi = notes[pattern[i % len(pattern)] % len(notes)] + 12 * oct_shift
            dur = min(step * self.beat * gate, 2.5)
            self.add(voice(hz(midi), dur, self.L), t0, send,
                     amp * float(self.rng.uniform(0.88, 1.05)), bus)
            t0 += step * self.beat
            i += 1

    # ---- 收尾：总线推子 → 让位（duck）→ 混响 → 母带 ----
    def finish(self, space=(2.6, 0.022, 0.55, 0.45), wet_ratio=0.40, seed=0, duck=0.34):
        secs, pre, early, damp = space
        ir = build_ir(secs, pre, early, damp, seed=seed or (zlib.crc32(self.tid.encode()) & 0xFFFF))
        wet = circ_conv(self.wet, ir)
        d_rms = math.sqrt(float(np.mean((self.bus['pad'] + self.bus['bass'] +
                                         self.bus['lead'] + self.bus['fx']) ** 2))) or 1e-9
        w_rms = math.sqrt(float(np.mean(wet * wet))) or 1e-9
        wet *= d_rms * wet_ratio / w_rms

        # 侧链让位：旋律起来时 pad 退 3dB（−3dB ≈ ×0.7），旋律走了再回来。
        # 包络由 lead 总线自身算出 → 圆周卷积 → 循环点照样无缝。
        pod = highpass(self.bus['pad'], PAD_HP, 2)
        if duck > 0:
            pod = pod * (1.0 - duck * duck_env(self.bus['lead'], self.L))
        y = pod + self.bus['bass'] + self.bus['lead'] + self.bus['fx'] + wet
        y = highpass(y, 30.0, 2)
        y = master(y)
        return y


# ---------------------------------------------------------------------------
# 5 · 混响（预延迟 + 离散早期反射 + 双频段衰减尾巴）
# ---------------------------------------------------------------------------
def build_ir(seconds=2.6, predelay=0.022, early=0.55, damp=0.45, seed=0):
    """合成 IR：能量归一的单位冲激响应（供循环卷积用）

    v1 的 IR 是「纯噪声 × 指数衰减」= 只有扩散尾巴、没有方向信息，听起来发糊。
    v2 加了三样东西：
      · 预延迟 8–30ms —— 让直达声先到，空间才有「距离」；
      · 9 个离散早期反射（4–70ms，随机正负）—— 耳朵靠它判断房间大小；
      · 高频衰减比低频快（damp）—— 真实房间的空气吸收。
    """
    n = max(64, int(round(seconds * SR)))
    rng = np.random.default_rng(seed)
    ir = np.zeros(n)

    for i in range(9):
        tt = predelay + 0.004 + 0.066 * (i / 8.0) ** 1.3 + rng.uniform(0.0, 0.004)
        pos = int(tt * SR)
        if pos < n:
            ir[pos] += early * (0.30 + 0.55 * rng.random()) * (1.0 if i % 2 else -1.0)

    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    lo = lowpass(nz, 700.0)
    hi = nz - lo
    env_lo = np.exp(-6.9 * t / max(0.2, seconds)) * (1.0 - np.exp(-t / 0.015))
    env_hi = np.exp(-6.9 * t / max(0.15, seconds * damp)) * (1.0 - np.exp(-t / 0.010))
    tail = lo * env_lo * 1.0 + hi * env_hi * 0.55
    tail *= 1.0 - early * 0.5
    ir = ir + tail

    # 预延迟：整体后移（并把溢出的尾巴折回，保持长度）
    pd = int(predelay * SR)
    if pd > 0:
        rolled = np.zeros(n)
        rolled[pd:] = ir[:n - pd]
        rolled[:pd] += ir[n - pd:]
        ir = rolled
    ir[0] += 0.9                       # 直达声
    ir /= math.sqrt(float(np.sum(ir * ir))) or 1.0
    return ir


def circ_conv(x, ir):
    n = x.size
    ir = ir[:n] if ir.size > n else ir
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, n), n)


def duck_env(lead, L, tau=0.20):
    """旋律包络（用于 pad 让位）：整流 → 圆周指数平滑 → 归一

    全程用圆周运算，所以「让位」这件事本身也是无缝循环的一部分。
    """
    n = lead.size
    if n == 0 or not np.any(lead):
        return np.zeros(n)
    k = max(16, int(tau * SR))
    ker = np.exp(-np.arange(k) / max(1.0, k * 0.32))
    ker /= float(np.sum(ker))
    e = circ_conv(np.abs(lead), ker)
    peak = float(np.max(e)) or 1.0
    return np.clip(e / peak, 0.0, 1.0)


# ---------------------------------------------------------------------------
# 6 · 响度 / 真峰 / 母带
# ---------------------------------------------------------------------------
def _k_weight(x):
    """BS.1770 K 加权（44.1k 重算系数）：高架 +4dB + RLB 38Hz 高通"""
    fs = SR
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = math.tan(math.pi * f0 / fs)
    Vh = 10.0 ** (G / 20.0)
    Vb = Vh ** 0.4996667741545416
    den = 1.0 + K / Q + K * K
    b1 = np.array([(Vh + Vb * K / Q + K * K) / den,
                   2.0 * (K * K - Vh) / den,
                   (Vh - Vb * K / Q + K * K) / den])
    a1 = np.array([1.0, 2.0 * (K * K - 1.0) / den, (1.0 - K / Q + K * K) / den])
    y = signal.lfilter(b1, a1, x)

    f0, Q = 38.13547087602444, 0.5003270373238773
    K = math.tan(math.pi * f0 / fs)
    den = 1.0 + K / Q + K * K
    b2 = np.array([1.0, -2.0, 1.0]) / den
    a2 = np.array([1.0, 2.0 * (K * K - 1.0) / den, (1.0 - K / Q + K * K) / den])
    return signal.lfilter(b2, a2, y)


def measure_lufs(y) -> float:
    """积分响度（400ms 块 / 100ms 步进 / 绝对 + 相对门限）"""
    x = _k_weight(np.asarray(y, dtype=np.float64))
    n = x.size
    blk = int(0.4 * SR)
    hop = int(0.1 * SR)
    if n < blk:
        return -70.0
    starts = np.arange(0, n - blk + 1, hop)
    z = np.array([float(np.mean(x[s:s + blk] ** 2)) for s in starts])
    z = np.maximum(z, 1e-12)
    l = -0.691 + 10.0 * np.log10(z)
    keep = l > -70.0
    if not np.any(keep):
        return -70.0
    rel = -0.691 + 10.0 * np.log10(float(np.mean(z[keep]))) - 10.0
    keep2 = keep & (l > rel)
    if not np.any(keep2):
        keep2 = keep
    return -0.691 + 10.0 * np.log10(float(np.mean(z[keep2])))


def true_peak(y) -> float:
    """4 倍过采样估真峰（dBFS）—— MP3 编码会让采样间峰值再抬 0.3–0.8dB"""
    x = np.asarray(y, dtype=np.float64)
    if x.size > 4 * SR:            # 长文件取最响的 4s 窗口，够用且快
        c = int(np.argmax(np.abs(x)))
        a = max(0, c - 2 * SR)
        x = x[a:a + 4 * SR]
    up = signal.resample_poly(x, 4, 1)
    p = float(np.max(np.abs(up))) or 1e-9
    return 20.0 * math.log10(p)


def soft_limit(y, ceiling_db=TP_CEIL):
    """瞬时软削波：拐点以下完全线性，以上 tanh 收口（无记忆 → 不破循环）"""
    c = 10.0 ** (ceiling_db / 20.0)
    knee = c * 0.86
    a = np.abs(y)
    over = a > knee
    if not np.any(over):
        return y
    out = y.copy()
    sign = np.sign(y[over])
    span = c - knee
    out[over] = sign * (knee + span * np.tanh((a[over] - knee) / span))
    return out


def master(y, target=LUFS_TARGET, ceiling=TP_CEIL):
    y = np.asarray(y, dtype=np.float64)
    y = y - float(np.mean(y))
    y = highpass(y, 32.0, 2)
    for _ in range(3):
        lufs = measure_lufs(y)
        y = y * (10.0 ** ((target - lufs) / 20.0))
        if true_peak(y) <= ceiling:
            break
        y = soft_limit(y, ceiling)
    return y


# ---------------------------------------------------------------------------
# 7 · 十首曲子
# ---------------------------------------------------------------------------
def build_1(tk: Track):
    """抑郁生活的一天 · A 小调 · 60BPM · 12 小节

    i–VI–III–VII 的循环（Am9–Fmaj9–Cmaj9–G6），动机永远是**碎片**：
    两次只说半句（5-3 / 5-3-4），最后一次停在二级不落地 —— 「话没说完」。
    空调嗡是 100Hz 的旧冰箱，房间底噪是隔壁的电视。
    """
    prog = [('A1', 'min9', 1), ('A1', 'min9', 1), ('F2', 'maj9', 1), ('F2', 'maj9', 1),
            ('C2', 'maj9', 1), ('C2', 'maj9', 1), ('G1', '6', 1), ('G1', '6', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('D2', 'min9', 1), ('E2', '7sus4', 1)]
    tk.pad(prog, amp=0.52, bright=0.52, send=0.26, bass_amp=0.62, xfade=1.0)

    # 空调 / 冰箱：100Hz + 谐波 + 极慢起伏
    t = np.arange(tk.n) / SR
    hum = (np.sin(2 * np.pi * qf(100.0, tk.L) * t)
           + 0.35 * np.sin(2 * np.pi * qf(200.0, tk.L) * t)
           + 0.12 * np.sin(2 * np.pi * qf(300.0, tk.L) * t))
    hum *= 1.0 + 0.25 * np.sin(2 * np.pi * qf(0.09, tk.L) * t)
    tk.add(_peak_norm(hum), 0.0, 0.03, 0.030)
    tk.add(noise_loop(tk.L, (120.0, 420.0), seed=101), 0.0, 0.03, 0.030)
    tk.add(noise_loop(tk.L, (1800.0, 5600.0), seed=102), 0.0, 0.06, 0.007)

    V = lambda f, d, L: piano_note(f, d, L, tau=2.7, bright=0.62)
    tk.mel(FRAG2, bar=2, beat=1.0, voice=V, amp=0.30, send=0.50)
    tk.mel(FRAG3, bar=4, beat=2.0, voice=V, amp=0.28, send=0.50)
    tk.mel(M, bar=6, beat=0.0, voice=V, amp=0.33, send=0.46)
    tk.mel(FRAG2, bar=8, beat=1.0, voice=V, amp=0.25, send=0.52)
    tk.mel([(3, 0.5), (2, 0.5), (2, 3.0)], bar=10, beat=0.0, voice=V, amp=0.30, send=0.52)
    # 远处一记电梯到站
    tk.add(bell_note(hz(m('E5')), 2.6, tk.L, tau=2.2, index=0.7), tk.T(4, 3.0), 0.6, 0.10)
    return tk.finish(space=(2.4, 0.020, 0.55, 0.50), wet_ratio=0.38)


def build_2(tk: Track):
    """上学的一天 · C 大调 · 72BPM · 15 小节

    I–vi–IV–V 的明亮循环；八分音符分解和弦是「走上楼梯」的脚步。
    动机用大调重拼（同一条叹息句，落在孩子气的调上），钢片琴陈述、拨弦应句。
    """
    prog = [('C2', 'maj9', 1), ('A1', 'min7', 1), ('F2', 'maj9', 1), ('G1', '6', 1),
            ('C2', 'maj9', 1), ('E2', 'min7', 1), ('F2', 'maj9', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('F2', 'maj9', 1), ('E2', 'min7', 1), ('D2', 'min7', 1),
            ('F2', 'maj9', 1), ('G1', '6', 1), ('C2', 'maj9', 1)]
    tk.pad(prog, amp=0.44, bright=0.72, send=0.34, bass_amp=0.46, xfade=0.8)

    P = lambda f, d, L: pluck_note(f, d, L, tau=0.95, bright=0.78)
    tk.arp(0, 15, step=0.5, voice=P, amp=0.075, send=0.38,
           pattern=(0, 2, 4, 2, 1, 3, 4, 2), oct_shift=0, gate=2.6)

    C = lambda f, d, L: glass_note(f, d, L, tau=1.4, seed=3)
    tk.mel(M, bar=1, beat=0.0, voice=C, amp=0.24, send=0.48, oct_shift=1)
    tk.mel(MA, bar=2, beat=1.0, voice=C, amp=0.22, send=0.48, oct_shift=1)
    tk.mel(M, bar=6, beat=0.0, voice=C, amp=0.25, send=0.44, oct_shift=1)
    tk.mel(FRAG2, bar=9, beat=2.0, voice=C, amp=0.20, send=0.50, oct_shift=1)
    tk.mel(CAD, bar=14, beat=0.0, voice=C, amp=0.28, send=0.42, oct_shift=1)

    tk.add(noise_loop(tk.L, (380.0, 1200.0), seed=201), 0.0, 0.10, 0.028)
    tk.add(noise_loop(tk.L, (5200.0, 9000.0), seed=202), 0.0, 0.12, 0.004)
    # 上课铃：极远处，一记
    tk.add(bell_note(hz(m('G5')), 3.0, tk.L, tau=2.4, index=0.6), tk.T(11, 2.0), 0.7, 0.09)
    return tk.finish(space=(2.8, 0.026, 0.50, 0.42), wet_ratio=0.40)


def build_3(tk: Track):
    """末班车 · D 小调 · 65BPM · 14 小节

    铁轨的「空—哒」是半小节一次的低频脉冲（不是鼓）；动机做 2 倍扩增，
    一小节只说一个音 —— 站台上时间被拉长。第 12 小节 A7sus4 悬着进循环。
    """
    prog = [('D2', 'min9', 1), ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('BB1', 'maj7', 1),
            ('F2', 'maj9', 1), ('F2', 'maj9', 1), ('C2', 'add9', 1), ('C2', 'add9', 1),
            ('D2', 'min9', 1), ('G1', 'min7', 1), ('BB1', 'maj7', 1), ('A1', '7sus4', 1),
            ('D2', 'min9', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.50, bright=0.48, send=0.28, bass_amp=0.60, xfade=0.7)

    # 铁轨：每半小节一次，低沉「空」+ 金属「哒」
    grid = tk.beats * 0.5
    i = 0
    while tk.T(0) + i * grid * tk.beat < tk.T(tk.bars) - 1e-6:
        t0 = i * grid * tk.beat
        tk.add(thump(62.0, 46.0, 0.45, tk.L, attack=0.004, decay=0.16, noise=0.18, seed=31),
               t0, 0.10, 0.26 if i % 2 == 0 else 0.16)
        if i % 2 == 1:
            tk.add(glass_note(hz(m('A6')), 0.5, tk.L, tau=0.22, seed=32), t0 + 0.02, 0.25, 0.035)
        i += 1

    P = lambda f, d, L: pluck_note(f, d, L, tau=1.6, bright=0.55, mute=0.45)
    tk.mel(augment(M, 2.0), bar=1, beat=0.0, voice=P, amp=0.26, send=0.52, grace=False)
    tk.mel(augment(M, 2.0), bar=5, beat=0.0, voice=P, amp=0.24, send=0.52, grace=False)
    tk.mel(augment(FRAG2, 2.0), bar=9, beat=0.0, voice=P, amp=0.22, send=0.55, grace=False)
    tk.mel(CAD, bar=13, beat=0.0, voice=P, amp=0.28, send=0.50)

    tk.add(noise_loop(tk.L, (2600.0, 8200.0), seed=301), 0.0, 0.12, 0.026)
    tk.add(noise_loop(tk.L, (240.0, 620.0), seed=302), 0.0, 0.08, 0.030)
    # 远处车灯掠过：一记反向感的钟
    tk.add(bell_note(hz(m('D5')), 3.4, tk.L, tau=2.8, index=0.8), tk.T(6, 2.0), 0.7, 0.10)
    return tk.finish(space=(3.0, 0.030, 0.45, 0.40), wet_ratio=0.42)


def build_4(tk: Track):
    """被遗忘的世界 · F 小调 · 50BPM · 10 小节

    最空的一首：10 小节只有 10 个和弦、4 句旋律。
    动机做**逆行**（回望：音高倒着走），并且只在高混响里出现 —— 记忆在远处。
    """
    prog = [('F2', 'min9', 1), ('DB2', 'maj7', 1), ('AB1', 'maj7', 1), ('EB2', 'maj', 1),
            ('F2', 'min9', 1), ('DB2', 'maj7', 1), ('BB1', 'min7', 1), ('C2', '7sus4', 1),
            ('F2', 'min9', 1), ('DB2', 'maj7', 1)]
    tk.pad(prog, amp=0.48, bright=0.40, send=0.42, bass_amp=0.52, xfade=1.6)

    # 风：两条不同带域的噪声，用不同相位的慢 LFO 推 —— 像过堂风
    w1 = noise_loop(tk.L, (260.0, 760.0), seed=401)
    w2 = noise_loop(tk.L, (520.0, 1600.0), seed=402)
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * qf(0.037, tk.L) * np.arange(tk.n) / SR)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * qf(0.061, tk.L) * np.arange(tk.n) / SR + 1.9)
    tk.add(w1 * (0.35 + 0.65 * lfo1), 0.0, 0.18, 0.34)
    tk.add(w2 * (0.30 + 0.70 * lfo2), 0.0, 0.18, 0.20)

    V = lambda f, d, L: piano_note(f, d, L, tau=3.4, bright=0.52)
    tk.mel(augment(retro(FRAG3), 1.5), bar=2, beat=1.0, voice=V, amp=0.27, send=0.72, grace=False)
    tk.mel(augment(FRAG2, 2.0), bar=4, beat=2.0, voice=V, amp=0.25, send=0.72, grace=False)
    tk.mel(augment(M, 2.0), bar=8, beat=0.0, voice=V, amp=0.29, send=0.68, grace=False)
    # 空房间的水滴
    tk.add(pluck_note(hz(m('C6')), 1.6, tk.L, tau=1.1, bright=0.5), tk.T(6, 3.0), 0.75, 0.10)
    return tk.finish(space=(4.0, 0.036, 0.42, 0.34), wet_ratio=0.55)


def build_5(tk: Track):
    """少了一样 · D 小调 · 58BPM · 11 小节

    比 4 号多一点人味：动机完整陈述一次，然后在中途「少了一个音」（FRAG2），
    最后才补上终止式 —— 结构本身就是「少了一样 / 后来补上」。
    """
    prog = [('D2', 'min9', 1), ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7', 1),
            ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7', 1),
            ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.46, bright=0.46, send=0.30, bass_amp=0.58, xfade=1.2)

    V = lambda f, d, L: piano_note(f, d, L, tau=3.0, bright=0.60)
    tk.mel(M, bar=1, beat=0.0, voice=V, amp=0.30, send=0.50)
    tk.mel(FRAG2, bar=5, beat=2.0, voice=V, amp=0.26, send=0.55)
    tk.mel(CAD, bar=10, beat=0.0, voice=V, amp=0.30, send=0.52)

    # 瓷（两次，间隔 ≈ 32s）：第一次是「放下」，第二次是「收起来」
    tk.add(bell_note(hz(m('A5')), 3.0, tk.L, tau=2.6, index=0.45), tk.T(3, 2.0), 0.55, 0.24)
    tk.add(bell_note(hz(m('F5')), 3.0, tk.L, tau=2.6, index=0.45), tk.T(7, 2.0), 0.55, 0.20)

    # 磁带底噪 / 纸箱
    tk.add(noise_loop(tk.L, (2000.0, 7000.0), seed=501), 0.0, 0.06, 0.008)
    tk.add(noise_loop(tk.L, (150.0, 480.0), seed=502), 0.0, 0.05, 0.016)
    return tk.finish(space=(2.0, 0.016, 0.58, 0.55), wet_ratio=0.36)


def build_6(tk: Track):
    """月夜归人 · D 小调（多利亚色彩）· 60BPM · 12 小节  ← v2 新增（story6）

    21:10 走出饭馆 → 23:30 到她楼下。走路的速度就是 60BPM：一拍一步。
    · 和声 i–VI–III–VII（Dm9–Bbmaj7–Fmaj9–Cadd9）是「暖」的循环；
      第 5 小节插 Gm7（便利店那一段的抬升），第 11 小节 A7sus4 悬着进循环。
    · 动机第一次用**钢琴**陈述（不是长笛）—— 这一夜是普通人的夜；
      钢片琴的答句落在 Dm9 上（不是 Bbmaj7），六度 B 才是「甜」而不是「酸」。
    · 脚步是极轻的低频 thump（一拍一次，第 2/4 拍更轻），不进鼓组。
    · 旋律在第 0 / 11 小节留白：循环点上两个人都不说话，只剩脚步。
    """
    prog = [('D2', 'min9', 1), ('BB1', 'maj7', 1), ('F2', 'maj9', 1), ('C2', 'add9', 1),
            ('D2', 'min9', 1), ('G1', 'min7', 1), ('BB1', 'maj7', 1), ('C2', 'sus4', 1),
            ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('F2', 'maj9', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.46, bright=0.58, send=0.30, bass_amp=0.52, xfade=1.0)

    # 脚步：一拍一步，交替轻重（左脚 / 右脚）
    for bar in range(0, tk.bars):
        for b in range(tk.beats):
            amp = 0.042 if b in (0, 2) else 0.026
            tk.add(thump(58.0, 42.0, 0.30, tk.L, attack=0.005, decay=0.09, noise=0.22, seed=600 + b),
                   tk.T(bar, b), 0.10, amp)

    # 夜风 / 路灯的电流声
    tk.add(noise_loop(tk.L, (300.0, 900.0), seed=601), 0.0, 0.12, 0.024)
    tk.add(noise_loop(tk.L, (4200.0, 9000.0), seed=602), 0.0, 0.10, 0.005)

    P = lambda f, d, L: piano_note(f, d, L, tau=2.8, bright=0.66)
    C = lambda f, d, L: glass_note(f, d, L, tau=1.5, seed=7)
    S = lambda f, d, L: cello_note(f, d, L, bright=0.45)

    #      小节：0 Dm9 | 1 Bb | 2 F | 3 C | 4 Dm9 | 5 Gm7 | 6 Bb | 7 Csus4 | 8 Dm9 | 9 Bb | 10 F | 11 A7sus4
    tk.mel(FRAG2, bar=1, beat=0.0, voice=P, amp=0.26, send=0.44)        # Bb：A F（7、5）
    tk.mel(M, bar=2, beat=0.0, voice=P, amp=0.30, send=0.42)            # F：A F G E（3、根、9、7）
    tk.mel(M, bar=4, beat=0.0, voice=P, amp=0.29, send=0.42)            # Dm9
    tk.mel(FRAG3, bar=5, beat=1.0, voice=C, amp=0.19, send=0.52, oct_shift=1)   # Gm7
    tk.mel(FRAG2, bar=6, beat=2.0, voice=C, amp=0.18, send=0.55, oct_shift=1)   # Bb
    tk.mel(MA, bar=8, beat=0.0, voice=C, amp=0.24, send=0.52, oct_shift=1)      # Dm9：六度 B
    tk.mel(M, bar=8, beat=0.0, voice=S, amp=0.14, send=0.40, oct_shift=-1, grace=False)
    tk.mel(CAD, bar=10, beat=0.0, voice=P, amp=0.29, send=0.46, grace=False)    # F：F E D

    # 月亮：高音一记，只在第 8 小节出现一次
    tk.add(glass_note(hz(m('D6')), 3.4, tk.L, tau=2.2, seed=9), tk.T(8, 2.0), 0.72, 0.10)
    return tk.finish(space=(2.8, 0.024, 0.52, 0.46), wet_ratio=0.40)


def build_stoy1(tk: Track):
    """睡眠药店 · G 小调 · 68BPM · 3/4 · 16 小节

    圆舞曲的摇篮曲：3/4 让「睡」有摇摆感。动机时值 ×1.5（更慢），
    钢片琴像药瓶在托盘里轻碰；低语层是三条带域噪声 + 3–4Hz 幅度调制（人声的形状）。
    """
    prog = [('G1', 'min', 1), ('G1', 'min', 1), ('EB2', 'maj7', 1), ('D2', '7', 1),
            ('G1', 'min', 1), ('BB1', 'maj7', 1), ('EB2', 'maj7', 1), ('D2', '7', 1),
            ('G1', 'min', 1), ('C2', 'min7', 1), ('EB2', 'maj7', 1), ('F2', 'maj', 1),
            ('G1', 'min', 1), ('D2', '7', 1), ('EB2', 'maj7', 1), ('D2', '7sus4', 1)]
    tk.pad(prog, amp=0.42, bright=0.52, send=0.24, bass_amp=0.46, xfade=0.6)

    C = lambda f, d, L: glass_note(f, d, L, tau=1.8, seed=11)
    tk.mel(augment(M, 1.5), bar=1, beat=0.0, voice=C, amp=0.24, send=0.42, oct_shift=1)
    tk.mel(augment(M, 1.5), bar=5, beat=0.0, voice=C, amp=0.22, send=0.42, oct_shift=1)
    tk.mel(augment(CAD, 1.5), bar=9, beat=0.0, voice=C, amp=0.23, send=0.44, oct_shift=1, grace=False)
    tk.mel(augment(M, 1.5), bar=13, beat=0.0, voice=C, amp=0.23, send=0.42, oct_shift=1)

    # 低语层：三个共振峰带域的噪声，用 3–4Hz 调幅
    for i, (lo, hi) in enumerate(((320.0, 620.0), (900.0, 1500.0), (1900.0, 2600.0))):
        seg = noise_loop(tk.L, (lo, hi), seed=610 + i)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * qf(3.1 + 0.45 * i, tk.L) *
                                np.arange(tk.n) / SR + i * 1.7)
        tk.add(seg * am, 0.0, 0.16, 0.016)

    # 药瓶轻碰
    for bar, note, g in ((2, 'D6', 0.10), (5, 'C6', 0.08), (9, 'A5', 0.09), (13, 'F5', 0.08)):
        tk.add(bell_note(hz(m(note)), 2.0, tk.L, tau=1.5, index=0.5), tk.T(bar, 1.0), 0.5, g)
    return tk.finish(space=(1.4, 0.010, 0.62, 0.60), wet_ratio=0.30)


def build_stoy2(tk: Track):
    """暗夜行 · A 多利亚 · 72BPM · 15 小节

    翅膀：八分音符分解和弦在低音区持续扇动；引擎是每拍一记极轻的低频推进。
    多利亚的大六度（F#）是「飞起来」的那口气，不是小调的沉 ——
    所以和声必须真用多利亚：D7（D F# A C）与 Bm7（B D F# A）把 F# 摆在明处，
    长笛的答句正好落在 D7 上（C E D F#），那一口气就出来了。
    长笛在高音区答句，弦乐在低音区陈述 —— 天地各一句。
    """
    prog = [('A1', 'min7', 1), ('A1', 'min7', 1), ('C2', 'maj7', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('E2', 'min7', 1), ('D2', '7', 1), ('G1', '6', 1),
            ('B1', 'min7', 1), ('A1', 'min7', 1), ('C2', 'maj7', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('E2', 'min7', 1), ('G1', '6', 1)]
    tk.pad(prog, amp=0.44, bright=0.56, send=0.30, bass_amp=0.50, xfade=0.8)

    P = lambda f, d, L: pluck_note(f, d, L, tau=0.75, bright=0.65)
    tk.arp(0, 15, step=0.5, voice=P, amp=0.085, send=0.34,
           pattern=(0, 1, 2, 3), oct_shift=0, gate=1.5)

    for bar in range(0, tk.bars):
        for b in range(tk.beats):
            tk.add(thump(52.0, 40.0, 0.26, tk.L, attack=0.008, decay=0.10, noise=0.30, seed=700 + b),
                   tk.T(bar, b), 0.12, 0.058 if b % 2 == 0 else 0.038)

    F = lambda f, d, L: flute_note(f, d, L, breath=0.20, vib=0.005)
    S = lambda f, d, L: cello_note(f, d, L, bright=0.42)
    tk.mel(M, bar=0, beat=0.0, voice=S, amp=0.18, send=0.38, oct_shift=-1)
    tk.mel(MA, bar=6, beat=0.0, voice=F, amp=0.24, send=0.52)      # F# 落在 D7 上
    tk.mel(M, bar=9, beat=2.0, voice=F, amp=0.24, send=0.52)
    tk.mel(ORN, bar=12, beat=0.0, voice=F, amp=0.24, send=0.50, oct_shift=1)
    tk.mel(CAD, bar=14, beat=0.0, voice=F, amp=0.20, send=0.50)

    # 风（扫频感：两条带域交叉淡化）
    w1 = noise_loop(tk.L, (280.0, 800.0), seed=701)
    w2 = noise_loop(tk.L, (700.0, 2000.0), seed=702)
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * qf(0.052, tk.L) * np.arange(tk.n) / SR)
    tk.add(w1 * (1.0 - lfo) + w2 * lfo, 0.0, 0.15, 0.26)
    return tk.finish(space=(3.2, 0.030, 0.45, 0.42), wet_ratio=0.42)


def build_stoy3(tk: Track):
    """杯底 · C 大调 · 60BPM · 11 小节

    瓷：清澈、有回弹。开篇先给终止式（已经坐下了），动机大调化，
    钢片琴 + 拨弦水滴。ii–V–I 的循环是茶馆里那种「不急」的和声。
    """
    prog = [('C2', 'maj9', 1), ('A1', 'min7', 1), ('D2', 'min7', 1), ('G1', '7', 1),
            ('C2', 'maj9', 1), ('E2', 'min7', 1), ('F2', 'maj9', 1), ('G1', '7', 1),
            ('A1', 'min7', 1), ('D2', 'min7', 1), ('G1', '7sus4', 1)]
    tk.pad(prog, amp=0.42, bright=0.66, send=0.28, bass_amp=0.44, xfade=0.7)

    C = lambda f, d, L: glass_note(f, d, L, tau=1.6, seed=13)
    P = lambda f, d, L: pluck_note(f, d, L, tau=0.55, bright=0.85)
    tk.mel(CAD, bar=1, beat=0.0, voice=C, amp=0.27, send=0.42, grace=False)
    tk.mel(FRAG3, bar=3, beat=1.0, voice=C, amp=0.22, send=0.48)
    tk.mel(MA, bar=7, beat=0.0, voice=C, amp=0.24, send=0.46)
    tk.mel(M, bar=9, beat=1.0, voice=C, amp=0.23, send=0.46)
    tk.mel(CAD, bar=10, beat=2.0, voice=C, amp=0.26, send=0.44, grace=False)

    # 水滴：高音拨弦，随机但定种
    rng = np.random.default_rng(803)
    t0 = 1.0
    while t0 < tk.L - 1.0:
        tk.add(pluck_note(hz(m(['C6', 'E6', 'G6', 'A6'][int(rng.integers(0, 4))])),
                          0.9, tk.L, tau=0.4, bright=0.9), t0, 0.60, 0.085)
        t0 += float(rng.uniform(2.6, 5.4))

    tk.add(noise_loop(tk.L, (140.0, 460.0), seed=801), 0.0, 0.06, 0.018)
    tk.add(noise_loop(tk.L, (3000.0, 8000.0), seed=802), 0.0, 0.08, 0.006)
    return tk.finish(space=(1.8, 0.014, 0.58, 0.52), wet_ratio=0.34)


def build_main(tk: Track):
    """夜莺 · 主故事（第七夜 · 听雨）· A 小调 · 56BPM · 12 小节

    全系列的「参考版本」：动机在这里被完整陈述三次（长笛 → 大提琴 → 花腔），
    第 11 小节落回主音，第 12 小节只剩雨和 pad —— 留一口气再进循环。
    雨分两层：窗上的雨（高频连续）+ 远处低空滚过（低频气层）。
    """
    prog = [('A1', 'min9', 1), ('F2', 'maj9', 1), ('C2', 'maj9', 1), ('G1', '6', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('D2', 'min9', 1), ('E2', 'sus4', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('C2', 'maj9', 1), ('E2', '7', 1)]
    tk.pad(prog, amp=0.48, bright=0.56, send=0.34, bass_amp=0.54, xfade=1.2)

    # 雨：窗上（中高频）+ 远处（低频气层）+ 檐口滴水
    rain = noise_loop(tk.L, (1400.0, 5200.0), seed=901)
    tk.add(rain, 0.0, 0.14, 0.085)
    rlow = noise_loop(tk.L, (220.0, 680.0), seed=902)
    tk.add(rlow, 0.0, 0.10, 0.055)
    rng = np.random.default_rng(903)
    t0 = 0.7
    while t0 < tk.L - 1.0:
        tk.add(pluck_note(hz(m(['A5', 'C6', 'E6', 'G5'][int(rng.integers(0, 4))])),
                          0.7, tk.L, tau=0.30, bright=0.95), t0, 0.70, 0.045)
        t0 += float(rng.uniform(1.7, 4.2))

    F = lambda f, d, L: flute_note(f, d, L, breath=0.15, vib=0.0045)
    S = lambda f, d, L: cello_note(f, d, L, bright=0.46)
    P = lambda f, d, L: piano_note(f, d, L, tau=3.0, bright=0.62)

    tk.mel(M, bar=2, beat=0.0, voice=F, amp=0.26, send=0.52)          # 第一次陈述
    tk.mel(MA, bar=4, beat=2.0, voice=S, amp=0.16, send=0.44, oct_shift=-1)
    tk.mel(M, bar=6, beat=0.0, voice=P, amp=0.26, send=0.50)
    tk.mel(ORN, bar=8, beat=0.0, voice=F, amp=0.27, send=0.52)        # 花腔（高潮）
    tk.mel(CAD, bar=10, beat=0.0, voice=F, amp=0.25, send=0.50)       # 落回主音
    # 记忆铃：极稀疏，框架叙事不制造奖励感
    tk.add(bell_note(hz(m('E5')), 3.2, tk.L, tau=2.6, index=0.55), tk.T(3, 2.0), 0.65, 0.075)
    tk.add(bell_note(hz(m('A5')), 3.2, tk.L, tau=2.6, index=0.55), tk.T(9, 2.0), 0.65, 0.065)
    return tk.finish(space=(3.4, 0.028, 0.48, 0.44), wet_ratio=0.46)


SPECS = {
    '1':     dict(bpm=60, bars=12, beats=4, tonic='A1', scale='minor'),
    '2':     dict(bpm=72, bars=15, beats=4, tonic='C2', scale='major'),
    '3':     dict(bpm=65, bars=14, beats=4, tonic='D2', scale='minor'),
    '4':     dict(bpm=50, bars=10, beats=4, tonic='F2', scale='minor'),
    '5':     dict(bpm=58, bars=11, beats=4, tonic='D2', scale='minor'),
    '6':     dict(bpm=60, bars=12, beats=4, tonic='D2', scale='dorian'),
    'stoy1': dict(bpm=68, bars=16, beats=3, tonic='G1', scale='minor'),
    'stoy2': dict(bpm=72, bars=15, beats=4, tonic='A1', scale='dorian'),
    'stoy3': dict(bpm=60, bars=11, beats=4, tonic='C2', scale='major'),
    'main':  dict(bpm=56, bars=12, beats=4, tonic='A1', scale='minor'),
}

BUILDERS = {
    '1': build_1, '2': build_2, '3': build_3, '4': build_4, '5': build_5,
    '6': build_6, 'stoy1': build_stoy1, 'stoy2': build_stoy2, 'stoy3': build_stoy3,
    'main': build_main,
}

TRACKS = {tid: (BUILDERS[tid], SPECS[tid]) for tid in SPECS}


# ---------------------------------------------------------------------------
# 8 · 渲染 / 自检 / CLI
# ---------------------------------------------------------------------------
def render(tid: str) -> np.ndarray:
    tk = Track(tid, **SPECS[tid])
    return BUILDERS[tid](tk)


def seam_report(y: np.ndarray) -> dict:
    head = float(np.sqrt(np.mean(y[:int(0.05 * SR)] ** 2)))
    tail = float(np.sqrt(np.mean(y[-int(0.05 * SR):] ** 2)))
    peak = float(np.max(np.abs(y))) or 1e-9
    rms = float(np.sqrt(np.mean(y * y))) or 1e-9
    return {
        'delta': abs(float(y[0] - y[-1])),
        'rms_head': head,
        'rms_tail': tail,
        'rms_delta': abs(head - tail),
        'peak': peak,
        'peak_db': 20.0 * math.log10(peak),
        'true_peak_db': true_peak(y),
        'crest_db': 20.0 * math.log10(peak / rms),
        'lufs': measure_lufs(y),
        'seconds': y.size / SR,
        'bytes': int(round(y.size / SR * BYTES_PER_SEC)) + 512,
    }


def write_wav16(path: str, y: np.ndarray) -> None:
    """16bit PCM 单声道（无头无尾静音）"""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = np.clip(y, -1.0, 1.0)
    pcm = (data * 32767.0).astype('<i2').tobytes()
    with open(path, 'wb') as fh:
        fh.write(b'RIFF')
        fh.write(struct.pack('<I', 36 + len(pcm)))
        fh.write(b'WAVEfmt ')
        fh.write(struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16))
        fh.write(b'data')
        fh.write(struct.pack('<I', len(pcm)))
        fh.write(pcm)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description='《夜莺》BGM 合成器 v2')
    ap.add_argument('tracks', nargs='*',
                    help='曲目 id：1 2 3 4 5 6 stoy1 stoy2 stoy3 main')
    ap.add_argument('--all', action='store_true', help='全部 10 首')
    ap.add_argument('--check', action='store_true', help='只自检，不写文件')
    args = ap.parse_args(argv)

    ids = list(TRACKS) if args.all else [t for t in args.tracks if t in TRACKS]
    if not ids:
        ap.print_help()
        return 1

    ok = True
    total_b = 0
    total_s = 0.0
    print('%-7s %6s %7s %8s %7s %9s %7s %7s %7s'
          % ('曲目', '时长', '峰值dB', '真峰dB', 'Δ接缝', 'RMS头/尾', '峰均比', 'LUFS', '预估KB'))
    for tid in ids:
        y = render(tid)
        rep = seam_report(y)
        flag = ''
        if rep['delta'] > SEAM_MAX or rep['rms_delta'] > RMS_MAX:
            flag = '  ← 接缝异常'
            ok = False
        if rep['true_peak_db'] > -2.9 or not (-19.0 <= rep['lufs'] <= -17.0):
            flag += '  ← 响度未达标'
            ok = False
        total_b += rep['bytes']
        total_s += rep['seconds']
        print('%-7s %6.1f %7.2f %8.2f %7.5f %4.3f/%4.3f %7.2f %7.2f %7d%s'
              % (tid, rep['seconds'], rep['peak_db'], rep['true_peak_db'], rep['delta'],
                 rep['rms_head'], rep['rms_tail'], rep['crest_db'], rep['lufs'],
                 rep['bytes'] // 1024, flag))
        if not args.check:
            path = os.path.join(OUT_DIR, '%s.wav' % tid)
            write_wav16(path, y)
    if len(ids) > 1:
        print('—— 合计 %.1fs · 预估 %d KB（96kbps；红线 6144KB / 单首 700KB）'
              % (total_s, total_b // 1024))
    return 0 if ok else 2


if __name__ == '__main__':
    sys.exit(main())
