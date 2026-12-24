/* =========================================================
   《缺氧》· 故事文件（v2，加长版）
   ---------------------------------------------------------
   月面中继站，两个人，一瓶剩三分之一的氧气。
   「缺氧：你愿意为自己所爱的人，牺牲？」
   真正的题目不是这个。
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy6.js'] = {

  meta: {
    title: '缺氧',
    tagline: '月 面 · 第 七 次 呼 吸',
    subtitle: '你 一 直 以 为 是 你 在 给 她 氧 气',
    hint: '真 相 不 重 要 · 问 过 没 有 才 重 要',
    titleChars: ['缺', '氧']
  },

  defaultTheme: 'vacuum',

  /* v11.6 · 表：这一篇的氧气是真的在掉 */
  meter: { name: '氧气', unit: '%', start: 8.4, min: 0, max: 8.4, warnAt: 3.6, decay: 0.55 },

  /* v11.6 · 词条卡：正文里写 {{recycler}}，悬停浮一张小卡 */
  terms: {
    recycler: { name: '回收机', desc: '把呼出的空气重新变成能吸的。月面站只有一台，坏了就没了。' },
    ration:   { name: '配给',   desc: '公司按人按天发的氧气额度。标准 4.5 升；她领的是 3.2 升。' },
    airlock:  { name: '气闸',   desc: '两道门之间的一小格。进出月面都得经过它，等压要九十秒。' },
    vacuum:   { name: '真空暴露', desc: '没有气压。人不会立刻死，但先失去意识——大约十五秒。' }
  },

  styleTokens: {
    colors: {
      ox:   '#8fd0e0',
      warn: '#d08a7a',
      moon: '#cfd6e6',
      rust: '#c08a5a'
    },
    fonts: { mono: 'NG mono', kai: 'NG kai', hei: 'NG hei', song: 'NG song' },
    presets: {
      'alarm-read':  { animation: 'flicker', font: '$mono', color: '$warn', letterSpacing: '.16em', duration: 700 },
      'soft-breath': { animation: 'dissolve', font: '$kai', color: '$ox', letterSpacing: '.12em', duration: 1200 },
      'vacuum':      { animation: 'dissolve', color: '$moon', letterSpacing: '.3em', duration: 1600 },
      'warm-hand':   { animation: 'lantern', font: '$kai', color: '$rust', duration: 1300, glow: 'soft' }
    }
  },

  themes: {
    vacuum: {
      name: '真空',
      colors: {
        bg: '#05070c', ink: '#c6ccd8', inkDim: '#7a828f',
        accent: '#8fd0e0', accentDeep: '#4c7d8c', line: 'rgba(143,208,224,.14)'
      },
      titleGradient: ['#e8f4f8', '#8fd0e0', '#3d6470'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px', lineHeight: 2.05, letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 140, color: [200, 214, 230], speed: 0.12, shootingStars: false },
        fog: { enabled: true, animationDuration: 120, layers: [
          { x: '30%', y: '30%', color: 'rgba(90,120,150,.08)', size: '60%' }
        ] },
        vignette: { enabled: true, strength: 0.92 }
      }
    },
    cabin: {
      name: '舱内',
      colors: {
        bg: '#0a0907', ink: '#d6cdbe', inkDim: '#8a8073',
        accent: '#e0b070', accentDeep: '#8a6a44', line: 'rgba(224,176,112,.14)'
      },
      titleGradient: ['#f2e3c6', '#e0b070', '#8a6a44'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px', lineHeight: 2.05, letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: false, count: 0, color: [220, 200, 170], speed: 0, shootingStars: false },
        fog: { enabled: true, animationDuration: 90, layers: [
          { x: '50%', y: '80%', color: 'rgba(224,176,112,.10)', size: '55%' }
        ] },
        vignette: { enabled: true, strength: 0.78 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 58, punctDelay: 470, commaDelay: 250, paraDelay: 340, endStartDelay: 1400 },
    hotspotDuration: 3200,
    features: { clock: true, statsBar: true, hotspots: true, achievements: true, forget: true }
  },

  clues: {
    gauge:  { name: '氧气表', desc: '8.4%。针往下走，比平时快三倍。' },
    comm:   { name: '耳机',   desc: '全是电流。她在另一头，可你听不见。' },
    patch:  { name: '一块胶带', desc: '舱壁上那道缝，用胶带糊过。糊的人手很稳。' },
    spare:  { name: '备用瓶', desc: '三分之一。够一个人多二十分钟。' },
    breath: { name: '她的呼吸', desc: '插回线缆之后，耳机里全是你忘了听的声音。' },
    glove:  { name: '一只手套', desc: '她的。摘下来的时候，指尖还是热的。' },
    log:    { name: '配给记录', desc: '标准 4.5 升。她的是 3.2 升。三个月，每一天。' },
    forms:  { name: '一沓申请', desc: '「申请调低本人配额，理由：配偶肺活量偏大。」没有一张盖过章。' },
    record: { name: '检修记录', desc: '更换周期从 180 天改成了 360 天。签字的人不是你们。' },
    card:   { name: '一张存储卡', desc: '记录在里面。带下去，它就是证据；带不下去，它就是垃圾。' }
  },

  memories: [
    { id: 'end_share',  no: '01', name: '给 她',   symbol: '◐', color: '#8fd0e0',
      epilogue: '你把最后那点氧气接在她面罩上。她一直摇头。你按住她，像按住一个不肯睡觉的人。你做得很好。你只是到最后都没有问过她喘不喘。' },
    { id: 'end_keep',   no: '02', name: '活 下',   symbol: '△', color: '#a8a8b0',
      epilogue: '你戴上了。她看着你，眼睛很亮，像在替你高兴。后来你才想明白：她不是替你高兴，她是终于可以不用再省了。' },
    { id: 'end_both',   no: '03', name: '都 不 够', symbol: '×', color: '#c07878',
      epilogue: '两个人分一瓶三分之一的氧气。表走到零的时候，谁也没多说一句话。你把她的手握到凉。' },
    { id: 'end_quiet',  no: '04', name: '安 静',   symbol: '·', color: '#cfd6e6',
      epilogue: '你什么也没说。你只是坐下，握住她的手。警报响了很久，后来就不响了。你们之间最后一次对话，是没有对话。' },
    { id: 'end_letter', no: '05', name: '没 寄 出 去', symbol: '✎', color: '#d8c8a0',
      epilogue: '你把存储卡收进口袋，没有交上去。你搬回地面，给她写了三十七封信。一封也没有寄——她收不到了，你只是想写。' },
    { id: 'end_report', no: '06', name: '带 下 去', symbol: '⌘', color: '#9ac8e0',
      epilogue: '你把记录交了上去。公司赔了一笔钱，换了一批新的回收机。她在你内存里变成了一行日期。你活得很久，久到开始怀疑那天是不是自己记错了。' }
  ],

  achievements: [
    { id: 'ach_read',   name: '看 表',     desc: '你先看了氧气表。这是对的。', symbol: '◔', color: '#8fd0e0',
      unlock: { type: 'cluesCount', count: 5 } },
    { id: 'ach_log',    name: '三 点 二',  desc: '你翻到了那份配给记录。', symbol: '✎', color: '#e0b070',
      unlock: { type: 'clue', id: 'log' } },
    { id: 'ach_share',  name: '给 她',     desc: '你把最后那点氧气给了她。', symbol: '◐', color: '#8fd0e0',
      unlock: { type: 'ending', id: 'end_share' } },
    { id: 'ach_all',    name: '六 种 呼 吸', desc: '你把她留在了六种结局里。', symbol: '✦', color: '#cfd6e6',
      unlock: { type: 'memoryAll', ids: ['end_share', 'end_keep', 'end_both', 'end_quiet', 'end_letter', 'end_report'] } }
  ],

  nights: [
    {
      id: 'day7',
      order: 1,
      name: '第七次呼吸',
      desc: '警报响的时候，你正在数她的呼吸。',
      startNode: 'open',
      unlock: { type: 'always' },

      sceneTint: {
        open:      'radial-gradient(circle at 50% 30%,rgba(208,138,122,.18),transparent 62%)',
        table:     'radial-gradient(circle at 50% 42%,rgba(143,208,224,.14),transparent 64%)',
        her:       'radial-gradient(circle at 50% 52%,rgba(224,176,112,.14),transparent 66%)',
        recall1:   'radial-gradient(circle at 50% 58%,rgba(200,170,120,.10),transparent 70%)',
        end_quiet: 'radial-gradient(circle at 50% 60%,rgba(200,214,230,.10),transparent 70%)'
      },

      nodes: {

        /* ================= 一 · 警报 ================= */

        open: {
          text: [
            '警报是先从骨头里响起来的。',
            '然后才是耳朵。',
            '氧气 8.4%。舱里两个人。{{recycler}}昨天晚上就停了，你一直没去看它。',
            { type: 'whisper', content: '——她在另一头。', style: { preset: 'soft-breath', delay: 160 } },
            { type: 'whisper',
              content: '——这个点，月面上只有你们两个还醒着。',
              when: { hourIn: [[23, 4]] },
              style: { preset: 'vacuum' } }
          ],
          choices: [
            { text: '先看表', to: 'table' },
            { text: '先喊她', to: 'call' },
            { text: '先查舱壁', to: 'wall' }
          ]
        },

        table: {
          gainClue: 'gauge',
          text: [
            '针在红区里，像一只不肯停的手。',
            '你在心里算：两个人，二十分钟；一个人，四十分钟。',
            '<span class="hl hl-num">8.4%</span>。这个数字你后来记了很多年。',
            { type: 'echo', content: '——这不是一个能两个人一起用的数字。', style: { preset: 'alarm-read' } }
          ],
          choices: [
            { text: '去储物柜', to: 'locker' },
            { text: '回她那边', to: 'her' }
          ]
        },

        call: {
          gainClue: 'comm',
          text: [
            '你喊她的名字。',
            '耳机里只有电流，像有人在很远的地方搓一张纸。',
            '她没答。',
            '你想起今天早上她说耳机有杂音，你说「回来再弄」。'
          ],
          choices: [
            { text: '去修线缆', to: 'cable' },
            { text: '直接去她那', to: 'her' }
          ]
        },

        wall: {
          gainClue: 'patch',
          text: [
            '舱壁上有一道缝，用胶带糊过。',
            '一层压一层，边角都抹平了。',
            '这种糊法你见过——她贴窗玻璃上的裂缝，也是这么贴的。',
            '<span class="hl hl-soft">不是你糊的。</span>'
          ],
          choices: [
            { text: '回她那边', to: 'her' }
          ]
        },

        cable: {
          gainClue: 'breath',
          text: [
            '线缆松了。你把它插回去。',
            '耳机「咔」了一声。',
            '然后是她。她在呼吸。很轻，很慢，一下一下。',
            { type: 'whisper', content: '——你忘了自己有多久没听见这个声音。', style: { preset: 'soft-breath' } }
          ],
          choices: [
            { text: '去她那边', to: 'her' }
          ]
        },

        locker: {
          gainClue: 'spare',
          text: [
            '储物柜里只剩一个备用瓶。',
            '你摇了摇。里面有东西，不多。三分之一。',
            '够一个人多二十分钟。',
            '<span class="hl hl-cold">一个人。</span>'
          ],
          choices: [
            { text: '拿上它，去她那边', to: 'her' }
          ]
        },

        /* ================= 二 · 她 ================= */

        her: {
          gainClue: 'glove',
          text: [
            '她靠在{{airlock}}边，面罩上全是雾。',
            '看见你，她抬手，把你的手按在自己的面罩上。',
            '里面是热的。她摘下一只手套，塞进你手心。',
            { type: 'whisper', content: '——她一直在等你过来。', style: { preset: 'warm-hand' } }
          ],
          again: {
            2: [
              '她又靠在气闸边，面罩上全是雾。',
              '这一次你记得：她先看的是表，不是你的脸。',
              '（上次不是这样的。上次她先笑了一下。）'
            ]
          },
          choices: [
            { text: '把瓶子给她', to: 'share' },
            { text: '自己戴上', to: 'keep' },
            { text: '抱住她', to: 'hold' },
            { text: '问她手套为什么这么旧', to: 'ask_glove', ask: true },
            { text: '什么也不说，坐下', to: 'sit', silent: true }
          ]
        },

        /* ================= 三 · 三点二 ================= */

        ask_glove: {
          text: [
            '「手套怎么这么旧。」',
            '她愣了一下，说：「一直戴着。」',
            '你想起来了：三个月前配给处发新装备，她说她的还能用，把新的那副让给了你。'
          ],
          choices: [
            { text: '那就没多想', to: 'recall1' },
            { text: '忽然觉得不对', to: 'recall1' },
            { text: '问她为什么上来', to: 'why_up', ask: true }
          ]
        },

        recall1: {
          text: [
            '你忽然想起上个月的一个下午。',
            '她在水槽边洗东西，洗到一半停下来，扶着台面喘。',
            '你问她怎么了。她说：<span class="hl hl-soft">「水太凉。」</span>'
          ],
          choices: [
            { text: '当时你信了', to: 'recall_y', unasked: true },
            { text: '你当时没问', to: 'recall_n', unasked: true }
          ]
        },

        recall_y: {
          text: [
            '你信了。你还给她倒了杯热水。',
            '她喝了半杯，剩下半杯放在窗台上。',
            '那半杯一直放到凉。第二天你倒掉了。'
          ],
          choices: [
            { text: '去翻配给记录', to: 'drawer' }
          ]
        },

        recall_n: {
          text: [
            '你没问。你那天在赶一份报告。',
            '你把「她喘」这件事，排在了那份报告后面。',
            '<span class="hl hl-soft">报告交上去了，没有人看。</span>'
          ],
          choices: [
            { text: '去翻配给记录', to: 'drawer' }
          ]
        },

        drawer: {
          gainClue: 'log',
          text: [
            '配给记录在抽屉里，纸质的，公司还要求手签。',
            '每人每天 <span class="hl hl-num">4.5 升</span>，标准。',
            '她的是 <span class="hl hl-num">3.2 升</span>。',
            '三个月，每一天。'
          ],
          choices: [
            { text: '往下翻', to: 'forms' },
            { text: '合上抽屉', to: 'close_drawer' },
            { text: '拿去给她看', to: 'show_her' }
          ]
        },

        forms: {
          gainClue: 'forms',
          text: [
            '下面还有一沓申请。',
            '「申请调低本人配额。理由：配偶肺活量偏大。」',
            '字迹是她的。每一张都没盖章，每一张都没寄出去。',
            { type: 'echo', content: '——她替你申请过很多次，一次都没批。', style: { preset: 'alarm-read' } }
          ],
          choices: [
            { text: '回去找她', to: 'her2' }
          ]
        },

        close_drawer: {
          text: [
            '你合上抽屉。',
            '有些东西知道了，就再也放不回去。',
            '你在原地站了一会儿，听见自己的呼吸在面罩里回响。'
          ],
          choices: [
            { text: '回去找她', to: 'her2' }
          ]
        },

        show_her: {
          text: [
            '你把记录拿给她看。',
            '她看了很久。',
            '「你的肺比我的大。」她说。',
            '「这不公平。」你说。',
            '「本来就不公平。」她说，「从我们上来那天就是。」'
          ],
          choices: [
            { text: '问她为什么不说', to: 'why_silent', ask: true },
            { text: '把记录收起来', to: 'her2' }
          ]
        },

        why_silent: {
          text: [
            '「你为什么不跟我说。」',
            '她看着你，过了很久才开口。',
            '「因为你会不肯要。」',
            '<span class="hl hl-warm">「你这个人，一给你什么，你就要还。」</span>'
          ],
          choices: [
            { text: '抱住她', to: 'her2' }
          ]
        },

        /* ================= 四 · 检修 ================= */

        her2: {
          text: [
            '你回到她身边。',
            '表在往下掉，很稳，一格一格。',
            '她把手套又往你手里按了按，像在交代一件很小的事。'
          ],
          choices: [
            { text: '把瓶子给她', to: 'share' },
            { text: '自己戴上', to: 'keep' },
            { text: '抱住她', to: 'hold' },
            { text: '去查检修记录', to: 'maint', cost: 0.6 },
            { text: '数她的呼吸', to: 'count' },
            { text: '什么也不说，坐下', to: 'sit', silent: true }
          ]
        },

        maint: {
          gainClue: 'record',
          text: [
            '检修记录在终端里，加密等级不高。',
            '三个月前那一次，签字的人不是你，也不是她。',
            '回收机的更换周期被人从 <span class="hl hl-num">180 天</span> 改成了 <span class="hl hl-num">360 天</span>。',
            '改的人手很稳。'
          ],
          choices: [
            { text: '存下来', to: 'save_card' },
            { text: '删掉', to: 'del_record' },
            { text: '回去找她', to: 'her3' }
          ]
        },

        save_card: {
          gainClue: 'card',
          text: [
            '你把它存进随身的存储卡。',
            '这张卡能带下去。',
            '带下去之后会怎样，你还没有想。'
          ],
          choices: [
            { text: '回去找她', to: 'her3' }
          ]
        },

        del_record: {
          text: [
            '你按了删除。',
            '屏幕上问：确定吗。',
            '你按了确定。',
            '<span class="hl hl-soft">有些事，知道了也不能怎样。</span>'
          ],
          choices: [
            { text: '回去找她', to: 'her3' }
          ]
        },

        count: {
          text: [
            '你开始数她的呼吸。',
            '一分钟十二次。她平时是十六次。',
            '你数到第四十一次的时候，她睁开眼，看着你。',
            '「你在数什么。」',
            '「没什么。」'
          ],
          choices: [
            { text: '继续数', to: 'count2', cost: 0.3 },
            { text: '去查检修记录', to: 'maint' }
          ]
        },

        count2: {
          text: [
            '你继续数。',
            '数到一百的时候，你发现自己在跟着她的节奏呼吸。',
            '你吸，她吸。你停，她停。',
            '<span class="hl hl-fade">你们共用同一口空气，已经很久了。</span>'
          ],
          choices: [
            { text: '回到她身边', to: 'her3' },
            { text: '去翻手册', to: 'vacuum_fact', cost: 0.4 }
          ]
        },

        /* ---------- 为什么上来 ---------- */

        why_up: {
          text: [
            '「你为什么上来。」',
            '她想了想，说：「因为下面更闷。」',
            '「下面空气好得很。」',
            '「空气好，人也多。」她说，「楼道里全是别人的声音。」'
          ],
          choices: [
            { text: '那你也怕吵？', to: 'window', ask: true }
          ]
        },

        window: {
          text: [
            '「那你也怕吵？」',
            '她没有立刻回答。',
            '她抬起手，指了指那扇观察窗。',
            '「刚上来那阵，我每天夜里都站在这儿。」',
            '「看什么？」',
            '<span class="hl hl-soft">「看地球。」她说。</span>',
            '你知道那扇窗朝外。从这里看不见地球。'
          ],
          choices: [
            { text: '不拆穿她', to: 'arrival_back' }
          ]
        },

        arrival_back: {
          text: [
            '你没有拆穿她。',
            '后来你才明白：她不是在看地球。',
            '她是在看一块有颜色的东西，好让自己记得，人是从有颜色的地方来的。'
          ],
          choices: [
            { text: '回去找她', to: 'her2' }
          ]
        },

        vacuum_fact: {
          text: [
            '手册上有一页，写着真空暴露的后果。',
            '<span class="hl hl-num">意识清醒约十五秒</span>。',
            '十五秒。',
            '你忽然明白，她刚才为什么说得那么快。',
            { type: 'echo', content: '——她一直在赶时间。你不知道她在赶什么。', style: { preset: 'alarm-read' } }
          ],
          choices: [
            { text: '回到她身边', to: 'her3' }
          ]
        },

        /* ================= 五 · 决定 ================= */

        her3: {
          text: [
            '表还剩 <span class="hl hl-num">4.1%</span>。',
            '她把额头抵在你的面罩上。',
            '隔着两层玻璃，你听见她说了三个字。听不清是什么。',
            { type: 'whisper', content: '——你没有问是哪三个字。', style: { preset: 'vacuum' } }
          ],
          choices: [
            { text: '把瓶子给她', to: 'share' },
            { text: '自己戴上', to: 'keep' },
            { text: '抱住她', to: 'hold' },
            { text: '把存储卡给她看', to: 'show_card', cost: 0.5 },
            { text: '什么也不说，坐下', to: 'sit', silent: true }
          ]
        },

        show_card: {
          text: [
            '你把存储卡递给她。',
            '她看了一眼，又推回来。',
            '「别带这个下去。」',
            '「为什么。」',
            '「带这个下去，你会一辈子想着，是我们对不起它。」',
            '「是我们？」',
            '她没有回答。'
          ],
          choices: [
            { text: '收起来', to: 'end_letter' },
            { text: '还是带下去', to: 'end_report' }
          ]
        },

        /* ================= 六 · 走法 ================= */

        share: {
          text: [
            '你把备用瓶接在她的面罩上。',
            '「咔」的一声，很轻。',
            '她愣住了，然后开始摇头，伸手要摘。',
            { type: 'echo', content: '——[[spare]]只有三分之一。她比你先算出来。', style: { preset: 'alarm-read' } }
          ],
          choices: [
            { text: '按住她的手', to: 'press' },
            { text: '让她摘', to: 'take' }
          ]
        },

        press: {
          text: [
            '你按住她的手。',
            '她的手很冷。你想起她塞给你的那只手套，还在你口袋里。',
            '<span class="hl hl-warm">「别动。」你说。</span>',
            '她没有动。',
            '她只是看着你，眼睛里有一种你看不懂的东西。'
          ],
          choices: [
            { text: '抱住她', to: 'hold' }
          ]
        },

        take: {
          text: [
            '她摘下了你的面罩。',
            '动作很稳，像做过很多次。',
            '然后她把自己的按上来。'
          ],
          choices: [
            { text: '接受', to: 'end_share' },
            { text: '推开她', to: 'end_both' }
          ]
        },

        keep: {
          ending: 'end_keep',
          text: [
            '你戴上了。',
            '氧气涌进来，凉的，甜的。你吸了很大一口。',
            '她靠着舱门，看着你，眼睛很亮。',
            '<span class="hl hl-soft">她好像松了一口气。</span>',
            { type: 'whisper', content: '——她一直在担心你不肯戴。', style: { preset: 'warm-hand' } }
          ]
        },

        hold: {
          text: [
            '你抱住她。',
            '两个面罩撞在一起，又错开。',
            '你听见她的呼吸，一下，一下，隔着两层玻璃。',
            '警报还在响。表在你背后，一直在往下走。'
          ],
          choices: [
            { text: '看表', to: 'end_both' },
            { text: '闭上眼', to: 'end_quiet' },
            { text: '说一句话', to: 'say' }
          ]
        },

        say: {
          text: [
            '你说了句话。',
            '隔着面罩，她听不见。',
            '但她点了点头，像听见了。',
            { type: 'echo', content: '——你后来一直不确定，那句话到底是什么。', style: { preset: 'vacuum' } }
          ],
          choices: [
            { text: '闭上眼', to: 'end_quiet' }
          ]
        },

        sit: {
          text: [
            '你什么也没说。',
            '你把备用瓶放在你们中间的地板上。',
            '然后坐下，握住她的手。',
            '警报响得很规律，像有人在数数。',
            { type: 'whisper', content: '——这可能是你这辈子做过最诚实的一件事。', style: { preset: 'soft-breath' } }
          ],
          choices: [
            { text: '就这样坐着', to: 'end_quiet' }
          ]
        },

        /* ================= 七 · 结局 ================= */

        end_share: {
          ending: 'end_share',
          carry: { id: 'mem_glove', name: '一只手套', from: '缺氧' },
          text: [
            '面罩按上来的时候，你看见她的睫毛。',
            '氧气是凉的。她的手指是热的。',
            '<span class="hl hl-warm">你想：这样也挺好。</span>',
            '表走到零。',
            { type: 'echo', content: '——你把最后一口留给了她。她没有说谢谢。她从来说不出口。', style: { preset: 'soft-breath' } }
          ]
        },

        end_both: {
          ending: 'end_both',
          carry: { id: 'mem_gauge', name: '一只停在零的表', from: '缺氧' },
          text: [
            '两个人分一瓶三分之一的氧气。',
            '表走到零的时候，谁也没多说一句话。',
            '你记得最后是她的手先凉下来的。',
            '你也记得，她到最后都没有松开。'
          ]
        },

        end_quiet: {
          ending: 'end_quiet',
          carry: { id: 'mem_glove', name: '一只手套', from: '缺氧' },
          text: [
            '你闭上了眼。',
            '警报响了很久。',
            '后来就不响了。',
            '<span class="hl hl-fade">月面上很安静。安静得像从来没有过人。</span>',
            '你们最后一次说话，是三个月前一个下午。她说水太凉。'
          ]
        },

        end_letter: {
          ending: 'end_letter',
          carry: { id: 'mem_card', name: '一张存储卡', from: '缺氧' },
          text: [
            '你把卡收进口袋。',
            '救援队在第六天到。你活着。',
            '你搬回地面，找了一份和天空没关系的工作。',
            '你开始给她写信。第一封写了两页，最后一封只写了一句：',
            '<span class="hl hl-warm">「那天水是不是真的很凉。」</span>',
            '三十七封，一封也没寄。'
          ]
        },

        end_report: {
          ending: 'end_report',
          carry: { id: 'mem_record', name: '一份检修记录', from: '缺氧' },
          text: [
            '你带着卡下去了。',
            '听证会开了两次。公司赔了一笔钱，换了一批新的回收机。',
            '新闻里管这叫「一起设备事故」。',
            '没有人提配额，没有人提 <span class="hl hl-num">3.2 升</span>。',
            '你在材料上见过她的名字一次，印在一张表上，后面跟着一个日期。'
          ]
        }
      }
    }
  ]
};
