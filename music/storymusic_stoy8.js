/* 《失眠钟表行》· 故事音效配置  music/storymusic_stoy8.js */
(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic_stoy8.js'] = {
  meta: { name: '失眠钟表行 · 音效' },
  volume: 0.85,
  events: {
    type: { tone: 'tick', gain: .28, throttle: 74 },
    punct: { tone: 'tap', gain: .38, throttle: 120 },
    comma: { tone: 'dot', gain: .20, throttle: 100 },
    para: { tone: 'waxpaper', gain: .24, throttle: 800 },
    choices: { tone: 'paper', gain: .42, throttle: 200 },
    choice: { tone: 'lever', gain: .48, rate: .95 },
    clue: { tone: 'glass2', gain: .44, throttle: 150 },
    memory: { tone: 'chime2', gain: .44, throttle: 150 },
    bond: { tone: 'musicbox', gain: .42, throttle: 220 },
    achievement: { tone: 'bell', gain: .40, throttle: 300 },
    night: { tone: 'bell2', gain: .42, throttle: 300 },
    hotspot: { tone: 'glass2', gain: .36, throttle: 100 },
    clock: { tone: 'tick', gain: .36, throttle: 800 },
    ending: { tone: 'swell', gain: .58, rate: .94 },
    start: { tone: 'swell2', gain: .46 },
    title: { tone: 'air2', gain: .32 },
    skip: { tone: 'tick', gain: .24, throttle: 120 },
    click: { tone: 'tap', gain: .28, throttle: 80 },
    error: { tone: 'thud', gain: .50, throttle: 300 },
    panelOpen: { tone: 'air', gain: .36, throttle: 150 },
    panelClose: { tone: 'air2', gain: .36, throttle: 150 },
    theme: { tone: 'musicbox', gain: .38, throttle: 200 },
    slot: { tone: 'paper', gain: .36, throttle: 150 },
    toggle: { tone: 'lever', gain: .46, throttle: 120 },
    tab: { tone: 'paper2', gain: .42, throttle: 150 },
    slider: { tone: 'dot', gain: .30, throttle: 200 },
    wheel: { tone: 'dot', gain: .22, throttle: 110 },
    save: { tone: 'air2', gain: .28, throttle: 200 }
  },
  bgm: {
    game:   { url: 'bgm/stoy1.mp3', volume: .23, loop: true, fade: 2.4 },
    ending: { url: 'bgm/stoy1.mp3', volume: .30, loop: false, fade: 3.6 }
  }
};
