/* =========================================================
   《被遗忘的世界》· 故事音效配置
   music/storymusic4.js
   ---------------------------------------------------------
   纯内置合成音色版：不依赖任何外部音效文件（零版权风险）。
   v1.8：BGM 统一改 music/bgm/4.mp3（无缝循环）；
         补齐 toggle / tab / slider / wheel / save 五件套；
         新增 ending 变体（结局换曲，带 fade，不与正文叠曲）。
   故事文件一行都不用改。
   ========================================================= */

(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic4.js'] = {

  meta: { name: '被遗忘的世界 · 音效' },

  /* 整体响度（乘在玩家音量之上） */
  volume: 0.84,

  events: {

    /* —— 正文：轻、短、不抢字 —— */
    type       : { tone: 'air', gain: .22, throttle: 90 },   // 气声
    punct      : { tone: 'air2', gain: .3, throttle: 140 },
    comma      : { tone: 'air', gain: .18, throttle: 110 },
    para       : { tone: 'wind', gain: .34, throttle: 800 },   // 风（长起音）

    /* —— 选择 —— */
    choices    : { tone: 'air', gain: .35, throttle: 220 },
    choice     : { tone: 'thud', gain: .5, rate: .9 },   // 远处闷响

    /* —— 收获 —— */
    clue       : { tone: 'chime', gain: .55, throttle: 150, rate: .96 },   // 带长尾
    memory     : { tone: 'shimmer', gain: .5, throttle: 200 },   // 微光（空灵）
    bond       : { tone: 'chime3', gain: .46, throttle: 150 },

    /* —— 系统 / 场景 —— */
    hotspot    : { tone: 'air2', gain: .34, throttle: 100 },
    night      : { tone: 'bell3', gain: .44, throttle: 300 },   // 远处的钟
    achievement: { tone: 'bowl', gain: .44, throttle: 300 },   // 钵（不用金属铃）
    ending     : { tone: 'swell2', gain: .7 },   // 冷、不上扬
    start      : { tone: 'veil', gain: .5 },   // 帷幕（噪声版）
    title      : { tone: 'air2', gain: .38 },

    /* —— 界面交互 —— */
    skip       : { tone: 'air', gain: .24, throttle: 120 },
    click      : { tone: 'air2', gain: .3, throttle: 80 },
    error      : { tone: 'low', gain: .55, throttle: 300 },   // 低频（不用 thud 的「实体感」）
    panelOpen  : { tone: 'veil', gain: .38, throttle: 150 },
    panelClose : { tone: 'air2', gain: .38, throttle: 150 },
    theme      : { tone: 'shimmer', gain: .38, throttle: 200 },
    slot       : { tone: 'air', gain: .34, throttle: 150 },
    toggle     : { tone: 'lever', gain: .46, throttle: 120 },
    tab        : { tone: 'xuan', gain: .46, throttle: 150 },
    slider     : { tone: 'dot', gain: .3, throttle: 200 },
    wheel      : { tone: 'dot', gain: .24, throttle: 110 },
    save       : { tone: 'hiss', gain: .26, throttle: 200 }   // 磁带嘶声（最轻）
  },

  /* 背景音乐：music/bgm/4.mp3（v3.9 起：44.1k 立体声 128kbps · 真钢琴采样 · 无缝循环 · ≤850KB；旧单声道版在 music/bgm-legacy/） */
  /* v2（BGM 重制）：游戏内音量整体 +1.6dB —— 新母带的旋律在中频，同样的 LUFS
     比旧版更「在」；只抬一档，键入音仍压得住。见 docs/audio/bgm-v2-changelog.md */
  bgm: {
    game:   { url: 'bgm/4.mp3', volume: .22, loop: true,  fade: 2.2 },

    /* 想让标题屏也铺同一首：取消下一行注释 */
    // title: { url: 'bgm/4.mp3', volume: 0.16, loop: true, fade: 2 },

    /* 结局：同一首的收尾段（音量略高、fade 更长；loop:false 播完即止） */
    ending: { url: 'bgm/4.mp3', volume: .29, loop: false, fade: 3.6 }
  }
};
