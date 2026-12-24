/* =========================================================
   《被遗忘的世界》· 故事文件
   story4.js —— 没人再记得的东西，都堆在这里
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story4.js'] = {

  /* ===== 基础信息 ===== */
  meta: {
    title: '被遗忘的世界',
    tagline: '第零夜 · 灰白',
    subtitle: '这 里 只 放 没 人 再 记 得 的 东 西',
    hint: '你 也 不 记 得 自 己 是 怎 么 来 的',
    titleChars: ['遗', '忘']
  },

  defaultTheme: 'ash',

  /* ===== 主题：灰白，无星，只有雾 ===== */
  themes: {
    ash: {
      name: '灰白',
      colors: {
        bg:          '#08090b',
        ink:         '#c6c6c4',
        inkDim:      '#6a6b6e',
        accent:      '#b8c2cc',
        accentDeep:  '#7d8792',
        line:        'rgba(184,194,204,.14)'
      },
      titleGradient: ['#e6e9ec', '#b8c2cc', '#7d8792'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: false, count: 0, color: [220, 224, 228], speed: 0.3, shootingStars: false },
        fog: {
          enabled: true,
          animationDuration: 110,
          layers: [
            { x: '22%', y: '28%', color: 'rgba(150,158,168,.10)', size: '55%' },
            { x: '72%', y: '62%', color: 'rgba(110,118,128,.09)', size: '48%' }
          ]
        },
        vignette: { enabled: true, strength: 0.88 }
      }
    }
  },

  /* ===== 设置：没有时间感，所以不开时钟 ===== */
  settings: {
    typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
    hotspotDuration: 3600,
    features: { clock: false, statsBar: true, hotspots: true, achievements: true }
  },

  /* ===== 线索：都是人们丢下的东西 ===== */
  clues: {
    ticket:  { name: '半张车票',   desc: '终点站那一栏，正好从折痕上撕掉了。' },
    whistle: { name: '一只哨子',   desc: '吹不响。里面塞着东西。' },
    note:    { name: '自己的字条', desc: '「如果忘了，就看这张。」' },
    photo:   { name: '一张合影',   desc: '右半边被水浸糊了。' }
  },

  /* ===== 结局 ===== */
  memories: [
    { id: 'end_forgotten', no: '01', name: '走进灰里', symbol: '◇', color: '#7d8390',
      epilogue: '没有人来找你。这一次，也没有人知道该去哪儿找你。' },

    { id: 'end_ash', no: '02', name: '一会儿再说', symbol: '▤', color: '#a8a29a',
      epilogue: '你没有做错什么。你只是没有做任何事。' },

    { id: 'end_recall', no: '03', name: '自己念出来', symbol: '✦', color: '#cbd0e8',
      epilogue: '你记住了自己的名字。至少今天记住了。' },

    { id: 'end_keep', no: '04', name: '有人报你的名字', symbol: '⌂', color: '#d8b98c',
      epilogue: '有人把你报了上去。说得颠三倒四，但是很认真。' }
  ],

  /* ===== 成就 ===== */
  achievements: [
    { id: 'ach_ticket', name: '半张票', desc: '终点站被人撕掉了。', symbol: '▤', color: '#b8c2cc',
      unlock: { type: 'flag', flag: 'ticketTaken' } },

    { id: 'ach_name', name: '出声', desc: '你试着念了一遍。', symbol: '✎', color: '#d8c4a0',
      unlock: { type: 'flag', flag: 'saidName' } },

    { id: 'ach_count', name: '四十七', desc: '你数到两位数以上。', symbol: '◦', color: '#9fc2b8',
      unlock: { type: 'flag', flag: 'counted' } },

    { id: 'ach_photo', name: '右半边', desc: '有人留着一张糊掉的照片。', symbol: '◐', color: '#c9aec9',
      unlock: { type: 'flag', flag: 'gotPhoto' } }
  ],

  /* ===== 夜 ===== */
  nights: [{
    id: 'ash1', order: 1, name: '第零夜 · 灰白',
    desc: '你在长椅上醒来，口袋里有点沉。',
    startNode: 'arrive',
    unlock: { type: 'always' },

    hotspots: {
      arrive: [
        { x: '50%', y: '66%', text: '长椅的木板上刻过字，已经磨平了。' }
      ],
      road: [
        { x: '74%', y: '38%', text: '地上那封信没有封口，里面是空的。' }
      ]
    },

    nodes: {

      /* —— 开场 —— */
      arrive: {
        text: [
          '你在一条长椅上醒来。',
          '不冷，也不疼。天是灰白的，像一张被反复擦过的纸。',
          '<span class="hl hl-fade">你想不起来自己是怎么来的。</span>',
          { type: 'whisper', content: '——口袋里有东西，压着腿。' }
        ],
        choices: [
          { text: '摸摸口袋', to: 'pocket' },
          { text: '站起来，往前走', to: 'road' }
        ]
      },

      pocket: {
        gainClue: 'ticket', setFlag: 'ticketTaken', gainMemory: 1,
        text: [
          '半张车票。被折过很多次，纸都软了。',
          '终点站那一栏，正好从折痕上撕掉了。',
          { type: 'echo', content: '你把它塞回去，位置和刚才一模一样。' }
        ],
        choices: [ { text: '往前走', to: 'road' } ]
      },

      /* —— 路上 —— */
      road: {
        text: [
          '路两边没有树，也没有房子。',
          '灰白色的地面上散着东西：一只鞋、一个杯子、几封信，摆得很整齐，像有人定期来处理。',
          '有人蹲在中间清点它们。旁边立着一个铁架子。'
        ],
        choices: [
          { text: '走近那个蹲着的人', to: 'keeper1' },
          { text: '先看那个铁架子', to: 'shelf' }
        ]
      },

      shelf: {
        gainClue: 'whistle', gainMemory: 1,
        text: [
          '架子上挂着伞、一串钥匙、一只哨子。',
          '<span class="hl hl-loud">那只哨子是你的。</span>',
          '你说不清为什么会这么确定。它吹不响——里面塞着东西。'
        ],
        choices: [
          { text: '走近那个蹲着的人', to: 'keeper1' },
          { text: '把架子再看一遍', to: 'road2' }
        ]
      },

      road2: {
        text: [
          '你又看了一遍。伞不是你的，钥匙也不像。',
          '只有那只哨子，一直往你眼睛里来。'
        ],
        choices: [ { text: '走近那个蹲着的人', to: 'keeper1' } ]
      },

      /* —— 看守的孩子 —— */
      keeper1: {
        text: [
          '那是个孩子。也可能只是看起来像孩子。',
          '他抬头看你。先看你口袋，再看你的脸。',
          '「你也是被忘掉的吗？」'
        ],
        choices: [
          { text: '「这是哪儿？」', to: 'ask_where' },
          { text: '「我是谁？」', to: 'ask_who' },
          { text: '不说话，站着', to: 'silent' }
        ]
      },

      /* 补：keeper1 的第三个出口原来指向一个不存在的节点（silent），
         点下去只有音效、剧情不动。这里补上沉默这一支，两条路仍然能汇合。 */
      silent: {
        text: [
          '你没说话。',
          '他也没催。',
          '只是把头转回去，继续看你口袋的方向。',
          '过了很久。',
          '久到你以为他已经忘了你还在。',
          '他才又开口。',
          '「不说话的人，通常是怕一开口就被认出来。」',
          '「没关系。这里没人认得你。」'
        ],
        choices: [
          { text: '「这是哪儿？」', to: 'ask_where' },
          { text: '「我是谁？」', to: 'ask_who' }
        ]
      },

      ask_where: {
        text: [
          '「这里放所有没人再记得的东西。」',
          '「东西进来了不会出去。人……」他停了一下，「人肯走，也能走。」',
          { type: 'echo', content: '你听见了自己的呼吸。你之前没注意过它。' }
        ],
        choices: [
          { text: '「我还能走吗。」', to: 'ask_out' },
          { text: '「你在等谁？」', to: 'ask_her' }
        ]
      },

      ask_out: {
        text: [
          '「要留下一样东西。」',
          '他指了指你胸口的位置。',
          '「不是钱。是那种——别人一叫，你就会回头的东西。」'
        ],
        choices: [
          { text: '「我不知道自己有什么。」', to: 'check_pocket' },
          { text: '「那我能留下什么。」', to: 'ask_her' }
        ]
      },

      check_pocket: {
        gainClue: 'note', gainMemory: 1,
        text: [
          '你把口袋翻给他看。除了那半张票，还有一张折得很小的纸。',
          '是你自己的字，笔迹发飘：',
          '「如果忘了，就看这张。」',
          { type: 'whisper', content: '——你写的时候，大概很怕。' }
        ],
        choices: [ { text: '收好，往关口走', to: 'toll' } ]
      },

      ask_who: {
        text: [
          '「名字。」',
          '「得自己念出来才算数。别人念的，都算别人的。」',
          { type: 'whisper', content: '——你想开口，喉咙里是空的。' }
        ],
        choices: [
          { text: '试着念一遍', to: 'tryname' },
          { text: '念不出来', to: 'cant_say' }
        ]
      },

      tryname: {
        setFlag: 'saidName', gainMemory: 2,
        text: [
          '你先念了姓。那个字还算稳。',
          '后面的字像踩进沼泽，得一点一点拔出来。你不知道自己念的是什么，但念完了，手不抖了。',
          { type: 'echo', content: '孩子点了点头，好像这件事他见过很多次。' }
        ],
        choices: [
          { text: '「我能走了吗。」', to: 'ask_out' },
          { text: '「你记得谁？」', to: 'ask_her' }
        ]
      },

      cant_say: {
        text: [
          '你张了张嘴。没有声音出来。',
          '孩子没有催你。他低头继续数地上的东西，像是给你留时间。',
          { type: 'whisper', content: '——你后来很感激这一点。' }
        ],
        choices: [
          { text: '蹲下来，帮他一起数', to: 'help_count' },
          { text: '「你记得谁？」', to: 'ask_her' }
        ]
      },

      help_count: {
        setFlag: 'counted', gainMemory: 1, gainBond: 2,
        text: [
          '你数到第四十七只杯子的时候，四周暗了一点。',
          '他说：「你是第一个肯数到两位数的人。」',
          { type: 'echo', content: '你没有回答。你只是接着数。' }
        ],
        choices: [ { text: '问他在等谁', to: 'ask_her' } ]
      },

      ask_her: {
        gainClue: 'photo', setFlag: 'gotPhoto', gainBond: 2,
        text: [
          '「我在等一个老头。」',
          '「他每个星期都来报一次我的名字。报着报着就忘了。」',
          '「但他还没死。所以我还在这儿。」',
          '他从怀里拿出一张合影，右半边已经糊了。',
          '「这个是您。」他指着左边。'
        ],
        choices: [
          { text: '「那我呢，谁在等我。」', to: 'ask_mine' },
          { text: '什么也不说，往关口走', to: 'toll' }
        ]
      },

      ask_mine: {
        text: [
          '「您得自己说一遍，谁可能会来找您。」',
          '你说了几个名字。有两个，你自己听着都陌生。',
          '有一个，你说完就停在了原地。',
          { type: 'whisper', content: '——那个名字你还记得。' }
        ],
        choices: [ { text: '继续走', to: 'toll' } ]
      },

      /* —— 关口 —— */
      toll: {
        text: [
          '路在这里收窄，变成一道很细的白线。',
          '孩子站在线外，没有跟过来。',
          '「过了这条线，就不能回头看了。」',
          '「留一样东西。随便什么都行。」'
        ],
        choices: [
          { text: '留下半张车票', to: 'pass_ticket', require: ['ticket'] },
          { text: '留下那只哨子', to: 'pass_whistle', require: ['whistle'] },
          { text: '留下那张字条', to: 'pass_note', require: ['note'] },
          { text: '「我先在这儿等一会儿。」', to: 'wait_someone', when: { bondMin: 2 } },
          { text: '把口袋翻过来，全都放下', to: 'letting_go' },
          { text: '在旁边的长椅上坐一会儿', to: 'staying' }
        ]
      },

      pass_ticket: {
        gainMemory: 2,
        text: [
          '你把车票放在线上。',
          '它没有落地，就变成了一点白。',
          { type: 'echo', content: '你连终点站在哪儿都还不知道。' }
        ],
        choices: [ { text: '走过线', to: 'endgate' } ]
      },

      pass_whistle: {
        gainMemory: 2,
        text: [
          '你把哨子里的东西倒出来。',
          '是一小团纸，上面只有两个字：<span class="hl hl-loud">回头。</span>',
          '你看了一会儿，把它撕了。'
        ],
        choices: [ { text: '走过线', to: 'endgate' } ]
      },

      pass_note: {
        gainMemory: 2,
        text: [
          '你看着自己的字：「如果忘了，就看这张。」',
          '你把它撕成两半。一半留在线上，一半捏在手心。'
        ],
        choices: [ { text: '走过线', to: 'endgate' } ]
      },

      endgate: {
        text: [
          '线那头的光很淡。不像日出，像凌晨四点走廊尽头那盏不关的灯。'
        ],
        choices: [
          { text: '走过去', to: 'end_recall' },
          { text: '回头看一眼', to: 'look_back' }
        ]
      },

      look_back: {
        text: [
          '你还是回头了。',
          '孩子站在那儿，冲你摆手。他手里的合影，右半边好像清楚了一点。'
        ],
        choices: [ { text: '「下次我来报你的名字。」', to: 'promise' } ]
      },

      promise: {
        gainBond: 1,
        text: [
          '他说：「那您得先记住自己叫什么。」',
          '你说好。',
          { type: 'whisper', content: '——这是你今天说的第一句算数的话。' }
        ],
        choices: [ { text: '走过线', to: 'end_recall' } ]
      },

      end_recall: {
        ending: 'end_recall',
        text: [
          '你跨过那条线。',
          '身后没有声音，没有风，没有任何东西在追你。',
          '你手里剩着半张纸。你把它翻过来，背面还有一行字，你之前一直没注意到——',
          '「<span class="hl hl-warm">看完了就往前走。</span>」'
        ]
      },

      /* —— 等 —— */
      wait_someone: {
        text: [
          '你就地坐下。孩子看了你一会儿，也坐下来。',
          '两个人谁也没说话。',
          '不知道过了多久，线的那头有人在喊。喊得很含糊，像隔着一层水。',
          '你没听懂，但还是站了起来。'
        ],
        choices: [ { text: '站起来，听清楚', to: 'end_keep' } ]
      },

      end_keep: {
        ending: 'end_keep',
        text: [
          '喊声近了一点。',
          '这次你听清了——有人在报你的名字。念得磕磕绊绊，中间还停了两次，像在确认。',
          '孩子说：「看吧。」'
        ]
      },

      /* —— 留 —— */
      staying: {
        text: [
          '你在长椅上坐了下来。',
          '你说，等一会儿，等一会儿再说。',
          '「一会儿」是很长的一段时间。'
        ],
        choices: [ { text: '继续等', to: 'end_ash' } ]
      },

      end_ash: {
        ending: 'end_ash',
        text: [
          '字迹就是这样淡下去的。',
          '不是被撕掉，是没有人再读。'
        ]
      },

      /* —— 放 —— */
      letting_go: {
        text: [
          '你把那点东西全倒在地上。它们摊开，和你没有关系了。',
          '你往回走。路在你身后一段一段变淡，像有人在擦一块起雾的玻璃。'
        ],
        choices: [ { text: '继续走', to: 'end_forgotten' } ]
      },

      end_forgotten: {
        ending: 'end_forgotten',
        text: [
          '你不难受。那个地方本来就不难受——',
          '<span class="dim">它只是没有人。</span>'
        ]
      }

    }
  }]
};
