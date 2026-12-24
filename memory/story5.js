/* =========================================================
   《少了一样》· 故事文件
   story5.js —— 23:23，一间锁着的屋子，东西一样一样地少
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story5.js'] = {

  /* ===== 基础信息 ===== */
  meta: {
    title: '少了一样',
    tagline: '那一夜 · 靛',
    subtitle: '我 送 他 的 都 是 好 的',
    hint: '你 记 得 太 清 楚 了',
    titleChars: ['少', '了']
  },

  defaultTheme: 'indigo',

  /* ===== 主题库 ===== */
  themes: {

    /* 靛 · 默认 */
    indigo: {
      name: '靛',
      colors: {
        bg:          '#07070e',
        ink:         '#ccc7de',
        inkDim:      '#6d6883',
        accent:      '#b3a6f2',
        accentDeep:  '#6f5fb0',
        line:        'rgba(179,166,242,.13)'
      },
      titleGradient: ['#e4deff', '#b3a6f2', '#6f5fb0'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: {
          enabled: true,
          count: 130,
          color: [202, 198, 240],
          speed: 0.7,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 70,
          layers: [
            { x: '26%', y: '24%', color: 'rgba(90,80,160,.13)',  size: '46%' },
            { x: '74%', y: '72%', color: 'rgba(120,90,180,.10)', size: '52%' }
          ]
        },
        vignette: { enabled: true, strength: 0.86 }
      }
    },

    /* 灰 · 关灯以后 */
    ash: {
      name: '灰',
      colors: {
        bg:          '#08090b',
        ink:         '#c7c7c5',
        inkDim:      '#6a6b6e',
        accent:      '#b8c2cc',
        accentDeep:  '#7d8792',
        line:        'rgba(184,194,204,.14)'
      },
      titleGradient: ['#e6e9ec', '#b8c2cc', '#7d8792'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: false, count: 0, color: [200, 204, 208], speed: 0.3, shootingStars: false },
        fog: {
          enabled: true,
          animationDuration: 110,
          layers: [
            { x: '30%', y: '30%', color: 'rgba(140,146,156,.10)', size: '50%' },
            { x: '70%', y: '74%', color: 'rgba(100,106,116,.09)', size: '54%' }
          ]
        },
        vignette: { enabled: true, strength: 0.9 }
      }
    },

    /* 晨 · 天亮前后 */
    dawn: {
      name: '晨',
      colors: {
        bg:          '#0b0906',
        ink:         '#e0d4c4',
        inkDim:      '#7e7466',
        accent:      '#e0b878',
        accentDeep:  '#a07840',
        line:        'rgba(224,184,120,.15)'
      },
      titleGradient: ['#f6e2c0', '#e0b878', '#a07840'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 70, color: [240, 210, 170], speed: 0.4, shootingStars: false },
        fog: {
          enabled: true,
          animationDuration: 90,
          layers: [
            { x: '34%', y: '30%', color: 'rgba(180,120,60,.11)', size: '52%' },
            { x: '70%', y: '80%', color: 'rgba(120,80,40,.09)',  size: '56%' }
          ]
        },
        vignette: { enabled: true, strength: 0.84 }
      }
    }
  },

  /* ===== 设置：从 23:23 开始 ===== */
  settings: {
    typewriter: { baseDelay: 52, punctDelay: 400, commaDelay: 210, paraDelay: 300, endStartDelay: 1500 },
    hotspotDuration: 3600,
    features: { clock: true, clockTime: '23:23', statsBar: true, hotspots: true, achievements: true }
  },

  /* ===== 线索 ===== */
  clues: {
    wash:   { name: '洗面奶',     desc: '早上还在行李箱上面。晚上就没了。' },
    staple: { name: '订书钉',     desc: '刚放在桌角。回头看，桌角是空的。' },
    lock:   { name: '锁着的门',   desc: '钥匙在你兜里。这屋里一直只有你一个人。' },
    goods:  { name: '印歪的谷子', desc: '《魔女之旅》的。边线是斜的，出厂就这样。' },
    gift:   { name: '没有下次',   desc: '「下次给你找个好的。」——没有下次了。' }
  },

  /* ===== 结局 ===== */
  memories: [
    { id: 'end_omen',   no: '01', name: '就信了', symbol: '☾', color: '#d8a0c8',
      epilogue: '你当它是预兆。这样，好像就没那么像失去。' },

    { id: 'end_call',   no: '02', name: '他接了', symbol: '☎', color: '#d8b98c',
      epilogue: '他接了。你们一共说了四句话。' },

    { id: 'end_keep',   no: '03', name: '留着', symbol: '✦', color: '#a8c8a0',
      epilogue: '你没有扔，也没有收起来。你只是让它一直待在那儿。' },

    { id: 'end_tell',   no: '04', name: '说出来', symbol: '❞', color: '#9fd8c0',
      epilogue: '你只说了半句。好在有人接住了。' },

    { id: 'end_search', no: '05', name: '一直找', symbol: '×', color: '#8a94a8',
      epilogue: '你找了一整夜。天亮的时候，连自己在找什么都忘了。' },

    { id: 'end_dawn',   no: '06', name: '天亮', symbol: '◔', color: '#e8c890',
      epilogue: '天亮了。房间空了一点，也整齐了一点。' }
  ],

  /* ===== 成就 ===== */
  achievements: [
    { id: 'ach_lock',   name: '锁着',     desc: '你确认过，门一直是锁着的。', symbol: '⌂', color: '#b8c2cc',
      unlock: { type: 'flag', flag: 'checkedLock' } },

    { id: 'ach_staple', name: '订书钉',   desc: '你把它放在了桌角。', symbol: '⌗', color: '#d8c8a0',
      unlock: { type: 'flag', flag: 'foundStaple' } },

    { id: 'ach_goods',  name: '印歪的',   desc: '你把它举到了灯下。', symbol: '▨', color: '#a9c8e0',
      unlock: { type: 'flag', flag: 'sawGoods' } },

    { id: 'ach_seen',   name: '看得见',   desc: '这一夜，你看见了五样东西。', symbol: '✦', color: '#e0cfa0',
      unlock: { type: 'cluesCount', count: 5 } },

    { id: 'ach_call',   name: '打通了',   desc: '他接了。说了四句话。', symbol: '☎', color: '#d8b0c8',
      unlock: { type: 'ending', id: 'end_call' } },

    { id: 'ach_all',    name: '走完了',   desc: '这一夜所有的收场，你都走过了。', symbol: '◇', color: '#f0d8a0',
      unlock: { type: 'memoryAll', ids: [
        'end_omen', 'end_call', 'end_keep', 'end_tell', 'end_search', 'end_dawn'
      ] } }
  ],

  /* ===== 那一夜 ===== */
  nights: [{
    id: 'missing',
    order: 1,
    name: '那一夜 · 靛',
    desc: '你在收行李。你只想早点弄完去睡。',
    startNode: 'room',
    unlock: { type: 'always' },

    sceneTint: {
      room:     'radial-gradient(circle at 50% 40%,rgba(90,80,180,.11),transparent 62%)',
      cabinet:  'radial-gradient(circle at 50% 38%,rgba(110,90,190,.13),transparent 60%)',
      tilt:     'radial-gradient(circle at 50% 46%,rgba(150,110,220,.17),transparent 60%)',
      recall:   'radial-gradient(circle at 50% 44%,rgba(100,70,180,.16),transparent 60%)',
      dread:    'radial-gradient(circle at 50% 42%,rgba(70,50,140,.19),transparent 60%)',
      call:     'radial-gradient(circle at 50% 46%,rgba(120,100,180,.15),transparent 62%)',
      end_dawn: 'radial-gradient(circle at 50% 40%,rgba(220,170,110,.15),transparent 66%)'
    },

    decor: {
      room: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="30" y="30" width="40" height="52" rx="2" opacity=".8"/>
          <line x1="30" y1="46" x2="70" y2="46" opacity=".5"/>
          <line x1="30" y1="62" x2="70" y2="62" opacity=".5"/>
          <line x1="38" y1="82" x2="38" y2="88" opacity=".5"/>
          <line x1="62" y1="82" x2="62" y2="88" opacity=".5"/>
          <rect x="16" y="66" width="16" height="12" rx="2" opacity=".6"/>
        </g>`,
      cabinet: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="28" y="20" width="44" height="60" rx="2" opacity=".8"/>
          <line x1="28" y1="40" x2="72" y2="40" opacity=".5"/>
          <line x1="28" y1="60" x2="72" y2="60" opacity=".5"/>
          <rect x="40" y="46" width="18" height="11" rx="1" opacity=".7"/>
        </g>`,
      tilt: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="34" y="40" width="34" height="26" rx="2" opacity=".8"/>
          <rect x="38" y="44" width="26" height="16" rx="1" opacity=".5"/>
          <line x1="41" y1="58" x2="61" y2="47" opacity=".95"/>
          <circle cx="50" cy="32" r="5" opacity=".55"/>
        </g>`,
      call: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="42" y="30" width="16" height="42" rx="3" opacity=".8"/>
          <line x1="46" y1="36" x2="54" y2="36" opacity=".5"/>
          <line x1="46" y1="42" x2="54" y2="42" opacity=".5"/>
          <circle cx="50" cy="64" r="1.6" fill="currentColor" opacity=".6"/>
          <path d="M22 30 A32 32 0 0 1 78 30" opacity=".28"/>
          <path d="M14 20 A44 44 0 0 1 86 20" opacity=".14"/>
        </g>`
    },

    hotspots: {
      room: [
        { x: '50%', y: '72%', text: '行李箱上面是空的。' }
      ],
      bag: [
        { x: '42%', y: '66%', text: '书包夹层里掉出来的几颗订书钉。' }
      ],
      cabinet: [
        { x: '64%', y: '44%', text: '最里面的盒子，压在旧毛衣下面。' }
      ],
      tilt: [
        { x: '52%', y: '52%', text: '灯下那条边线，是斜的。' }
      ]
    },

    nodes: {

      /* ---------- 收拾 ---------- */

      room: {
        clockTime: '23:23',
        text: [
          '23:23。',
          '你在收东西。书包、柜子、行李箱，三样一起收。',
          '你想早点弄完，早点睡。',
          '<span class="hl hl-soft">洗面奶不见了。</span>',
          '早上它还在，就搁在行李箱上面，盖子朝里——你怕它挤漏了。',
          { type: 'whisper', content: '——「发现一个奇怪的事情喵。」你发给了朋友。' },
          '其实你不觉得奇怪。你只是想找个人，说句话。'
        ],
        choices: [
          { text: '翻行李箱',   to: 'wash' },
          { text: '收书包',     to: 'bag' },
          { text: '看门口',     to: 'lock' }
        ]
      },

      wash: {
        gainClue: 'wash', gainMemory: 1,
        text: [
          '行李箱上面是空的。',
          '你把箱子倒扣过来，倒出衣服、袜子、充电线。没有。',
          '你蹲在那儿想了半天。',
          '你不是丢三落四的人。尤其这一样，你从来没丢过。'
        ],
        choices: [
          { text: '收书包',     to: 'bag' },
          { text: '看门口',     to: 'lock' },
          { text: '去开柜子',   to: 'cabinet' }
        ]
      },

      lock: {
        setFlag: 'checkedLock', gainClue: 'lock', gainMemory: 1,
        text: [
          '你去看门。',
          '锁着。你出门的时候锁的，钥匙一直在你兜里。',
          '窗户也关着，插销是好的。',
          '<span class="hl hl-soft">这屋里一直只有你一个人。</span>',
          '所以你有点想不通——东西是自己走的吗。'
        ],
        choices: [
          { text: '翻行李箱',   to: 'wash' },
          { text: '收书包',     to: 'bag' },
          { text: '去开柜子',   to: 'cabinet' }
        ]
      },

      bag: {
        setFlag: 'foundStaple', gainClue: 'staple', gainMemory: 1,
        text: [
          '你把书包倒过来抖了抖。',
          '课本、笔袋、几颗订书钉，落在床上。',
          '你把订书钉一颗一颗捡出来，放到桌角，摆成一小堆。',
          '你怕待会儿又找不着。',
          { type: 'echo', content: '你已经防着这间屋子了。' }
        ],
        choices: [
          { text: '回头看桌角',   to: 'table' },
          { text: '去开柜子',     to: 'cabinet' }
        ]
      },

      table: {
        gainMemory: 1,
        text: [
          '你回头的时候，桌角是空的。',
          '订书钉没了。就几颗，一颗都没剩。',
          '<span class="hl hl-fade">桌面干干净净，像从来没放过东西。</span>',
          '你把手放上去，摸了一遍。'
        ],
        choices: [
          { text: '去开柜子',   to: 'cabinet' }
        ]
      },

      cabinet: {
        gainClue: 'goods', gainMemory: 1,
        text: [
          '你蹲下去开柜子。',
          '旧毛衣、空瓶子、一堆再也用不上的东西。',
          '手伸到最里面，碰到一个盒子。四四方方，硬的。',
          '你把它抽出来。',
          '是他送的。'
        ],
        choices: [
          { text: '打开盒子',               to: 'open' },
          { text: '先在地板上坐一会儿',     to: 'sit' },
          { text: '放回柜子里',             to: 'put_back' }
        ]
      },

      sit: {
        gainMemory: 1,
        text: [
          '你在地板上坐下来，把盒子放在腿上。',
          '你没有打开。',
          '楼上有人走过去，脚步声一路响到走廊尽头。',
          '然后很静。'
        ],
        choices: [
          { text: '还是把盒子打开',   to: 'open' },
          { text: '今晚先算了',       to: 'end_dawn' }
        ]
      },

      put_back: {
        text: [
          '你把它塞回最里面，用旧毛衣压住。',
          '你不知道自己在躲什么。',
          '其实你知道。'
        ],
        choices: [
          { text: '又把它抽出来',   to: 'open' },
          { text: '关上柜门',       to: 'end_dawn' }
        ]
      },

      /* ---------- 谷子 ---------- */

      open: {
        clockTime: '23:24',
        setFlag: 'sawGoods', gainMemory: 1,
        text: [
          '你打开盒子。',
          '一枚徽章。亚克力的，反着光。',
          '《魔女之旅》。伊蕾娜，斜戴着那顶黑帽子。',
          '<span class="hl hl-warm">这是他挑的。</span>',
          '你一眼就认得。'
        ],
        choices: [
          { text: '举到灯下看看',           to: 'tilt' },
          { text: '想起他递给你的那天',     to: 'recall' }
        ]
      },

      tilt: {
        gainMemory: 2,
        text: [
          '你把它举到台灯底下。',
          '光从背面透过来。',
          '<span class="hl hl-soft">印歪了。</span>',
          '人物的边线是斜的，整张画往左偏了一点点。',
          '不是压的，不是蹭的。是印的时候，就已经这样了。'
        ],
        choices: [
          { text: '想起他递给你的那天',     to: 'recall' },
          { text: '把盒盖扣上',             to: 'close' }
        ]
      },

      close: {
        text: [
          '你合上盒子。',
          '过了一会儿，你又打开。',
          '你自己也不知道为什么。'
        ],
        choices: [
          { text: '再看他一眼',           to: 'recall' },
          { text: '就放着吧，去睡',       to: 'end_dawn' }
        ]
      },

      recall: {
        clockTime: '23:25',
        gainClue: 'gift', gainMemory: 2,
        text: [
          '想起来了。',
          '这是最后一次。',
          '那天他把徽章递给你，说：这次挑得急，下次给你找个好的。',
          '后来——就没有下次了。',
          '你站在那儿，忽然想起另一件事。',
          '你送他的那些，你每一件都翻来覆去看过好几遍。',
          { type: 'whisper', content: '——你给他的，都是好的。' },
          '<span class="hl hl-shatter">可他给你的最后一件，是歪的。</span>'
        ],
        choices: [
          { text: '有个念头冒上来',   to: 'dread' }
        ]
      },

      dread: {
        setFlag: 'considerOmen', gainMemory: 1,
        text: [
          '一个念头冒出来。很傻，你不想信。',
          '如果它那时候就印歪了——',
          '是不是后面那些事，早就有预兆了。',
          '是不是它一直就是歪的，只是你当时没看。',
          '<span class="hl hl-shatter">你不想承认，你有点怕了。</span>'
        ],
        choices: [
          { text: '就当它是预兆',           to: 'end_omen' },
          { text: '打给他',                 to: 'call' },
          { text: '一直找下去',             to: 'end_search' },
          { text: '先放一放',               to: 'put_away' }
        ]
      },

      put_away: {
        gainMemory: 1,
        text: [
          '你把盒子扣上，放到桌上。',
          '你没有扔，也没有收起来。',
          '它就那么放着了。',
          '你坐着，忘了关灯。'
        ],
        choices: [
          { text: '就留着吧',           to: 'end_keep' },
          { text: '说给谁听',           to: 'end_tell', require: ['gift'] },
          { text: '关了灯睡',           to: 'end_dawn' }
        ]
      },

      /* ---------- 打个电话 ---------- */

      call: {
        clockTime: '23:26',
        gainMemory: 1,
        text: [
          '你摸出手机。',
          '和他的上一次通话，停在三个月前。',
          '你翻到他的名字。拇指停在上面。',
          { type: 'whisper', content: '——屏幕的光，把你半张脸照亮。' }
        ],
        choices: [
          { text: '拨出去',               to: 'call_ring' },
          { text: '把手机扣在桌上',       to: 'put_phone' }
        ]
      },

      call_ring: {
        gainMemory: 1,
        text: [
          '你拨了出去。',
          '一声。',
          '两声。',
          '你听着，忽然希望他别接。'
        ],
        choices: [
          { text: '握着听',       to: 'end_call' },
          { text: '挂掉',         to: 'call_hang' }
        ]
      },

      call_hang: {
        gainMemory: 1,
        text: [
          '你挂了。',
          '屏幕暗下去。你看见黑屏里自己的脸。',
          '有点难看。'
        ],
        choices: [
          { text: '收起来，睡',         to: 'end_dawn' },
          { text: '还是没舍得扔它',     to: 'end_keep' }
        ]
      },

      put_phone: {
        text: [
          '你把手机扣在桌上。',
          '你没有拨。你也没有删。',
          '你只是把它，又塞回了口袋。'
        ],
        choices: [
          { text: '关灯睡',                 to: 'end_dawn' },
          { text: '还是想跟谁说一声',       to: 'end_tell', require: ['gift'] }
        ]
      },

      /* ---------- 结局 ---------- */

      end_omen: {
        ending: 'end_omen',
        text: [
          '你决定信它。',
          '就当从那天起，答案就已经定了。',
          '你把徽章放回盒子，扣好。',
          '盒子很轻，轻得不像装过什么东西。',
          '<span class="hl hl-soft">那你就当，早就结束了。</span>'
        ]
      },

      end_call: {
        ending: 'end_call',
        text: [
          '响到第二声，他接了。',
          '「喂？」',
          '<span class="hl hl-soft">你张了张嘴，发现自己没有话要说。</span>',
          '「……没事，」你说，「手滑了。」',
          '「哦。」他说，「那你早点睡。」',
          '「嗯。」',
          { type: 'echo', content: '他接了。你们一共说了四句话。' }
        ]
      },

      end_keep: {
        ending: 'end_keep',
        text: [
          '你没有扔它。',
          '你把它放回盒子，摆在桌上，就这么摆着。',
          '本来就歪的，可它一直在那儿。',
          '你关了灯。',
          '黑暗里，你还知道它大概在哪个方向。',
          '<span class="hl hl-fade">你没有等谁。你只是没把它收起来。</span>'
        ]
      },

      end_tell: {
        ending: 'end_tell',
        text: [
          '你打了好长一段字。',
          '看着，又一个字一个字删掉。',
          '最后只发出去一句：',
          '「没事，就是有点想他。」',
          '朋友很快回：',
          '<span class="hl hl-warm">「抱着你。」</span>',
          { type: 'echo', content: '你说出来了。只说了一句。也够了。' }
        ]
      },

      end_search: {
        ending: 'end_search',
        text: [
          '你把房间翻了一遍。床底、柜顶、抽屉、垃圾袋。',
          '每翻一样，就少一样。',
          '到后半夜，你站在房间中间。',
          '你想不起来，自己本来在找什么了。',
          '<span class="hl hl-fade">你连自己在找什么，都忘了。</span>',
          '可能是洗面奶。可能不是。'
        ]
      },

      end_dawn: {
        ending: 'end_dawn',
        text: [
          '你没有再去碰那个盒子。',
          '你把东西收完，坐回床上。',
          '一直坐到窗帘开始发白。',
          '房间里比昨天空了一点，也比昨天整齐。',
          '你拉开窗帘。',
          '<span class="hl hl-soft">今天和昨天，也没什么不一样。</span>'
        ]
      }

    }
  }]
};