/* =========================================================
   《雨天洗衣店》· 故事文件  archive/stoy9.js
   ---------------------------------------------------------
   档案九 · 故事
   凌晨一点二十分的大雨把你赶进一家二十四小时自助洗衣店。
   暖白日光灯下，四号滚筒慢慢转着，长椅上搁着一本没带走的口袋书。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy9.js'] = {

  meta: {
    title: '雨天洗衣店',
    tagline: '档案九 · 滚筒',
    subtitle: '四 十 五 分 钟 的 烘 干 余 温',
    hint: '雨 越 大 ， 玻 璃 门 里 的 柔 顺 剂 味 道 越 暖',
    titleChars: ['雨', '洗']
  },

  defaultTheme: 'laundromat',

  terms: {
    token:    { name: '洗衣代用币', desc: '黄铜色的小圆币，投进卡槽会发出清脆的当啷一声。' },
    softener: { name: '柔顺剂',   desc: '带着极淡的白皂与棉布香气，烘干后会留在领口很久。' },
    spin:     { name: '脱水档',   desc: '最后八分钟，滚筒加速旋转，把整晚的潮气甩进排水管。' }
  },

  styleTokens: {
    colors: {
      teal:   '#8fc9c2',
      cream:  '#e8dcc4',
      lav:    '#a8b2dc',
      amber:  '#d9b584'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang',
      mono: 'NG mono'
    },
    presets: {
      'drum-hum':   { animation: 'dissolve', font: '$kai', color: '$teal', letterSpacing: '.12em', duration: 1050 },
      'warm-lint':  { animation: 'lantern', font: '$fang', color: '$cream', duration: 1100, glow: 'soft' },
      'rain-door':  { animation: 'slide-left', font: '$kai', color: '$lav', duration: 950 },
      'timer-led':  { animation: 'blur-in', font: '$mono', color: '$amber', letterSpacing: '.16em', duration: 900 }
    }
  },

  themes: {
    laundromat: {
      name: '暖窗',
      colors: {
        bg: '#091012',
        ink: '#ced8d8',
        inkDim: '#738889',
        accent: '#8fc9c2',
        accentDeep: '#50857f',
        line: 'rgba(143,201,194,.15)'
      },
      titleGradient: ['#e9f5f3', '#8fc9c2', '#4c7f79'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 4 },
      background: {
        stars: { enabled: false, count: 0, color: [190, 224, 220], speed: 0, shootingStars: false },
        particles: { enabled: true, preset: 'rain', count: 34 },
        fog: {
          enabled: true, animationDuration: 76,
          layers: [
            { x: '28%', y: '34%', color: 'rgba(143,201,194,.14)', size: '50%' },
            { x: '76%', y: '72%', color: 'rgba(232,220,196,.09)', size: '48%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '86%', color: 'rgba(143,201,194,.16)', size: '58%' },
        vignette: { enabled: true, strength: 0.84 }
      }
    },
    spin_night: {
      name: '夜转',
      colors: {
        bg: '#0a0b14',
        ink: '#cdd2e2',
        inkDim: '#757d99',
        accent: '#a8b2dc',
        accentDeep: '#626d99',
        line: 'rgba(168,178,220,.15)'
      },
      titleGradient: ['#eaeefa', '#a8b2dc', '#626d99'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 4 },
      background: {
        stars: { enabled: true, count: 90, color: [204, 212, 240], speed: 0.2, shootingStars: false },
        particles: { enabled: true, preset: 'rain', count: 24 },
        fog: {
          enabled: true, animationDuration: 84,
          layers: [
            { x: '50%', y: '40%', color: 'rgba(168,178,220,.12)', size: '52%' }
          ]
        },
        vignette: { enabled: true, strength: 0.85 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 420, commaDelay: 210, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: true, clockTime: '01:20', statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    coins:    { name: '三枚代用币', desc: '零钱机吐出来的时候还带着微温，够一次完整烘干。' },
    book:     { name: '失主口袋书', desc: '夹着一张干透的巴士票，扉页写着「请借给等雨停的人」。' },
    sock:     { name: '失散的灰袜', desc: '挂在失物软木板上，旁边钉着五六只同样落单的袜子。' },
    detergent:{ name: '小袋白皂粉', desc: '贩卖机角落掉出来的一袋，闻起来像晒过太阳的床单。' },
    ledClock: { name: '红色倒计时', desc: '四号机显示屏跳着 18:00，像一盏安静的小夜灯。' },
    umbrella: { name: '透明塑料伞', desc: '门边伞桶里多出的一把，柄上贴着半张褪色胶带。' }
  },

  memories: [
    { id: 'end_warm',   no: '01', name: '暖衣',   symbol: '◎', color: '#8fc9c2',
      epilogue: '你把烘得蓬松发烫的毛衣抱在胸口走出店门。雨势小了，夜风也变得好说话。' },
    { id: 'end_coin',   no: '02', name: '借币',   symbol: '◐', color: '#d9b584',
      epilogue: '你把多换的一枚铜币递给忘带零钱的陌生人。两台机器并排嗡嗡转完了后半夜。' },
    { id: 'end_read',   no: '03', name: '读完',   symbol: '▤', color: '#a8b2dc',
      epilogue: '烘干结束的提示音响起时，你刚好合上口袋书最后一页，顺手写下一行新批注。' },
    { id: 'end_wait',   no: '04', name: '雨停',   symbol: '☁', color: '#9eb8a8',
      epilogue: '你没有急着走，靠在温热的玻璃门边听完最后十分钟雨声，直到路面泛出干净的银光。' },
    { id: 'end_dawn',   no: '05', name: '留香',   symbol: '✦', color: '#e0b8c4',
      epilogue: '把口袋书和多余的那枚代用币一起摆回四号机顶。下一场暴雨里，这里还会亮着灯。' }
  ],

  achievements: [
    { id: 'ach_spin',   name: '四号滚筒', desc: '在凌晨听完了圆窗后绵长的转动声。', symbol: '◎', color: '#8fc9c2',
      unlock: { type: 'flag', flag: 'startedDryer' } },
    { id: 'ach_clues',  name: '洗衣店夜巡', desc: '留意了自助洗衣店里的四件小物件。', symbol: '◇', color: '#a8b2dc',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_coin',   name: '一枚代用币', desc: '抵达隐藏结局「借币」。', symbol: '◐', color: '#d9b584',
      unlock: { type: 'ending', id: 'end_coin' } },
    { id: 'ach_dawn',   name: '留给下一场雨', desc: '抵达隐藏结局「留香」。', symbol: '✦', color: '#e0b8c4',
      unlock: { type: 'ending', id: 'end_dawn' } },
    { id: 'ach_all',    name: '一整夜白皂香', desc: '收集了《雨天洗衣店》的全部五个结局。', symbol: '☁', color: '#f0e6d8',
      unlock: { type: 'memoryAll', ids: ['end_warm', 'end_coin', 'end_read', 'end_wait', 'end_dawn'] } }
  ],

  nights: [
    {
      id: 'laundry_rain',
      order: 1,
      name: '暴雨 · 01:20',
      desc: '玻璃门外白茫茫一片，屋里只有烘干机温柔的嗡鸣。',
      startNode: 'duck_in',
      unlock: { type: 'always' },

      sceneTint: {
        duck_in:   'radial-gradient(circle at 50% 34%, rgba(143,201,194,.16), transparent 65%)',
        machine_4: 'radial-gradient(circle at 50% 48%, rgba(217,181,132,.16), transparent 64%)',
        bench_read:'radial-gradient(circle at 46% 58%, rgba(168,178,220,.15), transparent 66%)',
        beep_done: 'radial-gradient(circle at 50% 74%, rgba(143,201,194,.20), transparent 66%)'
      },

      decor: {
        duck_in:   '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><rect x="26" y="54" width="48" height="32" rx="3"/><circle cx="50" cy="70" r="10"/></g>',
        machine_4: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><circle cx="50" cy="70" r="13"/><circle cx="50" cy="70" r="8"/><path d="M44 70 Q50 64 56 70"/></g>',
        beep_done: '<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><line x1="20" y1="78" x2="80" y2="78"/><circle cx="50" cy="68" r="7"/></g>'
      },

      hotspots: {
        duck_in:   [{ x: '28%', y: '34%', text: '门楣上的暖白灯管微微闪了一下，把雨丝照成银针。' }],
        machine_4: [{ x: '66%', y: '62%', text: '圆玻璃后面两件毛衣正慢悠悠地翻着跟头。' }],
        bench_read:[{ x: '50%', y: '24%', text: '失物板上钉着七只孤零零的袜子和一枚钥匙扣。' }]
      },

      nodes: {
        duck_in: {
          clockTime: '01:20',
          text: [
            '突如其来的夜雨把半边肩膀浇透，你推开街角自助洗衣店的玻璃门。',
            '门关上的刹那，外头喧闹的雨声立刻退成一层低沉的白噪。',
            '满屋飘着温热的 {{softener}} 香气，四号烘干机顶上搁着一本翻旧的口袋书。',
            { type: 'whisper', content: '凌晨一点二十分，只有一台机器还在亮着红灯。' }
          ],
          choices: [
            { text: '先去兑币机换几枚洗衣代用币', to: 'exchange_coin', gainClue: 'coins', gainMemory: 1 },
            { text: '把湿外套脱下来，凑近四号机看看', to: 'machine_4', gainMemory: 1 },
            { text: '先站在门口把雨伞抖干净', to: 'umbrella_stand', gainClue: 'umbrella' }
          ]
        },

        umbrella_stand: {
          clockTime: '01:23',
          text: [
            '铁丝伞桶里插着一把没人认领的透明塑料伞，伞柄缠着半圈淡蓝色胶带。',
            '水珠顺着玻璃门内侧的暖气滑下来，在地面聚成一小块反光。',
            '墙角的软木失物板上，整齐地夹着几只永远等不到另一半的旧袜子。'
          ],
          choices: [
            { text: '看一眼失物板上的灰袜，去换硬币', to: 'exchange_coin', gainClue: 'sock', gainMemory: 1 },
            { text: '直接走向还在转动的四号机', to: 'machine_4' }
          ]
        },

        exchange_coin: {
          clockTime: '01:25',
          gainMemory: 1,
          text: [
            '兑币机哐当吐出三枚黄铜色的 {{token}}，握在手里意外地带着一点机器余温。',
            '旁边的小贩卖机槽口还躺着一袋大概被上一位客人遗忘的白皂粉。',
            '<span class="hl">两枚刚好够把湿外套和毛衣烘透，手里还会多出一枚。</span>'
          ],
          choices: [
            { text: '把湿衣服塞进五号烘干机投币启动', to: 'machine_4', gainClue: 'detergent', setFlag: 'startedDryer', gainMemory: 1 },
            { text: '拿着硬币去木长椅上歇一会儿', to: 'bench_read' }
          ]
        },

        machine_4: {
          clockTime: '01:30',
          gainMemory: 2,
          text: [
            '厚实的圆玻璃门合上，红色数字亮起：35:00。',
            '滚筒开始平稳转动，金属拉链偶尔轻叩玻璃，像某种让人安心的节拍。',
            '这时候玻璃门又被推开，一位拎着帆布袋的年轻人躲雨进来，摸遍口袋才发现手机没电、又没带硬币。',
            { type: 'echo', content: '「不好意思……请问这里能扫二维码吗？」他看着老式投币口无奈地笑了一下。', style: { preset: 'rain-door' } }
          ],
          choices: [
            { text: '把多出来的那枚代用币递过去', to: 'lend_coin', gainBond: 2, gainMemory: 1 },
            { text: '朝他指了指长椅和暖风口，自己翻翻口袋书', to: 'bench_read', gainClue: 'book' },
            { text: '安静盯着红色倒计时发一会儿呆', to: 'watch_led', gainClue: 'ledClock', setFlag: 'startedDryer' }
          ]
        },

        lend_coin: {
          clockTime: '01:35',
          gainMemory: 1,
          text: [
            '黄铜币落进卡槽发出一声清脆的当啷，隔壁的滚筒也跟着转了起来。',
            '他连声道谢，从帆布袋里摸出两颗柠檬硬糖塞进你掌心。',
            '<span class="hl">两台机器的嗡鸣叠在一起，像给这场暴雨铺了一层厚实的地毯。</span>'
          ],
          choices: [
            { text: '剥开一颗硬糖，拿过机顶那本口袋书翻看', to: 'bench_read', gainClue: 'book', gainBond: 1 },
            { text: '一起听着滚筒等倒计时归零', to: 'beep_done' }
          ]
        },

        watch_led: {
          clockTime: '01:38',
          gainMemory: 1,
          text: [
            '数字从 28:00 跳到 27:59，进入轻缓的 {{spin}} 预热段。',
            '圆窗后棉布和针织衫起起落落，每一圈都带起一点干爽的白皂清香。',
            { type: 'whisper', content: '大概只有自助洗衣店里，等待本身不需要任何理由。' }
          ],
          choices: [
            { text: '拿过机顶那本旧口袋书打发剩下的时间', to: 'bench_read', gainClue: 'book' },
            { text: '闭上眼睛靠着长椅等提示音', to: 'beep_done' }
          ]
        },

        bench_read: {
          clockTime: '01:46',
          gainMemory: 2,
          text: [
            '口袋书的扉页贴着一张微卷的便签：「请借给等雨停的人，看完放回四号机顶就行。」',
            '书页里夹着一张十年前的旧巴士票，空白处留着三四个不同字迹写下的雨夜日期。',
            { type: 'echo', content: '「二零二三年七月，衬衫湿透，但在烘干机前睡了二十分钟好觉。」', style: { preset: 'warm-lint' } },
            '<span class="hl">原来这间凌晨亮灯的小店，早就在不知不觉间收留过许多淋湿的夜晚。</span>'
          ],
          choices: [
            { text: '听着渐轻的雨声，安静读完最后几页', to: 'beep_done', gainMemory: 1 }
          ]
        },

        beep_done: {
          clockTime: '02:02',
          gainMemory: 1,
          text: [
            '哔——哔——五号机发出两声轻柔的结束提示音，红色数字停在 00:00。',
            '拉开圆玻璃门的一瞬，滚烫而蓬松的棉布暖气迎面扑过来。',
            '门外的大雨已经收成细细的雨丝，街灯在湿润的沥青上漾开温润的金光。',
            '<span class="hl">怀里的衣服干透了，凌晨两点的街道安静得像刚洗过一遍。</span>'
          ],
          choices: [
            { text: '把温热的毛衣套回身上，推门走入小雨', to: 'end_warm' },
            { text: '再靠门边多听十分钟，等到彻底雨停', to: 'end_wait' },
            { text: '把口袋书读完并在空白处添上今晚日期', to: 'end_read', require: ['book'] },
            { text: '和借币的陌生人互道晚安，各自走回夜色', to: 'end_coin', require: ['coins'] },
            { text: '把口袋书与多余那枚代用币一并留给下一场雨', to: 'end_dawn', require: ['book', 'coins'], when: { memoryMin: 5 } }
          ]
        },

        end_warm: {
          clockTime: '02:05',
          ending: 'end_warm',
          text: [
            '你把烘得发烫的毛衣抖开套上，白皂与暖风的味道立刻裹住了双肩。',
            '推开玻璃门，冷空气碰上温热的衣领，让人清醒得刚刚好。',
            '脚下的水洼映着店里暖白的灯光，你慢慢朝家的方向走去。',
            '<span class="hl">有时候扛过一场狼狈的夜雨，只需要一件刚烘好的热衣服。</span>'
          ]
        },

        end_coin: {
          clockTime: '02:05',
          ending: 'end_coin',
          text: [
            '你们几乎同时抱出热腾腾的衣物，玻璃门在身后轻轻合拢。',
            '他在路口转身扬了扬手：「下次下雨，我请回你两枚硬币。」',
            '舌尖还留着一点淡淡的柠檬糖甜味，连潮湿的夜路都显得短了一半。',
            '<span class="hl">一枚黄铜代用币很轻，却刚好换来了一整晚的暖意。</span>'
          ]
        },

        end_read: {
          clockTime: '02:05',
          ending: 'end_read',
          text: [
            '你在长椅上读完口袋书的最后一节，借柜台笔筒里的圆珠笔，在书尾空白处添了今晚的日期。',
            '「雨大，衣干，很好。」写完之后，你把书工整放回四号机顶。',
            '窗外雨声已经彻底歇下，远方高楼的轮廓在夜雾里渐渐清晰。',
            '<span class="hl">你成了这本书第五位深夜读者，也替下一位留了一句问候。</span>'
          ]
        },

        end_wait: {
          clockTime: '02:05',
          ending: 'end_wait',
          text: [
            '你抱着干爽的布袋重新坐回木长椅，没有急着推门。',
            '空荡荡的机器陆续暗下显示灯，只剩屋顶日光灯发出极轻的电流声。',
            '十分钟后最后一滴雨水离开檐角，你撑着干伞步入微凉清爽的街巷。',
            '<span class="hl">不必每次都迎着雨硬闯，等它停下来，同样也能回到家。</span>'
          ]
        },

        end_dawn: {
          clockTime: '02:05',
          ending: 'end_dawn',
          text: [
            '你把口袋书轻轻摆正，又把那枚微温的多余代用币压在便签一角。',
            '出门前你回头望了一眼暖白灯火里的滚筒排成安静的一列，像一排不会睡着的舷窗。',
            '白皂的清香跟着衣角飘出很远，天空边缘透出一丝极淡的靛蓝。',
            '<span class="hl">下一场骤雨来临的时候，推开这扇门的人也会刚好遇到一点好运。</span>'
          ]
        }
      }
    }
  ]
};
