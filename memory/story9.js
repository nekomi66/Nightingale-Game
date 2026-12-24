/* =========================================================
   《冬夜温室》· 故事文件  memory/story9.js
   ---------------------------------------------------------
   第九篇 · 记忆
   今年最冷的一场雪夜，你走进一座废弃的植物玻璃温室。
   暖气管偶尔发出一声钝响，花架尽头，还有一株没署名的白山茶。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story9.js'] = {

  meta: {
    title: '冬夜温室',
    tagline: '第九夜 · 玻璃雾',
    subtitle: '雪 落 在 暖 气 管 停 下 之 前',
    hint: '玻 璃 顶 上 的 霜 越 厚 ， 里 面 越 安 静',
    titleChars: ['温', '室']
  },

  defaultTheme: 'glasshouse',

  meter: { name: '室温', unit: '°C', start: 6.4, min: 0, max: 12, warnAt: 2.5, decay: 0.35 },

  styleTokens: {
    colors: {
      pine:     '#96c9b8',
      frost:    '#c9dbe2',
      camellia: '#e8d8d4',
      pipe:     '#c79a72'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang'
    },
    presets: {
      'frost-breath': { animation: 'dissolve', font: '$kai', color: '$frost', letterSpacing: '.12em', duration: 1100 },
      'petal-soft':   { animation: 'blur-in', font: '$fang', color: '$camellia', duration: 1200, glow: 'soft' },
      'warm-valve':   { animation: 'lantern', font: '$kai', color: '$pipe', duration: 1000, glow: 'soft' },
      'green-echo':   { animation: 'slide-left', font: '$fang', color: '$pine', duration: 950 }
    }
  },

  themes: {
    glasshouse: {
      name: '玻璃雾',
      colors: {
        bg: '#081111',
        ink: '#c7d5d2',
        inkDim: '#6f8783',
        accent: '#96c9b8',
        accentDeep: '#568576',
        line: 'rgba(150,201,184,.15)'
      },
      titleGradient: ['#e7f3ef', '#96c9b8', '#4f7a6c'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 95, color: [204, 232, 224], speed: 0.2, shootingStars: false },
        particles: { enabled: true, preset: 'snow', count: 32 },
        fog: {
          enabled: true, animationDuration: 82,
          layers: [
            { x: '26%', y: '24%', color: 'rgba(150,201,184,.14)', size: '48%' },
            { x: '74%', y: '72%', color: 'rgba(201,219,226,.09)', size: '50%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '90%', color: 'rgba(150,201,184,.14)', size: '56%' },
        vignette: { enabled: true, strength: 0.84 }
      }
    },
    camellia: {
      name: '白茶',
      colors: {
        bg: '#110e10',
        ink: '#d8cfd2',
        inkDim: '#8c7e83',
        accent: '#e2c4be',
        accentDeep: '#9e7c76',
        line: 'rgba(226,196,190,.15)'
      },
      titleGradient: ['#f6ecea', '#e2c4be', '#9e7c76'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 80, color: [242, 224, 220], speed: 0.18, shootingStars: false },
        particles: { enabled: true, preset: 'snow', count: 24 },
        fog: {
          enabled: true, animationDuration: 90,
          layers: [
            { x: '50%', y: '38%', color: 'rgba(226,196,190,.11)', size: '50%' }
          ]
        },
        vignette: { enabled: true, strength: 0.82 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 54, punctDelay: 430, commaDelay: 220, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: false, statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    thermometer: { name: '水银温度计', desc: '吊在铁架上，红线停在零上六度。' },
    valve:       { name: '生锈的暖气阀', desc: '拧半圈会冒出一小团白气。' },
    wateringCan: { name: '白铁喷壶', desc: '壶底还剩半寸未结冰的水。' },
    tagWood:     { name: '木质花签', desc: '铅笔写着「等立春」，背面没有名字。' },
    scarf:       { name: '一条灰色围巾', desc: '叠在木凳上，带着一点松木味。' },
    glassPane:   { name: '裂开的顶玻璃', desc: '雪粒从两毫米的缝里飘进来，落不到地上就化了。' }
  },

  memories: [
    { id: 'end_bloom',  no: '01', name: '留暖',   symbol: '❀', color: '#e2c4be',
      epilogue: '你拧开阀门又替花盆裹上围巾。第二天雪停时，最外层那片花瓣松开了一点。' },
    { id: 'end_take',   no: '02', name: '抱走',   symbol: '⌂', color: '#96c9b8',
      epilogue: '你把整只陶盆抱回自己窗台。那座废弃温室终于彻底安静下来。' },
    { id: 'end_snow',   no: '03', name: '听雪',   symbol: '❄', color: '#c9dbe2',
      epilogue: '你没有碰阀门，只陪它在逐渐变冷的玻璃下坐到天明。有些东西原本就不必强留。' },
    { id: 'end_letter', no: '04', name: '续签',   symbol: '✎', color: '#c79a72',
      epilogue: '你在木签背面添了一行今天的日期。下一次推门的人，会知道它度过了最冷的夜。' },
    { id: 'end_spring', no: '05', name: '立春',   symbol: '✦', color: '#d8cf96',
      epilogue: '你把裂缝糊严、添了温水，守到管道重新响起。离春天还有四十三天，但已经够近了。' }
  ],

  achievements: [
    { id: 'ach_warm',   name: '半圈白气', desc: '你让沉寂的暖气管又响了起来。', symbol: '♨', color: '#c79a72',
      unlock: { type: 'flag', flag: 'valveTurned' } },
    { id: 'ach_clues',  name: '温室巡夜', desc: '你检查了玻璃屋里的四件旧物。', symbol: '◇', color: '#96c9b8',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_spring', name: '四十三天', desc: '抵达了隐藏结局「立春」。', symbol: '✦', color: '#d8cf96',
      unlock: { type: 'ending', id: 'end_spring' } },
    { id: 'ach_letter', name: '无名木签', desc: '在木签背面写下了新的日期。', symbol: '✎', color: '#e2c4be',
      unlock: { type: 'ending', id: 'end_letter' } },
    { id: 'ach_all',    name: '一整座冬夜', desc: '收集了《冬夜温室》的全部五个结局。', symbol: '❀', color: '#f0e0dc',
      unlock: { type: 'memoryAll', ids: ['end_bloom', 'end_take', 'end_snow', 'end_letter', 'end_spring'] } }
  ],

  nights: [
    {
      id: 'greenhouse_night',
      order: 1,
      name: '雪夜 · 玻璃屋',
      desc: '外头零下九度，玻璃门内还留着一点湿润的土气。',
      startNode: 'push_door',
      unlock: { type: 'always' },

      sceneTint: {
        push_door:   'radial-gradient(circle at 50% 25%, rgba(150,201,184,.16), transparent 65%)',
        white_bud:   'radial-gradient(circle at 50% 48%, rgba(226,196,190,.16), transparent 64%)',
        boiler_corner:'radial-gradient(circle at 30% 70%, rgba(199,154,114,.16), transparent 62%)',
        deep_cold:   'radial-gradient(circle at 50% 60%, rgba(201,219,226,.18), transparent 68%)'
      },

      decor: {
        push_door: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><path d="M18 84 L18 42 Q50 18 82 42 L82 84"/><line x1="50" y1="22" x2="50" y2="84"/></g>',
        white_bud: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><circle cx="50" cy="68" r="7"/><path d="M50 75 L50 90"/><path d="M50 82 Q40 78 36 84"/></g>',
        deep_cold: '<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.4"><line x1="15" y1="28" x2="85" y2="28"/><line x1="35" y1="28" x2="48" y2="42"/></g>'
      },

      hotspots: {
        push_door: [{ x: '28%', y: '34%', text: '门把手缠着一圈旧棉布，防止冬天粘手。' }],
        white_bud: [{ x: '66%', y: '56%', text: '花盆边缘印着一圈浅白色的水碱。' }],
        deep_cold: [{ x: '50%', y: '22%', text: '玻璃拱顶积了一层匀净的雪，像扣着一只白碗。' }]
      },

      nodes: {
        push_door: {
          text: [
            '铁门上的雪被你推落了一小撮，落在鞋面上没有化。',
            '温室里比外面暖一点，空气里有湿泥土、枯叶和生锈铁管的味道。',
            '两排长木架大多已经空了，只剩最尽头那一只粗陶盆。',
            { type: 'whisper', content: '你答应过那个人，大雪的夜里要替她来看一眼。' }
          ],
          choices: [
            { text: '先看柱子上挂着的温度计', to: 'check_thermo', gainClue: 'thermometer' },
            { text: '直接沿着过道走到尽头看花', to: 'white_bud', gainMemory: 1 },
            { text: '站在门口听一会儿雪落在玻璃顶上的声音', to: 'door_snow' }
          ]
        },

        door_snow: {
          text: [
            '雪落在大面积的玻璃上，不是沙沙的，而是一种很轻的闷响。',
            '头顶正中有一块三角形的旧玻璃裂了细缝，几粒极小的雪从那里钻进来。',
            '它们落在半空就化成了看不见的水汽。'
          ],
          choices: [
            { text: '记下那道裂缝的位置，往里走', to: 'white_bud', gainClue: 'glassPane', gainMemory: 1 },
            { text: '先去摸墙角那排暖气管', to: 'boiler_corner' }
          ]
        },

        check_thermo: {
          gainMemory: 1,
          text: [
            '水银温度计吊在生锈的挂钩上，刻度纸受潮发卷。',
            '红色液柱停在零上六度多一点，贴着最低安全线。',
            '过道旁的木凳上叠着一条灰色羊毛围巾，像是上次照看的人忘在这里的。'
          ],
          choices: [
            { text: '拿起那条围巾搭在臂弯里', to: 'white_bud', gainClue: 'scarf', gainBond: 1 },
            { text: '顺着暖气管走到角落检查阀门', to: 'boiler_corner' }
          ]
        },

        boiler_corner: {
          gainMemory: 1,
          text: [
            '墙角的铸铁暖气管几乎已经凉透，只在弯头处还有一点微弱的温意。',
            '一只红色的旧手轮卡在半开不闭的位置，上面积着薄灰。',
            { type: 'echo', content: '——「不要拧太紧，老管道受不住太大的气压。」', style: { preset: 'green-echo' } }
          ],
          choices: [
            { text: '试着往左轻轻拧半圈', to: 'turn_valve', gainClue: 'valve', setFlag: 'valveTurned' },
            { text: '不去惊动老管道，先去看白山茶', to: 'white_bud' }
          ]
        },

        turn_valve: {
          gainMemory: 1,
          text: [
            '手轮发出一声沉重的铁锈摩擦，接着管壁深处传来咕噜一声水响。',
            '一小团白气从接口处滋出来，很快消散在冷空气里。',
            '<span class="hl">掌心贴在铁管上，几秒之后终于感到一丝缓慢回升的暖度。</span>'
          ],
          choices: [
            { text: '拍掉手上的铁锈，走向尽头的花架', to: 'white_bud', gainBond: 1 }
          ]
        },

        white_bud: {
          gainMemory: 2,
          text: [
            '粗陶盆里是一株半人高的白山茶，深绿的叶片擦得很干净。',
            '枝顶缀着三颗鼓胀的花苞，最靠光的那一颗已经露出一点洁白的边。',
            '盆土边缘插着一根细木签，上面用铅笔写着三个字：等立春。',
            { type: 'echo', content: '「如果我回来晚了，别让它冻死在最冷那一晚。」', style: { preset: 'petal-soft' } },
            '<span class="hl">她把钥匙交给你的时候，甚至没有说自己要去哪座城市。</span>'
          ],
          choices: [
            { text: '拔出木签翻看背面', to: 'read_wood', gainClue: 'tagWood' },
            { text: '去水池边提那只白铁喷壶', to: 'water_can', gainClue: 'wateringCan' },
            { text: '搬过矮木凳，坐在花盆对面', to: 'sit_flower' }
          ]
        },

        read_wood: {
          gainMemory: 1,
          gainBond: 1,
          text: [
            '木签背面什么也没有写，只有几道浅浅的指甲刻痕，像是数过天数。',
            '你数了数，一共十七道。那是她最后一次来温室之前的十七天。',
            '花签插回土里时，泥土松软微凉，还保留着一点湿意。'
          ],
          choices: [
            { text: '去检查喷壶里剩下的水', to: 'water_can', gainClue: 'wateringCan' },
            { text: '抬头看玻璃顶上的裂缝与积雪', to: 'check_roof', gainClue: 'glassPane' }
          ]
        },

        water_can: {
          gainMemory: 1,
          text: [
            '白铁喷壶靠在水泥槽边，壶嘴挂着一颗没滴下来的水珠。',
            '你晃了晃，里面还剩半寸冷水，尚未结冰。',
            '冬夜浇透水会伤根，只能沿着盆边极轻地润一圈。'
          ],
          choices: [
            { text: '沿着陶盆边沿点几滴水', to: 'deep_cold', gainBond: 1, setFlag: 'wateredLight' },
            { text: '放下喷壶，抬头检查玻璃顶', to: 'check_roof', gainClue: 'glassPane' }
          ]
        },

        check_roof: {
          gainMemory: 1,
          text: [
            '最冷的风正是从花架正上方那道细缝漏下来的。',
            '你站在木凳上刚好能摸到铁框边缘，指尖立刻被冻得发麻。',
            '工作台抽屉里还有半卷透明封箱胶和一叠旧报纸。'
          ],
          choices: [
            { text: '裁下胶带把裂缝细细糊严', to: 'deep_cold', gainMemory: 1, setFlag: 'sealedRoof' },
            { text: '下来歇口气，不折腾了', to: 'deep_cold' }
          ]
        },

        sit_flower: {
          text: [
            '你在矮木凳上坐下，呼出的白气在花叶间慢慢散开。',
            '周围几十只空盆排成整齐的灰影子，像一场散场很久的聚会。',
            { type: 'whisper', content: '有时候人留下一株植物，只是为了给另一个人一个推门的理由。' }
          ],
          choices: [
            { text: '起身去看看暖气和盆土', to: 'deep_cold', gainMemory: 1 }
          ]
        },

        deep_cold: {
          gainMemory: 1,
          text: [
            '后半夜的雪越下越密，玻璃拱顶上的白光把整座温室映得微微发亮。',
            '温度计的红线又往下挪了一小格，离零度只剩窄窄一截。',
            '<span class="hl">这是今年最冷的三个小时，熬过去，天就会亮。</span>',
            '白山茶安静地立在灰白的雪光里，像在等你替它做决定。'
          ],
          choices: [
            { text: '替花盆裹好围巾，把暖气留给这一夜', to: 'end_bloom' },
            { text: '什么也不再改，陪它安静听雪到天亮', to: 'end_snow' },
            { text: '抱起陶盆，带它回自己的屋子', to: 'end_take' },
            { text: '在木签背面写下今晚的日期', to: 'end_letter', require: ['tagWood'] },
            { text: '守到暖气回温、顶缝严实，等天边发白', to: 'end_spring', require: ['valve', 'glassPane'], when: { memoryMin: 5 } }
          ]
        },

        end_bloom: {
          ending: 'end_bloom',
          text: [
            '你把灰色围巾一圈圈绕在粗陶盆外，打了一个松散的结。',
            '暖气管发出低沉而平稳的水声，玻璃内壁慢慢凝出一层柔和的水雾。',
            '离开前你回头看了一眼，最外侧那片白色花瓣已经微微松开。',
            '<span class="hl">你不曾问她什么时候回来，只是先替她保住了这一个冬天。</span>'
          ]
        },

        end_take: {
          ending: 'end_take',
          text: [
            '你把围巾裹在陶盆外侧，弯腰将它稳稳抱进怀里。',
            '推门走入风雪的时候，叶片轻轻扫过你的下巴，带着一点潮湿的冷香。',
            '回到家，你把它放在朝南的窗台，第二天早晨太阳刚好落在最顶那颗花苞上。',
            '<span class="hl">有些等待不必留在空房子里，带在身边同样算数。</span>'
          ]
        },

        end_snow: {
          ending: 'end_snow',
          text: [
            '你重新坐回矮木凳，把双手插进大衣口袋。',
            '玻璃上的霜花从四边一点一点向中间合拢，世界小得只剩这几平米。',
            '你没有拧阀门，也没有写字，只是把这一整个雪夜的安静都记了下来。',
            '<span class="hl">天亮推门时，雪停了，空气干净得像什么也没有发生过。</span>'
          ]
        },

        end_letter: {
          ending: 'end_letter',
          text: [
            '你从口袋里摸出半截铅笔，在「等立春」的背面工整地写下今晚的日期。',
            '下面添了极短的四个字：雪大，无恙。',
            '木签重新插进微湿的土里，像一封不用邮票的回信。',
            '<span class="hl">无论谁在春天推开这扇铁门，都会知道今晚有人来过。</span>'
          ]
        },

        end_spring: {
          ending: 'end_spring',
          text: [
            '顶缝糊严之后，最后一点穿堂风也停了。',
            '你守着低声作响的铁管坐到清晨六点，温度计的红线稳稳停在零上七度。',
            '天光透进白雾时，第一朵白山茶无声地舒展了半寸。',
            '<span class="hl">离立春还有四十三天，可你在雪夜里先替它借来了一寸春天。</span>'
          ]
        }
      }
    }
  ]
};
