/* =========================================================
   《折纸信笺》· 故事文件  archive/stoy7.js
   ---------------------------------------------------------
   档案七 · 故事
   雨后的旧书店即将歇业。你替店主整理最后一排书架时，
   在七本不同的旧书里，翻出了同一手字迹折成的书签信。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy7.js'] = {

  meta: {
    title: '折纸信笺',
    tagline: '档案七 · 旧书店',
    subtitle: '夹 在 第 一 百 页 的 折 痕',
    hint: '没 被 买 走 的 书 ， 替 人 保 管 了 六 个 秋 天',
    titleChars: ['折', '笺']
  },

  defaultTheme: 'bookshop',

  terms: {
    exlibris: { name: '藏书票', desc: '贴在旧书扉页的小方纸，刻着上一位主人的记号。' },
    foxing:   { name: '书斑',   desc: '纸张受潮氧化留下的淡褐色小点，越老的书越明显。' },
    spine:    { name: '书脊',   desc: '书本装订成册的背脊，翻得最多的一页总会自然摊开。' }
  },

  styleTokens: {
    colors: {
      ochre: '#d8b98a',
      rain:  '#8fb8c4',
      ink:   '#c7b59e',
      leaf:  '#9eb89a'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang'
    },
    presets: {
      'paper-fold': { animation: 'ink', font: '$fang', color: '$ochre', duration: 1200, glow: 'soft' },
      'rain-pane':  { animation: 'dissolve', font: '$kai', color: '$rain', letterSpacing: '.12em', duration: 1000 },
      'margin-note':{ animation: 'slide-left', font: '$kai', color: '$ink', duration: 900 },
      'autumn-leaf':{ animation: 'blur-in', font: '$fang', color: '$leaf', duration: 1100 }
    }
  },

  themes: {
    bookshop: {
      name: '旧纸',
      colors: {
        bg: '#100d0a',
        ink: '#d6cdc0',
        inkDim: '#887d6e',
        accent: '#d8b98a',
        accentDeep: '#947850',
        line: 'rgba(216,185,138,.15)'
      },
      titleGradient: ['#f5ead8', '#d8b98a', '#947850'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 72, color: [236, 218, 186], speed: 0.16, shootingStars: false },
        dust:  { enabled: true, count: 30, color: [216, 185, 138], size: 1.5, speed: 0.24 },
        fog: {
          enabled: true, animationDuration: 86,
          layers: [
            { x: '30%', y: '30%', color: 'rgba(216,185,138,.12)', size: '48%' },
            { x: '75%', y: '74%', color: 'rgba(148,120,80,.09)', size: '46%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '88%', color: 'rgba(216,185,138,.16)', size: '58%' },
        vignette: { enabled: true, strength: 0.84 }
      }
    },
    rainpane: {
      name: '雨窗',
      colors: {
        bg: '#091014',
        ink: '#c7d3d8',
        inkDim: '#6f828c',
        accent: '#8fb8c4',
        accentDeep: '#557b87',
        line: 'rgba(143,184,196,.15)'
      },
      titleGradient: ['#e4f0f4', '#8fb8c4', '#557b87'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: false, count: 0, color: [190, 216, 226], speed: 0, shootingStars: false },
        particles: { enabled: true, preset: 'rain', count: 32 },
        fog: {
          enabled: true, animationDuration: 70,
          layers: [
            { x: '50%', y: '40%', color: 'rgba(143,184,196,.12)', size: '54%' }
          ]
        },
        vignette: { enabled: true, strength: 0.84 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 53, punctDelay: 420, commaDelay: 215, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: false, statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    crane:    { name: '扁纸鹤书签', desc: '用方格稿纸折的，翅膀内侧写着「第一年秋，搬来街尾」。' },
    receipt:  { name: '旧购书小票', desc: '印泥淡得发粉，日期是六年前的十月九日。' },
    leaf:     { name: '压平的银杏叶', desc: '叶柄缠着一根极细的蓝线，夹在诗集第 102 页。' },
    stamp:    { name: '夜莺藏书票', desc: '木刻版画，画着一只停在墨水瓶边的细羽小鸟。' },
    pencil:   { name: '半截蓝铅笔', desc: '笔尾咬着浅印，与书页批注的颜色完全一样。' },
    lastSlip: { name: '第七张折笺', desc: '折成小方船，只写了一句：如果店关了，就把信带走吧。' }
  },

  memories: [
    { id: 'end_buy',    no: '01', name: '买下',   symbol: '▤', color: '#d8b98a',
      epilogue: '你买下了夹着折纸的那七本旧书。雨停时纸袋很沉，却刚好能抱满怀。' },
    { id: 'end_fold',   no: '02', name: '回折',   symbol: '✧', color: '#8fb8c4',
      epilogue: '你用柜台上的牛皮纸折了第八只书签放进橱窗缝里。风吹过时它轻轻晃了一下。' },
    { id: 'end_keep',   no: '03', name: '原样',   symbol: '·', color: '#a89f94',
      epilogue: '你把每一张折纸都按原页数夹回去。有些信本来就只是写给书架听的。' },
    { id: 'end_meet',   no: '04', name: '借伞',   symbol: '☂', color: '#9eb89a',
      epilogue: '收摊前玻璃门被推开，来人指着那本诗集问还在不在。你把装好的纸袋递了过去。' },
    { id: 'end_book',   no: '05', name: '成册',   symbol: '✎', color: '#c89ab2',
      epilogue: '你把七张折笺按年份抄进一只空白笔记本，扉页贴上了那枚夜莺藏书票。' }
  ],

  achievements: [
    { id: 'ach_crane',  name: '第一道折痕', desc: '在旧书脊里翻出了第一张折纸信笺。', symbol: '✧', color: '#d8b98a',
      unlock: { type: 'clue', id: 'crane' } },
    { id: 'ach_clues',  name: '拾页人', desc: '在歇业前的书架间收集了四件旧物。', symbol: '◇', color: '#8fb8c4',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_meet',   name: '雨后推门', desc: '抵达隐藏结局「借伞」。', symbol: '☂', color: '#9eb89a',
      unlock: { type: 'ending', id: 'end_meet' } },
    { id: 'ach_book',   name: '六秋成册', desc: '抵达隐藏结局「成册」。', symbol: '✎', color: '#c89ab2',
      unlock: { type: 'ending', id: 'end_book' } },
    { id: 'ach_all',    name: '旧书店终章', desc: '收集了《折纸信笺》的全部五个结局。', symbol: '▤', color: '#f0e2c8',
      unlock: { type: 'memoryAll', ids: ['end_buy', 'end_fold', 'end_keep', 'end_meet', 'end_book'] } }
  ],

  nights: [
    {
      id: 'bookshop_eve',
      order: 1,
      name: '雨后 · 最后一排架',
      desc: '门口挂着「清仓三日」的木牌，屋里飘着潮湿的旧纸香。',
      startNode: 'shop_bell',
      unlock: { type: 'always' },

      sceneTint: {
        shop_bell:  'radial-gradient(circle at 50% 30%, rgba(216,185,138,.15), transparent 65%)',
        shelf_end:  'radial-gradient(circle at 46% 48%, rgba(143,184,196,.15), transparent 65%)',
        poetry_row: 'radial-gradient(circle at 50% 56%, rgba(158,184,154,.14), transparent 66%)',
        closing:    'radial-gradient(circle at 50% 72%, rgba(216,185,138,.20), transparent 66%)'
      },

      decor: {
        shop_bell:  '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><rect x="20" y="64" width="60" height="22"/><line x1="34" y1="64" x2="34" y2="86"/><line x1="52" y1="64" x2="52" y2="86"/><line x1="68" y1="64" x2="68" y2="86"/></g>',
        shelf_end:  '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><polygon points="32,76 50,62 68,76 50,86"/><line x1="32" y1="76" x2="68" y2="76"/></g>',
        closing:    '<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><path d="M18 78 Q50 68 82 78"/><line x1="50" y1="68" x2="50" y2="86"/></g>'
      },

      hotspots: {
        shop_bell:  [{ x: '26%', y: '28%', text: '门框上那枚小铜铃响过之后，晃了很久才停。' }],
        shelf_end:  [{ x: '68%', y: '52%', text: '书脊上淡淡的折痕，说明有人每隔几个月就会来翻它。' }],
        closing:    [{ x: '52%', y: '24%', text: '玻璃窗外积着一洼水，倒映出斜对面路灯的晕圈。' }]
      },

      nodes: {
        shop_bell: {
          text: [
            '雨是在黄昏前停的，檐角还隔几秒落下一滴水。',
            '这家开在巷口的旧书店明天就要退租，大半书架已经空了，只剩最靠窗那一排没人动过。',
            '店主去后院煮茶了，临走递给你一捆麻绳，请你顺手把散页的书理一理。',
            { type: 'whisper', content: '你抽出一本深蓝色布面旧书时，书脊里滑出一只压得极扁的纸鹤。' }
          ],
          choices: [
            { text: '小心展开那只扁纸鹤看看内侧', to: 'open_crane', gainClue: 'crane', gainMemory: 1 },
            { text: '先去柜台翻翻旧账簿与小票', to: 'counter_check', gainClue: 'receipt' },
            { text: '把纸鹤搁在桌上，先听一会儿窗外滴水', to: 'rain_window' }
          ]
        },

        rain_window: {
          text: [
            '玻璃上还沾着细密的水痕，街道刚被洗过，行人走得很慢。',
            '窗台槽里躺着半截削得很尖的蓝色木头铅笔，笔尾有一排浅浅的牙印。',
            '你把铅笔捡起来，笔尖在指腹上沾了一小点淡蓝。'
          ],
          choices: [
            { text: '收起这截蓝铅笔，回头展开那只纸鹤', to: 'open_crane', gainClue: 'pencil', gainMemory: 1 },
            { text: '顺着书架往最里面一格翻找', to: 'shelf_end' }
          ]
        },

        counter_check: {
          gainMemory: 1,
          text: [
            '玻璃台板下压着许多陈年票根，最边角有一张六年前的购书小票，印泥淡得发粉。',
            '小票背面用极细的蓝铅笔写着三个字：留店寄放。',
            '店主曾说过，有位常客总在秋天来翻同一排书，却很少真的买走。'
          ],
          choices: [
            { text: '回到靠窗书架，看看刚才掉出的纸鹤', to: 'open_crane', gainClue: 'crane' },
            { text: '继续往诗集那一格找找看', to: 'poetry_row', gainMemory: 1 }
          ]
        },

        open_crane: {
          gainMemory: 2,
          text: [
            '方格稿纸已经被书页压得几乎没有厚度，展开时发出轻脆的沙响。',
            '纸背用克制的小楷写着两行字：',
            { type: 'echo', content: '「第一年秋，搬来街尾。屋里太安静，只好借这本旧书替我记一句今天下雨。」', style: { preset: 'paper-fold' } },
            '<span class="hl">你抬头扫过这一整排书脊，发现另有六本书的页口，都露出一角淡淡的稿纸边。</span>'
          ],
          choices: [
            { text: '依次抽出中间三本，读读第二到第四年', to: 'shelf_end', gainMemory: 1 },
            { text: '先抽出那本夹着银杏叶的诗集', to: 'poetry_row', gainClue: 'leaf', gainBond: 1 },
            { text: '在书页扉页里找找有没有署名', to: 'find_exlibris', gainClue: 'stamp' }
          ]
        },

        find_exlibris: {
          gainMemory: 1,
          text: [
            '扉页左下角贴着一枚方寸大小的木刻 {{exlibris}}，纸边泛起细密的 {{foxing}}。',
            '刻的是一只停在墨水瓶沿上的小夜莺，底下没有刻姓名，只刻了一行小字：给后来翻到这里的人。',
            { type: 'whisper', content: '原来从一开始，写信的人就不介意它们会被陌生人读见。' }
          ],
          choices: [
            { text: '继续翻看架上剩下的几本旧书', to: 'shelf_end', gainBond: 1 },
            { text: '去翻那本夹着银杏叶的薄诗集', to: 'poetry_row', gainClue: 'leaf' }
          ]
        },

        shelf_end: {
          gainMemory: 1,
          text: [
            '第二张折成三角形，写着换了一份夜班工作；第三张夹在地图集里，画了一小段去海边的铁路线。',
            '第四张和第五张相隔了整整十四个月，字迹比先前略微潦草，纸角沾着一点淡茶渍。',
            { type: 'echo', content: '「第五年秋，我还是没学会怎么告别。还好这家店还开着，书也还在原位。」', style: { preset: 'margin-note' } },
            '<span class="hl">六年的秋天被整齐地折进不同书本的第一百页，像一条无人打扰的暗河。</span>'
          ],
          choices: [
            { text: '翻开最后一本，取出第七张折笺', to: 'last_slip_node', gainClue: 'lastSlip', gainMemory: 1 },
            { text: '停一会儿，去看看那本薄诗集', to: 'poetry_row', gainClue: 'leaf' }
          ]
        },

        poetry_row: {
          gainMemory: 1,
          gainBond: 1,
          text: [
            '那本诗集的 {{spine}} 早已微松，一松手便自然摊在第 102 页。',
            '页间压着一枚脉络清透的干银杏叶，叶柄缠着一根极细的蓝线。',
            '页眉用蓝铅笔轻轻画了一道波浪线，底下是一句极短的诗：雨停以后，不必急着收伞。'
          ],
          choices: [
            { text: '合上诗集，去读最后那张折成小船的信', to: 'last_slip_node', gainClue: 'lastSlip' },
            { text: '把银杏叶仔细摆正，等店主回来', to: 'closing' }
          ]
        },

        last_slip_node: {
          gainMemory: 2,
          text: [
            '第七张纸折成一只很小的方船，纸面还很新，像是上星期才夹进去的。',
            '上面只有短短一行，墨色沉静：',
            { type: 'echo', content: '「看见门口贴了退租告示。如果店关了，翻到它们的人，请替我把这六个秋天带走吧。」', style: { preset: 'autumn-leaf' } },
            '<span class="hl">窗外天色彻底暗了下来，街灯一盏接一盏亮起。</span>'
          ],
          choices: [
            { text: '捧着这七本书走向亮灯的柜台', to: 'closing', gainMemory: 1 },
            { text: '在桌边坐一会儿，慢慢把折纸捋平', to: 'closing', gainBond: 1 }
          ]
        },

        closing: {
          gainMemory: 1,
          text: [
            '店主端着两杯热茶从后院出来，把收银台的小台灯拧亮了一格。',
            '门口的小铜铃被晚风轻轻撞响了一下，玻璃门外还亮着最后半小时的营业灯。',
            '<span class="hl">明天早上卷帘门落下以后，这排木书架就要拆成木板运走了。</span>',
            '七张折纸信笺安安静静地摊在你手边。'
          ],
          choices: [
            { text: '向店主付钱，把这七本旧书一并买下', to: 'end_buy' },
            { text: '用柜台牛皮纸折一只新书签留作回信', to: 'end_fold' },
            { text: '按原页数夹回书里，什么也不带走', to: 'end_keep' },
            { text: '把书装进纸袋，等雨夜最后一位推门的人', to: 'end_meet', require: ['leaf', 'receipt'] },
            { text: '把七张信抄进空白本，贴上那枚夜莺藏书票', to: 'end_book', require: ['stamp', 'lastSlip'], when: { memoryMin: 5 } }
          ]
        },

        end_buy: {
          ending: 'end_buy',
          text: [
            '店主没有收你折后的零头，只多递给你一只结实的牛皮纸袋。',
            '你把七本旧书一本本摞进去，纸鹤、银杏叶和方船都还好好夹在各自的第一百页。',
            '走出巷口时晚风微凉，怀里的旧纸却带着台灯烤过的暖意。',
            '<span class="hl">从今晚起，那六个秋天有了新的书架。</span>'
          ]
        },

        end_fold: {
          ending: 'end_fold',
          text: [
            '你向店主要了半张包装牛皮纸，顺着记忆里的折法，折出第八只方正的小纸船。',
            '你在内侧只写了六个字：读完了，很好。',
            '出门前，你把它轻轻卡在门框和木牌之间的细缝里。',
            '<span class="hl">风吹过巷口的时候，纸角微微颤了一下，像有人低头接过。</span>'
          ]
        },

        end_keep: {
          ending: 'end_keep',
          text: [
            '你把七张折笺按原来的折痕仔细折回原样，逐一夹回各自的那一页。',
            '明天它们会被装进打包箱，流向城里七个毫不相干的新书摊。',
            '也许过几年，会有七个不同的人在某个下雨的下午，各自拆开其中一个秋天。',
            '<span class="hl">你不曾占有它们，只是替时间检查了一遍封口。</span>'
          ]
        },

        end_meet: {
          ending: 'end_meet',
          text: [
            '你在柜台边多喝完了半杯热茶。离打烊只剩十分钟时，小铜铃忽然清脆地响了。',
            '一个收起黑伞的人站在门口，视线越过空架子，轻声问那本夹着银杏叶的诗集还在不在。',
            '你没有多问，只把装好的牛皮纸袋连同那张六年前的小票一起推过台面。',
            '<span class="hl">对方愣了两秒，忽然笑得很轻，说原来真的有人帮我收着。</span>'
          ]
        },

        end_book: {
          ending: 'end_book',
          text: [
            '你在店里买下一册空白线装本，借着台灯，一字不漏地把七张折笺按年份抄录进去。',
            '最后在扉页左下角，稳稳贴上了那枚停在墨水瓶边的夜莺藏书票。',
            '合上本子的时候，窗外彻底放晴，巷子上空露出两颗清亮的秋星。',
            '<span class="hl">旧书店会关门，但那些安静写过的话，终于有了一本属于自己的书。</span>'
          ]
        }
      }
    }
  ]
};
