/* =========================================================
   《睡眠药店》· 故事音效配置
   music/storymusic_stoy1.js
   ---------------------------------------------------------
   纯内置合成音色版：不依赖任何外部音效文件（零版权风险）。
   v1.8：BGM 统一改 music/bgm/stoy1.mp3（无缝循环）；
         补齐 toggle / tab / slider / wheel / save 五件套；
         新增 ending 变体（结局换曲，带 fade，不与正文叠曲）。
   故事文件一行都不用改。
   ========================================================= */

(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic_stoy1.js'] = {

  meta: { name: '睡眠药店 · 音效' },

  /* 整体响度（乘在玩家音量之上） */
  volume: 0.88,

  events: {

    /* —— 正文：轻、短、不抢字 —— */
    type       : { tone: 'tick', gain: .32, throttle: 80 },   // 干
    punct      : { tone: 'tap', gain: .45, throttle: 120 },
    comma      : { tone: 'tick', gain: .24, throttle: 100 },
    para       : { tone: 'paper2', gain: .34, throttle: 780 },   // 药单纸

    /* —— 选择 —— */
    choices    : { tone: 'paper2', gain: .5, throttle: 200 },
    choice     : { tone: 'glass', gain: .62 },   // 药瓶轻碰

    /* —— 收获 —— */
    clue       : { tone: 'chime', gain: .58, throttle: 150, rate: 1.08 },   // 玻璃铃
    memory     : { tone: 'chime2', gain: .52, throttle: 150 },
    bond       : { tone: 'chime3', gain: .5, throttle: 150 },

    /* —— 系统 / 场景 —— */
    hotspot    : { tone: 'glass', gain: .52, throttle: 100 },
    night      : { tone: 'bell2', gain: .55, throttle: 300 },   // 远处门铃
    clock      : { tone: 'pulse', gain: .45, throttle: 900 },   // 营业时间
    achievement: { tone: 'bell', gain: .46, throttle: 300 },
    ending     : { tone: 'swell', gain: .72, rate: .92 },   // 小空间、收着
    start      : { tone: 'swell2', gain: .54 },
    title      : { tone: 'air2', gain: .4 },

    /* —— 界面交互 —— */
    skip       : { tone: 'tick', gain: .28, throttle: 120 },
    click      : { tone: 'tap', gain: .32, throttle: 80 },
    error      : { tone: 'thud', gain: .62, throttle: 300 },
    panelOpen  : { tone: 'air', gain: .4, throttle: 150 },
    panelClose : { tone: 'air2', gain: .4, throttle: 150 },
    theme      : { tone: 'chime', gain: .42, throttle: 200 },
    slot       : { tone: 'paper', gain: .4, throttle: 150 },
    toggle     : { tone: 'lever', gain: .52, throttle: 120 },
    tab        : { tone: 'paper2', gain: .48, throttle: 150 },
    slider     : { tone: 'dot', gain: .34, throttle: 200 },
    wheel      : { tone: 'dot', gain: .26, throttle: 110 },
    save       : { tone: 'air2', gain: .34, throttle: 200 }
  },

  /* 背景音乐：music/bgm/stoy1.mp3（v3.9 起：44.1k 立体声 128kbps · 真钢琴采样 · 无缝循环 · ≤850KB；旧单声道版在 music/bgm-legacy/） */
  /* v2（BGM 重制）：游戏内音量整体 +1.6dB —— 新母带的旋律在中频，同样的 LUFS
     比旧版更「在」；只抬一档，键入音仍压得住。见 docs/audio/bgm-v2-changelog.md */
  bgm: {
    game:   { url: 'bgm/stoy1.mp3', volume: .26, loop: true,  fade: 2.2 },

    /* 想让标题屏也铺同一首：取消下一行注释 */
    // title: { url: 'bgm/stoy1.mp3', volume: 0.16, loop: true, fade: 2 },

    /* 结局：同一首的收尾段（音量略高、fade 更长；loop:false 播完即止） */
    ending: { url: 'bgm/stoy1.mp3', volume: .34, loop: false, fade: 3.0 }
  }
};
