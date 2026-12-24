#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《夜莺》· 钢琴版背景音乐合成器（v3.9 · 混音钢琴）
=================================================================
把 v2 的十首 BGM「按混音钢琴重构」：

    音乐设计不变  —— 和声进行 / 夜莺主导动机 / 变奏手法 / 无缝循环机制
                    全部沿用 tools/make_bgm.py（本文件 import 它，一行不重抄）；
    音色全部换成  —— music/piano/ 的 17 个 Salamander Grand Piano 采样
                    （CC BY 3.0，和游戏内 v3.8 钢琴音效同一份素材）；
    空间换成      —— 立体声：低音偏左、高音偏右；混响用「厅堂」参数
                    （长尾音 + 左右不相关的混响尾巴），对应游戏内 B · 厅堂混音。

    [和声谱] → [钢琴采样变速] → [干/湿总线] → [左右不相关混响] → [循环化] → [母带] → WAV

与 v2 合成器的关系：
    · v2（make_bgm.py）   纯振荡器合成 · 单声道 · 96kbps    → 备份到 music/bgm-legacy/
    · v3.9（本文件）      真钢琴采样    · 立体声 · 128kbps  → music/bgm/

无缝循环（沿用 v2 的四条铁律）：
    1. 长度 L 对齐整数样本；所有调制频率量化成 k/L；
    2. 事件按索引取模加进环形缓冲（尾音折回头部）；
    3. 混响用循环卷积（FFT 长度 = n）；
    4. 噪声层等功率环形交叉淡化；
    5. 不做首尾淡入淡出（避免静音断层）。
    本文件的钢琴音符同样遵守 1/2/3：pvoice 产出任意长度的片段，
    由 PTrack.add 以取模方式叠进环形总线 —— 音调层天然循环。

自检（与 v2 同一套口径，另加立体声宽度）：
    接缝样本差 |y[0] − y[-1]| < 0.02（左右各自）
    首尾 50ms RMS 差 < 0.15
    真峰 ≤ −3dBFS · 响度 −18 LUFS（BS.1770 立体声）
    立体声宽度（侧/中）> 0.05（否则等于没做空间）

曲目（10 首，与 v2 一一对应）：
    1  抑郁生活的一天   A 小调  60BPM  12 小节
    2  上学的一天       C 大调  72BPM  15 小节
    3  末班车           D 小调  65BPM  14 小节
    4  被遗忘的世界     F 小调  50BPM  10 小节
    5  少了一样         D 小调  58BPM  11 小节
    6  月夜归人         D 多利亚 60BPM 12 小节
    stoy1 睡眠药店      G 小调  68BPM  3/4 16 小节
    stoy2 暗夜行        A 多利亚 72BPM 15 小节
    stoy3 杯底          C 大调  60BPM  11 小节
    main  夜莺·听雨     A 小调  56BPM  12 小节

用法：
    python3 tools/make_bgm_piano.py --all           # 10 首全做
    python3 tools/make_bgm_piano.py 3 main          # 只做指定几首
    python3 tools/make_bgm_piano.py --all --check   # 只自检，不写文件
    bash tools/encode_bgm_piano.sh                  # 编码成 music/bgm/*.mp3（128k 立体声）
