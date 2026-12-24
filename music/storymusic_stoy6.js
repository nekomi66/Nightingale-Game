/* 《缺氧》· 故事音效配置  music/storymusic_stoy6.js */
(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic_stoy6.js'] = {
  meta: { name: '缺氧 · 音效' },
  volume: 0.84,
  events: {
    type: { tone: 'tick', gain: .24, throttle: 78 },
    punct: { tone: 'pulse', gain: .34, throttle: 140 },
    comma: { tone: 'dot', gain: .18, throttle: 110 },
    para: { tone: 'air', gain: .26, throttle: 800 },
    choices: { tone: 'air2', gain: .38, throttle: 200 },
    choice: { tone: 'glass', gain: .48, rate: .92 },
    clue: { tone: 'glass2', gain: .44, throttle: 150 },
    memory: { tone: 'chime2', gain: .44, throttle: 150 },
    bond: { tone: 'musicbox', gain: .40, throttle: 220 },
    achievement: { tone: 'bell', gain: .38, throttle: 300 },
    night: { tone: 'bell2', gain: .40, throttle: 300 },
    hotspot: { tone: 'pulse', gain: .36, throttle: 120 },
    clock: { tone: 'pulse', gain: .34, throttle: 900 },
    ending: { tone: 'swell', gain: .58, rate: .90 },
    start: { tone: 'swell2', gain: .46 },
    title: { tone: 'air2', gain: .32 },
    skip: { tone: 'tick', gain: .22, throttle: 120 },
    click: { tone: 'tap', gain: .26, throttle: 80 },
    error: { tone: 'thud', gain: .50, throttle: 300 },
    panelOpen: { tone: 'air', gain: .36, throttle: 150 },
    panelClose: { tone: 'air2', gain: .36, throttle: 150 },
    theme: { tone: 'musicbox', gain: .38, throttle: 200 },
    slot: { tone: 'paper', gain: .36, throttle: 150 },
    toggle: { tone: 'lever', gain: .44, throttle: 120 },
    tab: { tone: 'paper2', gain: .42, throttle: 150 },
    slider: { tone: 'dot', gain: .30, throttle: 200 },
    wheel: { tone: 'dot', gain: .22, throttle: 110 },
    save: { tone: 'air2', gain: .28, throttle: 200 }
  },
  bgm: {
    game:   { url: 'bgm/stoy2.mp3', volume: .22, loop: true, fade: 2.6 },
    ending: { url: 'bgm/stoy2.mp3', volume: .29, loop: false, fade: 3.8 }
  }
};
