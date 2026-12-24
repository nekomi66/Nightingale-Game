(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic1.js'] = {
  meta: { name: '蓝灯匣 · 音效' },
  volume: 0.88,

  events: {
    type:        { tone: 'tick', gain: .3,  throttle: 75 },
    punct:       { tone: 'tap', gain: .45, throttle: 120 },
    comma:       { tone: 'tick', gain: .22, throttle: 100 },
    para:        { tone: 'air', gain: .3,  throttle: 800 },
    skip:        { tone: 'tick', gain: .28, throttle: 120 },
    choices:     { tone: 'paper', gain: .5,  throttle: 200 },
    choice:      { tone: 'knock', gain: .65, throttle: 0 },
    clue:        { tone: 'chime', gain: .5,  throttle: 150 },
    memory:      { tone: 'chime2', gain: .48, throttle: 150 },
    bond:        { tone: 'chime3', gain: .46, throttle: 200 },
    hotspot:     { tone: 'glass', gain: .42, throttle: 100 },
    achievement: { tone: 'bell', gain: .42, throttle: 300 },
    night:       { tone: 'bell2', gain: .46, throttle: 300 },
    clock:       { tone: 'pulse', gain: .4,  throttle: 900 },
    ending:      { tone: 'swell', gain: .7,  throttle: 0 },
    start:       { tone: 'swell2', gain: .55, throttle: 0 },
    title:       { tone: 'air2', gain: .4,  throttle: 0 },
    panelOpen:   { tone: 'air', gain: .4,  throttle: 150 },
    panelClose:  { tone: 'air2', gain: .4,  throttle: 150 },
    click:       { tone: 'tap', gain: .32, throttle: 80 },
    theme:       { tone: 'chime', gain: .4,  throttle: 200 },
    slot:        { tone: 'paper', gain: .4,  throttle: 150 },
    toggle:      { tone: 'lever', gain: .5,  throttle: 120 },
    tab:         { tone: 'paper2', gain: .48, throttle: 150 },
    slider:      { tone: 'dot', gain: .35, throttle: 200 },
    wheel:       { tone: 'dot', gain: .26, throttle: 110 },
    save:        { tone: 'air2', gain: .32, throttle: 200 },
    error:       { tone: 'thud', gain: .6,  throttle: 300 }
  },

  bgm: {
    game:   { url: 'bgm/4.mp3', volume: .24, loop: true,  fade: 2.2 },
    ending: { url: 'bgm/4.mp3', volume: .31, loop: false, fade: 3.2 }
  }
};