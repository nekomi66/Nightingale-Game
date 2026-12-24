/* =========================================================
   《夜莺》· 主故事（框架故事）音效配置
   music/storymusic_main.js
   ---------------------------------------------------------
   纯内置合成音色版：不依赖任何外部音效文件（零版权风险）。

   v1.8 修复 BUG-BGM-01（P1）：主故事（nightingale.config.js，
   恒为第一项的框架故事）标题/正文/结局三场景全程无 BGM ——
   根因是本文件缺失，musicFileOf() 静默回退到内置音色。
   本文件补齐「配置 + 曲目」两半：
     · BGM = music/bgm/main.mp3（新合成「夜雨」主题声纹，
       50s 无缝循环；tools/make_bgm.py track_main）
     · 事件表沿用 story1 的「纸 / 木头 / 极轻」家族，整体再收
       一档（主故事是框架叙事：更轻、更少奖励感）

   故事文件一行都不用改。
   ========================================================= */

(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic_main.js'] = {

  meta: { name: '夜莺 · 音效' },

  /* 整体响度（乘在玩家音量之上）—— 框架叙事，比 memory 故事再收一档 */
  volume: 0.82,

  events: {

    /* —— 正文：轻、短、不抢字 —— */
    type       : { tone: 'tick', gain: .26, throttle: 78 },   // 比 story1 再轻半分
    punct      : { tone: 'tap', gain: .42, throttle: 120 },
    comma      : { tone: 'tick', gain: .20, throttle: 100 },
    para       : { tone: 'waxpaper', gain: .28, throttle: 820, rate: .95 },   // 一口气（蜡纸，比 `air` 更「纸」）

    /* —— 选择 —— */
    choices    : { tone: 'paper', gain: .46, throttle: 200 },   // 纸页轻翻
    choice     : { tone: 'knock', gain: .58, rate: .90 },   // 闷木（更沉）

    /* —— 收获：三条同一把铃，不制造奖励感 —— */
    clue       : { tone: 'chime2', gain: .44, throttle: 160 },
    memory     : { tone: 'chime2', gain: .42, throttle: 150, rate: .97 },   // 主故事核心事件：记忆
    bond       : { tone: 'chime2', gain: .40, throttle: 200, rate: .94 },

    /* —— 系统 / 场景 —— */
    achievement: { tone: 'bell', gain: .36, throttle: 300 },   // 克制
    night      : { tone: 'bell2', gain: .40, throttle: 300 },
    hotspot    : { tone: 'glass', gain: .38, throttle: 100 },   // 玻璃细响（窗 / 屏幕）
    clock      : { tone: 'pulse', gain: .36, throttle: 900 },
    ending     : { tone: 'swell', gain: .66, rate: .92 },   // 更沉：记住，而不是绽放
    start      : { tone: 'swell2', gain: .50 },
    title      : { tone: 'air2', gain: .36 },

    /* —— 界面交互 —— */
    skip       : { tone: 'tick', gain: .26, throttle: 120 },
    click      : { tone: 'tap', gain: .30, throttle: 80 },
    error      : { tone: 'thud', gain: .55, throttle: 300 },
    panelOpen  : { tone: 'air', gain: .36, throttle: 150 },
    panelClose : { tone: 'air2', gain: .36, throttle: 150 },
    theme      : { tone: 'chime', gain: .36, throttle: 200 },
    slot       : { tone: 'paper', gain: .36, throttle: 150 },
    toggle     : { tone: 'lever', gain: .46, throttle: 120 },   // 木石族
    tab        : { tone: 'paper2', gain: .44, throttle: 150 },
    slider     : { tone: 'dot', gain: .32, throttle: 200 },
    wheel      : { tone: 'dot', gain: .24, throttle: 110 },
    save       : { tone: 'air2', gain: .30, throttle: 200 }
  },

  /* 背景音乐：music/bgm/main.mp3（v3.9 起：44.1k 立体声 128kbps · 真钢琴采样 · 无缝循环 · ≤850KB；旧单声道版在 music/bgm-legacy/）
     · game   : 正文循环曲（loop:true）—— 比 memory 故事再轻一档（.19）
     · title  : 框架故事的「封面雨声」。仅当主故事配置在场时响
                （冷启动标题屏无故事配置 = 静音，与既有引擎行为一致；
                 从主故事回标题时铺起）。memory/archive 故事不写 title。
     · ending : 同一首的收尾段（loop:false 播完即止，fade 更长 ——
                雨停，而不是切断） */
  /* v2（BGM 重制）：游戏内音量整体 +1.6dB —— 新母带的旋律在中频，同样的 LUFS
     比旧版更「在」；只抬一档，键入音仍压得住。见 docs/audio/bgm-v2-changelog.md */
  bgm: {
    title:  { url: 'bgm/main.mp3', volume: .19, loop: true,  fade: 2.0 },
    game:   { url: 'bgm/main.mp3', volume: .23, loop: true,  fade: 2.2 },
    ending: { url: 'bgm/main.mp3', volume: .30, loop: false, fade: 3.4 }
  }
};
