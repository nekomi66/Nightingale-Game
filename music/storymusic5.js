/* =========================================================
   《少了一样》· 故事音效配置
   music/storymusic5.js
   ---------------------------------------------------------
   纯内置合成音色版：不依赖任何外部音效文件（零版权风险）。
   v1.8：BGM 统一改 music/bgm/5.mp3（无缝循环）；
         补齐 toggle / tab / slider / wheel / save 五件套；
         新增 ending 变体（结局换曲，带 fade，不与正文叠曲）。
   故事文件一行都不用改。
   ========================================================= */

(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic5.js'] = {

  meta: { name: '少了一样 · 音效' },

  /* 整体响度（乘在玩家音量之上） */
  volume: 0.86,

  events: {

    /* —— 正文：轻、短、不抢字 —— */
    type       : { tone: 'tick', gain: .3, throttle: 78 },
    punct      : { tone: 'tap', gain: .4, throttle: 120 },
    comma      : { tone: 'tick', gain: .22, throttle: 100 },
    para       : { tone: 'waxpaper', gain: .3, throttle: 800 },   // 胶带/纸

    /* —— 选择 —— */
    choices    : { tone: 'paper', gain: .48, throttle: 200 },   // 纸箱
    choice     : { tone: 'knock', gain: .62, rate: .95 },   // 纸箱闷

    /* —— 收获 —— */
    clue       : { tone: 'chime2', gain: .5, throttle: 150 },
    memory     : { tone: 'chime2', gain: .48, throttle: 160 },
    bond       : { tone: 'chime3', gain: .46, throttle: 200 },

    /* —— 系统 / 场景 —— */
    hotspot    : { tone: 'glass', gain: .5, throttle: 100, rate: 1.1 },   // 瓷器
    night      : { tone: 'bell2', gain: .5, throttle: 300 },
    achievement: { tone: 'bell', gain: .44, throttle: 300 },
    ending     : { tone: 'swell', gain: .58, rate: .96 },   // 最安静的一个结局（配一记 `hotspot` 瓷器轻碰）
    start      : { tone: 'swell2', gain: .5 },
    title      : { tone: 'air2', gain: .38 },

    /* —— 界面交互 —— */
    skip       : { tone: 'tick', gain: .26, throttle: 120 },
    click      : { tone: 'tap', gain: .3, throttle: 80 },
    error      : { tone: 'thud', gain: .58, throttle: 300 },
    panelOpen  : { tone: 'air', gain: .38, throttle: 150 },
    panelClose : { tone: 'air2', gain: .38, throttle: 150 },
    theme      : { tone: 'chime', gain: .4, throttle: 200 },
    slot       : { tone: 'paper', gain: .38, throttle: 150 },
    toggle     : { tone: 'lever', gain: .48, throttle: 120 },
    tab        : { tone: 'waxpaper', gain: .44, throttle: 150 },
    slider     : { tone: 'dot', gain: .32, throttle: 200 },
    wheel      : { tone: 'dot', gain: .25, throttle: 110 },
    save       : { tone: 'air2', gain: .3, throttle: 200 }
  },

  /* 背景音乐：music/bgm/5.mp3（v3.9 起：44.1k 立体声 128kbps · 真钢琴采样 · 无缝循环 · ≤850KB；旧单声道版在 music/bgm-legacy/） */
  /* v2（BGM 重制）：游戏内音量整体 +1.6dB —— 新母带的旋律在中频，同样的 LUFS
     比旧版更「在」；只抬一档，键入音仍压得住。见 docs/audio/bgm-v2-changelog.md */
  bgm: {
    game:   { url: 'bgm/5.mp3', volume: .24, loop: true,  fade: 2.2 },

    /* 想让标题屏也铺同一首：取消下一行注释 */
    // title: { url: 'bgm/5.mp3', volume: 0.16, loop: true, fade: 2 },

    /* 结局：同一首的收尾段（音量略高、fade 更长；loop:false 播完即止） */
    ending: { url: 'bgm/5.mp3', volume: .31, loop: false, fade: 3.2 }
  }
};
