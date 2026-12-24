/* =========================================================
   《夜航渡轮》· 故事文件  memory/story11.js
   ---------------------------------------------------------
   第十一篇 · 记忆
   下班后的末班跨海渡轮在二十三点四十五分起锚。
   你捧着一杯热大麦茶站在二层甲板，看雾灯在对岸缓缓明灭。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story11.js'] = {

  meta: {
    title: '夜航渡轮',
    tagline: '第十一夜 · 渡口',
    subtitle: '末 班 船 开 过 雾 灯 的 二 十 分 钟',
    hint: '甲 板 的 风 很 咸 ， 茶 杯 却 还 热 着',
    titleChars: ['夜', '渡']
  },

  defaultTheme: 'ferry',

  styleTokens: {
    colors: {
      deck:   '#dfba82',
      harbor: '#9ac2cf',
      hull:   '#8d9cab',
      tea:    '#cfa078'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang'
    },
    presets: {
      'deck-lamp':  { animation: 'lantern', font: '$kai', color: '$deck', duration: 1100, glow: 'soft' },
      'sea-mist':   { animation: 'dissolve', font: '$fang', color: '$harbor', letterSpacing: '.14em', duration: 1050 },
      'horn-echo':  { animation: 'slide-left', font: '$fang', color: '$hull', duration: 950 },
      'barley-tea': { animation: 'blur-in', font: '$kai', color: '$tea', duration: 1050 }
    }
  },

  themes: {
    ferry: {
      name: '渡口',
      colors: {
        bg: '#080e14',
        ink: '#c9d3dc',
        inkDim: '#708293',
        accent: '#dfba82',
        accentDeep: '#947448',
        line: 'rgba(223,186,130,.15)'
      },
      titleGradient: ['#f6ebd6', '#dfba82', '#8c6e42'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 115, color: [216, 224, 232], speed: 0.25, shootingStars: false },
        dust:  { enabled: true, count: 24, color: [154, 194, 207], size: 1.4, speed: 0.26 },
        fog: {
          enabled: true, animationDuration: 74,
          layers: [
            { x: '24%', y: '62%', color: 'rgba(154,194,207,.16)', size: '54%' },
            { x: '78%', y: '34%', color: 'rgba(223,186,130,.10)', size: '44%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '88%', color: 'rgba(223,186,130,.16)', size: '58%' },
        vignette: { enabled: true, strength: 0.85 }
      }
    },
    harbor_fog: {
      name: '港雾',
      colors: {
        bg: '#091117',
        ink: '#c5d3d9',
        inkDim: '#6d828d',
        accent: '#9ac2cf',
        accentDeep: '#567c8a',
        line: 'rgba(154,194,207,.15)'
      },
      titleGradient: ['#e6f2f6', '#9ac2cf', '#567c8a'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 80, color: [192, 220, 232], speed: 0.2, shootingStars: false },
        particles: { enabled: true, preset: 'rain', count: 24 },
        fog: {
          enabled: true, animationDuration: 80,
          layers: [
            { x: '50%', y: '44%', color: 'rgba(154,194,207,.14)', size: '56%' }
          ]
        },
        vignette: { enabled: true, strength: 0.84 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 420, commaDelay: 210, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: true, clockTime: '23:45', statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    token:    { name: '塑料船筹', desc: '淡绿色的圆形船筹，边缘被指腹磨得很滑。' },
    teaCup:   { name: '热大麦茶', desc: '码头自动贩卖机出的最后一杯，杯壁烫手。' },
    buoy:     { name: '三号雾灯浮标', desc: '每四秒闪一下橘光，刚好照亮船头翻起的白沫。' },
    lifebuoy: { name: '白漆救生圈', desc: '圈边印着渡轮名字「安澜二号」，漆裂了一道细纹。' },
    receipt:  { name: '夜班打卡条', desc: '折在风衣口袋里，打卡时间写着 23:21。' },
    glove:    { name: '靠栏的旧伞', desc: '长柄黑伞靠在木凳旁，伞尖还在滴水。' }
  },

  memories: [
    { id: 'end_shore',  no: '01', name: '靠岸',   symbol: '⚓', color: '#dfba82',
      epilogue: '零点零七分跳板落下。你走上湿漉漉的石阶，发现雨已经不知不觉停了。' },
    { id: 'end_return', no: '02', name: '返航',   symbol: '↺', color: '#9ac2cf',
      epilogue: '你没有下船，又买了一枚绿筹坐回原位。多吹二十分钟海风，也不算浪费。' },
    { id: 'end_tea',    no: '03', name: '分茶',   symbol: '☕', color: '#cfa078',
      epilogue: '你把还没开封的那袋暖手贴递给同靠栏杆的夜班护士。两杯白气在海风里并排散开。' },
    { id: 'end_cabin',  no: '04', name: '舱内',   symbol: '☾', color: '#98a6c4',
      epilogue: '你推开木门坐进暖黄的客舱，伴着柴油机低沉的震动闭上了眼。' },
    { id: 'end_bell',   no: '05', name: '汽笛',   symbol: '✦', color: '#b4c9a8',
      epilogue: '跨过零点的那一刻，渡轮朝着港雾拉了一声很轻的长笛。你忽然觉得明天也没那么难。' }
  ],

  achievements: [
    { id: 'ach_deck',   name: '二层甲板', desc: '顶着微咸的海风看完了半程雾灯。', symbol: '⚓', color: '#dfba82',
      unlock: { type: 'flag', flag: 'watchedBuoy' } },
    { id: 'ach_clues',  name: '渡口拾痕', desc: '在末班渡轮上留意了四处小细节。', symbol: '◇', color: '#9ac2cf',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_tea',    name: '同船一杯暖', desc: '抵达隐藏结局「分茶」。', symbol: '☕', color: '#cfa078',
      unlock: { type: 'ending', id: 'end_tea' } },
    { id: 'ach_bell',   name: '零点长笛', desc: '抵达隐藏结局「汽笛」。', symbol: '✦', color: '#b4c9a8',
      unlock: { type: 'ending', id: 'end_bell' } },
    { id: 'ach_all',    name: '往返两岸', desc: '收集了《夜航渡轮》的全部五个结局。', symbol: '↺', color: '#f2e6cf',
      unlock: { type: 'memoryAll', ids: ['end_shore', 'end_return', 'end_tea', 'end_cabin', 'end_bell'] } }
  ],

  nights: [
    {
      id: 'ferry_crossing',
      order: 1,
      name: '末班 · 23:45',
      desc: '跳板收起时，码头上的橘灯退成一排模糊的小点。',
      startNode: 'boarding',
      unlock: { type: 'always' },

      sceneTint: {
        boarding:  'radial-gradient(circle at 50% 35%, rgba(154,194,207,.16), transparent 65%)',
        upper_deck:'radial-gradient(circle at 50% 45%, rgba(223,186,130,.16), transparent 64%)',
        mid_water: 'radial-gradient(circle at 50% 56%, rgba(141,156,171,.16), transparent 66%)',
        near_pier: 'radial-gradient(circle at 50% 78%, rgba(223,186,130,.20), transparent 66%)'
      },

      decor: {
        boarding:  '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><path d="M16 78 Q34 72 50 78 T84 78"/><path d="M24 72 L34 62 L66 62 L76 72"/></g>',
        upper_deck:'<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><line x1="14" y1="68" x2="86" y2="68"/><line x1="14" y1="78" x2="86" y2="78"/><circle cx="72" cy="30" r="3"/></g>',
        near_pier: '<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><path d="M14 82 Q50 72 86 82"/><line x1="50" y1="24" x2="50" y2="74"/></g>'
      },

      hotspots: {
        boarding:  [{ x: '30%', y: '34%', text: '闸机旁摆着一只退了色的绿铁箱，专门收船筹。' }],
        upper_deck:[{ x: '72%', y: '28%', text: '对岸最高的楼顶红灯一明一暗，像在替船数拍子。' }],
        mid_water: [{ x: '50%', y: '68%', text: '船尾搅起一条发白的水路，很快就又合拢了。' }]
      },

      nodes: {
        boarding: {
          clockTime: '23:45',
          text: [
            '你踩着末班渡轮收跳板前的最后一声铃响跑上甲板。',
            '手心还攥着从售票窗找来的淡绿色塑料船筹和一杯滚烫的大麦茶。',
            '柴油机在脚底沉沉低鸣，船身轻轻晃了一下，离开了湿滑的石岸。',
            { type: 'whisper', content: '二十三点四十五分，整条航道上只剩这一艘亮灯的船。' }
          ],
          choices: [
            { text: '端着热茶走上二层露天甲板', to: 'upper_deck', gainClue: 'teaCup', gainMemory: 1 },
            { text: '把塑料船筹收进大衣口袋再看一眼打卡条', to: 'check_pocket', gainClue: 'token' },
            { text: '先推门看一眼一层暖黄色的客舱', to: 'lower_cabin' }
          ]
        },

        check_pocket: {
          clockTime: '23:48',
          gainMemory: 1,
          text: [
            '口袋里除了那枚温热的绿船筹，还有一张折成小方块的夜班打卡条：23:21。',
            '写字楼里的冷气还留在袖口上，一遇海风，衣料立刻变得潮润而柔软。',
            '<span class="hl">上了船以后，手机信号掉了一格，整个人反而松了下来。</span>'
          ],
          choices: [
            { text: '收好打卡条，拾级走上二层甲板', to: 'upper_deck', gainClue: 'receipt', gainMemory: 1 },
            { text: '留在底层客舱门口吹一会儿风', to: 'lower_cabin' }
          ]
        },

        lower_cabin: {
          clockTime: '23:49',
          text: [
            '客舱里只坐着四五个人：一个低头打盹的老人，两个提着工具箱的修路工，还有靠窗的一把长柄黑伞。',
            '暖黄色的顶灯在玻璃窗上映出双重的影子，外面是漆黑的海水。',
            '空气里混着淡淡的机油味和柑橘皮清香。'
          ],
          choices: [
            { text: '记下那把滴水的长柄黑伞，上二层透透气', to: 'upper_deck', gainClue: 'glove', gainBond: 1 },
            { text: '在木长椅上坐一会儿，听发动机低响', to: 'mid_water' }
          ]
        },

        upper_deck: {
          clockTime: '23:52',
          gainMemory: 2,
          text: [
            '二层甲板的白铁栏杆沾着细细的雨露，一只白漆救生圈牢牢挂在右舷。',
            '栏杆另一头站着一位穿深蓝外套的年轻人，刚把口罩拉到下巴下面，长长吐出一口白气。',
            '海面正中，三号雾灯浮标每四秒闪一次柔和的橘光。',
            { type: 'echo', content: '「今天雾不重，能看见对岸码头的钟楼。」对方朝海面轻声说了一句。', style: { preset: 'sea-mist' } }
          ],
          choices: [
            { text: '顺着他指的方向，数一数雾灯的间隔', to: 'count_buoy', gainClue: 'buoy', setFlag: 'watchedBuoy' },
            { text: '轻声应一句，递过口袋里未拆的暖手贴', to: 'share_warmth', gainBond: 2, gainMemory: 1 },
            { text: '靠着挂救生圈的右舷，安静喝一口热茶', to: 'drink_tea', gainClue: 'lifebuoy' }
          ]
        },

        count_buoy: {
          clockTime: '23:55',
          gainMemory: 1,
          text: [
            '一、二、三、四——橘光亮起，把翻涌的墨色浪花照亮一掌宽，又迅速隐回黑里。',
            '海风带着一点潮湿的盐味拂过额前，吹散了白日里攒下的闷热。',
            '<span class="hl">在陆地上四秒只够划过半条消息，在海面上四秒却够完整喘一口气。</span>'
          ],
          choices: [
            { text: '沿着甲板往船头走几步', to: 'mid_water', gainMemory: 1 },
            { text: '回头和穿深蓝外套的人聊两句', to: 'share_warmth', gainBond: 1 }
          ]
        },

        share_warmth: {
          clockTime: '23:56',
          gainMemory: 1,
          text: [
            '对方愣了一下，笑着接过暖手贴，说自己刚下急诊夜班，手确实冻得发僵。',
            '你们没有问彼此的名字，只聊起哪一家码头便利店的关东煮熬得最晚。',
            { type: 'echo', content: '——「每天坐这一班船的人，其实都只是想在回家前多留二十分钟给自己。」', style: { preset: 'barley-tea' } }
          ],
          choices: [
            { text: '一起靠着栏杆看船驶过航道中线', to: 'mid_water', gainBond: 1 }
          ]
        },

        drink_tea: {
          clockTime: '23:56',
          gainMemory: 1,
          text: [
            '你揭开纸杯盖，烘烤过的大麦香气混进微咸的夜风里。',
            '白漆救生圈上印着「安澜二号」，漆皮裂开一道细纹，露出底下的红防锈漆。',
            { type: 'whisper', content: '这艘船已经在这条窄海峡来来回回走了快二十年。' }
          ],
          choices: [
            { text: '捧着温热的杯子望向航道中央', to: 'mid_water', gainMemory: 1 }
          ]
        },

        mid_water: {
          clockTime: '23:59',
          gainMemory: 1,
          text: [
            '渡轮越过海峡正中，两岸的灯火此刻一样远，一样小。',
            '风声里夹着一丝极淡的水汽，船头驾驶室传出两下清脆的铜钟轻敲。',
            '<span class="hl">马上就要跨过零点，这一天所有的疲惫都将留在海的另一侧。</span>'
          ],
          choices: [
            { text: '迎着愈来愈近的对岸灯火走去船头', to: 'near_pier', gainMemory: 1 },
            { text: '慢悠悠把最后半杯大麦茶喝完', to: 'near_pier', gainBond: 1 }
          ]
        },

        near_pier: {
          clockTime: '00:05',
          gainMemory: 1,
          text: [
            '对岸码头的绿灯渐渐清晰，柴油机降低了转速，船身开始向橡胶护舷平稳靠拢。',
            '水手拎着缆绳走到船舷边，等待跳板发出一声钝响。',
            '<span class="hl">二十分钟的航程到了尽头，湿润的陆地就在一步之外。</span>'
          ],
          choices: [
            { text: '顺着人群走下跳板，踏回雨后的石阶', to: 'end_shore' },
            { text: '不下船，再投一枚船筹坐回对岸', to: 'end_return' },
            { text: '退回暖黄客舱，闭眼小憩到清舱', to: 'end_cabin' },
            { text: '和同船的夜班旅人道别，相约下次还坐末班', to: 'end_tea', require: ['teaCup', 'receipt'] },
            { text: '站在船头听渡轮拉响跨过零点的第一声汽笛', to: 'end_bell', require: ['buoy', 'lifebuoy'], when: { memoryMin: 5 } }
          ]
        },

        end_shore: {
          clockTime: '00:08',
          ending: 'end_shore',
          text: [
            '跳板咚的一声落稳，铁链轻轻晃动。',
            '你把空纸杯丢进码头入口的分类箱，抬头才发现雨已经完全停了，云缝里露出一小块干净的墨蓝。',
            '回家的石阶踩上去很稳，衣摆上的海风味一路陪着你走进巷口。',
            '<span class="hl">过了这一道海，今晚终于可以安心收工。</span>'
          ]
        },

        end_return: {
          clockTime: '00:12',
          ending: 'end_return',
          text: [
            '乘客散尽之后，你没有走下跳板，而是向水手晃了晃手里多买的一枚淡绿船筹。',
            '水手见怪不怪地笑了一下，重新拉起了铁链。',
            '渡轮调转船头驶回海心，整层甲板只剩你和一盏晃动的橘灯。',
            '<span class="hl">偶尔多买二十分钟飘在水上的夜色，是最便宜也最奢侈的休息。</span>'
          ]
        },

        end_tea: {
          clockTime: '00:08',
          ending: 'end_tea',
          text: [
            '靠岸前，你和穿深蓝外套的年轻人并肩看着跳板落下，彼此点了一下头。',
            '他在出口的便利店前挥了挥手，灯光把两个人的影子拉得很长。',
            '你摸了摸微温的口袋，想起那句「留二十分钟给自己」。',
            '<span class="hl">陌生人之间短短一程同船，有时比漫长的安慰更管用。</span>'
          ]
        },

        end_cabin: {
          clockTime: '00:09',
          ending: 'end_cabin',
          text: [
            '你推开木门回到客舱，选了最靠暖气管的一排旧木椅坐下。',
            '柴油机平稳的颤动从鞋底传上来，像一只缓慢拍着背的手。',
            '直到广播温柔地提醒终点已到，你才睁开眼，觉得整晚的紧绷都化开了一半。',
            '<span class="hl">原来不需要睡足八小时，有时候七分钟的安稳就足以重启一天。</span>'
          ]
        },

        end_bell: {
          clockTime: '00:08',
          ending: 'end_bell',
          text: [
            '就在船身轻贴橡胶护舷的那一瞬间，渡轮朝着港雾拉响了一声低沉柔和的长笛。',
            '笛声掠过漆黑的水面，在对岸楼群之间缓缓荡开一层回音。',
            '你握着冰凉的栏杆，看见三号雾灯浮标在远方又稳稳闪了一下。',
            '<span class="hl">新的一天刚刚开始，而你已经先听见了它温柔的回声。</span>'
          ]
        }
      }
    }
  ]
};
