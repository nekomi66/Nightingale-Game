/* =========================================================
   《旧电台》· 故事文件  memory/story8.js
   ---------------------------------------------------------
   第八篇 · 记忆
   搬家前的最后一夜，空屋子里的纸箱上放着一台老短波收音机。
   凌晨两点十四分，它在无人守听的波段上，播了一段十二年前的天气。
   纯数据文件 · 单引号 · 中文全角标点 · 无副作用
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story8.js'] = {

  meta: {
    title: '旧电台',
    tagline: '第八夜 · 短波',
    subtitle: '凌 晨 两 点 的 空 频',
    hint: '拧 到 最 左 边 的 时 候 ， 杂 音 会 变 轻',
    titleChars: ['旧', '台']
  },

  defaultTheme: 'shortwave',

  styleTokens: {
    colors: {
      dial:   '#e0b878',
      static: '#9bb8c8',
      copper: '#c48d68',
      night:  '#7c8ea8'
    },
    fonts: {
      song: 'NG song',
      kai:  'NG kai',
      fang: 'NG fang',
      mono: 'NG mono'
    },
    presets: {
      'wave-read':  { animation: 'slide-left', font: '$mono', color: '$static', letterSpacing: '.14em', duration: 900 },
      'dial-warm':  { animation: 'lantern', font: '$kai', color: '$dial', duration: 1100, glow: 'soft' },
      'old-echo':   { animation: 'dissolve', font: '$fang', color: '$copper', duration: 1200 },
      'midnight':   { animation: 'blur-in', font: '$kai', color: '$night', letterSpacing: '.16em', duration: 1000 }
    }
  },

  themes: {
    shortwave: {
      name: '短波',
      colors: {
        bg: '#090d14',
        ink: '#c9cfd8',
        inkDim: '#768294',
        accent: '#e0b878',
        accentDeep: '#9e7e4e',
        line: 'rgba(224,184,120,.14)'
      },
      titleGradient: ['#f5e7ca', '#e0b878', '#8d6e42'],
      typography: {
        fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 130, color: [224, 212, 186], speed: 0.28, shootingStars: false },
        dust:  { enabled: true, count: 24, color: [224, 184, 120], size: 1.4, speed: 0.25 },
        fog: {
          enabled: true, animationDuration: 76,
          layers: [
            { x: '24%', y: '28%', color: 'rgba(110,136,168,.13)', size: '48%' },
            { x: '76%', y: '72%', color: 'rgba(224,184,120,.09)', size: '44%' }
          ]
        },
        glow: { enabled: true, x: '50%', y: '92%', color: 'rgba(224,184,120,.16)', size: '56%' },
        vignette: { enabled: true, strength: 0.85 }
      }
    },
    static: {
      name: '杂音',
      colors: {
        bg: '#0c1016',
        ink: '#c4ced6',
        inkDim: '#6f7e8c',
        accent: '#9bb8c8',
        accentDeep: '#5c7888',
        line: 'rgba(155,184,200,.14)'
      },
      titleGradient: ['#e5eff4', '#9bb8c8', '#5c7888'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase: '17px',
        lineHeight: 2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 110, color: [190, 214, 228], speed: 0.22, shootingStars: false },
        fog: {
          enabled: true, animationDuration: 84,
          layers: [
            { x: '50%', y: '40%', color: 'rgba(155,184,200,.11)', size: '54%' }
          ]
        },
        particles: { enabled: true, preset: 'motes', count: 22 },
        vignette: { enabled: true, strength: 0.84 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 52, punctDelay: 420, commaDelay: 210, paraDelay: 320, endStartDelay: 1400 },
    hotspotDuration: 3500,
    features: { clock: true, clockTime: '02:14', statsBar: true, hotspots: true, achievements: true }
  },

  clues: {
    antenna:  { name: '拉出的天线', desc: '第三节略微弯了，指着窗外东北角。' },
    tape:     { name: '一卷空白磁带', desc: '外壳贴着纸条：七月十四日，晴，风二级。' },
    battery:  { name: '两节旧电池', desc: '绿皮掉了一半，却还带着一点余电。' },
    freqCard: { name: '频率手抄卡', desc: '铅笔写着七行数字，最底下一行被橡皮擦淡了。' },
    keyTag:   { name: '房门塑料牌', desc: '背面用圆珠笔抄着一个旧区号。' },
    notebook: { name: '搬家清单', desc: '所有家具都划掉了，只有收音机后面留着空。' }
  },

  memories: [
    { id: 'end_pack',   no: '01', name: '装箱',   symbol: '⌷', color: '#9bb8c8',
      epilogue: '天亮后搬家车到了楼下。你把收音机塞进最轻的那个纸箱，一路上它再没响过。' },
    { id: 'end_listen', no: '02', name: '听完',   symbol: '◎', color: '#e0b878',
      epilogue: '你坐在地板上听完最后一串气压读数。窗帘亮起来的时候，电池刚好耗尽。' },
    { id: 'end_reply',  no: '03', name: '回拨',   symbol: '⌁', color: '#c48d68',
      epilogue: '你在天明前打通了那个早已改号的旧座机。忙音响了七声，像替十二年前补上了一句晚安。' },
    { id: 'end_leave',  no: '04', name: '留下',   symbol: '⌂', color: '#8fa89b',
      epilogue: '你把收音机留在空窗台上，天线半拉着。下一位住进来的人，也许会在某个雨夜拧开它。' },
    { id: 'end_record', no: '05', name: '录下',   symbol: '◉', color: '#c2a8dc',
      epilogue: '红灯灭下去之前，磁带正好转到尽头。你带走了一盘装满海风和旧天气的杂音。' }
  ],

  achievements: [
    { id: 'ach_tune',   name: '对准刻度', desc: '你在杂音之间停住了一秒。', symbol: '◎', color: '#e0b878',
      unlock: { type: 'flag', flag: 'tunedClear' } },
    { id: 'ach_clues',  name: '空屋拾遗', desc: '搬空之前，你翻完了房间里留下的物件。', symbol: '◇', color: '#9bb8c8',
      unlock: { type: 'cluesCount', count: 4 } },
    { id: 'ach_record', name: '一盘天气', desc: '把十二年前的预报录进了空白磁带。', symbol: '◉', color: '#c2a8dc',
      unlock: { type: 'ending', id: 'end_record' } },
    { id: 'ach_reply',  name: '七声忙音', desc: '朝着旧区号拨出了一通不会接通的电话。', symbol: '⌁', color: '#c48d68',
      unlock: { type: 'ending', id: 'end_reply' } },
    { id: 'ach_all',    name: '所有波段', desc: '收集了《旧电台》的全部五个结局。', symbol: '✦', color: '#f0d8a8',
      unlock: { type: 'memoryAll', ids: ['end_pack', 'end_listen', 'end_reply', 'end_leave', 'end_record'] } }
  ],

  nights: [
    {
      id: 'radio_night',
      order: 1,
      name: '短波 · 02:14',
      desc: '纸箱已经封好，只剩一台还在发亮的旧收音机。',
      startNode: 'empty_room',
      unlock: { type: 'always' },

      sceneTint: {
        empty_room:  'radial-gradient(circle at 50% 35%, rgba(110,136,168,.16), transparent 65%)',
        dial_glow:   'radial-gradient(circle at 50% 48%, rgba(224,184,120,.18), transparent 64%)',
        window_air:  'radial-gradient(circle at 50% 25%, rgba(130,170,196,.16), transparent 68%)',
        before_dawn: 'radial-gradient(circle at 50% 78%, rgba(224,184,120,.20), transparent 66%)'
      },

      decor: {
        empty_room: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.45"><rect x="26" y="64" width="48" height="22" rx="2"/><line x1="66" y1="64" x2="78" y2="26"/></g>',
        dial_glow:  '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5"><line x1="18" y1="74" x2="82" y2="74"/><line x1="44" y1="68" x2="44" y2="80"/><circle cx="72" cy="74" r="5"/></g>',
        before_dawn:'<g stroke="currentColor" stroke-width="0.35" fill="none" opacity="0.45"><path d="M12 78 Q50 66 88 78"/><line x1="20" y1="84" x2="80" y2="84"/></g>'
      },

      hotspots: {
        empty_room: [{ x: '68%', y: '28%', text: '墙上留着一块浅色的长方形，是书架搬走后的印子。' }],
        dial_glow:  [{ x: '34%', y: '68%', text: '刻度盘最左端有一道细小的指甲划痕。' }],
        window_air: [{ x: '54%', y: '24%', text: '对面楼只有七层还亮着一盏厨房灯。' }]
      },

      nodes: {
        empty_room: {
          clockTime: '02:14',
          text: [
            '屋子里的东西在傍晚就已经搬得差不多了。',
            '地板上摆着七个封好胶带的纸箱，像七块安静的灰砖。',
            '最靠窗的那一只箱盖上，放着一台巴掌宽的旧短波收音机。',
            '它没有插电，背面的电池盖却微微发温。',
            { type: 'whisper', content: '你明明记得，前天晚上就已经把它关掉了。' }
          ],
          choices: [
            { text: '走过去，把旋钮拧大一点', to: 'dial_glow', gainMemory: 1 },
            { text: '先去翻桌角那张搬家清单', to: 'check_list', gainClue: 'notebook' },
            { text: '坐回纸箱边，听它自己响着', to: 'sit_still' }
          ]
        },

        check_list: {
          clockTime: '02:17',
          gainMemory: 1,
          text: [
            '清单压在一枚空茶杯底下，纸边卷了起来。',
            '床垫、书桌、台灯、冬衣，每一行都被黑色签字笔斜斜划过。',
            '只有最后一行写着「收音机」，后面既没有打钩，也没有写箱号。',
            '<span class="hl">有些物件你一直拖到最后才收，其实只是还没想好要不要带着它走。</span>'
          ],
          choices: [
            { text: '把天线一节一节拉出来', to: 'pull_antenna', gainClue: 'antenna' },
            { text: '回到收音机前听刻度盘的声音', to: 'dial_glow' }
          ]
        },

        sit_still: {
          clockTime: '02:18',
          text: [
            '你背靠着空墙坐下来，膝盖曲起。',
            '屋子空了以后，连水管的回声都显得很远。',
            '收音机里是平稳的沙沙声，像隔着一层毛玻璃听雨。',
            '过了一会儿，沙沙声里忽然浮出一声很短的报时蜂鸣。'
          ],
          choices: [
            { text: '站起身，去摸那只黄铜旋钮', to: 'dial_glow', gainMemory: 1 },
            { text: '拉开窗帘看一眼外面的夜色', to: 'window_air' }
          ]
        },

        pull_antenna: {
          clockTime: '02:21',
          gainMemory: 1,
          text: [
            '金属天线拉到第四节的时候，发出极轻的一声咔哒。',
            '第三节略微有些弯，那是很多年前从写字台摔下去撞出来的。',
            '你把它朝东北角偏了两厘米，屋里的杂音立刻收窄了一半。',
            { type: 'echo', content: '——「往北转一点，海边的台总躲在那个角度。」', style: { preset: 'old-echo' } }
          ],
          choices: [
            { text: '把耳朵凑近扬声器', to: 'dial_glow', setFlag: 'tunedClear' },
            { text: '顺手翻一下收音机底部的电池仓', to: 'battery_check', gainClue: 'battery' }
          ]
        },

        battery_check: {
          clockTime: '02:24',
          text: [
            '你推开背面的塑料盖，里面躺着两节绿皮旧电池。',
            '商标上的年份早已磨花，正极冒出一点细白的盐霜。',
            '按理说它们早就该没电了，可刻度盘后面那枚橘色小灯，仍然稳稳地亮着。'
          ],
          choices: [
            { text: '合上盖子，慢慢旋转调频钮', to: 'dial_glow', gainMemory: 1 },
            { text: '把电池拆出来放在掌心', to: 'window_air' }
          ]
        },

        dial_glow: {
          clockTime: '02:28',
          gainMemory: 1,
          text: [
            '橘黄色的刻度灯映在你指节上，像一点极小的炉火。',
            '指针在 7.12 兆赫的位置停了一下，杂音后面漏出一个平缓的女声。',
            { type: 'echo', content: '「东海近岸，偏南风二级，能见度良好。夜里多云，有轻雾。」', style: { preset: 'wave-read' } },
            '<span class="hl">那个口音你认得，是十二年前你住过的海滨小城。</span>',
            '可那座气象台早在十年前就已经撤并，不再用短波播报了。'
          ],
          choices: [
            { text: '在纸箱夹缝里找旧频率卡', to: 'find_card', gainClue: 'freqCard' },
            { text: '把收音机端到窗台边', to: 'window_air', gainBond: 1 },
            { text: '不动旋钮，继续听下去', to: 'deep_broadcast', setFlag: 'tunedClear' }
          ]
        },

        find_card: {
          clockTime: '02:32',
          gainMemory: 2,
          text: [
            '你在最小那只纸箱的折耳下面，摸到一张泛黄的硬卡纸。',
            '上面用铅笔抄着七行频率，字迹工整，每一行旁边都画着一朵小小的云或伞。',
            '最底下一行被橡皮擦得很浅，对着窗外路灯斜看，才辨出「凌晨二时·补报」几个字。',
            { type: 'whisper', content: '当年失眠的时候，你们总把收音机放在床头当闹钟。' }
          ],
          choices: [
            { text: '按卡上最后一行微调刻度', to: 'deep_broadcast', gainMemory: 1, setFlag: 'tunedClear' },
            { text: '翻看纸箱最底层有没有别的东西', to: 'find_tape', gainClue: 'tape' }
          ]
        },

        find_tape: {
          clockTime: '02:36',
          gainMemory: 1,
          gainBond: 1,
          text: [
            '防潮纸底下压着一卷未拆封的六十分钟空白磁带。',
            '外壳贴着半张白色标签纸：七月十四日，晴，风二级。',
            '那天你收拾行李去往另一座城市，临出门把磁带忘在了抽屉最里面。',
            '<span class="hl">收音机侧面那个红色的录音键，竟然还能按得下去。</span>'
          ],
          choices: [
            { text: '把磁带装进仓里，先不按录音', to: 'deep_broadcast' },
            { text: '带着磁带走到窗边透口气', to: 'window_air' }
          ]
        },

        window_air: {
          clockTime: '02:40',
          text: [
            '你推开一掌宽的窗缝，初秋的凉风顺着袖口钻进来。',
            '楼下的香樟树在路灯里一动不动，柏油路面泛着干爽的灰光。',
            '桌上躺着一串明天要交给房东的钥匙，塑料牌背面写着一行早已模糊的旧区号。'
          ],
          choices: [
            { text: '把塑料牌翻过来仔细辨认数字', to: 'read_tag', gainClue: 'keyTag' },
            { text: '关上窗，回到短波前听下一段', to: 'deep_broadcast', gainMemory: 1 },
            { text: '靠着窗框发一会儿呆', to: 'quiet_pause' }
          ]
        },

        read_tag: {
          clockTime: '02:43',
          gainMemory: 1,
          gainBond: 1,
          text: [
            '塑料牌上的圆珠笔墨水渗进划痕里，洗也洗不掉。',
            '那是旧宅的座机号。房子拆迁之后，那串数字就成了空号。',
            '你把手机从口袋里拿出来，屏幕亮起，信号格满着，却一时没有按下去。'
          ],
          choices: [
            { text: '先放回口袋，去听广播怎么收尾', to: 'deep_broadcast' },
            { text: '在窗边等天色变浅', to: 'before_dawn' }
          ]
        },

        quiet_pause: {
          clockTime: '02:45',
          text: [
            '远方的高架桥偶有一辆货车开过，尾灯像一根细红线拉过去又断开。',
            '屋里的沙沙声和外头的风声混在一起，分不清哪一边更真实。',
            { type: 'whisper', content: '搬过三次家之后，你其实已经不太记得海的味道了。' }
          ],
          choices: [
            { text: '转身走回收音机旁', to: 'deep_broadcast', gainMemory: 1 }
          ]
        },

        deep_broadcast: {
          clockTime: '02:49',
          gainMemory: 2,
          text: [
            '广播里的声音慢了下来，报完气压和潮位，停顿了足足五秒。',
            '电流里夹着一声极轻的翻纸声，像播音员临时多看了一眼手边的便签。',
            { type: 'echo', content: '「以上是七月十四日夜间补报。明晨转晴，出门前请关好北窗。」', style: { preset: 'dial-warm' } },
            '<span class="hl">那一天正是你离开海边的前一晚。</span>',
            '原来并不是时间倒流，只是你心里一直没有把那一夜的天气播完。'
          ],
          choices: [
            { text: '坐在地板上，安静听完最后一段杂音', to: 'before_dawn', gainMemory: 1 },
            { text: '检查箱子与窗台，准备迎接天亮', to: 'before_dawn', gainBond: 1 }
          ]
        },

        before_dawn: {
          clockTime: '02:58',
          gainMemory: 1,
          text: [
            '东边的云层底下透出一线发青的灰白，离天亮只剩不到两小时。',
            '刻度盘上的橘色灯珠微微暗了一格，扬声器里的声音越来越轻，像退到门外的脚步。',
            '<span class="hl">搬家车七点会准时停在楼下，这一屋子旧夜很快就要清空。</span>',
            '你看着手边这台温热的旧收音机。'
          ],
          choices: [
            { text: '关掉开关，把它妥帖装进纸箱', to: 'end_pack' },
            { text: '什么也不做，陪它听到电量耗尽', to: 'end_listen' },
            { text: '按塑料牌上的旧号拨一次电话', to: 'end_reply', require: ['keyTag', 'freqCard'] },
            { text: '按下红色录音键，把这段杂音录进磁带', to: 'end_record', require: ['tape', 'antenna'] },
            { text: '把它留在窗台上，送给下一位住客', to: 'end_leave', when: { memoryMin: 5 } }
          ]
        },

        end_pack: {
          clockTime: '03:02',
          ending: 'end_pack',
          text: [
            '你把旋钮向左拧到底，听见一声干脆的咔哒。',
            '橘色小灯熄灭了，屋子重新归于安静。',
            '你撕开一截宽胶带，把收音机包进旧毛衣里，放进最轻的那个纸箱。',
            '<span class="hl">有些声音不必一直响着，只要知道它在箱底，搬去哪一座城都不算太远。</span>'
          ]
        },

        end_listen: {
          clockTime: '03:02',
          ending: 'end_listen',
          text: [
            '你没有碰开关，只是靠在箱边闭上眼睛。',
            '气压、风向、潮位，一串串慢吞吞的数字从黑暗里淌过。',
            '直到第一班公交车的声音从楼下传来，橘灯闪了两下，彻底暗了下去。',
            '<span class="hl">你终于完整听完了十二年前漏掉的那一晚。</span>'
          ]
        },

        end_reply: {
          clockTime: '03:02',
          ending: 'end_reply',
          text: [
            '你照着塑料牌背面的数字，把那个早已作废的区号和号码一个一个按进手机。',
            '听筒里先是一段极轻的空白，随后响起规律的忙音。',
            '一、二、三……你数到第七声才挂断。',
            '<span class="hl">收音机里的杂音也在同一刻停住，像那头终于收到了一声回信。</span>'
          ]
        },

        end_leave: {
          clockTime: '03:02',
          ending: 'end_leave',
          text: [
            '你把收音机端正地摆在空窗台中央，天线留出两节，对着东北角的海方向。',
            '纸箱搬空以后，阳光顺着窗棂斜照在灰色的塑料外壳上。',
            '锁门前你回头看了一眼，它安静得像房间里本来就长出来的一件东西。',
            '<span class="hl">有些记忆放回风里，比锁进箱子更轻。</span>'
          ]
        },

        end_record: {
          clockTime: '03:02',
          ending: 'end_record',
          text: [
            '红色录音键沉沉落下去，磁带轴发出几乎听不见的转动声。',
            '窗外泛起鱼肚白，收音机把最后几句潮汐和轻雾全送进了黑色的磁粉里。',
            '啪的一声，按键弹起，磁带刚好转到尽头。',
            '<span class="hl">你把这卷温热的磁带放进大衣内袋，像揣住了一小截不会天亮的凌晨。</span>'
          ]
        }
      }
    }
  ]
};
