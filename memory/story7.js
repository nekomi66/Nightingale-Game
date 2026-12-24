/* =========================================================
   《潮汐来信》· 故事文件  story7.js
   ---------------------------------------------------------
   第七篇 · 记忆
   一座退潮后才露出的栈桥，一个不再发报的守塔人，
   和十一封写了地址却没寄出去的信。
   你替她把它们念完。

   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story7.js'] = {

  /* =========================================================
     基础信息
     ========================================================= */
  meta: {
    title: '潮汐来信',
    tagline: '第七夜 · 潮',
    subtitle: '有 些 信 写 好 了 就 够 了',
    hint: '退 潮 的 时 候 才 能 走 到 那 座 塔',
    titleChars: ['潮', '信']
  },

  defaultTheme: 'tide',

  /* =========================================================
     这一篇的字与色：潮湿的、含盐的、褪了色的
     ========================================================= */
  styleTokens: {
    colors: {
      tide:    '#8fb6c4',
      salt:    '#c8d2d2',
      rust:    '#b98f6f',
      lantern: '#e2c390',
      deep:    '#5e7d92'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang'
    },
    presets: {
      'sea-breath': { animation: 'dissolve', font: '$kai', color: '$salt',
                      letterSpacing: '.12em', duration: 1000 },
      'letter-ink': { animation: 'ink', font: '$fang', color: '$tide',
                      duration: 1400, glow: 'soft' },
      'lamp-on':    { animation: 'lantern', font: '$kai', color: '$lantern',
                      duration: 1300, glow: 'soft' },
      'radio':      { animation: 'slide-left', font: '$fang', color: '$rust',
                      duration: 900 },
      'unsent':     { animation: 'blur-in', font: '$kai', color: '$deep',
                      letterSpacing: '.2em', duration: 1200 }
    }
  },

  themes: {
    tide: {
      name: '潮',
      colors: {
        bg:          '#0a1016',
        ink:         '#c6d2d8',
        inkDim:      '#6d8492',
        accent:      '#8fb6c4',
        accentDeep:  '#5e7d92',
        line:        'rgba(143,182,196,.14)'
      },
      titleGradient: ['#e8f1f3', '#a9c8d4', '#5e7d92'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 140, color: [195, 224, 234], speed: 0.35, shootingStars: false },
        dust:  { enabled: true, count: 28, color: [160, 200, 214], size: 1.4, speed: 0.32 },
        fog: {
          enabled: true, animationDuration: 72,
          layers: [
            { x: '22%', y: '24%', color: 'rgba(94,125,146,.16)', size: '48%' },
            { x: '78%', y: '68%', color: 'rgba(143,182,196,.11)', size: '54%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '86%', color: 'rgba(143,182,196,.16)', size: '64%' },
        vignette: { enabled: true, strength: 0.84 }
      }
    },

    lamp: {
      name: '灯',
      colors: {
        bg:          '#12100c',
        ink:         '#d8cfc0',
        inkDim:      '#8a7f6c',
        accent:      '#e2c390',
        accentDeep:  '#b98f6f',
        line:        'rgba(226,195,144,.15)'
      },
      titleGradient: ['#f6ecd8', '#e2c390', '#b98f6f'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 96, color: [242, 226, 198], speed: 0.25, shootingStars: false },
        fog: {
          enabled: true, animationDuration: 80,
          layers: [
            { x: '50%', y: '34%', color: 'rgba(226,195,144,.12)', size: '52%' }
          ]
        },
        particles: { enabled: true, preset: 'motes', count: 24 },
        glow: { enabled: true, x: '50%', y: '88%', color: 'rgba(226,195,144,.18)', size: '58%' },
        vignette: { enabled: true, strength: 0.80 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 400, commaDelay: 210, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3600,
    features: { clock: false, statsBar: true, hotspots: true, achievements: true }
  },

  /* =========================================================
     线索：十一封信的名字，收在潮水里
     ========================================================= */
  clues: {
    key:       { name: '生锈的铜钥匙', desc: '挂在门楣上。她说过，塔从来不锁。' },
    radio:     { name: '老收音机',     desc: '旋钮卡在 87.6，再也拧不动。' },
    tideNote:  { name: '潮汐表',       desc: '每一页都圈着一个时刻，不是涨潮，是退潮。' },
    letter1:   { name: '第一封信',     desc: '写给一个没有名字的人。抬头是「你」。' },
    letter7:   { name: '第七封信',     desc: '只有一句：我承认我害怕过。' },
    letter11:  { name: '第十一封信',   desc: '地址写完了，邮票也贴了，就是没有寄。' },
    photo:     { name: '褪色的合影',   desc: '两个人站在塔下。一个背对着镜头。' },
    lamp:      { name: '守塔人的灯',   desc: '熄了很久。灯罩里积着盐。' }
  },

  /* =========================================================
     结局
     ========================================================= */
  memories: [
    { id: 'end_read',   no: '01', name: '念完',   symbol: '✉', color: '#8fb6c4',
      epilogue: '你把十一封信都念完了。潮水退回海里，像从来没上来过。' },
    { id: 'end_keep',   no: '02', name: '留下',   symbol: '⌂', color: '#e2c390',
      epilogue: '你没有念。你把信重新放回抽屉，让它们继续等。' },
    { id: 'end_letter', no: '03', name: '回信',   symbol: '→', color: '#b98f6f',
      epilogue: '你写了第十二封。这一次，你写了自己的名字。' },
    { id: 'end_sea',    no: '04', name: '入海',   symbol: '≈', color: '#5e7d92',
      epilogue: '你把它们交给退潮。有些话，海比人更会保管。' },
    { id: 'end_lamp',   no: '05', name: '亮灯',   symbol: '✦', color: '#e2c390',
      epilogue: '你擦干净灯罩，拧开开关。塔亮了，像她从未离开。' }
  ],

  /* =========================================================
     成就
     ========================================================= */
  achievements: [
    { id: 'ach_all',    name: '十一封',   desc: '读完所有能找到的信。',            symbol: '✉', color: '#8fb6c4',
      unlock: { type: 'cluesCount', count: 8 } },
    { id: 'ach_lamp',   name: '重新亮起', desc: '让守塔人的灯再亮一次。',          symbol: '✦', color: '#e2c390',
      unlock: { type: 'ending', id: 'end_lamp' } },
    { id: 'ach_reply',  name: '第十二封', desc: '替她写完，也替自己落款。',        symbol: '→', color: '#b98f6f',
      unlock: { type: 'ending', id: 'end_letter' } },
    { id: 'ach_read',   name: '念给你听', desc: '把那些没寄出的，念给海听。',      symbol: '≈', color: '#5e7d92',
      unlock: { type: 'ending', id: 'end_read' } },
    { id: 'ach_radio',  name: '87.6',     desc: '拧到那个卡住的刻度。',            symbol: '◉', color: '#b98f6f',
      unlock: { type: 'flag', flag: 'heardRadio' } },
    { id: 'ach_quiet',  name: '什么都不做', desc: '有一整夜，你只是坐着。',        symbol: '○', color: '#6d8492',
      unlock: { type: 'flag', flag: 'satStill' } }
  ],

  /* =========================================================
     夜 / 章节
     ========================================================= */
  nights: [

    /* =====================================================
       第一夜 · 退潮
       ===================================================== */
    {
      id: 'night1',
      order: 1,
      name: '退潮',
      desc: '路是海水让出来的，天亮前会被收回去。',
      startNode: 'arrive',
      unlock: { type: 'always' },

      sceneTint: {
        arrive:   'radial-gradient(circle at 50% 74%,rgba(94,125,146,.18),transparent 62%)',
        door:     'radial-gradient(circle at 50% 40%,rgba(143,182,196,.13),transparent 60%)',
        room:     'radial-gradient(circle at 46% 42%,rgba(200,210,210,.10),transparent 64%)',
        drawer:   'radial-gradient(circle at 54% 46%,rgba(226,195,144,.12),transparent 62%)',
        window:   'radial-gradient(circle at 60% 30%,rgba(143,182,196,.16),transparent 66%)',
        radio:    'radial-gradient(circle at 50% 48%,rgba(185,143,111,.14),transparent 62%)',
        tide:     'radial-gradient(circle at 50% 80%,rgba(94,125,146,.22),transparent 64%)',
        first:    'radial-gradient(circle at 50% 44%,rgba(143,182,196,.12),transparent 62%)'
      },

      decor: {
        arrive: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M10 82 q20 -6 40 0 t40 0" opacity=".5"/>
          <path d="M14 76 q18 -4 36 0 t36 0" opacity=".3"/>
          <path d="M72 76 v-30 M66 46 h12 l-6 -10 z" opacity=".7"/>
          <circle cx="72" cy="34" r="2" opacity=".5"/>
        </g>`,
        room: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="24" y="26" width="52" height="40" rx="2" opacity=".55"/>
          <path d="M24 46 h52" opacity=".3"/>
          <path d="M40 66 v12 M60 66 v12" opacity=".4"/>
          <circle cx="50" cy="46" r="3" opacity=".5"/>
        </g>`,
        radio: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="26" y="34" width="48" height="30" rx="3" opacity=".7"/>
          <circle cx="40" cy="49" r="8" opacity=".6"/>
          <circle cx="62" cy="49" r="4" opacity=".5"/>
          <path d="M50 34 l8 -10" opacity=".5"/>
        </g>`
      },

      hotspots: {
        arrive: [ { x: '72%', y: '32%', text: '塔顶那盏灯，早就灭了。' } ],
        room:   [ { x: '50%', y: '46%', text: '抽屉里像是有纸的声音。' } ]
      },

      nodes: {
        arrive: {
          gainClue: 'key', gainMemory: 1,
          text: [
            '退潮了。',
            '通往灯塔的栈桥从水里露出来，木头是黑的，踩上去会响。',
            { type: 'whisper', content: '她走后第三个月，你终于来了。' },
            '门楣上挂着一把钥匙，锈得几乎看不出原来的颜色。',
            '你摘下来，攥在手心。凉的。',
            { type: 'echo', content: '——她说过，塔从来不锁。钥匙只是给人一个「要进来」的理由。', style: { preset: 'sea-breath' } }
          ],
          choices: [
            { text: '推门进去', to: 'door', gainMemory: 1 },
            { text: '在栈桥上站一会儿', to: 'bridge' },
            { text: '先看看潮水', to: 'tide_out', setFlag: 'sawTide' }
          ]
        },

        bridge: {
          setFlag: 'satStill', gainMemory: 1,
          text: [
            '你没有马上进去。',
            '栈桥在脚下轻轻晃。海水退得很远，露出滩涂上密密的小孔。',
            '风里有盐味。你眯起眼睛，看见塔身上一道一道的旧水痕。',
            { type: 'whisper', content: '你发现自己在数：从桥这头到塔，一共三十七步。' },
            '数到第三十七步的时候，你没有走过去。',
            '<span class="hl">有些路，走到跟前，反而要先站一站。</span>'
          ],
          choices: [
            { text: '还是推门进去', to: 'door' },
            { text: '坐下来', to: 'sit', gainMemory: 1 },
            { text: '回头看栈桥', to: 'tide_out' }
          ]
        },

        sit: {
          text: [
            '你坐在栈桥边，把腿垂下去。',
            '潮水在很远的的地方响。不是浪，是那种退走以后空出来的静。',
            { type: 'echo', content: '——小时候你在这里坐过。她在你旁边补一张网，不问你冷不冷。', style: { preset: 'unsent' } },
            '你坐了很久，久到天色又暗了一层。',
            '<span class="hl">什么也没做。这一次，你允许自己什么也不做。</span>'
          ],
          choices: [
            { text: '起身进塔', to: 'door' }
          ]
        },

        tide_out: {
          gainClue: 'tideNote', gainMemory: 1,
          text: [
            '你蹲下去看退潮后露出的滩涂。',
            '石头缝里卡着一张对折的纸，被水泡得发胀。',
            '展开，是一页潮汐表。上面圈着很多时刻。',
            { type: 'whisper', content: '你以为是涨潮。仔细看，圈住的全是退潮。' },
            '<span class="hl">她记的从来不是水什么时候来，是什么时候走。</span>'
          ],
          choices: [
            { text: '把潮汐表收进口袋', to: 'door', gainMemory: 1 },
            { text: '再找找还有没有', to: 'more_tide' }
          ]
        },

        more_tide: {
          text: [
            '你又翻了几块石头。',
            '没有别的纸了。只有一只空贝壳，和一小截被磨圆的红绳。',
            { type: 'whisper', content: '潮水在往回走。栈桥会一点点变短。' },
            '你站起身，拍掉手上的泥。'
          ],
          choices: [
            { text: '进塔', to: 'door' }
          ]
        },

        door: {
          gainClue: 'key',
          text: [
            '钥匙插进去，转了半圈就开了。',
            '她说过的，从来不锁。',
            '门里有股味道——盐、旧木头，还有一点点煤油的余味。',
            { type: 'echo', content: '——是灯油。灯熄了，味道还在。', style: { preset: 'lamp-on' } },
            '你站在门边，没有立刻开灯。'
          ],
          choices: [
            { text: '开灯', to: 'room_light' },
            { text: '就着暗光往里走', to: 'room' },
            { text: '喊一声她', to: 'call' }
          ]
        },

        call: {
          text: [
            '「有人吗。」',
            '你的声音在塔里绕了一圈，撞回来，轻了一点。',
            { type: 'whisper', content: '没有人回答。你其实也没有真的指望有人回答。' },
            '塔是圆的。声音沿着墙往上爬，爬到没有灯的那一段，就没了。'
          ],
          choices: [
            { text: '往里走', to: 'room' }
          ]
        },

        room_light: {
          gainMemory: 1,
          text: [
            '你摸到墙上的开关，按下去。',
            '灯亮了，是那种老式的白炽灯，嗡嗡地响。',
            '屋子里一下子全看见了：一张桌，一把椅，靠墙一只抽屉柜，柜上一台收音机。',
            '<span class="hl">一切都摆在原处，像主人只是出门买个东西。</span>'
          ],
          choices: [
            { text: '拉开抽屉', to: 'drawer' },
            { text: '看那台收音机', to: 'radio_first' },
            { text: '走到窗边', to: 'window' }
          ]
        },

        room: {
          text: [
            '你借着从圆窗透进来的光往里走。',
            '地板上有一道磨亮的地方，从门口一直延伸到窗下。',
            { type: 'whisper', content: '是她来回走出来的。一年一年，走在同一条线上。' },
            '你踩上去，脚底能感觉到那点光滑。'
          ],
          choices: [
            { text: '拉开抽屉', to: 'drawer' },
            { text: '走到窗边', to: 'window' },
            { text: '看收音机', to: 'radio_first' }
          ]
        },

        window: {
          gainClue: 'photo', gainMemory: 1,
          text: [
            '窗台上放着一个相框，倒扣着。',
            '你翻过来。是一张合影：两个人站在塔下，海在后面。',
            '一个是她。另一个背对着镜头，你认不出来。',
            { type: 'echo', content: '——她把照片翻过去放了。不是扔掉，是让它面朝墙。', style: { preset: 'letter-ink' } },
            '<span class="hl">背面写着一行小字：「退潮时再翻。」</span>'
          ],
          choices: [
            { text: '把照片翻回正面', to: 'photo_front' },
            { text: '照她原来的样子扣回去', to: 'photo_back', setFlag: 'respectPhoto' }
          ]
        },

        photo_front: {
          gainBond: 1, gainMemory: 1,
          text: [
            '你把照片翻过来，正对着自己。',
            '背对镜头那个人，穿的是你父亲的外套。',
            { type: 'whisper', content: '原来不是别人。' },
            '你盯着看了很久。海在照片里也是退潮的样子。',
            '<span class="hl">她把最能让她疼的一面，留给了墙。</span>'
          ],
          choices: [
            { text: '去开抽屉', to: 'drawer' }
          ]
        },

        photo_back: {
          setFlag: 'respectPhoto', gainMemory: 1,
          text: [
            '你把照片照原样扣回去。',
            '有些东西，她不想看见，你就不替她看。',
            { type: 'echo', content: '——你把手在相框上停了一下，像替谁掖了掖被角。', style: { preset: 'sea-breath' } }
          ],
          choices: [
            { text: '去开抽屉', to: 'drawer' }
          ]
        },

        drawer: {
          gainClue: 'letter1', gainMemory: 1,
          text: [
            '抽屉柜有三层。前两层是空的。',
            '第三层卡住了。你拽了两下，才把它拉出来。',
            '里面是信。一叠，用红绳捆着。',
            '你数了数：十一封。每一封都写了地址，贴了邮票。',
            { type: 'whisper', content: '一封也没有寄出去。' },
            '<span class="hl">最上面那封的抬头只有两个字：「给你」。没有名字。</span>'
          ],
          choices: [
            { text: '念第一封', to: 'first', gainMemory: 1 },
            { text: '先不打开', to: 'hold_letters' },
            { text: '看收音机', to: 'radio_first' }
          ]
        },

        hold_letters: {
          text: [
            '你把那叠信捧在手里。',
            '纸很轻，可比看起来沉。',
            { type: 'whisper', content: '十一封。她写了十一年。' },
            '你没有拆。你把红绳照原样系好。'
          ],
          choices: [
            { text: '还是念第一封', to: 'first' },
            { text: '放到一边', to: 'window' }
          ]
        },

        radio_first: {
          gainClue: 'radio',
          text: [
            '柜上那台收音机，旋钮卡在一个刻度上。',
            '你试着拧，拧不动。刻度停在 87.6。',
            { type: 'echo', content: '——87.6。她说这是海的声音，别的台都是人在说话。', style: { preset: 'radio' } },
            '你贴近听。沙沙的，像很远的浪。'
          ],
          choices: [
            { text: '再听一会儿', to: 'radio_listen', setFlag: 'heardRadio' },
            { text: '去开抽屉', to: 'drawer' }
          ]
        },

        radio_listen: {
          setFlag: 'heardRadio', gainMemory: 1,
          text: [
            '你把耳朵贴到收音机上。',
            '沙沙声里，好像有一个人在念什么。听不清字，只听得出是很慢的一句话。',
            { type: 'whisper', content: '是她的声音。你不可能是真的听见了。' },
            '<span class="hl">可你确定那是要念给谁听的。</span>'
          ],
          choices: [
            { text: '去找那些信', to: 'drawer' }
          ]
        },

        first: {
          gainClue: 'letter1', gainMemory: 1,
          text: [
            '你拆开第一封。',
            '字写得很正，一笔一画，像小学生。',
            '「今天退潮，我走到桥那头。你不在。我没有难过，我只是记下来。」',
            { type: 'echo', content: '——落款是空的。她把名字留在了最后一封。', style: { preset: 'letter-ink' } },
            '<span class="hl">你忽然明白，这十一封不是写给别人的，是写给你的一整个童年。</span>'
          ],
          choices: [
            { text: '接着念', to: 'night2_start', gainMemory: 1 },
            { text: '合上，今天到此为止', to: 'hold_letters' }
          ]
        }
      }
    },

    /* =====================================================
       第二夜 · 十一封
       ===================================================== */
    {
      id: 'night2',
      order: 2,
      name: '十一封',
      desc: '海把路还给你一晚，你就有一晚的时间。',
      startNode: 'night2_start',
      unlock: { type: 'always' },

      sceneTint: {
        night2_start: 'radial-gradient(circle at 50% 42%,rgba(143,182,196,.12),transparent 62%)',
        seventh:      'radial-gradient(circle at 50% 46%,rgba(94,125,146,.20),transparent 64%)',
        lamp_room:    'radial-gradient(circle at 50% 36%,rgba(226,195,144,.16),transparent 66%)',
        lamp_top:     'radial-gradient(circle at 50% 28%,rgba(226,195,144,.22),transparent 68%)',
        storm:        'radial-gradient(circle at 50% 50%,rgba(94,125,146,.26),transparent 66%)',
        eleven:       'radial-gradient(circle at 50% 44%,rgba(185,143,111,.16),transparent 64%)'
      },

      decor: {
        night2_start: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="30" y="30" width="40" height="46" rx="2" opacity=".5"/>
          <path d="M36 40 h28 M36 48 h28 M36 56 h20" opacity=".35"/>
        </g>`,
        lamp_top: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M50 78 v-40 M42 38 h16 l-8 -14 z" opacity=".7"/>
          <circle cx="50" cy="24" r="6" opacity=".5"/>
          <path d="M30 78 q20 -8 40 0" opacity=".35"/>
        </g>`
      },

      hotspots: {
        night2_start: [ { x: '50%', y: '44%', text: '红绳松了，信可以一张张抽出来。' } ]
      },

      nodes: {
        night2_start: {
          text: [
            '第二天夜里，你又来了。',
            '潮水准时退了。栈桥准时露出来。像有人在替你留门。',
            { type: 'whisper', content: '第三夜，路可能就不让走了。' },
            '你径直到抽屉前坐下，把那叠信摊在桌上。'
          ],
          choices: [
            { text: '一封一封往下念', to: 'middle' },
            { text: '先翻到最后一封', to: 'eleven' },
            { text: '去找那盏灯', to: 'lamp_room' }
          ]
        },

        middle: {
          gainMemory: 2,
          text: [
            '你跳着念。第二封，第四封，第六封。',
            '有的只有一行，有的写了满满两页。',
            '写给海，写给一盏灯，写给一个再也没回来的名字。',
            { type: 'echo', content: '——「今天风大。我把灯的罩子擦了三遍。不是怕它灭，是怕它忘了自己该亮。」', style: { preset: 'sea-breath' } },
            '<span class="hl">第四封里，她第一次提到「怕」。</span>'
          ],
          choices: [
            { text: '翻到第七封', to: 'seventh', gainMemory: 1 },
            { text: '去找灯', to: 'lamp_room' }
          ]
        },

        seventh: {
          gainClue: 'letter7', gainMemory: 2,
          text: [
            '第七封只有一句。',
            '「我承认我害怕过。」',
            { type: 'whisper', content: '墨水在「怕」字上洇开了一小团。像是笔停在那里很久。' },
            '你用指腹碰了碰那一团。纸是凹凸的。',
            '<span class="hl">她从来没对任何人说过这句话。写下来了，也没寄。</span>'
          ],
          choices: [
            { text: '继续往下', to: 'eleven' },
            { text: '合上眼睛坐一会儿', to: 'silence_room', setFlag: 'satStill' }
          ]
        },

        silence_room: {
          setFlag: 'satStill', gainMemory: 1,
          text: [
            '你合上信，坐在暗下来的塔里。',
            '灯没有开。收音机沙沙地响。',
            { type: 'echo', content: '——你什么也没做。原来「陪着」可以是这样的，什么都不做。', style: { preset: 'unsent' } },
            '过了很久，你重新睁开眼睛。'
          ],
          choices: [
            { text: '念最后一封', to: 'eleven' }
          ]
        },

        lamp_room: {
          gainClue: 'lamp', gainMemory: 1,
          text: [
            '你顺着楼梯往塔顶走。',
            '灯室比下面冷。四面都是玻璃，结着一层薄薄的盐霜。',
            '灯还在，灯罩里积了一层白。',
            { type: 'whisper', content: '她最后擦的那次，没有擦完。' },
            '<span class="hl">开关就在手边。你却没有马上去按。</span>'
          ],
          choices: [
            { text: '擦干净灯罩', to: 'lamp_clean', gainMemory: 1 },
            { text: '先下去念信', to: 'night2_start' },
            { text: '站在灯下不动', to: 'lamp_wait' }
          ]
        },

        lamp_clean: {
          gainBond: 1, gainMemory: 1,
          text: [
            '你用袖子擦灯罩。盐一层层掉下来，像很细的雪。',
            '玻璃慢慢清亮起来，能看见外面的海。',
            { type: 'echo', content: '——她是每天都在做这件事。擦掉盐，让灯能照出去。', style: { preset: 'lamp-on' } },
            '你的手停下来。灯罩亮得能照见你的脸。'
          ],
          choices: [
            { text: '拧开开关', to: 'lamp_on', setFlag: 'litLamp' },
            { text: '先不拧', to: 'lamp_wait' }
          ]
        },

        lamp_wait: {
          text: [
            '你没有开灯，也没有下去。',
            '就站在灯下，看着黑下去的海。',
            { type: 'whisper', content: '她说这盏灯不是给船看的，是给岸上等船的人看的。' },
            '你忽然成了那个被照的人。'
          ],
          choices: [
            { text: '拧开开关', to: 'lamp_on', setFlag: 'litLamp' },
            { text: '下楼', to: 'night2_start' }
          ]
        },

        lamp_on: {
          setFlag: 'litLamp', gainMemory: 2, gainBond: 1,
          text: [
            '你拧开开关。',
            '灯先是暗了一下，然后稳稳地亮起来，一圈一圈转出去。',
            { type: 'echo', content: '——海面上有了一道白线，从塔脚一直铺到看不清的地方。', style: { preset: 'lamp-on' } },
            '<span class="hl">塔亮了。隔了这么久，它又亮了。</span>'
          ],
          choices: [
            { text: '下楼念最后一封', to: 'eleven' }
          ]
        },

        storm: {
          when: { flags: ['heardRadio'] },
          text: [
            '收音机里的沙沙声忽然清楚了一点。',
            '你听见她念一个日期。是你离开那天的日期。',
            { type: 'whisper', content: '她把那一天，念给海听了不知道多少遍。' },
            '<span class="hl">原来有些告别，是每天都要重新说一次的。</span>'
          ],
          choices: [
            { text: '去念最后一封', to: 'eleven' },
            { text: '关掉收音机', to: 'eleven', setFlag: 'silentRadio' }
          ]
        },

        eleven: {
          gainClue: 'letter11', gainMemory: 2,
          text: [
            '最后一封。第十一封。',
            '信封鼓一些，里面除了信纸，还夹着别的东西。',
            '你拆开。信纸上只有一行：',
            '「这一次，我把地址写成你的名字了。可我还是没有寄。」',
            { type: 'echo', content: '——里面滑出一张纸，是空白的。笔放在旁边。像在等你写。', style: { preset: 'letter-ink' } },
            '<span class="hl">她把最后一封留成了没写完的样子。</span>'
          ],
          choices: [
            { text: '替她念完', to: 'end_read' },
            { text: '把第十二封写完', to: 'write_back', when: { memoryMin: 7 } },
            { text: '把十一封交给退潮', to: 'end_sea', require: ['tideNote'] },
            { text: '合上抽屉，什么都不做', to: 'end_keep', silent: true },
            { text: '再看一眼那盏灯', to: 'lamp_farewell', when: { flags: ['litLamp'] } }
          ]
        },

        lamp_farewell: {
          gainMemory: 1, gainBond: 1,
          text: [
            '你又上了一趟塔。',
            '灯还在转。白线还在海上。',
            { type: 'echo', content: '——这一次，你没有擦灯罩。你只是站在光里，让它照着你。', style: { preset: 'lamp-on' } },
            '<span class="hl">你终于明白，她擦的不是灯，是回家的方向。</span>'
          ],
          choices: [
            { text: '下楼，让它亮着', to: 'end_lamp' }
          ]
        },

        write_back: {
          gainMemory: 3, gainBond: 1,
          text: [
            '你坐下来，拿起那支笔。',
            '笔还有水。她大概是刚放下不久。',
            '你在空白纸上写第一行。写得很慢。',
            { type: 'whisper', content: '你没有写「我原谅你」，也没有写「我想你」。' },
            '你写：',
            { type: 'echo', content: '「我来了。灯我替你亮着。这一封，我寄。」', style: { preset: 'letter-ink' } },
            '<span class="hl">落款处，你第一次写下了自己的名字。</span>'
          ],
          choices: [
            { text: '把信折好', to: 'end_letter' }
          ]
        },

        end_read: {
          ending: 'end_read',
          clockTime: '05:12',
          text: [
            '你把十一封信念完了。',
            '从「给你」，一直念到最后那张空白的纸。',
            { type: 'echo', content: '——你的声音在圆塔里绕上去，绕到灯那里，散在光里。', style: { preset: 'sea-breath' } },
            '天开始亮了。退潮到了尽头，栈桥的边缘离开水面。',
            '<span class="hl">你把信按顺序叠好，放回红绳里。这一次，你知道每一封写着什么了。</span>'
          ]
        },

        end_keep: {
          ending: 'end_keep',
          clockTime: '02:40',
          text: [
            '你合上抽屉，把手放在上面停了一会儿。',
            '十一封信还在里面。红绳系得好好的。',
            { type: 'whisper', content: '有些话，她写了十一年都没准备好寄。你凭什么替她决定。' },
            '你关了灯，带上门。',
            '<span class="hl">钥匙你留下了。门还是不锁——她说过的。</span>'
          ]
        },

        end_letter: {
          ending: 'end_letter',
          clockTime: '05:30',
          text: [
            '你把第十二封折好，写上地址。',
            '这一次，收信人那一栏，你填了她。',
            '你走到栈桥尽头，把信投进退潮前的海里。',
            { type: 'echo', content: '——纸在水面上浮了一下，然后慢慢沉下去，像一封终于被拆开的信。', style: { preset: 'letter-ink' } },
            '<span class="hl">你没有写「再见」。你写的是：「我来了。」</span>'
          ]
        },

        end_sea: {
          ending: 'end_sea',
          clockTime: '04:58',
          text: [
            '你把十一封信摊开，一张张放到退潮的水里。',
            '纸吸了水，字开始化开。先是国家，然后是名字，最后是那些「给你」。',
            { type: 'whisper', content: '你没有念。海会替你念，用它的方式。' },
            '潮水往回走，把纸一张张带走。',
            '<span class="hl">海不留信。海只是把话，带到一个不用回信的地方。</span>'
          ]
        },

        end_lamp: {
          ending: 'end_lamp',
          clockTime: '06:03',
          text: [
            '你让灯亮着，下楼，带上门。',
            '天亮了，灯塔在日光里看起来很普通——一座旧的、掉了漆的圆塔。',
            { type: 'echo', content: '——可你知道，夜里它会亮。一圈一圈，铺到看不清的地方。', style: { preset: 'lamp-on' } },
            '你回头看了一眼。',
            '<span class="hl">灯还亮着。像她从没离开，像你从没真正走远。</span>'
          ]
        }
      }
    }
  ]
};
