/* =========================================================
   《无名车站》· 故事文件  memory/story10.js
   ---------------------------------------------------------
   第十篇 · 记忆
   深夜慢车在浓雾里临时停靠。你拎着提包下了车，
   才发现站牌上的字已经剥落殆尽，手里的纸质车票也模糊了终点。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story10.js'] = {

  meta: {
    title: '无名车站',
    tagline: '第十夜 · 慢车',
    subtitle: '雾 散 之 前 不 报 站 名',
    hint: '站 牌 上 掉 了 漆 的 地 方 ， 还 留 着 钉 孔',
    titleChars: ['无', '名']
  },

  defaultTheme: 'mistrail',

  styleTokens: {
    colors: {
      sodium: '#d9b884',
      mist:   '#a9bec9',
      rail:   '#8b95a6',
      plum:   '#b4a6d4'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang',
      mono: 'NG mono'
    },
    presets: {
      'platform-lamp': { animation: 'lantern', font: '$kai', color: '$sodium', duration: 1100, glow: 'soft' },
      'fog-voice':     { animation: 'dissolve', font: '$fang', color: '$mist', letterSpacing: '.14em', duration: 1100 },
      'ticket-stamp':  { animation: 'slide-left', font: '$mono', color: '$rail', duration: 850 },
      'sleeper-dream': { animation: 'blur-in', font: '$kai', color: '$plum', duration: 1200 }
    }
  },

  themes: {
    mistrail: {
      name: '雾台',
      colors: {
        bg: '#090d12',
        ink: '#c8cfd6',
        inkDim: '#73808e',
        accent: '#d9b884',
        accentDeep: '#8c7249',
        line: 'rgba(217,184,132,.14)'
      },
      titleGradient: ['#f3e7d0', '#d9b884', '#8c7249'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 100, color: [220, 214, 198], speed: 0.22, shootingStars: false },
        dust:  { enabled: true, count: 26, color: [185, 204, 214], size: 1.5, speed: 0.28 },
        fog: {
          enabled: true, animationDuration: 68,
          layers: [
            { x: '20%', y: '56%', color: 'rgba(169,190,201,.16)', size: '54%' },
            { x: '80%', y: '34%', color: 'rgba(217,184,132,.10)', size: '44%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '86%', color: 'rgba(217,184,132,.15)', size: '54%' },
        vignette: { enabled: true, strength: 0.86 }
      }
    },
    sleeper: {
      name: '卧铺',
      colors: {
        bg: '#0c0a14',
        ink: '#cec9dc',
        inkDim: '#7e7694',
        accent: '#b4a6d4',
        accentDeep: '#726594',
        line: 'rgba(180,166,212,.14)'
      },
      titleGradient: ['#ece7f8', '#b4a6d4', '#726594'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 120, color: [212, 204, 238], speed: 0.2, shootingStars: false },
        fog: {
          enabled: true, animationDuration: 84,
          layers: [
            { x: '45%', y: '32%', color: 'rgba(180,166,212,.12)', size: '52%' }
          ]
        },
        vignette: { enabled: true, strength: 0.85 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 420, commaDelay: 210, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: true, clockTime: '01:38', statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    ticket:    { name: '剪口硬纸票', desc: '终点那两个字被雨水洇开，只剩三道斜着的检票钳印。' },
    timetable: { name: '发黄时刻表', desc: '玻璃橱窗里只剩凌晨两点零五一班下行车。' },
    lantern:   { name: '扳道员信号灯', desc: '灯罩是绿色的，提手还留着煤油的微温。' },
    benchNote: { name: '长椅刻字', desc: '木板背面刻着一句：下错站就歇一会儿。' },
    thermos:   { name: '旧铝保温杯', desc: '售票窗台上留着半杯微温的淡茶。' },
    signNail:  { name: '站牌钉孔', desc: '五个旧钉孔排成一列，原来写的是两个字的小镇名。' }
  },

  memories: [
    { id: 'end_board',  no: '01', name: '续程',   symbol: '⇢', color: '#d9b884',
      epilogue: '两点零五分的慢车准时从雾里探出头灯。你重新上了车，这一次没有再睡着。' },
    { id: 'end_walk',   no: '02', name: '出站',   symbol: '⌂', color: '#a9bec9',
      epilogue: '你推开没上锁的铁栅门走进镇口。雾散开时，早点铺刚刚升起第一缕白烟。' },
    { id: 'end_bench',  no: '03', name: '歇脚',   symbol: '☾', color: '#b4a6d4',
      epilogue: '你在长椅上把漏掉的那一觉补完了。醒来时阳光落在铁轨上，像一根发亮的银线。' },
    { id: 'end_signal', no: '04', name: '举灯',   symbol: '✦', color: '#94c4a8',
      epilogue: '你替值夜人把绿灯举高半尺。慢车鸣了一声极短的汽笛，像在雾里认出了你。' },
    { id: 'end_name',   no: '05', name: '想起',   symbol: '◎', color: '#d49a89',
      epilogue: '顺着钉孔描完最后一笔，你想起了站名——那正是你十七岁那年路过却没下来的地方。' }
  ],

  achievements: [
    { id: 'ach_ticket', name: '三道钳印', desc: '你细看了那张被水洇开的硬纸票。', symbol: '▤', color: '#d9b884',
      unlock: { type: 'clue', id: 'ticket' } },
    { id: 'ach_clues',  name: '雾中巡台', desc: '走遍无名站台，记下了四处痕迹。', symbol: '◇', color: '#a9bec9',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_name',   name: '失落站名', desc: '抵达隐藏结局「想起」。', symbol: '◎', color: '#d49a89',
      unlock: { type: 'ending', id: 'end_name' } },
    { id: 'ach_signal', name: '绿灯半尺', desc: '抵达隐藏结局「举灯」。', symbol: '✦', color: '#94c4a8',
      unlock: { type: 'ending', id: 'end_signal' } },
    { id: 'ach_all',    name: '慢车全线', desc: '收集了《无名车站》的全部五个结局。', symbol: '⇢', color: '#f0e2c8',
      unlock: { type: 'memoryAll', ids: ['end_board', 'end_walk', 'end_bench', 'end_signal', 'end_name'] } }
  ],

  nights: [
    {
      id: 'station_night',
      order: 1,
      name: '雾夜 · 站台',
      desc: '绿皮车尾灯融进白雾之后，铁轨重新安静下来。',
      startNode: 'step_off',
      unlock: { type: 'always' },

      sceneTint: {
        step_off:    'radial-gradient(circle at 50% 35%, rgba(169,190,201,.16), transparent 65%)',
        sign_board:  'radial-gradient(circle at 50% 45%, rgba(217,184,132,.16), transparent 64%)',
        ticket_room: 'radial-gradient(circle at 40% 60%, rgba(180,166,212,.14), transparent 66%)',
        two_five:    'radial-gradient(circle at 50% 76%, rgba(217,184,132,.22), transparent 66%)'
      },

      decor: {
        step_off:   '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><line x1="12" y1="84" x2="88" y2="84"/><line x1="20" y1="78" x2="80" y2="78"/><line x1="50" y1="20" x2="50" y2="78"/></g>',
        sign_board: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><rect x="26" y="22" width="48" height="16"/><line x1="34" y1="38" x2="34" y2="84"/><line x1="66" y1="38" x2="66" y2="84"/></g>',
        two_five:   '<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><circle cx="50" cy="70" r="9"/><line x1="16" y1="84" x2="84" y2="84"/></g>'
      },

      hotspots: {
        step_off:    [{ x: '72%', y: '34%', text: '一盏老式钠灯在雾里晕开一小团橘黄。' }],
        sign_board:  [{ x: '48%', y: '28%', text: '铁皮边角生了锈，摸上去凉而粗糙。' }],
        ticket_room: [{ x: '36%', y: '62%', text: '木格窗里挂着一顶洗得发白的旧制服帽。' }]
      },

      nodes: {
        step_off: {
          clockTime: '01:38',
          text: [
            '你在广播含糊的电流声里惊醒，抓起提包挤下了车门。',
            '绿皮车厢只停了半分钟，气阀泄了一声长气，红尾灯便拖着雾色驶远了。',
            '站台上只有你一个人，碎石子在鞋底发出细碎的响。',
            { type: 'whisper', content: '你低头摸口袋，才发现这一站根本没报过名字。' }
          ],
          choices: [
            { text: '摊开手里的硬纸车票借灯光看', to: 'check_ticket', gainClue: 'ticket' },
            { text: '走到站台中央去看那块站牌', to: 'sign_board', gainMemory: 1 },
            { text: '先在长椅上坐下来喘口气', to: 'wood_bench' }
          ]
        },

        check_ticket: {
          clockTime: '01:41',
          gainMemory: 1,
          text: [
            '硬纸票的边角被雨气浸软，终点站名晕成一团淡青色的墨印。',
            '边缘整齐地咬着三道三角形的检票钳印。',
            { type: 'echo', content: '——「慢车沿途都是小站，睡过头也别慌。」', style: { preset: 'ticket-stamp' } },
            '<span class="hl">你这才想起，上车时自己其实只买到了「下一座有海的城」。</span>'
          ],
          choices: [
            { text: '抬头走向那块剥落的铁皮站牌', to: 'sign_board' },
            { text: '顺着亮灯的小门往候车室走', to: 'ticket_room', gainMemory: 1 }
          ]
        },

        wood_bench: {
          clockTime: '01:42',
          text: [
            '长椅漆成褪色的蓝绿，木条被夜露打得微潮。',
            '你把提包放在膝盖上，指尖无意摸到扶手内侧一行浅浅的刻字。',
            '俯下身凑近钠灯光，勉强认出七个字：下错站就歇一会儿。'
          ],
          choices: [
            { text: '把这句话记下来，起身去看看站牌', to: 'sign_board', gainClue: 'benchNote', gainBond: 1 },
            { text: '去小候车室找找时刻表', to: 'ticket_room' }
          ]
        },

        sign_board: {
          clockTime: '01:46',
          gainMemory: 2,
          text: [
            '白底铁皮站牌立在两根水泥柱之间，表层的蓝漆几乎整片起翘脱落。',
            '字迹已经看不出原来的笔画，只在铁皮中央留下五个锈迹斑斑的旧钉孔。',
            '下方原本印着前后站名与公里数，现在只剩一个模糊的「14」。',
            '<span class="hl">距离上一座大站十四公里，刚好够一段走神的时间。</span>'
          ],
          choices: [
            { text: '用指腹轻轻描过那五个钉孔的位置', to: 'trace_nails', gainClue: 'signNail', gainMemory: 1 },
            { text: '转向灯火微明的矮砖候车室', to: 'ticket_room' },
            { text: '沿着站台尽头走到扳道房边', to: 'signal_box' }
          ]
        },

        trace_nails: {
          clockTime: '01:49',
          gainMemory: 1,
          text: [
            '左边两个孔略高，右边三个孔围成一个舒展的偏旁。',
            '一阵潮润的草木风从铁轨对面吹过来，夹着极淡的芦苇味。',
            { type: 'whisper', content: '你好像很多年前坐过同一趟绿皮车，在车窗上哈过气。' }
          ],
          choices: [
            { text: '去候车室核对时刻表', to: 'ticket_room', gainMemory: 1 },
            { text: '去站台另一头看看绿灯', to: 'signal_box' }
          ]
        },

        ticket_room: {
          clockTime: '01:52',
          gainMemory: 1,
          text: [
            '候车室只有三排木椅，售票小窗半掩着，里面没人，台面上却摆着一只旧铝保温杯。',
            '杯盖半拧开，散出一点微弱的茉莉花茶味。',
            '墙上的玻璃框里贴着一张发黄的列车时刻表，大部分班次都用红笔画了横线。',
            { type: 'echo', content: '「下行慢车 02:05，本台临时停车一分钟。」', style: { preset: 'platform-lamp' } }
          ],
          choices: [
            { text: '把时刻表上的车次记进心里', to: 'read_schedule', gainClue: 'timetable' },
            { text: '摸一下窗台上那只微温的保温杯', to: 'touch_thermos', gainClue: 'thermos', gainBond: 1 },
            { text: '推开候车室后门看看站外的路', to: 'exit_gate' }
          ]
        },

        read_schedule: {
          clockTime: '01:55',
          gainMemory: 1,
          text: [
            '距离 02:05 只剩十分钟。',
            '如果错过了这一趟，下一班车要等到清晨六点四十分。',
            '<span class="hl">赶路的人总怕误点，可偶尔停在半途，夜色反而走得慢了。</span>'
          ],
          choices: [
            { text: '走回站台去看看那盏绿灯', to: 'signal_box' },
            { text: '留在站台等两点零五分的车灯', to: 'two_five' }
          ]
        },

        touch_thermos: {
          clockTime: '01:56',
          gainMemory: 1,
          text: [
            '杯壁还是温的，说明值夜班的人几分钟前才刚离开去巡道。',
            '窗台角上压着一张手绘的简易地图，标着出站后三百米有一家凌晨开门的早点铺。',
            '你没有动那杯茶，只把杯盖轻轻替他合严。'
          ],
          choices: [
            { text: '走去站台尽头的扳道房', to: 'signal_box', gainBond: 1 },
            { text: '走回站台迎着雾等车', to: 'two_five' }
          ]
        },

        signal_box: {
          clockTime: '01:58',
          gainMemory: 1,
          text: [
            '站台尽头的石阶上放着一盏绿罩煤油信号灯，火苗安静得像一粒青豆。',
            '远处的铁轨隐约传来极轻的嗡鸣，比风声低，比心跳稳。',
            '那是慢车穿过三公里外隧道时的回震。'
          ],
          choices: [
            { text: '提起那盏信号灯试了试重量', to: 'two_five', gainClue: 'lantern', gainBond: 1 },
            { text: '站在白线以内静静候车', to: 'two_five' }
          ]
        },

        exit_gate: {
          clockTime: '01:57',
          text: [
            '铁栅门没有上锁，门外是一条种着白杨的窄石板路，隐没在温和的雾气里。',
            '远方隐约有两三户窗子透着淡黄的微光。',
            { type: 'whisper', content: '只要再往前走三步，今晚就不再属于任何一张时刻表。' }
          ],
          choices: [
            { text: '先回头听一眼铁轨上的动静', to: 'two_five', gainMemory: 1 }
          ]
        },

        two_five: {
          clockTime: '02:04',
          gainMemory: 1,
          text: [
            '铁轨上的嗡鸣越来越清晰，雾墙深处先透出两团浑圆的暖白光柱。',
            '02:05 的下行慢车放慢了速度，轮毂摩擦钢轨发出悠长而克制的低吟。',
            '<span class="hl">车门马上就会在你面前滑开，停留整整六十秒。</span>',
            '提包还在你手里，雾也还没有散。'
          ],
          choices: [
            { text: '拎起提包，重新踏上慢车续程', to: 'end_board' },
            { text: '目送它开走，转身推开铁栅门走进小镇', to: 'end_walk' },
            { text: '回到蓝绿长椅坐下，安心歇到天亮', to: 'end_bench' },
            { text: '替巡道人把绿色信号灯稳稳举高半尺', to: 'end_signal', require: ['lantern', 'thermos'] },
            { text: '借车灯最后望一眼站牌的五个钉孔', to: 'end_name', require: ['signNail', 'ticket'], when: { memoryMin: 5 } }
          ]
        },

        end_board: {
          clockTime: '02:06',
          ending: 'end_board',
          text: [
            '你跨上铁阶梯，车厢里暖气微温，靠窗刚好空着半张软座。',
            '车门合拢，无名站台的钠灯很快缩成一点淡金，溶进身后的浓雾里。',
            '你把湿软的硬纸票夹进书页，睁着眼看窗外一点点退去的田野。',
            '<span class="hl">这一次你没有再睡过头，哪怕依然不知道刚才那一站叫什么。</span>'
          ]
        },

        end_walk: {
          clockTime: '02:06',
          ending: 'end_walk',
          text: [
            '你向缓缓驶过的车窗微微点头，随后转身推开了没上锁的铁栅门。',
            '白杨树叶落着细碎的雾水，石板路走起来比站台柔软。',
            '走到镇口的时候，第一家蒸笼刚刚掀盖，白烟和晨雾混在一起，分不出彼此。',
            '<span class="hl">有时候下错的那一站，才刚好留着一碗热汤。</span>'
          ]
        },

        end_bench: {
          clockTime: '02:06',
          ending: 'end_bench',
          text: [
            '你走回那张刻着字的蓝绿长椅，把外套严严实实搭在肩上。',
            '列车驶远之后，整个站台又安静得能听见雾水从铁棚檐滴落。',
            '你难得没有做梦，醒来时早晨的斜阳把两条铁轨照得发亮。',
            '<span class="hl">原来只要允许自己停下来一晚，赶不赶得上车都没那么紧要。</span>'
          ]
        },

        end_signal: {
          clockTime: '02:06',
          ending: 'end_signal',
          text: [
            '你提着那盏微温的绿罩信号灯站在黄线外，稳稳抬高半尺。',
            '慢车司机的剪影在驾驶室里朝你抬了抬手，拉响一声极短的温柔汽笛。',
            '片刻后，巡道的老值班员从雾那头小跑回来，朝你笑着道了一声谢。',
            '<span class="hl">在这个没有名字的深夜站台，你替陌生人守了一分钟的灯。</span>'
          ]
        },

        end_name: {
          clockTime: '02:06',
          ending: 'end_name',
          text: [
            '慢车头灯斜斜扫过铁皮站牌的一瞬，五个旧钉孔和剥落的漆痕忽然拼出了两个清晰的字。',
            '那是十七岁夏天你第一次离家坐绿皮车时，隔着车窗反复念过的小镇名。',
            '那年你以为自己以后还会回来，一晃便过去了十余年。',
            '<span class="hl">原来不是你坐错了车，是你在多年后终于替当年那个孩子下来看了一眼。</span>'
          ]
        }
      }
    }
  ]
};
