(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story2.js'] = {

  meta: {
    title: '上学的一天',
    tagline: '第一日 · 晨雾',
    subtitle: '今 天 也 要 去 学 校',
    hint: '脚 步 比 平 时 沉',
    titleChars: ['上', '学']
  },

  defaultTheme: 'rain',

  themes: {
    rain: {
      name: '雨青',
      colors: {
        bg: '#0a0b0e',
        ink: '#c6cbd2',
        inkDim: '#6a7078',
        accent: '#9ac8e0',
        accentDeep: '#5e88a4',
        line: 'rgba(154,200,224,.14)'
      },
      titleGradient: ['#dce8f0', '#9ac8e0', '#5e88a4'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 80, color: [198, 220, 235], speed: 0.4, shootingStars: false },
        fog: { enabled: true, animationDuration: 100, layers: [] },
        vignette: { enabled: true, strength: 0.86 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
    hotspotDuration: 3600,
    features: {
      clock: true,        // 显示右侧时钟挂件
      clockTime: '06:40', // 时钟起点：开场显示 06:40，之后随剧情/真实时间往后走（不写则走系统时间）
      statsBar: true, hotspots: true, achievements: true
    }
  },

  clues: {
    alarm: { name: '响着的闹钟', desc: '六点四十。你听了三遍。' },
    mirror: { name: '镜子', desc: '里面的你眼睛有点肿。' },
    note: { name: '一张便签', desc: '妈妈写的：牛奶在冰箱。' },
    bus: { name: '公交车', desc: '车窗上全是雾。' },
    phone: { name: '手机', desc: '没有一条消息是找你的。' }
  },

  memories: [
    { id: 'end_school', no: '01', name: '到校', symbol: '▤', color: '#8fbf9f', epilogue: '你闭上眼睛，明天还要上学。' },
    { id: 'end_absent', no: '02', name: '缺席', symbol: '×', color: '#b08080', epilogue: '这一天也过去了。' },
    { id: 'end_word', no: '03', name: '一句话', symbol: '「」', color: '#d8c294', epilogue: '你写的是：明天再去。' },
    { id: 'end_tomorrow', no: '04', name: '明天', symbol: '☀', color: '#e0b080', epilogue: '你把闹钟放在枕边。' },
    { id: 'end_scroll',   no: '05', name: '天亮', symbol: '∞', color: '#9fb4c8', epilogue: '你刷到天亮。闹钟响的时候，你还没睡。' }
  ],

  achievements: [
    { id: 'ach_out', name: '出门', desc: '你走出了楼道。', symbol: '◦', color: '#9fd3c7', unlock: { type: 'flag', flag: 'wentOut' } },
    { id: 'ach_seen', name: '看见', desc: '你看见了四样东西。', symbol: '✦', color: '#c8b0d8', unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_arrive', name: '到校', desc: '你推开了教室门。', symbol: '▤', color: '#b0c8d8', unlock: { type: 'ending', id: 'end_school' } },
    { id: 'ach_both', name: '两条路', desc: '你去过，也缺席过。', symbol: '◇', color: '#e0cfa0', unlock: { type: 'memoryAll', ids: ['end_school', 'end_absent'] } },
    { id: 'ach_all', name: '全看见了', desc: '五条线索，一条不少。', symbol: '✧', color: '#c8a0a0', unlock: { type: 'allClues' } }
  ],

  nights: [{
    id: 'day1',
    order: 1,
    name: '第一日 · 晨雾',
    desc: '闹钟响了三遍。',
    startNode: 'wake',
    unlock: { type: 'always' },

    sceneTint: {
      wake:         'radial-gradient(circle at 50% 40%,rgba(60,80,110,.18),transparent 60%)',
      wash:         'radial-gradient(circle at 50% 44%,rgba(70,90,110,.16),transparent 60%)',
      out_choice:   'radial-gradient(circle at 50% 42%,rgba(80,100,120,.14),transparent 62%)',
      classroom:    'radial-gradient(circle at 50% 40%,rgba(90,110,130,.16),transparent 60%)',
      night_choice: 'radial-gradient(circle at 50% 44%,rgba(50,60,90,.20),transparent 62%)'
    },

    nodes: {

      wake: {
        clockTime: '06:40',
        text: [
          '<span class="hl hl-cold">闹钟响了。</span>',
          '六点四十。',
          '你在被子里数到第三遍。',
          { type: 'whisper', content: '——你昨晚是打算早起的。' }
        ],
        choices: [
          { text: '起来', to: 'get_up', setFlag: 'gotUp', gainClue: 'alarm', gainMemory: 1 },
          { text: '再躺一会', to: 'lie', gainClue: 'alarm', gainMemory: 0 },
          { text: '关掉它', to: 'snooze', setFlag: 'snoozed', gainClue: 'alarm' }
        ]
      },

      get_up: {
        gainMemory: 1,
        text: [
          '你坐起来。',
          '被子滑下去。',
          '窗外的天还是灰的。'
        ],
        choices: [
          { text: '去洗脸', to: 'wash' },
          { text: '先坐一会', to: 'lie' }
        ]
      },

      lie: {
        clockTime: '07:05',
        text: [
          '你没动。',
          '它响完了一整遍。',
          '<span class="hl hl-cold">七点零五。</span>',
          { type: 'echo', content: '白天那么长，你还得再听一遍。' }
        ],
        choices: [
          { text: '还是起来', to: 'get_up' },
          { text: '继续躺着', to: 'oversleep' }
        ]
      },

      snooze: {
        text: [
          '你按掉它。',
          '世界安静了。'
        ],
        choices: [
          { text: '睡回去', to: 'oversleep' },
          { text: '数到十就起', to: 'get_up' }
        ]
      },

      oversleep: {
        clockTime: '08:20',
        gainMemory: 1,
        text: [
          '你醒来的时候，八点二十。',
          '<span class="hl hl-cold">第一节课已经开始了。</span>'
        ],
        choices: [
          { text: '去学校', to: 'bus' },
          { text: '不去了', to: 'absent_stay' }
        ]
      },

      absent_stay: {
        clockTime: '08:40',
        text: [
          '你把书包放回椅子。',
          '手机亮了。'
        ],
        choices: [
          { text: '给老师发消息', to: 'end_absent' },
          { text: '躺回床上', to: 'end_absent' }
        ]
      },

      wash: {
        clockTime: '07:15',
        gainMemory: 1,
        gainClue: 'mirror',
        text: [
          '冷水扑在脸上。',
          '<span class="hl hl-fade">镜子里的你眼睛有点肿。</span>'
        ],
        choices: [
          { text: '看镜子', to: 'breakfast' },
          { text: '不看', to: 'breakfast' }
        ]
      },

      breakfast: {
        gainMemory: 1,
        gainClue: 'note',
        text: [
          '桌上有一张便签。',
          '<span class="hl hl-warm">妈妈写的：牛奶在冰箱。</span>'
        ],
        choices: [
          { text: '喝牛奶', to: 'out_choice' },
          { text: '不喝', to: 'out_choice' }
        ]
      },

      out_choice: {
        text: [
          '你站在门口。',
          '<span class="hl hl-fade">楼道里有回音。</span>'
        ],
        choices: [
          { text: '走大路', to: 'road', setFlag: 'wentOut', gainMemory: 1 },
          { text: '绕小巷', to: 'alley', setFlag: 'wentOut', gainMemory: 1 },
          { text: '折返', to: 'absent_stay', setFlag: 'wentBack' }
        ]
      },

      road: {
        gainMemory: 1,
        text: [
          '大路上人很多。',
          '你低着头。'
        ],
        choices: [
          { text: '继续走', to: 'school_gate' },
          { text: '停一会', to: 'bus' }
        ]
      },

      alley: {
        gainMemory: 1,
        text: [
          '小巷里没有人。',
          '墙上有粉笔画的线。'
        ],
        choices: [
          { text: '继续走', to: 'school_gate' },
          { text: '蹲下来', to: 'school_gate' }
        ]
      },

      bus: {
        gainMemory: 1,
        gainClue: 'bus',
        text: [
          '你上了车。',
          '车窗上全是雾。'
        ],
        choices: [
          { text: '擦一块玻璃', to: 'school_gate' },
          { text: '闭上眼', to: 'school_gate' }
        ]
      },

      school_gate: {
        clockTime: '07:50',
        gainMemory: 1,
        text: [
          '<span class="hl hl-cold">校门开着。</span>',
          '你走进去。'
        ],
        choices: [
          { text: '去教室', to: 'classroom' },
          { text: '去天台', to: 'roof' },
          { text: '去厕所', to: 'toilet' }
        ]
      },

      classroom: {
        clockTime: '07:55',
        gainMemory: 1,
        text: [
          '教室门关着。',
          '里面在讲课。'
        ],
        choices: [
          { text: '敲门', to: 'enter_class' },
          { text: '在门外站着', to: 'toilet' }
        ]
      },

      toilet: {
        text: [
          '厕所隔间很小。',
          '你锁上门。'
        ],
        choices: [
          { text: '坐一会', to: 'toilet_sit' },
          { text: '出来', to: 'enter_class' }
        ]
      },

      toilet_sit: {
        gainMemory: 1,
        gainClue: 'phone',
        text: [
          '你坐在马桶盖上。',
          '<span class="hl hl-cold">手机亮了。</span>'
        ],
        choices: [
          { text: '看消息', to: 'enter_class' },
          { text: '不看', to: 'enter_class' }
        ]
      },

      roof: {
        gainMemory: 1,
        text: [
          '天台的门没锁。',
          '风很大。'
        ],
        choices: [
          { text: '站一会', to: 'enter_class' },
          { text: '下楼', to: 'classroom' }
        ]
      },

      enter_class: {
        clockTime: '08:25',
        gainMemory: 2,
        text: [
          '你推开门。',
          '<span class="hl hl-shatter">所有人都看向你。</span>'
        ],
        choices: [
          { text: '走到座位', to: 'seat' },
          { text: '说对不起', to: 'seat' }
        ]
      },

      seat: {
        gainMemory: 1,
        gainBond: 1,
        text: [
          '你坐到座位上。',
          '同桌把笔记推过来。'
        ],
        choices: [
          { text: '看笔记', to: 'class_end' },
          { text: '看窗外', to: 'class_end' }
        ]
      },

      class_end: {
        clockTime: '16:10',
        gainMemory: 1,
        text: [
          '铃声响了。',
          '<span class="hl hl-soft">白天过去了。</span>'
        ],
        choices: [
          { text: '回家', to: 'home_evening' },
          { text: '留一会', to: 'home_evening' }
        ]
      },

      home_evening: {
        clockTime: '19:05',
        gainMemory: 1,
        text: [
          '你回到家。',
          '天已经黑了。'
        ],
        choices: [
          { text: '写作业', to: 'night_choice' },
          { text: '躺下', to: 'night_choice' }
        ]
      },

      night_choice: {
        clockTime: '22:30',
        gainMemory: 1,
        text: [
          '夜晚。',
          '<span class="hl hl-cold">手机在枕边。</span>'
        ],
        choices: [
          { text: '睡觉', to: 'end_school' },
          { text: '刷手机', to: 'phone_night' },
          { text: '写一句话', to: 'write_word', require: ['phone', 'note'] },
          { text: '定一个闹钟', to: 'end_tomorrow', when: { memoryMin: 8 } }
        ]
      },

      phone_night: {
        clockTime: '23:10',
        text: [
          '你刷到很晚。',
          '屏幕的光照着脸。'
        ],
        choices: [
          { text: '放下', to: 'end_school' },
          { text: '继续刷', to: 'end_scroll' }
        ]
      },

      write_word: {
        clockTime: '22:45',
        text: [
          '你打开备忘录。',
          '<span class="hl hl-soft">打了一行字。</span>'
        ],
        choices: [
          { text: '保存', to: 'end_word' },
          { text: '删掉', to: 'end_school' }
        ]
      },

      end_school: {
        clockTime: '23:30',
        ending: 'end_school',
        text: [
          '你闭上眼睛。',
          '明天还要上学。'
        ]
      },

      end_absent: {
        clockTime: '08:45',
        ending: 'end_absent',
        text: [
          '你没有去学校。',
          '这一天也过去了。'
        ]
      },

      end_scroll: {
        clockTime: '05:50',
        ending: 'end_scroll',
        text: [
          '你一直刷。',
          '屏幕一次次暗下去，又一次次亮起来。',
          '<span class="hl hl-fade">再抬头时，窗外已经泛白。</span>',
          '闹钟响了。你还没睡。'
        ]
      },

      end_word: {
        clockTime: '22:50',
        ending: 'end_word',
        text: [
          '你写的是：<span class="hl hl-soft">「明天再去。」</span>',
          '你保存了。'
        ]
      },

      end_tomorrow: {
        clockTime: '23:00',
        ending: 'end_tomorrow',
        text: [
          '你定了闹钟。',
          '六点四十。',
          '你把它放在枕边。'
        ]
      }

    }
  }]
};