"""

from __future__ import annotations

import argparse
import math
import os
import struct
import sys
import zlib
from fractions import Fraction

import numpy as np
from scipy import signal

# 复用 v2 合成器：音乐设计 + 无缝循环机制 + 混响 IR + 响度工具
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_bgm as MB

SR = MB.SR
ROOT = MB.ROOT
OUT_DIR = os.path.join(ROOT, 'build', 'bgm-piano')
SAMPLE_DIR = os.path.join(ROOT, 'music', 'piano')

# 17 个采样点（每八度 4 个：C / D♯ / F♯ / A）
NAMES = ['C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3',
         'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6']
SEMI = {'C': 0, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6,
        'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}


def parse_name(nm: str) -> int:
    """'Ds4' → 63（MIDI）"""
    i = 2 if len(nm) > 1 and nm[1] == 's' else 1
    return (int(nm[i:]) + 1) * 12 + SEMI[nm[:i]]


SAMP_MIDI = {nm: parse_name(nm) for nm in NAMES}


# ---------------------------------------------------------------------------
# 1 · 钢琴采样：加载 / 变速不变调 / 发声
# ---------------------------------------------------------------------------
def load_samples() -> dict:
    """读 17 个 mp3 → 44.1k 单声道 float；以 C4 为基准统一电平，
    保留各音区天然的力度差（低音样本本就更响，钢琴就是这样）"""
    import soundfile as sf
    out = {}
    for nm in NAMES:
        d, sr = sf.read(os.path.join(SAMPLE_DIR, nm + '.mp3'))
        if d.ndim > 1:
            d = d.mean(axis=1)
        if sr != SR:
            g = math.gcd(SR, sr)
            d = signal.resample_poly(d, SR // g, sr // g)
        out[nm] = np.asarray(d, dtype=np.float64)
    ref = float(np.max(np.abs(out['C4']))) or 1.0
    gain = 0.92 / ref
    return {k: v * gain for k, v in out.items()}


SAMP = load_samples()


def shift_pitch(buf: np.ndarray, ratio: float) -> np.ndarray:
    """变速不变调（重采样）。ratio = 目标频率 / 采样原始频率"""
    if abs(ratio - 1.0) < 1e-4:
        return buf
    fr = Fraction(float(ratio)).limit_denominator(400)
    return signal.resample_poly(buf, fr.numerator, fr.denominator)


def nearest_sample(f: float):
    """找最接近的采样点（含八度平移）；返回 (名字, 八度平移, 半音偏差)"""
    tgt = 69.0 + 12.0 * math.log2(max(f, 1.0) / 440.0)
    best, bd, shift = None, 1e9, 0
    for nm, midi in SAMP_MIDI.items():
        for sh in (-24, -12, 0, 12, 24):
            d = abs(midi + sh - tgt)
            if d < bd - 1e-9:
                bd, best, shift = d, nm, sh
    return best, shift, bd


def pvoice(f: float, dur: float, amp: float = 1.0, tail: float = 0.9,
           soft: float = 0.004, bright: float = 1.0) -> np.ndarray:
    """一个钢琴音：采样 + 变速 + 柔起振 + 制音器收尾

    dur   音符时值（秒）；tail 制音器淡出长度
    soft  起振柔化（0 = 直接用采样的击槌；>0 = 更「踩踏板」的感觉）
    bright 音色亮度（<1 加一阶低通，模拟「弹得轻、离键近」）
    """
    nm, shift, dev = nearest_sample(f)
    base = MB.hz(SAMP_MIDI[nm] + shift)
    buf = shift_pitch(SAMP[nm], f / base)

    need = int((max(dur, 0.02) + tail) * SR)
    if buf.size >= need:
        seg = buf[:need].copy()
    else:
        # 需要的比样本长：剩下的交给制音器淡出（钢琴长音本就衰减到听不见）
        seg = np.concatenate([buf, np.zeros(need - buf.size)])

    a = max(1, int(soft * SR))
    if a > 1 and a < seg.size:
        seg[:a] *= np.linspace(0.0, 1.0, a)

    rel = min(int(0.30 * SR), max(1, seg.size // 2))
    seg[seg.size - rel:] *= np.exp(-np.linspace(0.0, 4.5, rel))

    if bright < 0.999:
        fc = 1200.0 + 5200.0 * float(bright)
        b, a_ = signal.butter(1, min(0.98, fc / (SR * 0.5)))
        seg = signal.lfilter(b, a_, seg)

    return seg * float(amp)


# 几种常用的钢琴「手感」（旋律 / 柔奏 / 低音区 / 分解）
def pv_lead(f, d, L):    return pvoice(f, d, amp=1.00, tail=1.25, soft=0.004)
def pv_soft(f, d, L):    return pvoice(f, d, amp=0.92, tail=1.60, soft=0.011, bright=0.86)
def pv_low(f, d, L):     return pvoice(f, d, amp=1.10, tail=1.20, soft=0.013, bright=0.80)
def pv_arp(f, d, L):     return pvoice(f, d, amp=0.62, tail=0.95, soft=0.006)
def pv_drop(f, d, L):    return pvoice(f, d, amp=0.80, tail=1.10, soft=0.008)   # 水滴/点缀


# ---------------------------------------------------------------------------
# 2 · 立体声工作台
# ---------------------------------------------------------------------------
PAN = {'bass': -0.45, 'pad': 0.0, 'lead': 0.32, 'arp': 0.18, 'fx': 0.0}


def pan_gains(p: float):
    """等功率声像（-1 全左 → +1 全右）"""
    a = (float(p) + 1.0) * math.pi / 4.0
    return math.cos(a), math.sin(a)


def tighten_noise(x: np.ndarray, n: int = 96) -> None:
    """噪声层的样本级接缝对齐（原地修改）

    随机噪声的首尾样本是独立事件，样本级差 ~σ 是噪声材料的固有属性
    （v2 只保证了「无静音断层」的听感口径）。做法：把尾部最后 n 个样本
    倒序折到开头，再与原始头部加权融合 —— x[0] 精确等于 x[-1]，
    过渡只有 2ms，对噪声完全无感。和「事件尾巴取模折回」是同一种思想。

    只用于 fx 总线（风 / 空调 / 底噪）。音调层（pad/bass/lead）的 Δ
    本来就 < 0.002，不能动 —— 那是真的连续。
    """
    if x.size < 2 * n:
        return
    head = x[:n].copy()
    rev_tail = x[-1:-n - 1:-1].copy()      # x[-1], x[-2], … x[-n]
    w = np.linspace(0.0, 1.0, n)
    x[:n] = rev_tail * (1.0 - w) + head * w


class PTrack:
    """v3.9 工作台：和 v2 的 Track 同一套网格 / 和声 / 动机接口，
    区别只有两点：总线是立体声 (n,2)，pad 用钢琴和弦（起音错开 + 内声像）。"""

    def __init__(self, tid: str, bpm: float, bars: int, beats: int = 4,
                 tonic: str = 'A1', scale: str = 'minor'):
        self.tid = tid
        self.bpm = float(bpm)
        self.bars = int(bars)
        self.beats = int(beats)
        self.beat = 60.0 / self.bpm
        length = self.bars * self.beats * self.beat
        self.n = int(round(length * SR))
        self.L = self.n / SR
        self.key = MB.Key(tonic, scale)
        self.mkey = MB.Key(MB.canon(tonic, *MB.MEL_REGION), scale)
        self.bus = {k: np.zeros((self.n, 2)) for k in ('pad', 'bass', 'lead', 'fx')}
        self.wet = np.zeros((self.n, 2))
        self.chords = []
        self.rng = np.random.default_rng(zlib.crc32(tid.encode('utf-8')) & 0xFFFF)

    def T(self, bar: float, beat: float = 0.0) -> float:
        return (float(bar) * self.beats + float(beat)) * self.beat

    def add(self, sig, t, send=0.2, gain=1.0, bus='fx', pan=None):
        if sig is None or sig.size == 0:
            return
        idx = int(round(t * SR))
        gain = float(gain) * MB.FADER[bus]
        if gain <= 0:
            return
        p = float(PAN.get(bus, 0.0)) if pan is None else float(pan)
        if bus == 'fx' and pan is None:
            p = float(self.rng.uniform(-0.72, 0.72))     # 环境声散布在声场里
        gl, gr = pan_gains(p)
        st = np.empty((sig.size, 2))
        st[:, 0] = sig * gl
        st[:, 1] = sig * gr
        MB.circ_add(self.bus[bus], st * (gain * (1.0 - send)), idx)
        if send > 0:
            MB.circ_add(self.wet, st * (gain * send), idx)

    def notes_at(self, bar: int):
        for pos, nb, notes in self.chords:
            if pos <= bar < pos + nb:
                return notes
        return self.chords[0][2] if self.chords else [60]

    # ---- 和声床（钢琴和弦）----
    def pad(self, prog, amp=0.5, send=0.28, bass_amp=0.55,
            bass_oct=True, spread=0.024, seed=0):
        """prog = [(根音名, 和弦性质, 小节数), ...]，小节数之和须等于 bars"""
        pos = 0
        for root, qual, nb in prog:
            t0 = self.T(pos)
            dur = nb * self.beats * self.beat
            notes = MB.voicing(root, qual)
            self.chords.append((pos, nb, notes))
            u = pos / float(max(1, self.bars))
            arc = 0.5 - 0.5 * math.cos(2.0 * math.pi * u)
            g = float(amp) * (0.90 + 0.16 * arc)

            for i, midi in enumerate(notes):
                # ① 起音错开：真人不会四个音同时落地（0–24ms 阶梯 + 抖动）
                jit = i * spread + float(self.rng.uniform(0.0, spread * 0.6))
                # ② 和弦内声像：低音部略左、高音部略右（钢琴的物理宽度）
                inner = -0.30 + 0.60 * (i / max(1, len(notes) - 1))
                # ③ 同时按 n 个音不是 n 倍响：每个音取 0.40
                self.add(pvoice(MB.hz(midi), dur + 0.30, amp=g * 0.40,
                                tail=1.5, soft=0.007),
                         t0 - 0.02 + jit, send, 1.0, 'pad', pan=inner)

            r = MB.canon(root, *MB.BASS_REGION)
            self.add(pvoice(MB.hz(r), dur + 0.15, amp=bass_amp * (0.95 + 0.08 * arc),
                            tail=1.2, soft=0.012),
                     t0 - 0.12, 0.05, 1.0, 'bass')
            if bass_oct:
                self.add(pvoice(MB.hz(r + 12), dur + 0.15, amp=bass_amp * 0.20,
                                tail=1.0, soft=0.012),
                         t0 - 0.12, 0.05, 1.0, 'bass')
            pos += nb
        if pos != self.bars:
            raise ValueError('%s 的和声进行只覆盖 %d 小节，谱面是 %d 小节'
                             % (self.tid, pos, self.bars))

    # ---- 旋律 ----
    def mel(self, seq, bar=0, beat=0.0, voice=None, amp=0.28, send=0.45,
            oct_shift=0, bscale=1.0, grace=True, humanize=0.006, key=None, bus='lead'):
        seq = list(seq)
        if not seq:
            return
        k = key or self.mkey
        v = voice or pv_lead

        def f_of(d):
            return MB.hz(k.deg(d)) * (2.0 ** oct_shift)

        t = self.T(bar, beat)
        if grace and seq[0][0]:
            gd = seq[0][0] + 1
            gl = 0.115 * self.beat * bscale
            self.add(v(f_of(gd), 0.30, self.L), t - gl, send, amp * 0.34, bus)
        for d, w in seq:
            dur = w * self.beat * bscale
            if d:
                jitter = float(self.rng.uniform(-humanize, humanize))
                vel = amp * float(self.rng.uniform(0.90, 1.08))
                self.add(v(f_of(d), dur, self.L), t + jitter, send, vel, bus)
            t += dur

    # ---- 分解和弦 ----
    def arp(self, bar, nbars, step, voice, amp=0.10, send=0.4,
            pattern=(0, 2, 1, 3), oct_shift=0, gate=2.2, bus='lead'):
        t0 = self.T(bar)
        t1 = self.T(bar + nbars)
        notes = self.notes_at(bar)
        i = 0
        while t0 < t1 - 1e-6:
            midi = notes[pattern[i % len(pattern)] % len(notes)] + 12 * oct_shift
            dur = min(step * self.beat * gate, 2.5)
            self.add(voice(MB.hz(midi), dur, self.L), t0, send,
                     amp * float(self.rng.uniform(0.88, 1.05)), bus)
            t0 += step * self.beat
            i += 1

    # ---- 收尾：立体声混响 + 让位 + 母带 ----
    def finish(self, space=(3.0, 0.026, 0.58, 0.42), wet_ratio=0.42,
               duck=0.32, seed=0):
        secs, pre, early, damp = space
        s0 = seed or (zlib.crc32(self.tid.encode('utf-8')) & 0xFFFF)
        # 噪声层（fx）先对齐样本级接缝：随机噪声首尾独立，不折一下会有
        # 约 0.01 的样本跳变（-40dB，听不出，但自检线是 0.02，对齐更干净）
        tighten_noise(self.bus['fx'][:, 0])
        tighten_noise(self.bus['fx'][:, 1])
        # 左右两条不相关的混响尾巴 —— 立体声宽度的主要来源
        irL = MB.build_ir(secs, pre, early, damp, seed=s0)
        irR = MB.build_ir(secs, pre, early, damp, seed=(s0 ^ 0x5A5A) & 0xFFFF)
        wetL = MB.circ_conv(self.wet[:, 0], irL)
        wetR = MB.circ_conv(self.wet[:, 1], irR)

        dryL = (self.bus['pad'][:, 0] + self.bus['bass'][:, 0] +
                self.bus['lead'][:, 0] + self.bus['fx'][:, 0])
        dryR = (self.bus['pad'][:, 1] + self.bus['bass'][:, 1] +
                self.bus['lead'][:, 1] + self.bus['fx'][:, 1])
        d_rms = math.sqrt(float(np.mean(dryL ** 2 + dryR ** 2))) or 1e-9
        w_rms = math.sqrt(float(np.mean(wetL ** 2 + wetR ** 2))) or 1e-9
        k = d_rms * float(wet_ratio) / w_rms
        wetL = wetL * k
        wetR = wetR * k

        lead_mono = (self.bus['lead'][:, 0] + self.bus['lead'][:, 1]) * 0.5
        podL = MB.highpass(self.bus['pad'][:, 0], MB.PAD_HP, 2)
        podR = MB.highpass(self.bus['pad'][:, 1], MB.PAD_HP, 2)
        if duck > 0:
            env = 1.0 - duck * MB.duck_env(lead_mono, self.L)
            podL = podL * env
            podR = podR * env

        yL = podL + self.bus['bass'][:, 0] + self.bus['lead'][:, 0] + self.bus['fx'][:, 0] + wetL
        yR = podR + self.bus['bass'][:, 1] + self.bus['lead'][:, 1] + self.bus['fx'][:, 1] + wetR
        yL = MB.highpass(yL, 30.0, 2)
        yR = MB.highpass(yR, 30.0, 2)
        return stereo_master(np.stack([yL, yR], axis=-1))


# ---------------------------------------------------------------------------
# 3 · 母带（立体声）
# ---------------------------------------------------------------------------
def stereo_lufs(y: np.ndarray) -> float:
    """BS.1770：两声道的 K 加权能量和"""
    kl = MB._k_weight(y[:, 0])
    kr = MB._k_weight(y[:, 1])
    ms = float(np.mean(kl * kl) + np.mean(kr * kr))
    return -0.691 + 10.0 * math.log10(max(ms, 1e-12))


def stereo_master(y: np.ndarray, target=MB.LUFS_TARGET, ceiling=MB.TP_CEIL):
    y = np.asarray(y, dtype=np.float64)
    y = y - np.mean(y, axis=0, keepdims=True)
    y[:, 0] = MB.highpass(y[:, 0], 32.0, 2)
    y[:, 1] = MB.highpass(y[:, 1], 32.0, 2)
    for _ in range(3):
        lufs = stereo_lufs(y)
        y = y * (10.0 ** ((target - lufs) / 20.0))
        tp = max(MB.true_peak(y[:, 0]), MB.true_peak(y[:, 1]))
        if tp <= ceiling:
            break
        y[:, 0] = MB.soft_limit(y[:, 0], ceiling)
        y[:, 1] = MB.soft_limit(y[:, 1], ceiling)
    return y


def width_of(y: np.ndarray) -> float:
    """立体声宽度 = 侧信号 / 中信号（RMS 口径）"""
    mid = (y[:, 0] + y[:, 1]) * 0.5
    side = (y[:, 0] - y[:, 1]) * 0.5
    mr = math.sqrt(float(np.mean(mid ** 2))) or 1e-9
    sr = math.sqrt(float(np.mean(side ** 2)))
    return sr / mr


# ---------------------------------------------------------------------------
# 4 · 十首曲子（音乐设计与 v2 完全一致；乐器全部换成钢琴）
# ---------------------------------------------------------------------------
def build_1(tk: PTrack):
    """抑郁生活的一天 · A 小调 · 60BPM · 12 小节

    i–VI–III–VII（Am9–Fmaj9–Cmaj9–G6）；动机永远是碎片：两次只说半句，
    最后一次停在二级不落地 —— 「话没说完」。空调嗡是旧冰箱，房间底噪是隔壁电视。
    钢琴比长笛更「贴着地板」：旋律从踏板里长出来，不抢字。
    """
    prog = [('A1', 'min9', 1), ('A1', 'min9', 1), ('F2', 'maj9', 1), ('F2', 'maj9', 1),
            ('C2', 'maj9', 1), ('C2', 'maj9', 1), ('G1', '6', 1), ('G1', '6', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('D2', 'min9', 1), ('E2', '7sus4', 1)]
    tk.pad(prog, amp=0.40, send=0.26, bass_amp=0.60)

    t = np.arange(tk.n) / SR
    hum = (np.sin(2 * np.pi * MB.qf(100.0, tk.L) * t)
           + 0.35 * np.sin(2 * np.pi * MB.qf(200.0, tk.L) * t)
           + 0.12 * np.sin(2 * np.pi * MB.qf(300.0, tk.L) * t))
    hum *= 1.0 + 0.25 * np.sin(2 * np.pi * MB.qf(0.09, tk.L) * t)
    tk.add(MB._peak_norm(hum), 0.0, 0.03, 0.030)
    tk.add(MB.noise_loop(tk.L, (120.0, 420.0), seed=101), 0.0, 0.03, 0.030)
    tk.add(MB.noise_loop(tk.L, (1800.0, 5600.0), seed=102), 0.0, 0.06, 0.007)

    V = pv_lead
    tk.mel(MB.FRAG2, bar=2, beat=1.0, voice=V, amp=0.26, send=0.50)
    tk.mel(MB.FRAG3, bar=4, beat=2.0, voice=V, amp=0.24, send=0.50)
    tk.mel(MB.M, bar=6, beat=0.0, voice=V, amp=0.28, send=0.46)
    tk.mel(MB.FRAG2, bar=8, beat=1.0, voice=V, amp=0.22, send=0.52)
    tk.mel([(3, 0.5), (2, 0.5), (2, 3.0)], bar=10, beat=0.0, voice=V, amp=0.26, send=0.52)
    # 远处一记电梯到站
    tk.add(MB.bell_note(MB.hz(MB.m('E5')), 2.6, tk.L, tau=2.2, index=0.7), tk.T(4, 3.0), 0.6, 0.10)
    return tk.finish(space=(2.8, 0.024, 0.60, 0.46), wet_ratio=0.44)


def build_2(tk: PTrack):
    """上学的一天 · C 大调 · 72BPM · 15 小节

    I–vi–IV–V 的明亮循环；八分音符分解和弦是「走上楼梯」的脚步。
    动机大调化（同一条叹息句落在孩子气的调上）。上课铃在极远处，一记。
    """
    prog = [('C2', 'maj9', 1), ('A1', 'min7', 1), ('F2', 'maj9', 1), ('G1', '6', 1),
            ('C2', 'maj9', 1), ('E2', 'min7', 1), ('F2', 'maj9', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('F2', 'maj9', 1), ('E2', 'min7', 1), ('D2', 'min7', 1),
            ('F2', 'maj9', 1), ('G1', '6', 1), ('C2', 'maj9', 1)]
    tk.pad(prog, amp=0.34, send=0.34, bass_amp=0.44)

    tk.arp(0, 15, step=0.5, voice=pv_arp, amp=0.075, send=0.38,
           pattern=(0, 2, 4, 2, 1, 3, 4, 2), oct_shift=0, gate=2.6)

    V = pv_lead
    tk.mel(MB.M, bar=1, beat=0.0, voice=V, amp=0.22, send=0.48, oct_shift=1)
    tk.mel(MB.MA, bar=2, beat=1.0, voice=V, amp=0.20, send=0.48, oct_shift=1)
    tk.mel(MB.M, bar=6, beat=0.0, voice=V, amp=0.23, send=0.44, oct_shift=1)
    tk.mel(MB.FRAG2, bar=9, beat=2.0, voice=V, amp=0.18, send=0.50, oct_shift=1)
    tk.mel(MB.CAD, bar=14, beat=0.0, voice=V, amp=0.26, send=0.42, oct_shift=1)

    tk.add(MB.noise_loop(tk.L, (380.0, 1200.0), seed=201), 0.0, 0.10, 0.028)
    tk.add(MB.noise_loop(tk.L, (5200.0, 9000.0), seed=202), 0.0, 0.12, 0.004)
    tk.add(MB.bell_note(MB.hz(MB.m('G5')), 3.0, tk.L, tau=2.4, index=0.6), tk.T(11, 2.0), 0.7, 0.09)
    return tk.finish(space=(3.0, 0.028, 0.55, 0.40), wet_ratio=0.44)


def build_3(tk: PTrack):
    """末班车 · D 小调 · 65BPM · 14 小节

    铁轨的「空—哒」是半小节一次的低频脉冲（不是鼓）；动机 2 倍扩增，
    一小节只说一个音 —— 站台上时间被拉长。第 12 小节 A7sus4 悬着进循环。
    """
    prog = [('D2', 'min9', 1), ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('BB1', 'maj7', 1),
            ('F2', 'maj9', 1), ('F2', 'maj9', 1), ('C2', 'add9', 1), ('C2', 'add9', 1),
            ('D2', 'min9', 1), ('G1', 'min7', 1), ('BB1', 'maj7', 1), ('A1', '7sus4', 1),
            ('D2', 'min9', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.38, send=0.28, bass_amp=0.58)

    grid = tk.beats * 0.5
    off = grid * tk.beat * 0.5          # 半格偏移：重音不压在循环点上
    i = 0
    while off + i * grid * tk.beat < tk.T(tk.bars) - 1e-6:
        t0 = off + i * grid * tk.beat
        tk.add(MB.thump(62.0, 46.0, 0.45, tk.L, attack=0.004, decay=0.16, noise=0.18, seed=31),
               t0, 0.10, 0.26 if i % 2 == 0 else 0.16)
        if i % 2 == 1:
            tk.add(MB.glass_note(MB.hz(MB.m('A6')), 0.5, tk.L, tau=0.22, seed=32), t0 + 0.02, 0.25, 0.035)
        i += 1

    V = pv_soft
    tk.mel(MB.augment(MB.M, 2.0), bar=1, beat=0.0, voice=V, amp=0.22, send=0.52, grace=False)
    tk.mel(MB.augment(MB.M, 2.0), bar=5, beat=0.0, voice=V, amp=0.21, send=0.52, grace=False)
    tk.mel(MB.augment(MB.FRAG2, 2.0), bar=9, beat=0.0, voice=V, amp=0.19, send=0.55, grace=False)
    tk.mel(MB.CAD, bar=13, beat=0.0, voice=V, amp=0.25, send=0.50)

    tk.add(MB.noise_loop(tk.L, (2600.0, 8200.0), seed=301), 0.0, 0.12, 0.026)
    tk.add(MB.noise_loop(tk.L, (240.0, 620.0), seed=302), 0.0, 0.08, 0.030)
    tk.add(MB.bell_note(MB.hz(MB.m('D5')), 3.4, tk.L, tau=2.8, index=0.8), tk.T(6, 2.0), 0.7, 0.10)
    return tk.finish(space=(3.4, 0.032, 0.50, 0.38), wet_ratio=0.46)


def build_4(tk: PTrack):
    """被遗忘的世界 · F 小调 · 50BPM · 10 小节

    最空的一首：10 小节只有 10 个和弦、4 句旋律。动机做逆行（回望），
    只在高混响里出现 —— 记忆在远处。钢琴的延音在这里就是「空房间」本身。
    """
    prog = [('F2', 'min9', 1), ('DB2', 'maj7', 1), ('AB1', 'maj7', 1), ('EB2', 'maj', 1),
            ('F2', 'min9', 1), ('DB2', 'maj7', 1), ('BB1', 'min7', 1), ('C2', '7sus4', 1),
            ('F2', 'min9', 1), ('DB2', 'maj7', 1)]
    tk.pad(prog, amp=0.36, send=0.42, bass_amp=0.50)

    w1 = MB.noise_loop(tk.L, (260.0, 760.0), seed=401)
    w2 = MB.noise_loop(tk.L, (520.0, 1600.0), seed=402)
    lfo1 = 0.5 + 0.5 * np.sin(2 * np.pi * MB.qf(0.037, tk.L) * np.arange(tk.n) / SR)
    lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * MB.qf(0.061, tk.L) * np.arange(tk.n) / SR + 1.9)
    tk.add(w1 * (0.35 + 0.65 * lfo1), 0.0, 0.18, 0.34)
    tk.add(w2 * (0.30 + 0.70 * lfo2), 0.0, 0.18, 0.20)

    V = pv_soft
    tk.mel(MB.augment(MB.retro(MB.FRAG3), 1.5), bar=2, beat=1.0, voice=V, amp=0.24, send=0.72, grace=False)
    tk.mel(MB.augment(MB.FRAG2, 2.0), bar=4, beat=2.0, voice=V, amp=0.22, send=0.72, grace=False)
    tk.mel(MB.augment(MB.M, 2.0), bar=8, beat=0.0, voice=V, amp=0.26, send=0.68, grace=False)
    # 空房间的水滴
    tk.add(pv_drop(MB.hz(MB.m('C6')), 1.6, tk.L), tk.T(6, 3.0), 0.75, 0.10)
    return tk.finish(space=(4.2, 0.038, 0.45, 0.32), wet_ratio=0.58)


def build_5(tk: PTrack):
    """少了一样 · D 小调 · 58BPM · 11 小节

    动机完整陈述一次，然后中途「少了一个音」，最后才补上终止式 ——
    结构本身就是「少了一样 / 后来补上」。瓷片的两记钟是放下与收起来。
    """
    prog = [('D2', 'min9', 1), ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7', 1),
            ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7', 1),
            ('BB1', 'maj7', 1), ('G1', 'min7', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.35, send=0.30, bass_amp=0.56)

    V = pv_lead
    tk.mel(MB.M, bar=1, beat=0.0, voice=V, amp=0.26, send=0.50)
    tk.mel(MB.FRAG2, bar=5, beat=2.0, voice=V, amp=0.23, send=0.55)
    tk.mel(MB.CAD, bar=10, beat=0.0, voice=V, amp=0.27, send=0.52)

    tk.add(MB.bell_note(MB.hz(MB.m('A5')), 3.0, tk.L, tau=2.6, index=0.45), tk.T(3, 2.0), 0.55, 0.24)
    tk.add(MB.bell_note(MB.hz(MB.m('F5')), 3.0, tk.L, tau=2.6, index=0.45), tk.T(7, 2.0), 0.55, 0.20)

    tk.add(MB.noise_loop(tk.L, (2000.0, 7000.0), seed=501), 0.0, 0.06, 0.008)
    tk.add(MB.noise_loop(tk.L, (150.0, 480.0), seed=502), 0.0, 0.05, 0.016)
    return tk.finish(space=(2.4, 0.018, 0.62, 0.52), wet_ratio=0.42)


def build_6(tk: PTrack):
    """月夜归人 · D 多利亚 · 60BPM · 12 小节

    21:10 走出饭馆 → 23:30 到她楼下。走路的速度就是 60BPM：一拍一步。
    和声 i–VI–III–VII（Dm9–Bbmaj7–Fmaj9–Cadd9）是「暖」的循环；
    第 5 小节 Gm7（便利店）抬升，第 11 小节 A7sus4 悬着进循环。
    动机由钢琴陈述（v2 起就是钢琴的角色）；答句落在 Dm9 上，六度 B 是「甜」。
    第 0 / 11 小节旋律留白：循环点上两个人都不说话，只剩脚步。
    """
    prog = [('D2', 'min9', 1), ('BB1', 'maj7', 1), ('F2', 'maj9', 1), ('C2', 'add9', 1),
            ('D2', 'min9', 1), ('G1', 'min7', 1), ('BB1', 'maj7', 1), ('C2', 'sus4', 1),
            ('D2', 'min9', 1), ('BB1', 'maj7', 1), ('F2', 'maj9', 1), ('A1', '7sus4', 1)]
    tk.pad(prog, amp=0.35, send=0.30, bass_amp=0.50)

    for bar in range(0, tk.bars):
        for b in range(tk.beats):
            amp = 0.042 if b in (0, 2) else 0.026
            tk.add(MB.thump(58.0, 42.0, 0.30, tk.L, attack=0.005, decay=0.09, noise=0.22, seed=600 + b),
                   tk.T(bar, b), 0.10, amp)

    tk.add(MB.noise_loop(tk.L, (300.0, 900.0), seed=601), 0.0, 0.12, 0.024)
    tk.add(MB.noise_loop(tk.L, (4200.0, 9000.0), seed=602), 0.0, 0.10, 0.005)

    P = pv_lead
    S = pv_low
    # 小节：0 Dm9 | 1 Bb | 2 F | 3 C | 4 Dm9 | 5 Gm7 | 6 Bb | 7 Csus4 | 8 Dm9 | 9 Bb | 10 F | 11 A7sus4
    tk.mel(MB.FRAG2, bar=1, beat=0.0, voice=P, amp=0.23, send=0.44)
    tk.mel(MB.M, bar=2, beat=0.0, voice=P, amp=0.26, send=0.42)
    tk.mel(MB.M, bar=4, beat=0.0, voice=P, amp=0.25, send=0.42)
    tk.mel(MB.FRAG3, bar=5, beat=1.0, voice=P, amp=0.17, send=0.52, oct_shift=1)
    tk.mel(MB.FRAG2, bar=6, beat=2.0, voice=P, amp=0.16, send=0.55, oct_shift=1)
    tk.mel(MB.MA, bar=8, beat=0.0, voice=P, amp=0.21, send=0.52, oct_shift=1)
    tk.mel(MB.M, bar=8, beat=0.0, voice=S, amp=0.13, send=0.40, oct_shift=-1, grace=False)
    tk.mel(MB.CAD, bar=10, beat=0.0, voice=P, amp=0.26, send=0.46, grace=False)

    tk.add(MB.glass_note(MB.hz(MB.m('D6')), 3.4, tk.L, tau=2.2, seed=9), tk.T(8, 2.0), 0.72, 0.10)
    return tk.finish(space=(3.0, 0.026, 0.56, 0.44), wet_ratio=0.44)


def build_stoy1(tk: PTrack):
    """睡眠药店 · G 小调 · 68BPM · 3/4 · 16 小节

    圆舞曲的摇篮曲：3/4 让「睡」有摇摆感。动机时值 ×1.5（更慢），
    钢琴像药瓶在托盘里轻碰；低语层是三条带域噪声 + 3–4Hz 幅度调制。
    """
    prog = [('G1', 'min', 1), ('G1', 'min', 1), ('EB2', 'maj7', 1), ('D2', '7', 1),
            ('G1', 'min', 1), ('BB1', 'maj7', 1), ('EB2', 'maj7', 1), ('D2', '7', 1),
            ('G1', 'min', 1), ('C2', 'min7', 1), ('EB2', 'maj7', 1), ('F2', 'maj', 1),
            ('G1', 'min', 1), ('D2', '7', 1), ('EB2', 'maj7', 1), ('D2', '7sus4', 1)]
    tk.pad(prog, amp=0.32, send=0.24, bass_amp=0.44)

    V = pv_soft
    tk.mel(MB.augment(MB.M, 1.5), bar=1, beat=0.0, voice=V, amp=0.22, send=0.42, oct_shift=1)
    tk.mel(MB.augment(MB.M, 1.5), bar=5, beat=0.0, voice=V, amp=0.20, send=0.42, oct_shift=1)
    tk.mel(MB.augment(MB.CAD, 1.5), bar=9, beat=0.0, voice=V, amp=0.21, send=0.44, oct_shift=1, grace=False)
    tk.mel(MB.augment(MB.M, 1.5), bar=13, beat=0.0, voice=V, amp=0.21, send=0.42, oct_shift=1)

    for i, (lo, hi) in enumerate(((320.0, 620.0), (900.0, 1500.0), (1900.0, 2600.0))):
        seg = MB.noise_loop(tk.L, (lo, hi), seed=610 + i)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * MB.qf(3.1 + 0.45 * i, tk.L) *
                                np.arange(tk.n) / SR + i * 1.7)
        tk.add(seg * am, 0.0, 0.16, 0.016)

    for bar, note, g in ((2, 'D6', 0.10), (5, 'C6', 0.08), (9, 'A5', 0.09), (13, 'F5', 0.08)):
        tk.add(pv_drop(MB.hz(MB.m(note)), 1.4, tk.L), tk.T(bar, 1.0), 0.5, g)
    return tk.finish(space=(1.8, 0.012, 0.66, 0.58), wet_ratio=0.36)


def build_stoy2(tk: PTrack):
    """暗夜行 · A 多利亚 · 72BPM · 15 小节

    翅膀：八分音符分解和弦在低音区持续扇动；引擎是每拍一记极轻的低频推进。
    多利亚的大六度（F#）是「飞起来」的那口气：D7 与 Bm7 把 F# 摆在明处，
    钢琴答句正好落在 D7 上（C E D F#），那一口气就出来了。
    """
    prog = [('A1', 'min7', 1), ('A1', 'min7', 1), ('C2', 'maj7', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('E2', 'min7', 1), ('D2', '7', 1), ('G1', '6', 1),
            ('B1', 'min7', 1), ('A1', 'min7', 1), ('C2', 'maj7', 1), ('G1', '6', 1),
            ('A1', 'min7', 1), ('E2', 'min7', 1), ('G1', '6', 1)]
    tk.pad(prog, amp=0.33, send=0.30, bass_amp=0.48)

    tk.arp(0, 15, step=0.5, voice=pv_arp, amp=0.075, send=0.34,
           pattern=(0, 1, 2, 3), oct_shift=0, gate=1.5)

    for bar in range(0, tk.bars):
        for b in range(tk.beats):
            tk.add(MB.thump(52.0, 40.0, 0.26, tk.L, attack=0.008, decay=0.10, noise=0.30, seed=700 + b),
                   tk.T(bar, b), 0.12, 0.058 if b % 2 == 0 else 0.038)

    P = pv_lead
    S = pv_low
    tk.mel(MB.M, bar=0, beat=0.0, voice=S, amp=0.16, send=0.38, oct_shift=-1)
    tk.mel(MB.MA, bar=6, beat=0.0, voice=P, amp=0.21, send=0.52)      # F# 落在 D7 上
    tk.mel(MB.M, bar=9, beat=2.0, voice=P, amp=0.21, send=0.52)
    tk.mel(MB.ORN, bar=12, beat=0.0, voice=P, amp=0.21, send=0.50, oct_shift=1)
    tk.mel(MB.CAD, bar=14, beat=0.0, voice=P, amp=0.18, send=0.50)

    w1 = MB.noise_loop(tk.L, (280.0, 800.0), seed=701)
    w2 = MB.noise_loop(tk.L, (700.0, 2000.0), seed=702)
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * MB.qf(0.052, tk.L) * np.arange(tk.n) / SR)
    tk.add(w1 * (1.0 - lfo) + w2 * lfo, 0.0, 0.15, 0.26)
    return tk.finish(space=(3.4, 0.032, 0.48, 0.40), wet_ratio=0.46)


def build_stoy3(tk: PTrack):
    """杯底 · C 大调 · 60BPM · 11 小节

    瓷：清澈、有回弹。开篇先给终止式（已经坐下了），动机大调化，
    ii–V–I 的循环是茶馆里那种「不急」的和声；水滴是高音区的钢琴。
    """
    prog = [('C2', 'maj9', 1), ('A1', 'min7', 1), ('D2', 'min7', 1), ('G1', '7', 1),
            ('C2', 'maj9', 1), ('E2', 'min7', 1), ('F2', 'maj9', 1), ('G1', '7', 1),
            ('A1', 'min7', 1), ('D2', 'min7', 1), ('G1', '7sus4', 1)]
    tk.pad(prog, amp=0.32, send=0.28, bass_amp=0.42)

    V = pv_lead
    tk.mel(MB.CAD, bar=1, beat=0.0, voice=V, amp=0.24, send=0.42, grace=False)
    tk.mel(MB.FRAG3, bar=3, beat=1.0, voice=V, amp=0.20, send=0.48)
    tk.mel(MB.MA, bar=7, beat=0.0, voice=V, amp=0.22, send=0.46)
    tk.mel(MB.M, bar=9, beat=1.0, voice=V, amp=0.21, send=0.46)
    tk.mel(MB.CAD, bar=10, beat=2.0, voice=V, amp=0.24, send=0.44, grace=False)

    rng = np.random.default_rng(803)
    t0 = 1.0
    while t0 < tk.L - 1.0:
        tk.add(pv_drop(MB.hz(MB.m(['C6', 'E6', 'G6', 'A6'][int(rng.integers(0, 4))])),
                       0.9, tk.L), t0, 0.60, 0.085)
        t0 += float(rng.uniform(2.6, 5.4))

    tk.add(MB.noise_loop(tk.L, (140.0, 460.0), seed=801), 0.0, 0.06, 0.018)
    tk.add(MB.noise_loop(tk.L, (3000.0, 8000.0), seed=802), 0.0, 0.08, 0.006)
    return tk.finish(space=(2.2, 0.016, 0.62, 0.50), wet_ratio=0.40)


def build_main(tk: PTrack):
    """夜莺 · 主故事（第七夜 · 听雨）· A 小调 · 56BPM · 12 小节

    全系列的「参考版本」：动机完整陈述三次（低音区 → 中音区 → 花腔），
    第 11 小节落回主音，第 12 小节只剩雨和 pad —— 留一口气再进循环。
    雨分两层：窗上的雨（高频连续）+ 远处低空滚过（低频气层）。
    """
    prog = [('A1', 'min9', 1), ('F2', 'maj9', 1), ('C2', 'maj9', 1), ('G1', '6', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('D2', 'min9', 1), ('E2', 'sus4', 1),
            ('A1', 'min9', 1), ('F2', 'maj9', 1), ('C2', 'maj9', 1), ('E2', '7', 1)]
    tk.pad(prog, amp=0.37, send=0.34, bass_amp=0.52)

    rain = MB.noise_loop(tk.L, (1400.0, 5200.0), seed=901)
    tk.add(rain, 0.0, 0.14, 0.085)
    rlow = MB.noise_loop(tk.L, (220.0, 680.0), seed=902)
    tk.add(rlow, 0.0, 0.10, 0.055)
    rng = np.random.default_rng(903)
    t0 = 0.7
    while t0 < tk.L - 1.0:
        tk.add(pv_drop(MB.hz(MB.m(['A5', 'C6', 'E6', 'G5'][int(rng.integers(0, 4))])),
                       0.7, tk.L), t0, 0.70, 0.045)
        t0 += float(rng.uniform(1.7, 4.2))

    S = pv_low
    P = pv_lead
    tk.mel(MB.M, bar=2, beat=0.0, voice=S, amp=0.17, send=0.52)          # 第一次陈述（低八度）
    tk.mel(MB.MA, bar=4, beat=2.0, voice=S, amp=0.15, send=0.44, oct_shift=-1)
    tk.mel(MB.M, bar=6, beat=0.0, voice=P, amp=0.23, send=0.50)
    tk.mel(MB.ORN, bar=8, beat=0.0, voice=P, amp=0.24, send=0.52)        # 花腔（高潮）
    tk.mel(MB.CAD, bar=10, beat=0.0, voice=P, amp=0.22, send=0.50)       # 落回主音
    # 记忆铃：极稀疏，框架叙事不制造奖励感
    tk.add(MB.bell_note(MB.hz(MB.m('E5')), 3.2, tk.L, tau=2.6, index=0.55), tk.T(3, 2.0), 0.65, 0.075)
    tk.add(MB.bell_note(MB.hz(MB.m('A5')), 3.2, tk.L, tau=2.6, index=0.55), tk.T(9, 2.0), 0.65, 0.065)
    return tk.finish(space=(3.6, 0.030, 0.52, 0.42), wet_ratio=0.50)


# ---------------------------------------------------------------------------
# 5 · 渲染 / 自检 / CLI
# ---------------------------------------------------------------------------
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

BPS_128K = 16000      # 128kbps = 16KB/s，用于体积预估


def render(tid: str) -> np.ndarray:
    tk = PTrack(tid, **SPECS[tid])
    return BUILDERS[tid](tk)


def seam_report(y: np.ndarray) -> dict:
    """y: (n,2)。左右分别看接缝，另报立体声宽度"""
    head = int(0.05 * SR)
    rep = {}
    for c, ch in enumerate('LR'):
        seg = y[:, c]
        h = float(np.sqrt(np.mean(seg[:head] ** 2)))
        t = float(np.sqrt(np.mean(seg[-head:] ** 2)))
        rep['delta_' + ch] = abs(float(seg[0] - seg[-1]))
        rep['rms_head_' + ch] = h
        rep['rms_tail_' + ch] = t
        rep['rms_delta_' + ch] = abs(h - t)
        rep['peak_db_' + ch] = 20.0 * math.log10(float(np.max(np.abs(seg))) or 1e-9)
        rep['tp_db_' + ch] = MB.true_peak(seg)
    rep['lufs'] = stereo_lufs(y)
    rep['width'] = width_of(y)
    rep['seconds'] = y.shape[0] / SR
    rep['bytes'] = int(round(y.shape[0] / SR * BPS_128K)) + 1024
    return rep


def write_wav16(path: str, y: np.ndarray) -> None:
    """16bit PCM 立体声（无头无尾静音）"""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = np.clip(y, -1.0, 1.0)
    pcm = (data * 32767.0).astype('<i2').tobytes()
    n = data.shape[0]
    with open(path, 'wb') as fh:
        fh.write(b'RIFF')
        fh.write(struct.pack('<I', 36 + len(pcm)))
        fh.write(b'WAVEfmt ')
        fh.write(struct.pack('<IHHIIHH', 16, 1, 2, SR, SR * 4, 4, 16))
        fh.write(b'data')
        fh.write(struct.pack('<I', len(pcm)))
        fh.write(pcm)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description='《夜莺》钢琴版 BGM 合成器 v3.9')
    ap.add_argument('tracks', nargs='*',
                    help='曲目 id：1 2 3 4 5 6 stoy1 stoy2 stoy3 main')
    ap.add_argument('--all', action='store_true', help='全部 10 首')
    ap.add_argument('--check', action='store_true', help='只自检，不写文件')
    args = ap.parse_args(argv)

    ids = list(SPECS) if args.all else [t for t in args.tracks if t in SPECS]
    if not ids:
        ap.print_help()
        return 1

    ok = True
    total_b = 0
    total_s = 0.0
    print('%-7s %6s %7s %7s %8s %7s %8s %7s %7s %7s'
          % ('曲目', '时长', '峰L', '峰R', '真峰L/R', 'Δ接缝L', 'Δ接缝R',
             '宽度', 'LUFS', '预估KB'))
    for tid in ids:
        y = render(tid)
        rep = seam_report(y)
        flag = ''
        if (rep['delta_L'] > MB.SEAM_MAX or rep['delta_R'] > MB.SEAM_MAX or
                rep['rms_delta_L'] > MB.RMS_MAX or rep['rms_delta_R'] > MB.RMS_MAX):
            flag = '  ← 接缝异常'
            ok = False
        if max(rep['tp_db_L'], rep['tp_db_R']) > -2.9:
            flag += '  ← 真峰超标'
            ok = False
        if not (-19.0 <= rep['lufs'] <= -17.0):
            flag += '  ← 响度未达标'
            ok = False
        if rep['width'] < 0.05:
            flag += '  ← 立体声宽度不足'
            ok = False
        total_b += rep['bytes']
        total_s += rep['seconds']
        print('%-7s %6.1f %7.2f %7.2f %4.1f/%4.1f %7.5f %7.5f %7.3f %7.2f %7d%s'
              % (tid, rep['seconds'], rep['peak_db_L'], rep['peak_db_R'],
                 rep['tp_db_L'], rep['tp_db_R'], rep['delta_L'], rep['delta_R'],
                 rep['width'], rep['lufs'], rep['bytes'] // 1024, flag))
        if not args.check:
            write_wav16(os.path.join(OUT_DIR, '%s.wav' % tid), y)
    if len(ids) > 1:
        print('—— 合计 %.1fs · 预估 %d KB（128kbps 立体声；红线 6144KB / 单首 700KB）'
              % (total_s, total_b // 1024))
        print('   产物：%s' % OUT_DIR)
    return 0 if ok else 2


if __name__ == '__main__':
    sys.exit(main())
