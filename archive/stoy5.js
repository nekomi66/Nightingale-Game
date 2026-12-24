/* =========================================================
   《余音》· 故事文件
   archive/stoy5.js —— 回声清理员的第七年，一晚上三张工单
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy5.js'] = {

  meta: {
    title: '余音',
    tagline: '回 声 清 理 · 第 七 年',
    subtitle: '有 些 话 没 说 完',
    hint: '你 得 先 听 一 遍',
    titleChars: ['余', '音']
  },

  defaultTheme: 'residual',

  themes: {

    residual: {
      name: '余音',
      colors: {
        bg:         '#07090a',
        ink:        '#c3ccca',
        inkDim:     '#67726f',
        accent:     '#8fd0c4',
        accentDeep: '#4e8a80',
        line:       'rgba(143,208,196,.14)'
      },
      titleGradient: ['#dff2ec', '#8fd0c4', '#4e8a80'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        parallax: 0.5,
        stars: { enabled: true, count: 96, color: [150, 220, 205], speed: 0.28, shootingStars: false },
        dust:  { enabled: true, count: 48, color: [200, 235, 225], size: 1.5, speed: 0.35 },
        fog: {
          enabled: true,
          animationDuration: 88,
          layers: [
            { x: '22%', y: '26%', color: 'rgba(90,180,165,.14)', size: '50%' },
            { x: '78%', y: '70%', color: 'rgba(55,125,125,.13)', size: '56%' },
            { x: '50%', y: '108%', color: 'rgba(35,85,85,.12)', size: '62%' }
          ]
        },
        particles: { enabled: true, preset: 'motes', count: 30 },
        glow: { enabled: true, x: '50%', y: '108%', color: 'rgba(70,175,160,.12)', size: '64%' },
        grain: { enabled: true, opacity: 0.045 },
        vignette: { enabled: true, strength: 0.9 }
      }
    },

    stove: {
      name: '灶火',
      colors: {
        bg:         '#0a0806',
        ink:        '#d6cbbd',
        inkDim:     '#786c5e',
        accent:     '#e0a868',
        accentDeep: '#9c7038',
        line:       'rgba(224,168,104,.14)'
      },
      titleGradient: ['#f6e2c4', '#e0a868', '#9c7038'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        parallax: 0.4,
        stars: { enabled: true, count: 34, color: [240, 205, 160], speed: 0.22, shootingStars: false },
        dust:  { enabled: true, count: 22, color: [235, 205, 170], size: 1.2, speed: 0.3 },
        fog: {
          enabled: true,
          animationDuration: 105,
          layers: [
            { x: '50%', y: '22%', color: 'rgba(215,155,85,.13)', size: '52%' },
            { x: '58%', y: '102%', color: 'rgba(150,95,45,.13)', size: '58%' }
          ]
        },
        particles: { enabled: true, preset: 'embers', count: 22 },
        glow: { enabled: true, x: '50%', y: '104%', color: 'rgba(235,155,70,.22)', size: '58%' },
        grain: { enabled: true, opacity: 0.05 },
        vignette: { enabled: true, strength: 0.86 }
      }
    }
  },

  settings: {
    typewriter: {
      baseDelay: 52,
      punctDelay: 400,
      commaDelay: 210,
      paraDelay: 300,
      endStartDelay: 1500
    },
    hotspotDuration: 3600,
    features: {
      clock: true,
      clockTime: '19:40',
      statsBar: true,
      hotspots: true,
      achievements: true
    }
  },

  clues: {
    order:  { name: '工单',   desc: '地址，时长，说话人。三行，没有第四行。' },
    white:  { name: '白噪',   desc: '抹音器里存的不是静音，是「从来没有人说过话」的房间。' },
    tape:   { name: '纸带',   desc: '你手腕上那卷。记着你听不懂的句子。' },
    bowl:   { name: '两只碗', desc: '橱柜里两只。一只扣着，三年没动过。' },
    kettle: { name: '水壶',   desc: '壶底有一圈烧黄的印子。火关小过很多次。' },
    rule:   { name: '第九条', desc: '死者的余音，须由直系亲属听取后抹除。' }
  },

  memories: [
    { id: 'end_erase',   no: '01', name: '抹掉',   symbol: '×', color: '#8fd0c4',
      epilogue: '你忘了那句话。你的手还记得关火的动作。' },

    { id: 'end_keep',    no: '02', name: '留着',   symbol: '⌂', color: '#a89ab8',
      epilogue: '墙被重新刷过。声音还在里面。' },

    { id: 'end_half',    no: '03', name: '后半句', symbol: '⇢', color: '#e8c8a0',
      epilogue: '「你先吃，别等我。」原来她等的人不是你。' },

    { id: 'end_silence', no: '04', name: '静默',   symbol: '☾', color: '#7f9ac8',
      epilogue: '城市安静了。你也是。' },

    { id: 'end_shift',   no: '05', name: '交班',   symbol: '◻', color: '#9aa8a4',
      epilogue: '第二天你照常上班。从那以后，你再没有按过「听取」。' }
  ],

  achievements: [
    { id: 'ach_three', name: '三单', desc: '一晚上，你送走了三个人。', symbol: '≈', color: '#8fd0c4',
      unlock: { type: 'flag', flag: 'threeDone' } },

    { id: 'ach_tape', name: '记下来', desc: '你把一句听不懂的话，写在了手腕上。', symbol: '—', color: '#b8c8c4',
      unlock: { type: 'flag', flag: 'wroteTape' } },

    { id: 'ach_listen', name: '听一遍', desc: '你没有跳过任何一次听取。', symbol: '◉', color: '#9fd8b8',
      unlock: { type: 'cluesCount', count: 4 } },

    { id: 'ach_erase', name: '送一程', desc: '你按下了那个键。', symbol: '×', color: '#8fd0c4',
      unlock: { type: 'ending', id: 'end_erase' } },

    { id: 'ach_half', name: '断在别处', desc: '有些话的后半句，不在墙里。', symbol: '⇢', color: '#e8c8a0',
      hidden: true, hint: '断在别处。', unlock: { type: 'ending', id: 'end_half' } },

    { id: 'ach_all', name: '余音', desc: '这个城里所有的最后一句，你都听过了。', symbol: '☾', color: '#f0e0c0',
      unlock: { type: 'memoryAll', ids: [
        'end_erase', 'end_keep', 'end_half', 'end_silence', 'end_shift'
      ] } }
  ],

  nights: [
    {
      id: 'residual_shift',
      order: 1,
      name: '第七年 · 19:40',
      desc: '今晚三张工单。都在七十二小时里。',
      startNode: 'shift',
      unlock: { type: 'always' },

      sceneTint: {
        shift:         'radial-gradient(circle at 50% 30%,rgba(70,140,130,.16),transparent 62%)',
        dark:          'radial-gradient(circle at 50% 36%,rgba(50,100,100,.20),transparent 60%)',
        flat7:         'radial-gradient(circle at 46% 40%,rgba(90,150,140,.18),transparent 62%)',
        flat7_again:   'radial-gradient(circle at 46% 44%,rgba(80,140,132,.18),transparent 60%)',
        flat7_erase:   'radial-gradient(circle at 50% 46%,rgba(110,180,170,.20),transparent 64%)',
        store:         'radial-gradient(circle at 52% 42%,rgba(70,140,150,.18),transparent 62%)',
        store_listen:  'radial-gradient(circle at 52% 46%,rgba(70,150,150,.18),transparent 60%)',
        store_erase:   'radial-gradient(circle at 52% 50%,rgba(100,170,165,.18),transparent 64%)',
        tunnel:        'radial-gradient(circle at 50% 56%,rgba(60,110,120,.20),transparent 62%)',
        tunnel_leave:  'radial-gradient(circle at 50% 46%,rgba(80,120,130,.18),transparent 62%)',
        tunnel_end:    'radial-gradient(circle at 50% 58%,rgba(70,130,135,.20),transparent 62%)',
        van:           'radial-gradient(circle at 50% 38%,rgba(60,110,120,.18),transparent 62%)',
        tape_write:    'radial-gradient(circle at 50% 42%,rgba(80,140,135,.16),transparent 60%)',
        dispatch:      'radial-gradient(circle at 50% 34%,rgba(90,170,160,.22),transparent 60%)',
        call_office:   'radial-gradient(circle at 50% 40%,rgba(60,120,130,.16),transparent 62%)',
        refuse:        'radial-gradient(circle at 50% 46%,rgba(90,110,130,.18),transparent 62%)',
        stairs:        'radial-gradient(circle at 50% 44%,rgba(70,120,110,.16),transparent 60%)',
        stairs_wait:   'radial-gradient(circle at 50% 48%,rgba(55,100,95,.20),transparent 60%)',
        knock:         'radial-gradient(circle at 50% 40%,rgba(60,110,105,.18),transparent 60%)',
        door:          'radial-gradient(circle at 50% 36%,rgba(80,130,120,.16),transparent 62%)',
        kitchen:       'radial-gradient(circle at 50% 50%,rgba(160,120,70,.18),transparent 62%)',
        drown:         'radial-gradient(circle at 50% 48%,rgba(120,160,150,.18),transparent 60%)',
        hear:          'radial-gradient(circle at 50% 44%,rgba(180,140,80,.20),transparent 60%)',
        hear_again:    'radial-gradient(circle at 50% 46%,rgba(170,130,80,.18),transparent 62%)',
        check_tape:    'radial-gradient(circle at 50% 42%,rgba(100,150,145,.16),transparent 60%)',
        neighbor:      'radial-gradient(circle at 50% 40%,rgba(150,120,80,.16),transparent 62%)',
        neighbor_what: 'radial-gradient(circle at 50% 44%,rgba(180,150,90,.18),transparent 60%)',
        neighbor_sit:  'radial-gradient(circle at 50% 50%,rgba(70,100,100,.20),transparent 60%)',
        truth:         'radial-gradient(circle at 50% 46%,rgba(190,150,90,.20),transparent 62%)',
        end_erase:     'radial-gradient(circle at 50% 44%,rgba(130,190,180,.18),transparent 64%)',
        end_keep:      'radial-gradient(circle at 50% 42%,rgba(150,130,170,.18),transparent 64%)',
        end_half:      'radial-gradient(circle at 50% 46%,rgba(200,170,110,.20),transparent 64%)',
        end_silence:   'radial-gradient(circle at 50% 50%,rgba(90,110,150,.18),transparent 64%)',
        end_shift:     'radial-gradient(circle at 50% 48%,rgba(110,130,125,.14),transparent 64%)'
      },

      decor: {
        shift: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="24" y="40" width="14" height="34" opacity=".6"/>' +
          '<rect x="42" y="40" width="14" height="34" opacity=".6"/>' +
          '<rect x="60" y="40" width="14" height="34" opacity=".6"/>' +
          '<line x1="50" y1="16" x2="50" y2="26" opacity=".8"/>' +
          '<path d="M42 26 h16 l-2 4 h-12 z" opacity=".7"/>' +
          '</g>',

        flat7: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="34" y="26" width="32" height="46" rx="1" opacity=".7"/>' +
          '<circle cx="60" cy="50" r="1.4" opacity=".8"/>' +
          '<line x1="30" y1="76" x2="70" y2="76" opacity=".6"/>' +
          '<path d="M30 76 q6 -4 12 0 q6 -4 12 0" opacity=".5"/>' +
          '</g>',

        store: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<line x1="18" y1="70" x2="82" y2="70" opacity=".7"/>' +
          '<line x1="22" y1="54" x2="58" y2="54" opacity=".6"/>' +
          '<line x1="22" y1="46" x2="58" y2="46" opacity=".5"/>' +
          '<rect x="64" y="56" width="16" height="14" rx="1" opacity=".7"/>' +
          '</g>',

        tunnel: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<path d="M26 20 L26 74 L74 74 L74 20" opacity=".6"/>' +
          '<line x1="34" y1="74" x2="66" y2="74" opacity=".5"/>' +
          '<line x1="38" y1="68" x2="62" y2="68" opacity=".5"/>' +
          '<line x1="50" y1="16" x2="50" y2="24" opacity=".8"/>' +
          '<circle cx="50" cy="26" r="2" opacity=".7"/>' +
          '</g>',

        van: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<path d="M16 52 h68" opacity=".5"/>' +
          '<path d="M22 40 q10 -8 20 0 q10 -8 20 0" opacity=".4"/>' +
          '<line x1="30" y1="26" x2="26" y2="36" opacity=".3"/>' +
          '<line x1="52" y1="22" x2="48" y2="34" opacity=".3"/>' +
          '</g>',

        dispatch: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="34" y="30" width="32" height="40" rx="2" opacity=".7"/>' +
          '<line x1="40" y1="42" x2="60" y2="42" opacity=".8"/>' +
          '<line x1="40" y1="50" x2="56" y2="50" opacity=".6"/>' +
          '<line x1="40" y1="58" x2="52" y2="58" opacity=".4"/>' +
          '</g>',

        stairs: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<path d="M24 74 L24 62 L38 62 L38 50 L52 50 L52 38 L66 38 L66 26" opacity=".7"/>' +
          '<path d="M70 74 L70 62 L56 62" opacity=".3"/>' +
          '<circle cx="76" cy="22" r="3" opacity=".6"/>' +
          '</g>',

        kitchen: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<line x1="16" y1="72" x2="84" y2="72" opacity=".7"/>' +
          '<rect x="26" y="58" width="48" height="14" rx="1" opacity=".7"/>' +
          '<path d="M40 58 q0 -10 8 -10 q8 0 8 10" opacity=".8"/>' +
          '<path d="M56 48 q4 -4 0 -8" opacity=".5"/>' +
          '<circle cx="68" cy="64" r="1.2" opacity=".6"/>' +
          '</g>',

        truth: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="20" y="22" width="26" height="52" opacity=".5"/>' +
          '<line x1="46" y1="22" x2="46" y2="74" opacity=".7"/>' +
          '<path d="M52 74 L52 40 L78 30 L78 74" opacity=".6"/>' +
          '</g>',

        hear: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<line x1="20" y1="72" x2="80" y2="72" opacity=".6"/>' +
          '<path d="M42 72 q0 -12 10 -12 q10 0 10 12" opacity=".8"/>' +
          '<path d="M30 40 q10 -12 20 0" opacity=".5"/>' +
          '<path d="M24 32 q16 -18 32 0" opacity=".35"/>' +
          '<path d="M18 24 q22 -24 44 0" opacity=".22"/>' +
          '</g>',

        store_listen: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="20" y="28" width="26" height="44" rx="1" opacity=".6"/>' +
          '<line x1="20" y1="42" x2="46" y2="42" opacity=".5"/>' +
          '<line x1="20" y1="56" x2="46" y2="56" opacity=".5"/>' +
          '<path d="M60 64 h14 l-2 8 h-10 z" opacity=".7"/>' +
          '</g>',

        tunnel_end: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<path d="M20 74 L40 74 L40 64 L58 64 L58 54 L74 54" opacity=".6"/>' +
          '<circle cx="62" cy="34" r="4" opacity=".7"/>' +
          '<path d="M62 38 q-4 8 0 14" opacity=".6"/>' +
          '<path d="M62 42 q6 2 6 8" opacity=".5"/>' +
          '</g>',

        end_keep: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<circle cx="50" cy="46" r="12" opacity=".7"/>' +
          '<circle cx="50" cy="46" r="5" opacity=".5"/>' +
          '<path d="M62 46 q16 2 18 14" opacity=".6"/>' +
          '<path d="M80 60 l-3 -4 M80 60 l-4 1" opacity=".5"/>' +
          '</g>',

        end_silence: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round">' +
          '<rect x="22" y="26" width="56" height="46" rx="1" opacity=".5"/>' +
          '<line x1="30" y1="50" x2="70" y2="50" opacity=".3"/>' +
          '</g>'
      },

      hotspots: {
        shift: [
          { x: '50%', y: '24%', text: '灯在头顶。你不动，它就不亮。' }
        ],
        flat7: [
          { x: '50%', y: '74%', text: '地垫下面鼓起来一小块。' }
        ],
        kitchen: [
          { x: '42%', y: '62%', text: '水壶的把手朝里。她一直这么放。' },
          { x: '64%', y: '62%', text: '橱柜缝里，能看见两只碗。' }
        ],
        truth: [
          { x: '46%', y: '50%', text: '灶上的火，还留着一点点蓝。' }
        ],
        tunnel: [
          { x: '50%', y: '66%', text: '第三级台阶上，还有一点温度。' }
        ],
        hear: [
          { x: '50%', y: '46%', text: '声音是从灶台那面墙里出来的。' }
        ]
      },

      nodes: {

        shift: {
          clockTime: '19:40',
          text: [
            '更衣室的灯是声控的。',
            '你进门，它亮。你坐下不动，它灭。',
            '你就坐在半黑里，等它再亮一次。',
            '工单贴在手腕上，三行。',
            '地址，时长，说话人。',
            { type: 'whisper', content: '——今晚三个。都在七十二小时里。' }
          ],
          choices: [
            { text: '让灯灭一次',   to: 'dark' },
            { text: '起身，去七楼', to: 'flat7' }
          ]
        },

        dark: {
          clockTime: '19:44',
          gainMemory: 1,
          text: [
            '灯灭了。',
            '你没有动。',
            '黑暗里，手腕上的三个地址亮着，像三颗很小的星。',
            '你忽然想，这三个人死的时候，身边有没有人。',
            '大概没有。',
            '不然轮不到你。'
          ],
          choices: [
            { text: '起身，去七楼', to: 'flat7' }
          ]
        },

        flat7: {
          clockTime: '20:20',
          gainClue: 'order', gainMemory: 1,
          text: [
            '七楼，走廊尽头。',
            '门口的地垫被掀起来一角，又被人踩平了。',
            '送药的人来晚了半天。老人死的时候，门是反锁的。',
            '你按下「听取」。墙开始发热。',
            '<span class="hl hl-cold">「钥匙在垫子下面。」</span>',
            '就这一句。',
            { type: 'whisper', content: '——录音时长，四秒。' }
          ],
          choices: [
            { text: '把这段再听一遍', to: 'flat7_again' },
            { text: '直接按抹除',     to: 'flat7_erase' }
          ]
        },

        flat7_again: {
          gainMemory: 2,
          text: [
            '第二遍，你听见了咳嗽。',
            '第三遍，你听见他把钥匙放在桌上的声音。',
            '很轻。放得很稳。',
            '他是说给送药的人听的。',
            '说的时候，屋里没有别人。'
          ],
          choices: [
            { text: '按下抹除键', to: 'flat7_erase' }
          ]
        },

        flat7_erase: {
          gainClue: 'white', gainMemory: 1,
          text: [
            '白噪放出来。',
            '那种「从来没有人说过话」的声音，把走廊灌满了。',
            '墙上的雾散开，像有人把一口气呼完了。',
            '房间变轻了。你在门口多站了一会儿。',
            '地垫下面，有一把钥匙。你没有拿。'
          ],
          choices: [
            { text: '下楼，去便利店', to: 'store' }
          ]
        },

        store: {
          clockTime: '21:30',
          gainMemory: 1,
          text: [
            '便利店的门铃坏了。你推门进去，它没有响。',
            '店员在补货。收银台边上有半杯凉掉的关东煮。',
            '昨晚这里吵过一架。一个客人摔了东西，走了。',
            '余音在冷柜那一排，很清楚。',
            '<span class="hl hl-soft">「你下次别来了。」</span>',
            '店员说完这句，把摔在地上的东西一件一件捡起来。'
          ],
          choices: [
            { text: '把白噪调大，盖住', to: 'store_erase' },
            { text: '听完这一整段',     to: 'store_listen' }
          ]
        },

        store_listen: {
          gainMemory: 2, gainBond: 1,
          text: [
            '你听完了一整段。',
            '那句「你下次别来了」，尾音是软的。',
            '说完之后，她小声补了一句：「来了我也不赶你。」',
            '这句没有被登记进工单。',
            '工单只记最后一句。',
            '可人真正想说的，常常是后面那句。'
          ],
          choices: [
            { text: '按下抹除键', to: 'store_erase' }
          ]
        },

        store_erase: {
          gainMemory: 1,
          text: [
            '你按下抹除。',
            '冷柜的嗡嗡声忽然变得很清楚。',
            '店员抬头看了你一眼，又低下头。',
            '她没有问你是干什么的。',
            '这个城里的人都习惯了：有些声音，会忽然不见。'
          ],
          choices: [
            { text: '出门，去地下通道', to: 'tunnel' }
          ]
        },

        tunnel: {
          clockTime: '22:10',
          gainMemory: 1,
          text: [
            '地下通道的灯坏了一半。',
            '一个母亲抱着孩子，从你身边过去。',
            '孩子趴在她肩上，睡着了。',
            '余音在第三级台阶那里。',
            '<span class="hl hl-warm">「妈妈不冷。」</span>',
            '她说这句话的时候，把外套裹在了孩子身上。'
          ],
          choices: [
            { text: '走出去，不听',   to: 'tunnel_leave' },
            { text: '站在台阶上听完', to: 'tunnel_end' }
          ]
        },

        tunnel_leave: {
          gainMemory: 1,
          text: [
            '你转身往上走。',
            '走到出口，风灌进来。',
            '你站在那儿，手插在口袋里，摸到了抹音器的开关。',
            '你想起很多年前，有人也对你说过一句「我不冷」。',
            '你走回去了。'
          ],
          choices: [
            { text: '回到第三级台阶', to: 'tunnel_end' }
          ]
        },

        tunnel_end: {
          clockTime: '22:24',
          gainMemory: 2, gainBond: 1, setFlag: 'threeDone',
          text: [
            '你回到第三级台阶。',
            '又听了一遍。',
            '孩子在她肩上翻了个身，她在余音里轻轻拍了两下。',
            '然后是很长的安静，只有通道里的风。',
            '你按下抹除键。',
            '这一单，你把白噪开到了最小。'
          ],
          choices: [
            { text: '上车，收工前最后一张单', to: 'van' }
          ]
        },

        van: {
          clockTime: '22:50',
          gainMemory: 1,
          text: [
            '车停在路边。',
            '你把抹音器放在副驾驶上，像放一个人。',
            '一晚上三单，手会麻。',
            '你把手腕上的纸带拉出来一点。',
            '上面是些听不懂的句子。「别开灯。」「我数到三。」「汤在锅里。」',
            '<span class="hl hl-fade">你不记得是谁说的了。你只记得它们都没说完。</span>'
          ],
          choices: [
            { text: '把今晚这句也写下来', to: 'tape_write' },
            { text: '收起来，等下一单',   to: 'dispatch' }
          ]
        },

        tape_write: {
          setFlag: 'wroteTape', gainClue: 'tape', gainMemory: 1,
          text: [
            '你从口袋里摸出笔。',
            '纸带只剩最后一段。',
            '你写：「妈妈不冷。」',
            '写完看了看，又划掉，改成：「孩子睡了。」',
            '你也不知道为什么要改。'
          ],
          choices: [
            { text: '点开手腕上的终端', to: 'dispatch' }
          ]
        },

        dispatch: {
          clockTime: '22:58',
          gainMemory: 1,
          text: [
            '终端震了一下。',
            '新工单。加急。',
            '地址跳出来的时候，你先看见的是门牌号。',
            '然后你看见了楼名。',
            '<span class="hl hl-warm">是你家。</span>',
            { type: 'whisper', content: '——三年了。这栋楼终于要退租了。' },
          { type: 'whisper',
            content: '——你外袋里那半张车票，不是今晚的。',
            when: { carry: ['ticket'] },
            style: { preset: 'tape-read' } }
          ],
          choices: [
            { text: '接下这张工单',   to: 'stairs' },
            { text: '先打给调度',     to: 'call_office' },
            { text: '把终端扣在座上', to: 'refuse' }
          ]
        },

        call_office: {
          gainMemory: 1,
          text: [
            '调度接得很快。背景里有人在打字。',
            '「系统派的。」他说。「私人空间，直系亲属不申请，本来轮不到我们。」',
            '「这回是房子要退租了，业主委托清理。」',
            '「你要是不方便，我转给别人。」',
            '你看着那个门牌号。三零二。'
          ],
          choices: [
            { text: '「我接，发我吧。」', to: 'stairs' },
            { text: '「转给别人吧。」',   to: 'refuse' }
          ]
        },

        refuse: {
          gainMemory: 1,
          text: [
            '「转吧。」',
            '那头停了一下，说好。',
            '你开出去两个路口，靠边停了。',
            '雨刷停在玻璃中间。',
            '你想起三年前，你也是开出去两个路口，又调头回来的。'
          ],
          choices: [
            { text: '调头，回去', to: 'stairs' }
          ]
        },

        stairs: {
          clockTime: '23:20',
          gainMemory: 1,
          text: [
            '楼道里的灯还是那样。三楼亮，四楼不亮。',
            '你在三楼停了停。',
            '门上贴着一张水费单，日期是三年前。',
            '你伸手，从地垫下面摸钥匙。',
            '<span class="hl hl-loud">还在。</span>',
            '她一直没换锁。'
          ],
          choices: [
            { text: '先敲三下门',   to: 'knock' },
            { text: '直接开门进去', to: 'door' },
            { text: '在门口站一会儿', to: 'stairs_wait' }
          ]
        },

        stairs_wait: {
          gainMemory: 1,
          text: [
            '你在门口站着。',
            '楼道里很静。三楼那盏灯亮了一会儿，又灭了。',
            '门里面也很静。',
            '静得你能听见自己手腕上纸带的声音。',
            '你把钥匙插进锁孔。'
          ],
          choices: [
            { text: '把钥匙转一下', to: 'door' }
          ]
        },

        knock: {
          gainMemory: 1,
          text: [
            '你敲了三下。',
            '楼道里什么声音都没有。',
            '你又敲了三下。',
            '然后你听见了：门里面，很远的地方，有一点响动。',
            '像有人从厨房走出来。',
            '你把钥匙插进锁孔。'
          ],
          choices: [
            { text: '把钥匙转一下', to: 'door' }
          ]
        },

        door: {
          clockTime: '23:26',
          gainClue: 'kettle', gainMemory: 1,
          text: [
            '门开的时候，有一股很淡的味道。',
            '不是霉味。是洗洁精，和一点点铁锈。',
            '客厅的家具都蒙着布。',
            '只有厨房的门是开的。你能看见灶上有一只水壶。',
            '你站在门口，没有进去。'
          ],
          choices: [
            { text: '走进那间厨房', to: 'kitchen' }
          ]
        },

        kitchen: {
          clockTime: '23:31',
          gainClue: 'bowl', gainMemory: 2,
          text: [
            '厨房很小。',
            '灶台上有一只水壶。壶底有一圈烧黄的印子。',
            '橱柜开着一条缝。里面是两只碗，一只扣着。',
            '<span class="hl hl-warm">另一只，是你的。</span>',
            '你按下「听取」。墙开始发热。',
            { type: 'whisper', content: '——封存时长，三年。说话人，一名。' },
          { type: 'whisper',
            content: '——壶底那圈黄是火留的。你手上那圈，是时间留的。',
            style: { preset: 'warm-memory' } }
          ],
          choices: [
            { text: '听完这一整段', to: 'hear' },
            { text: '先放一段白噪', to: 'drown' }
          ]
        },

        drown: {
          gainMemory: 1,
          text: [
            '你把白噪开到最大。',
            '那种「从来没有人说过话」的声音，把厨房灌满了。',
            '然后你听见了。',
            '它从白噪底下浮上来，很轻。',
            '「那我把火关小一点，你——」',
            '你伸手把白噪关了。'
          ],
          choices: [
            { text: '站在灶台前', to: 'hear' }
          ]
        },

        hear: {
          clockTime: '23:34',
          gainMemory: 3,
          text: [
            '<span class="hl hl-soft">「那我把火关小一点，你——」</span>',
            '然后是很轻的一声。',
            '像锅盖放回灶上。',
            '没有后半句。',
            '录音到这里就断了。',
            { type: 'echo', content: '——三年了。你第一次听见她说话。' }
          ],
          choices: [
            { text: '把这段再听一遍',   to: 'hear_again' },
            { text: '调出三年前的备案', to: 'check_tape' },
            { text: '下楼问邻居',       to: 'neighbor' }
          ]
        },

        hear_again: {
          gainMemory: 2,
          text: [
            '第二遍。',
            '你听见她说完之后，坐下了。',
            '椅子腿在地砖上蹭了一下。',
            '然后是很长的安静。',
            '<span class="hl hl-soft">安静里没有第二个人的呼吸。</span>',
            { type: 'echo', content: '——那天，屋里只有她一个人。' }
          ],
          choices: [
            { text: '调出三年前的备案', to: 'check_tape' },
            { text: '下楼问邻居',       to: 'neighbor' },
            { text: '就这样站着',       to: 'truth' }
          ]
        },

        check_tape: {
          clockTime: '23:41',
          gainClue: 'rule', gainMemory: 1,
          text: [
            '终端连上备案库，要三秒。',
            '三年前那一单，不是我们做的。',
            '记录只有一行：死者余音，私人空间，未处理。',
            '下面还有一行小字。',
            '<span class="hl hl-cold">「说话对象：无。」</span>',
            '你把终端按灭了，又按亮。'
          ],
          choices: [
            { text: '下楼问邻居', to: 'neighbor' },
            { text: '回厨房去',   to: 'truth' }
          ]
        },

        neighbor: {
          clockTime: '23:45',
          gainMemory: 1,
          text: [
            '四楼的老太太还没睡。',
            '她开门的时候，手里拿着一把葱。',
            '「你是……楼上的？」',
            '「你妈那会儿，常下来借酱油。」',
            '「那天晚上她也来了。站在门口，说了句话。」'
          ],
          choices: [
            { text: '问她说了什么',   to: 'neighbor_what' },
            { text: '说没什么，道谢', to: 'neighbor_sit' }
          ]
        },

        neighbor_what: {
          gainMemory: 2, gainBond: 1,
          text: [
            '「她说，『你先吃，别等我。』」',
            '「我问她等谁。」',
            '<span class="hl hl-soft">「她说，没谁。」</span>',
            '老太太把葱换了只手。',
            '「我还以为她跟谁置气。」',
            { type: 'echo', content: '——原来她等的人，不是你。' }
          ],
          choices: [
            { text: '站起来，回厨房',   to: 'truth' },
            { text: '在楼梯上坐一会儿', to: 'neighbor_sit' }
          ]
        },

        neighbor_sit: {
          gainMemory: 1,
          text: [
            '你在楼梯上坐下。',
            '三楼的灯是声控的。你不动，它就灭。',
            '黑暗里，你听见楼上有一点声音。',
            '很轻。像有人把锅盖放回灶上。',
            '你站起来，往上走。'
          ],
          choices: [
            { text: '回厨房去', to: 'truth' }
          ]
        },

        truth: {
          clockTime: '00:02',
          gainMemory: 2,
          text: [
            '你回到厨房。',
            '水壶还在灶上。',
            '你伸手，把火关小了一点。',
            '这个动作你做得很熟。',
            '<span class="hl hl-fade">熟得像做过很多年。</span>',
            '抹音器在手里，还热着。',
          { type: 'echo',
            content: '——你把火关小，像这三年每天都这么做。',
            style: { animation: 'ink', font: '$brush', color: '$amber',
                     duration: 1500, align: 'center' } }
          ],
          choices: [
            { text: '按下抹除键',           to: 'end_erase' },
            { text: '把这段导进纸带',       to: 'end_keep',    require: ['white', 'tape'] },
            { text: '对着墙，把那半句说完', to: 'end_half',    when: { memoryMin: 20 } },
            { text: '给自己申请静默',       to: 'end_silence', require: ['rule', 'tape'] },
            { text: '关上门，走',           to: 'end_shift' }
          ]
        },

        end_erase: {
          ending: 'end_erase',
          text: [
            '你按下抹除键。',
            '白噪放出来，比平时久。',
            '厨房里的雾一点一点散开。',
            '水壶、灶台、两只碗，都变回原来的样子。',
            '你站在那儿，忽然想不起来刚才听见了什么。',
            '只觉得这个厨房里，应该有过一句话。'
          ]
        },

        end_keep: {
          ending: 'end_keep',
          text: [
            '你把终端贴在墙上。',
            '余音顺着线，一段一段流进纸带。',
            '进度条走得很慢。',
            '走完的时候，天快亮了。',
            '你把纸带绕回手腕，扣好。',
            '楼下有人开始扫地。'
          ]
        },

        end_half: {
          ending: 'end_half',
          text: [
            '你对着墙，站了很久。',
            '然后你说：「……我回来了。」',
            '说完自己愣了一下。',
            '这句话迟了三年。',
            '你按下抹除键。',
            '这一次，白噪很轻，像有人替你把门带上了。'
          ]
        },

        end_silence: {
          ending: 'end_silence',
          text: [
            '你打开终端，填了一张表。',
            '「申请人：本人。事由：静默。」',
            '提交之后，系统问你要不要确认。',
            '你按了确认。',
            '从那天起，你走过的地方，墙都不再出声。',
            '城里很安静。你也是。'
          ]
        },

        end_shift: {
          ending: 'end_shift',
          text: [
            '你关上门，下楼。',
            '钥匙放回地垫下面。',
            '车里还有半瓶水，你喝了一口，发动。',
            '终端上跳出新的工单，三条。',
            '你按了「接下」。',
            '第二天，你照常上班。'
          ]
        }
      }
    }
  ]
};
