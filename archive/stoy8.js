/* =========================================================
   《失眠钟表行》· 故事文件  archive/stoy8.js
   ---------------------------------------------------------
   档案八 · 故事
   巷尾有一家过了零点才亮灯的旧钟表行。
   店主修停掉的手表，不为让它们走准，
   只为替来客找回表针停住前那一分钟。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy8.js'] = {

  meta: {
    title: '失眠钟表行',
    tagline: '档案八 · 发条',
    subtitle: '零 点 前 六 分 钟 的 滴 答',
    hint: '表 停 的 地 方 ， 往 往 是 舍 不 得 走 的 那 一 分',
    titleChars: ['钟', '表']
  },

  defaultTheme: 'brass',

  terms: {
    mainspring: { name: '发条',   desc: '卷在发条盒里的细钢片，拧满之后会用整夜慢慢松开。' },
    escapement: { name: '擒纵轮', desc: '把持续的拉力切成一声一声滴答的齿轮，没有它，时间会一口气滑完。' },
    jewel:      { name: '红宝石轴承', desc: '机芯里极小的合成红宝石，用来减少齿轮转动时的磨损。' }
  },

  styleTokens: {
    colors: {
      brass:  '#ddb978',
      cobalt: '#92acc8',
      ruby:   '#cf8b88',
      ivory:  '#dfd6c5'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang',
      mono: 'NG mono'
    },
    presets: {
      'tick-mono':  { animation: 'slide-left', font: '$mono', color: '$brass', letterSpacing: '.14em', duration: 850 },
      'loupe-glow': { animation: 'lantern', font: '$kai', color: '$ivory', duration: 1100, glow: 'soft' },
      'gear-echo':  { animation: 'dissolve', font: '$fang', color: '$cobalt', duration: 1100 },
      'ruby-spark': { animation: 'blur-in', font: '$kai', color: '$ruby', duration: 1000, glow: 'soft' }
    }
  },

  themes: {
    brass: {
      name: '黄铜',
      colors: {
        bg: '#0c0a08',
        ink: '#d4ccc0',
        inkDim: '#877d6f',
        accent: '#ddb978',
        accentDeep: '#967846',
        line: 'rgba(221,185,120,.15)'
      },
      titleGradient: ['#f6ebd4', '#ddb978', '#8f7242'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 90, color: [240, 224, 190], speed: 0.18, shootingStars: false },
        dust:  { enabled: true, count: 28, color: [221, 185, 120], size: 1.4, speed: 0.22 },
        fog: {
          enabled: true, animationDuration: 84,
          layers: [
            { x: '34%', y: '34%', color: 'rgba(221,185,120,.12)', size: '48%' },
            { x: '74%', y: '72%', color: 'rgba(146,172,200,.09)', size: '46%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '90%', color: 'rgba(221,185,120,.16)', size: '56%' },
        vignette: { enabled: true, strength: 0.85 }
      }
    },
    midnight_oil: {
      name: '灯油',
      colors: {
        bg: '#080c13',
        ink: '#c6cfd9',
        inkDim: '#6f7d8d',
        accent: '#92acc8',
        accentDeep: '#566d87',
        line: 'rgba(146,172,200,.15)'
      },
      titleGradient: ['#e5eef7', '#92acc8', '#566d87'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 120, color: [198, 214, 232], speed: 0.22, shootingStars: false },
        fog: {
          enabled: true, animationDuration: 78,
          layers: [
            { x: '50%', y: '40%', color: 'rgba(146,172,200,.12)', size: '52%' }
          ]
        },
        vignette: { enabled: true, strength: 0.85 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 420, commaDelay: 215, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: true, clockTime: '23:54', statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    loupe:    { name: '修表放大镜', desc: '黑胶目镜圈磨得发亮，戴上之后连灰尘都慢了下来。' },
    hair:     { name: '卡住的细丝', desc: '一根极细的旧棉线卡在擒纵轮牙间，让表针停在十一点五十四。' },
    caseBack: { name: '表底刻字', desc: '内盖刻着「慢三分钟没关系」，笔画极浅。' },
    oilPin:   { name: '点油针', desc: '针尖只沾得住半粒芝麻大的表油。' },
    ledger:   { name: '深夜取表簿', desc: '三十个名字后面写着各自的停表时刻，没有一页写着「已取」。' },
    crown:    { name: '黄铜表冠', desc: '顺时针拧满是二十四圈，最后两圈会有一点温柔的阻力。' }
  },

  memories: [
    { id: 'end_wind',   no: '01', name: '上弦',   symbol: '⟳', color: '#ddb978',
      epilogue: '你拧满二十四圈发条，秒针重新跨过零点。走出巷口时，困意终于慢慢涌了上来。' },
    { id: 'end_stop',   no: '02', name: '停针',   symbol: '◷', color: '#92acc8',
      epilogue: '你没有把表针拨向此刻，而是让它继续停在 23:54。有些分钟本来就该留着不动。' },
    { id: 'end_slow',   no: '03', name: '慢三分', symbol: '☾', color: '#cf8b88',
      epilogue: '你照着内盖的刻字把快慢针调慢三分钟。从此以后，你总比世界晚一点告别。' },
    { id: 'end_pawn',   no: '04', name: '寄存',   symbol: '⌂', color: '#9ab8a0',
      epilogue: '你在取表簿上签了名字，把手表留在绒布盘里。睡不着的时候，你总还有个地方可去。' },
    { id: 'end_dawn',   no: '05', name: '零点后', symbol: '✦', color: '#c4b4e0',
      epilogue: '墙上四十七座老钟同时敲响零点时，整条巷子安静了一秒。你的表和它们错开半拍，轻轻走着。' }
  ],

  achievements: [
    { id: 'ach_loupe',  name: '齿轮之间', desc: '戴上目镜，看见了停表真正的原因。', symbol: '◎', color: '#ddb978',
      unlock: { type: 'clue', id: 'hair' } },
    { id: 'ach_clues',  name: '工作台巡礼', desc: '在零点钟表行记下了四件器具。', symbol: '◇', color: '#92acc8',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_slow',   name: '慢三分钟', desc: '抵达隐藏结局「慢三分」。', symbol: '☾', color: '#cf8b88',
      unlock: { type: 'ending', id: 'end_slow' } },
    { id: 'ach_dawn',   name: '错开半拍', desc: '抵达隐藏结局「零点后」。', symbol: '✦', color: '#c4b4e0',
      unlock: { type: 'ending', id: 'end_dawn' } },
    { id: 'ach_all',    name: '全部滴答', desc: '收集了《失眠钟表行》的全部五个结局。', symbol: '⟳', color: '#f2e4ca',
      unlock: { type: 'memoryAll', ids: ['end_wind', 'end_stop', 'end_slow', 'end_pawn', 'end_dawn'] } }
  ],

  nights: [
    {
      id: 'clock_night',
      order: 1,
      name: '巷尾 · 23:54',
      desc: '绿色玻璃罩台灯下，工作台摆着一只停了三年的机械表。',
      startNode: 'alley_lamp',
      unlock: { type: 'always' },

      sceneTint: {
        alley_lamp:  'radial-gradient(circle at 50% 34%, rgba(221,185,120,.15), transparent 65%)',
        open_case:   'radial-gradient(circle at 50% 50%, rgba(207,139,136,.15), transparent 64%)',
        wall_clocks: 'radial-gradient(circle at 30% 42%, rgba(146,172,200,.16), transparent 66%)',
        midnight_now:'radial-gradient(circle at 50% 72%, rgba(221,185,120,.22), transparent 66%)'
      },

      decor: {
        alley_lamp:  '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><circle cx="50" cy="70" r="14"/><line x1="50" y1="70" x2="50" y2="60"/><line x1="50" y1="70" x2="57" y2="66"/></g>',
        open_case:   '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><circle cx="50" cy="70" r="12"/><circle cx="50" cy="70" r="4"/><circle cx="62" cy="76" r="5"/></g>',
        midnight_now:'<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><circle cx="50" cy="70" r="15"/><line x1="50" y1="70" x2="50" y2="57"/></g>'
      },

      hotspots: {
        alley_lamp:  [{ x: '64%', y: '28%', text: '门楣木牌写着：只修慢表，不卖新表。' }],
        open_case:   [{ x: '44%', y: '66%', text: '机芯深处那粒红宝石轴承在灯下闪了一下。' }],
        wall_clocks: [{ x: '26%', y: '34%', text: '四十七座挂钟里，只有最边上一座没上发条。' }]
      },

      nodes: {
        alley_lamp: {
          clockTime: '23:54',
          text: [
            '失眠的第七个晚上，你顺着巷尾那盏绿色玻璃台灯推开了钟表行的木门。',
            '满墙挂钟发出高低不一的滴答声，混在一起反倒像细密的雨。',
            '老人从绿绒工作台后抬起眼，没有问你的名字，只朝你摊开一只铺着麂皮的小盘。',
            { type: 'whisper', content: '你从口袋里拿出那只停了三年的机械手表，指针卡在 23:54。' }
          ],
          choices: [
            { text: '把手表放进麂皮盘，请他打开后盖', to: 'open_case', gainMemory: 1 },
            { text: '先抬头看那一墙走得快慢不一的挂钟', to: 'wall_clocks' },
            { text: '翻看柜台角那本厚厚的取表簿', to: 'read_ledger', gainClue: 'ledger' }
          ]
        },

        wall_clocks: {
          clockTime: '23:55',
          gainMemory: 1,
          text: [
            '墙上挂着四十七座老钟，没有两座指着完全相同的一分钟。',
            '有的快七分，有的慢半小时，还有一座摆锤静止在正中央。',
            { type: 'echo', content: '「准点是车站的事，不是夜里的事。」老人一边擦镊子一边说。', style: { preset: 'gear-echo' } }
          ],
          choices: [
            { text: '回到绿绒工作台前，打开表盖', to: 'open_case', gainBond: 1 },
            { text: '翻一眼柜台边那本深夜取表簿', to: 'read_ledger', gainClue: 'ledger' }
          ]
        },

        read_ledger: {
          clockTime: '23:55',
          gainMemory: 1,
          text: [
            '发黄的直格簿子里写着三十个来客的停表时间：01:12、04:08、22:47……',
            '每个时刻后面只记着两三个字：「车开了」「灯灭了」「忘说了」。',
            '<span class="hl">整本簿子翻到最后，竟没有一行盖过「已取」的红章。</span>'
          ],
          choices: [
            { text: '合上簿子，把自己的手表放上工作台', to: 'open_case', gainMemory: 1 },
            { text: '问老人为什么大家都不来取表', to: 'ask_keeper', gainBond: 1 }
          ]
        },

        ask_keeper: {
          clockTime: '23:56',
          text: [
            '老人推了推鼻梁上的黑胶目镜，声音很平：',
            '「表修好以后，他们回去都能睡着了。睡着了的人，就不再半夜经过这条巷子。」',
            { type: 'whisper', content: '你低头看着自己腕上那道早已淡去的表带印。' }
          ],
          choices: [
            { text: '坐上高脚木凳，凑近绿灯看机芯', to: 'open_case', gainMemory: 1 }
          ]
        },

        open_case: {
          clockTime: '23:56',
          gainMemory: 2,
          text: [
            '开盖刀轻撬一下，不锈钢表底弹开，露出一片密致如星图的黄铜机芯。',
            '{{mainspring}} 已经松弛，{{escapement}} 静止不动，旁边的 {{jewel}} 映出一点微红。',
            '老人把一只磨得发亮的黑胶放大镜递到你手边：「你自己看看，它其实没坏。」'
          ],
          choices: [
            { text: '戴上放大镜细看擒纵轮的齿缝', to: 'see_thread', gainClue: 'loupe', gainMemory: 1 },
            { text: '翻过拆下来的不锈钢表底看内盖', to: 'read_back', gainClue: 'caseBack', gainBond: 1 },
            { text: '先不拿工具，只安静看着静止的齿轮', to: 'still_gears' }
          ]
        },

        see_thread: {
          clockTime: '23:57',
          gainMemory: 2,
          text: [
            '透过厚厚的凸透镜，机芯像一座忽然变大的微缩铜城。',
            '在两个极小的黄铜齿牙之间，卡着一根几乎看不见的灰白色细棉线。',
            { type: 'echo', content: '——那是三年前你帮人缝大衣纽扣时，不知怎么落进去的一丝线头。', style: { preset: 'ruby-spark' } },
            '<span class="hl">原来整整三年的停滞，只是一根两毫米长的棉线。</span>'
          ],
          choices: [
            { text: '用细镊子轻轻夹出那根棉线', to: 'clean_oil', gainClue: 'hair', setFlag: 'clearedGear' },
            { text: '顺手看看不锈钢内盖上有没有字', to: 'read_back', gainClue: 'caseBack' }
          ]
        },

        read_back: {
          clockTime: '23:57',
          gainMemory: 1,
          gainBond: 1,
          text: [
            '表底内盖借着绿光斜照，露出一行极细的手工刻字：慢三分钟没关系。',
            '当年送你这块表的人总爱迟到，每次跑着过来都要先看一眼你的表盘。',
            '你把内盖翻回来，指尖沿着圆弧慢慢摩挲了一圈。'
          ],
          choices: [
            { text: '接过点油针，给齿轮点上半滴新油', to: 'clean_oil', gainClue: 'oilPin' },
            { text: '戴上目镜找出卡住齿轮的东西', to: 'see_thread', gainClue: 'loupe' }
          ]
        },

        still_gears: {
          clockTime: '23:57',
          text: [
            '齿轮静止的样子其实很好看，每一枚锯齿都准确地嵌在下一枚的怀里。',
            '没有滴答声催促的时候，23:54 像一间不会熄灯的小房间。',
            { type: 'whisper', content: '也许你三年没拿它去修，是因为你也想把那一晚多留一会儿。' }
          ],
          choices: [
            { text: '接过工具，开始清理机芯', to: 'clean_oil', gainMemory: 1 }
          ]
        },

        clean_oil: {
          clockTime: '23:58',
          gainMemory: 1,
          text: [
            '细镊子把阻滞拨开，点油针在轴承上极轻地触了一下。',
            '摆轮微微晃了一毫米，像睡了很久的人翻了个身，随后发出第一声清脆的滴答。',
            '老人把表底轻轻按回原位，指了指侧面的黄铜表冠：',
            { type: 'echo', content: '「顺时针二十四圈。至于指针要拨到几点，归你自己定。」', style: { preset: 'tick-mono' } }
          ],
          choices: [
            { text: '握住黄铜表冠，准备听零点的钟声', to: 'midnight_now', gainClue: 'crown', gainMemory: 1 }
          ]
        },

        midnight_now: {
          clockTime: '23:59',
          gainMemory: 1,
          text: [
            '绿灯把桌面照成一块温和的湖面，满墙挂钟的摆锤开始渐渐同步。',
            '距离零点只剩最后几十秒，手表在你掌心里规律地跳着，微弱却笃定。',
            '<span class="hl">指针停着的时候，旧夜不会过去；指针走起来，明天就真的来了。</span>',
            '拇指和食指正捏在那枚温热的黄铜表冠上。'
          ],
          choices: [
            { text: '把发条拧满、对准此刻，跨过零点', to: 'end_wind' },
            { text: '拉出表冠，让它继续停在 23:54', to: 'end_stop' },
            { text: '把手表留在绒布盘里，签下名字寄存', to: 'end_pawn' },
            { text: '照内盖刻字，故意调慢整整三分钟', to: 'end_slow', require: ['caseBack'] },
            { text: '等四十七座挂钟敲完零点，再轻轻按下表冠', to: 'end_dawn', require: ['hair', 'ledger'], when: { memoryMin: 5 } }
          ]
        },

        end_wind: {
          clockTime: '00:01',
          ending: 'end_wind',
          text: [
            '你顺时针拧满二十四圈，感到最后两圈传来柔和的阻力。',
            '细长的蓝钢秒针越过十二点，一格一格走入新的一天。',
            '推门走出巷尾时，夜风不再显得漫长，眼皮也久违地沉了下来。',
            '<span class="hl">今晚你终于可以不用数秒针，安稳睡到天亮。</span>'
          ]
        },

        end_stop: {
          clockTime: '23:54',
          ending: 'end_stop',
          text: [
            '你轻轻拔出一格表冠，滴答声立刻停住。',
            '指针仍然安静地指在 23:54，像一张收进钱包里的旧车票。',
            '老人什么也没有劝，只替你用麂皮把表蒙擦亮，放回你掌心。',
            '<span class="hl">知道它随时可以走起来，本身就已经够了。</span>'
          ]
        },

        end_slow: {
          clockTime: '23:57',
          ending: 'end_slow',
          text: [
            '你把分针往回轻轻拨了三格，按下表冠，滴答声平稳地响了起来。',
            '墙上的大挂钟敲响零点时，你的手腕上还是昨天最后的三分钟。',
            '你把表戴回左腕，扣紧皮带，觉得这个微小的时差格外合身。',
            '<span class="hl">从此无论多匆忙的夜晚，你都替自己多留了三分钟余地。</span>'
          ]
        },

        end_pawn: {
          clockTime: '00:00',
          ending: 'end_pawn',
          text: [
            '你在深夜取表簿的新一页写下名字与 23:54，后面留了空白。',
            '手表放进绿绒盘里，像汇入了墙上那四十七座慢钟的呼吸。',
            '老人朝你点点头：「以后哪天想起来了，过了零点再来敲门。」',
            '<span class="hl">把时间寄存在别处之后，两手空空地回家反而轻快了许多。</span>'
          ]
        },

        end_dawn: {
          clockTime: '00:00',
          ending: 'end_dawn',
          text: [
            '第一声钟鸣从墙角响起，接着四十七座老钟参差不齐地敲过零点，整间屋子像浸在温水里。',
            '最后一声余音落尽的刹那，你把黄铜表冠轻轻按了回去。',
            '手表的滴答声比所有挂钟都晚了半拍，却清晰得像在回答。',
            '<span class="hl">你终于明白，失眠的人不是怕黑，只是在等一个肯陪自己慢半拍的夜。</span>'
          ]
        }
      }
    }
  ]
};
