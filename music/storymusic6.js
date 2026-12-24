/* =========================================================
   《月夜归人》· 故事音效配置
   music/storymusic6.js
   ---------------------------------------------------------
   纯内置合成音色版：不依赖任何外部音效文件（零版权风险）。
   v2.1（BGM v2 重制）：本文件随第 10 首曲目一起补齐 ——
     此前《月夜归人》没有专属配置，引擎静默回退内置音色，
     这一夜是「没有声音的夜」。

   曲目：music/bgm/6.mp3
     · D 小调（多利亚）× 60BPM × 12 小节 × 48.0s 无缝循环
     · 速度 = 走路：一拍一步（21:10 走出饭馆 → 23:30 到她楼下）
     · 主题是《夜莺》全系列共用的「夜莺动机」，在这一首里
       用钢琴陈述、钢片琴作答 —— 比《夜雨》暖，甜而不腻
     · 生成：python3 tools/make_bgm.py 6 && bash tools/encode_bgm.sh
       设计：docs/audio/bgm-v2-design.md

   音效家族：木（闷木键 / 蜡纸）+ 玻璃（钥匙 / 易拉罐）+ 八音盒。
   整体比 story1 再轻半分 —— 这一夜的话都很小声。

   故事文件一行都不用改。
   ========================================================= */

(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic6.js'] = {

  meta: { name: '月夜归人 · 音效' },

  /* 整体响度（乘在玩家音量之上） */
  volume: 0.86,

  events: {

    /* —— 正文：轻、短、不抢字 —— */
    type       : { tone: 'thock', gain: .28, throttle: 76 },   // 闷木键（走路时鞋跟落在砖上）
    punct      : { tone: 'tap', gain: .40, throttle: 120 },   // 指甲轻叩
    comma      : { tone: 'dot', gain: .20, throttle: 100 },
    para       : { tone: 'waxpaper', gain: .26, throttle: 800, rate: .97 },   // 一口气

    /* —— 选择 —— */
    choices    : { tone: 'paper', gain: .44, throttle: 200 },   // 纸页轻翻
    choice     : { tone: 'knock', gain: .56, rate: .93 },   // 闷木（比 story1 更沉：这一夜的选择都重）

    /* —— 收获：三件东西各有各的声音 —— */
    clue       : { tone: 'glass', gain: .44, throttle: 150, rate: 1.06 },   // 证据：钥匙 / 易拉罐
    memory     : { tone: 'chime2', gain: .44, throttle: 150 },   // 记忆：与全系列同一把铃
    bond       : { tone: 'musicbox', gain: .40, throttle: 220 },   // 羁绊：八音盒（暖的那一格）

    /* —— 系统 / 场景 —— */
    achievement: { tone: 'bell', gain: .38, throttle: 300 },
    night      : { tone: 'bell2', gain: .42, throttle: 300 },
    hotspot    : { tone: 'glass2', gain: .38, throttle: 100 },   // 月亮 / 路灯：更亮一点
    clock      : { tone: 'pulse', gain: .36, throttle: 900 },   // 21:10 → 23:30 的时钟
    ending     : { tone: 'swell', gain: .60, rate: .94 },   // 收得比 story1 更慢
    start      : { tone: 'swell2', gain: .48 },
    title      : { tone: 'air2', gain: .34 },

    /* —— 界面交互 —— */
    skip       : { tone: 'tick', gain: .26, throttle: 120 },
    click      : { tone: 'tap', gain: .30, throttle: 80 },
    error      : { tone: 'thud', gain: .55, throttle: 300 },
    panelOpen  : { tone: 'air', gain: .38, throttle: 150 },
    panelClose : { tone: 'air2', gain: .38, throttle: 150 },
    theme      : { tone: 'musicbox', gain: .40, throttle: 200 },
    slot       : { tone: 'paper', gain: .38, throttle: 150 },
    toggle     : { tone: 'lever', gain: .48, throttle: 120 },
    tab        : { tone: 'paper2', gain: .46, throttle: 150 },
    slider     : { tone: 'dot', gain: .32, throttle: 200 },
    wheel      : { tone: 'dot', gain: .24, throttle: 110 },
    save       : { tone: 'air2', gain: .30, throttle: 200 }
  },

  /* 背景音乐：music/bgm/6.mp3（v3.9 起：44.1k 立体声 128kbps · 真钢琴采样 · 无缝循环 · ≤850KB；旧单声道版在 music/bgm-legacy/）
     · game   : 正文循环曲。v2 重制后整体抬了约 1.6dB（.20 → .24）：
                新母带的和声与旋律都在中频，同样的 LUFS 比旧版更「在」，
                但键入音仍要压得住 —— 所以只抬一档，不追平音效。
     · ending : 同一首的收尾段（loop:false 播完即止，fade 更长）。
                四个结局共用这一首：引擎只认 url/volume/loop/fade，
                按结局分支换曲需要新字段，不在本次范围（见 bgm-v2-changelog §5）。
     · title  : 故意不写 —— memory 故事不铺标题屏（与 story1~5 一致） */
  bgm: {
    game:   { url: 'bgm/6.mp3', volume: .24, loop: true,  fade: 2.4 },

    /* 想让标题屏也铺同一首：取消下一行注释 */
    // title: { url: 'bgm/6.mp3', volume: .19, loop: true, fade: 2 },

    ending: { url: 'bgm/6.mp3', volume: .31, loop: false, fade: 3.6 }
  }
};
