(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy3.js'] = {

  meta: {
    title: '杯底',
    tagline: '第一夜 · 瓷',
    subtitle: '一 只 茶 杯 和 一 个 纸 杯',
    hint: '所 有 温 度 都 会 凉 下 来',
    titleChars: ['杯', '底']
  },

  defaultTheme: 'porcelain',

  themes: {
    porcelain: {
      name: '瓷',
      colors: { bg:'#0a0c0e', ink:'#ccd4da', inkDim:'#69737d', accent:'#9ac8e0', accentDeep:'#5a7c94', line:'rgba(154,200,224,.14)' },
      titleGradient: ['#e2ecf2','#9ac8e0','#5a7c94'],
      typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2.05, letterSpacing:'.05em' },
      ui: { borderRadius: 2 },
      background: {
        parallax: 0.5,
        stars: { enabled:true, count:70, color:[200,220,240], speed:.4, shootingStars:false },
        fog: { enabled:true, animationDuration:90, layers:[{ x:'30%', y:'25%', color:'rgba(90,124,148,.12)', size:'48%' }] },
        particles: { enabled:true, preset:'motes', count:28 },
        vignette: { enabled:true, strength:.86 }
      }
    },
    crema: {
      name: '褐',
      colors: { bg:'#0c0a08', ink:'#d4c8ba', inkDim:'#7a6e60', accent:'#c89870', accentDeep:'#8a6244', line:'rgba(200,152,112,.15)' },
      titleGradient: ['#ecdfd0','#c89870','#8a6244'],
      typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2.05, letterSpacing:'.05em' },
      ui: { borderRadius: 2 },
      background: {
        parallax: 0.45,
        stars: { enabled:true, count:50, color:[232,210,180], speed:.35, shootingStars:false },
        fog: { enabled:true, animationDuration:100, layers:[{ x:'60%', y:'30%', color:'rgba(140,100,60,.10)', size:'46%' }] },
        particles: { enabled:true, preset:'ash', count:22 },
        vignette: { enabled:true, strength:.88 }
      }
    },
    night: {
      name: '夜',
      colors: { bg:'#05060c', ink:'#c0c8d8', inkDim:'#5e6678', accent:'#8a90d8', accentDeep:'#4a5088', line:'rgba(138,144,216,.14)' },
      titleGradient: ['#dcdcf2','#8a90d8','#4a5088'],
      typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2.05, letterSpacing:'.05em' },
      ui: { borderRadius: 2 },
      background: {
        parallax: 0.6,
        stars: { enabled:true, count:120, color:[210,218,240], speed:.5, shootingStars:true, shootingInterval:[14000,24000] },
        fog: { enabled:true, animationDuration:110, layers:[{ x:'50%', y:'60%', color:'rgba(70,80,140,.15)', size:'54%' }] },
        aurora: { enabled:true, duration:85, opacity:.26, colors:['rgba(90,110,200,.12)','rgba(120,100,180,.10)','rgba(70,130,180,.08)'] },
        particles: { enabled:true, preset:'fireflies', count:20 },
        vignette: { enabled:true, strength:.9 }
      }
    },
    stain: {
      name: '痕',
      colors: { bg:'#0b0a08', ink:'#d0c4b2', inkDim:'#786a56', accent:'#c0a878', accentDeep:'#806a44', line:'rgba(192,168,120,.14)' },
      titleGradient: ['#ece0c8','#c0a878','#806a44'],
      typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2.05, letterSpacing:'.05em' },
      ui: { borderRadius: 2 },
      background: {
        parallax: 0.35,
        stars: { enabled:true, count:40, color:[220,200,170], speed:.3, shootingStars:false },
        fog: { enabled:true, animationDuration:130, layers:[{ x:'40%', y:'50%', color:'rgba(140,110,70,.10)', size:'52%' }] },
        glow: { enabled:true, x:'50%', y:'108%', color:'rgba(224,192,128,.14)', size:'60%' },
        particles: { enabled:true, preset:'embers', count:18 },
        grain: { enabled:true, opacity:.04 },
        vignette: { enabled:true, strength:.88 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay:54, punctDelay:420, commaDelay:220, paraDelay:320, endStartDelay:1500 },
    hotspotDuration: 3600,
    features: { clock:false, statsBar:true, hotspots:true, achievements:true }
  },

  clues: {
    tea:    { name:'泡开的茶',   desc:'叶片在水里慢慢舒展开。' },
    chip:   { name:'磕掉的一角', desc:'格子边沿露出的木茬。' },
    crema:  { name:'咖啡油脂',   desc:'深褐色的一层，会慢慢散开。' },
    warm:   { name:'纸杯的温度', desc:'透过薄薄一层纸传过来的热。' },
    ring:   { name:'杯底的痕迹', desc:'一圈褐色，不深，也不算浅。' },
    steam:  { name:'升起的热气', desc:'从杯口出来，撞到瓷壁上，又散开。' },
    spoon:  { name:'一把小勺',   desc:'银色。搅过咖啡，也搅过茶。' },
    window: { name:'窗外的树',   desc:'树干上有一道很长的旧伤疤。' },
    night:  { name:'加班夜',     desc:'灯亮到凌晨。' },
    wash:   { name:'水声',       desc:'哗啦哗啦，把一切都冲干净。' },
    newcup: { name:'新的杯子',   desc:'同样是白的，但比你新，比你亮。' },
    drawer: { name:'抽屉深处',   desc:'关了很久了。木头味比外面浓。' },
    again:  { name:'重逢',       desc:'你被拿出来的那一天，光比记忆里亮。' }
  },

  memories: [
    { id:'end_clean',  no:'01', name:'干净', symbol:'○', color:'#a0b8c8', epilogue:'干净有干净的好。' },
    { id:'end_trace',  no:'02', name:'痕迹', symbol:'◌', color:'#b88860', epilogue:'杯底留着一点味道，像一枚洗不掉的印章。' },
    { id:'end_empty',  no:'03', name:'空',   symbol:'□', color:'#7a7a84', epilogue:'格子里的木头味和昨天一样。' },
    { id:'end_again',  no:'04', name:'余味', symbol:'✧', color:'#e0c080', epilogue:'杯底那圈褐色，忽然浮起了一点点咖啡的味道。' },
    { id:'end_same',   no:'05', name:'一样', symbol:'≈', color:'#8fc8b8', epilogue:'第二天，他还是那个时间来的。' },
    { id:'end_dry',    no:'06', name:'干',   symbol:'▫', color:'#c8b8a0', epilogue:'干干净净，什么也没留下。' },
    { id:'end_newcup', no:'07', name:'替代', symbol:'◐', color:'#b0b8c8', epilogue:'他被换掉了。你也差不多。' },
    { id:'end_drawer', no:'08', name:'深处', symbol:'▣', color:'#8a7860', epilogue:'柜门关上的时候，你什么也没听见。' },
    { id:'end_forever',no:'09', name:'很久', symbol:'∞', color:'#d0b8e0', epilogue:'很久以后，你还是记得他的味道。' },
    { id:'end_meet',   no:'10', name:'重逢', symbol:'✺', color:'#f0d090', epilogue:'外面的光比记忆里亮。他不在那里。但你在。' },
    { id:'end_wait',   no:'11', name:'等',   symbol:'◔', color:'#9aa8b8', epilogue:'你没有走。你一直在那里。' },
    { id:'end_told',   no:'12', name:'说',   symbol:'◕', color:'#c8a8b0', epilogue:'你终于说出那句话。虽然他不在。' }
  ],

  achievements: [
    { id:'ach_meet',    name:'遇见', desc:'你第一次闻到他的味道。', symbol:'◦', color:'#8fc8b8', unlock:{ type:'flag', flag:'spoke' } },
    { id:'ach_warm',    name:'温度', desc:'你知道了他凉下来的样子。', symbol:'·', color:'#d88868', unlock:{ type:'flag', flag:'spokeTwice' } },
    { id:'ach_hold',    name:'拥抱', desc:'你们第一次，也是唯一一次，抱在一起。', symbol:'❤', color:'#e09090', unlock:{ type:'flag', flag:'poured' } },
    { id:'ach_watch',   name:'看着', desc:'你看着他被水带走。', symbol:'◌', color:'#8aa0b8', unlock:{ type:'flag', flag:'watched' } },
    { id:'ach_clues',   name:'十三样', desc:'你记住了十三样东西。', symbol:'✦', color:'#a8d090', unlock:{ type:'cluesCount', count:13 } },
    { id:'ach_trace',   name:'印章', desc:'杯底留下了一圈褐色。', symbol:'◉', color:'#c0a878', unlock:{ type:'ending', id:'end_trace' } },
    { id:'ach_forever', name:'很久', desc:'很久以后，你还在。', symbol:'∞', color:'#d0b8e0', unlock:{ type:'ending', id:'end_forever' } },
    { id:'ach_meet2',   name:'重逢', desc:'你又看见了一次光。', symbol:'✺', color:'#f0d090', unlock:{ type:'ending', id:'end_meet' } },
    { id:'ach_all',     name:'全部', desc:'你走完了所有的路。', symbol:'✧', color:'#e0c8f0', unlock:{ type:'memoryAll', ids:['end_clean','end_trace','end_empty','end_again','end_same','end_dry','end_newcup','end_drawer','end_forever','end_meet','end_wait','end_told'] } }
  ],

  nights: [

  /* ==================== 第 一 夜 · 瓷 ==================== */
  {
    id:'night1', order:1, name:'第一夜 · 瓷', desc:'一只茶杯在茶水间最里面的格子上。',
    startNode:'start', unlock:{ type:'always' },

    sceneTint: {
      start:'radial-gradient(ellipse at 50% 62%, rgba(154,200,224,.10), transparent 68%)',
      wait:'radial-gradient(ellipse at 50% 70%, rgba(154,200,224,.07), transparent 66%)',
      peek:'radial-gradient(circle at 72% 38%, rgba(200,224,240,.14), transparent 62%)',
      tree:'radial-gradient(circle at 30% 60%, rgba(180,200,160,.12), transparent 60%)',
      noon:'radial-gradient(circle at 78% 30%, rgba(232,210,168,.13), transparent 64%)',
      noon2:'radial-gradient(ellipse at 60% 55%, rgba(232,210,168,.09), transparent 66%)',
      afternoon:'radial-gradient(ellipse at 50% 55%, rgba(200,200,190,.10), transparent 66%)',
      meet:'radial-gradient(ellipse at 30% 60%, rgba(200,152,112,.10), transparent 62%)',
      greet:'radial-gradient(ellipse at 35% 58%, rgba(200,152,112,.13), transparent 62%)',
      greet2:'radial-gradient(ellipse at 40% 58%, rgba(200,152,112,.15), transparent 62%)',
      avert:'radial-gradient(ellipse at 65% 60%, rgba(90,124,148,.09), transparent 62%)',
      evening:'radial-gradient(ellipse at 50% 40%, rgba(90,140,200,.14), transparent 66%)',
      evening2:'radial-gradient(ellipse at 50% 45%, rgba(100,150,210,.16), transparent 66%)',
      night:'radial-gradient(ellipse at 50% 65%, rgba(90,110,180,.12), transparent 68%)',
      together:'radial-gradient(ellipse at 50% 60%, rgba(140,130,200,.10), transparent 66%)',
      reply:'radial-gradient(ellipse at 50% 58%, rgba(180,150,190,.11), transparent 64%)',
      reply2:'radial-gradient(ellipse at 50% 58%, rgba(180,150,190,.14), transparent 64%)',
      silence:'radial-gradient(ellipse at 50% 70%, rgba(70,80,140,.14), transparent 68%)',
      hush:'radial-gradient(ellipse at 50% 78%, rgba(50,60,110,.16), transparent 70%)',
      hush2:'radial-gradient(ellipse at 50% 82%, rgba(45,55,100,.18), transparent 72%)',
      pour:'radial-gradient(circle at 50% 58%, rgba(200,152,112,.18), transparent 66%)',
      pour2:'radial-gradient(circle at 50% 58%, rgba(216,168,120,.20), transparent 66%)',
      mix:'radial-gradient(circle at 50% 55%, rgba(200,152,112,.13), transparent 66%)',
      mix2:'radial-gradient(circle at 50% 60%, rgba(184,136,96,.15), transparent 66%)',
      rinse:'radial-gradient(ellipse at 50% 40%, rgba(154,200,224,.13), transparent 64%)',
      rinse2:'radial-gradient(ellipse at 50% 45%, rgba(160,206,230,.15), transparent 64%)',
      end_clean:'radial-gradient(ellipse at 50% 50%, rgba(160,184,200,.13), transparent 66%)',
      end_trace:'radial-gradient(ellipse at 50% 62%, rgba(184,136,96,.15), transparent 66%)',
      end_empty:'radial-gradient(ellipse at 50% 50%, rgba(120,120,132,.10), transparent 68%)',
      end_again:'radial-gradient(circle at 50% 55%, rgba(224,192,128,.17), transparent 66%)',
      end_wait:'radial-gradient(ellipse at 50% 55%, rgba(154,168,184,.13), transparent 66%)',
      end_told:'radial-gradient(circle at 50% 55%, rgba(200,168,176,.15), transparent 66%)'
    },

    decor: {
      start:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M38 60 Q36 74 50 78 Q64 74 62 60 M38 60 L62 60 M62 63 Q70 64 70 69 Q70 74 62 75 M45 52 Q47 46 45 40 M50 50 Q52 42 50 34 M55 52 Q57 46 55 40"/>',
      wait:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M30 46 L70 46 M26 54 L74 54 M32 62 L68 62 M40 72 Q50 74 60 72"/>',
      peek:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M66 8 L78 8 L54 92 L42 92 Z M70 30 L58 72"/>',
      tree:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M48 88 L48 20 M48 40 Q36 34 28 40 M48 52 Q62 46 70 52 M42 30 L46 44"/>',
      noon:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M10 34 L90 12 M10 62 L90 40 M18 70 L82 70"/>',
      noon2:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M14 30 L86 18 M14 50 L86 38 M24 74 L76 74"/>',
      afternoon:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M18 28 L82 20 M22 50 L78 42 M28 72 L72 68"/>',
      meet:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M28 58 Q26 72 36 76 Q46 72 44 58 Z M28 62 L44 62 M56 54 L68 54 L66 78 L58 78 Z M50 88 L50 78"/>',
      greet:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M26 58 Q24 72 34 76 Q44 72 42 58 Z M58 54 L70 54 L68 78 L60 78 Z M46 64 Q50 58 54 64 M50 50 L50 46"/>',
      greet2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M26 58 Q24 72 34 76 Q44 72 42 58 Z M58 54 L70 54 L68 78 L60 78 Z M44 66 Q50 58 56 66"/>',
      avert:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M22 60 Q20 74 30 78 Q40 74 38 60 Z M62 56 L74 56 L72 80 L64 80 Z"/>',
      evening:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M22 22 L78 22 L78 62 L22 62 Z M30 32 L70 32 M30 40 L62 40 M40 78 Q50 82 60 78"/>',
      evening2:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M22 22 L78 22 L78 62 L22 62 Z M30 30 L70 30 M30 38 L64 38 M30 46 L56 46 M40 78 Q50 82 60 78"/>',
      night:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M18 62 L30 62 L28 82 L20 82 Z M42 60 L54 60 L52 82 L44 82 Z M66 62 Q64 74 74 78 Q84 74 82 62 Z M66 66 L82 66 M14 90 L86 90"/>',
      together:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 60 Q28 74 40 78 Q52 74 50 60 Z M30 64 L50 64 M62 60 L74 60 L72 82 L64 82 Z M52 88 L62 88"/>',
      reply:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M28 60 Q26 74 38 78 Q50 74 48 60 Z M64 60 L76 60 L74 82 L66 82 Z M50 66 Q57 60 64 66"/>',
      reply2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M28 60 Q26 74 38 78 Q50 74 48 60 Z M64 60 L76 60 L74 82 L66 82 Z M50 66 Q57 60 64 66 M56 74 L56 68"/>',
      silence:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M24 58 Q22 72 32 76 Q42 72 40 58 Z M56 62 L82 62 M56 72 L78 72"/>',
      hush:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M38 34 Q36 46 46 50 Q56 46 54 34 Z M38 37 L54 37 M22 76 L78 76"/>',
      hush2:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M38 34 Q36 46 46 50 Q56 46 54 34 Z M38 37 L54 37 M22 76 L78 76 M30 86 L70 86"/>',
      pour:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M42 18 L58 18 L56 36 L44 36 Z M50 36 L50 48 M46 50 L50 62 M32 72 Q30 84 42 88 Q54 84 52 72 Z"/>',
      pour2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M42 18 L58 18 L56 36 L44 36 Z M50 36 L50 48 M48 52 L50 62 M32 72 Q30 84 42 88 Q54 84 52 72 Z M32 76 L52 76"/>',
      mix:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M28 60 Q26 74 38 78 Q50 74 48 60 Z M40 58 L52 58 L50 80 L42 80 Z M34 68 Q44 72 54 68"/>',
      mix2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M28 60 Q26 74 38 78 Q50 74 48 60 Z M40 58 L52 58 L50 80 L42 80 Z M34 66 Q44 70 54 66 M34 72 Q44 76 54 72"/>',
      rinse:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M38 16 L38 44 M50 12 L50 48 M62 16 L62 42 M30 56 Q40 52 50 56 Q60 60 70 56 M30 66 Q40 62 50 66 Q60 70 70 66"/>',
      rinse2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M38 16 L38 44 M50 12 L50 48 M62 16 L62 42 M30 56 Q40 52 50 56 Q60 60 70 56 M30 66 Q40 62 50 66 Q60 70 70 66 M30 76 Q40 72 50 76 Q60 80 70 76"/>',
      end_clean:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z M50 36 A14 14 0 1 1 49.9 36"/>',
      end_trace:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z M30 66 Q50 78 70 66 M34 70 Q50 80 66 70"/>',
      end_empty:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 46 L64 46 M36 56 L58 56"/>',
      end_again:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M38 60 Q36 74 50 78 Q64 74 62 60 M38 60 L62 60 M50 48 Q52 40 50 32"/>',
      end_wait:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M42 90 L58 90"/>',
      end_told:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M34 58 Q32 76 46 80 Q60 76 58 58 Z M46 48 Q54 40 52 30 M30 88 L70 88"/>'
    },

    nodes: {

      start: {
        gainClue:'tea',
        text: [
          '你在茶水间最里面的格子上，靠墙的那个角。',
          '格子是原木的，边沿磕掉了一小块，露出一截浅色的木茬。你蹲在那里，能闻到木头里积下的旧茶味——像很多个早晨叠在一起。',
          '你是一只有些年头的白瓷茶杯。壁很薄，隔着瓷壁能看见手指的影子。',
          '你的旁边是别的杯子——一只马克杯，一只玻璃杯，还有一只带盖的搪瓷缸。它们都比你晚来。',
          '六点四十，主人的手伸进来。指尖碰到你的时候，是凉的。',
          '滚水注进你怀里。瓷壁轻轻「叮」了一声，<span class="hl hl-fade">只有你自己听得见</span>。',
          '茶叶在水里慢慢舒展开。一片，又一片。',
          '你觉得自己是一小片春天。'
        ],
        choices: [ { text:'安静地待着', to:'wait' }, { text:'想知道外面是什么样', to:'peek' } ]
      },

      wait: {
        text: [
          '你安静地待着。',
          '水慢慢凉下去。叶片一片一片沉到底，不再动了。',
          '杯子被端起来，喝了一口，又放下。你能听见主人咽下去的声音，很轻，像一根线断在很远的地方。',
          '桌上的台历翻在三月。窗缝里挤进来的风把一角吹起来，又落下，又吹起来。',
          '桌子是杉木的，有一道旧划痕从你左边一直延伸到桌沿。你每天都能看见它。',
          '你数过：划痕上有七个更细的小口。大概是主人写东西的时候，笔尖不小心蹭上去的。',
          '<span class="hl hl-cold">你把这七个口记住了。</span>'
        ],
        choices: [ { text:'到了中午', to:'noon' } ]
      },

      peek: {
        text: [
          '你想看看外面。',
          '主人的手指把格子推开一条缝。光从缝里漏进来，很薄，落在你身上。',
          '你看见窗外的树。树干上有一道很长的伤疤，被人用什么东西划过，愈合了，鼓起来，颜色比周围深。',
          '楼下有人在推自行车。链条响了一声，又响了一声，然后远了。',
          '风把窗帘吹起来一小块，遮住你一半的视线。',
          '<span class="hl hl-warm">你把这一点光记住了。</span>'
        ],
        choices: [ { text:'再看看', to:'tree' } ]
      },

      tree: {
        gainClue:'window',
        text: [
          '你盯着那棵树看了很久。',
          '树的皮是灰的，一道一道。每一道都比昨天深一点点。你数不清有多少道。',
          '有只鸟落在枝上，停了一小会儿，又飞走了。',
          '你忽然想到——树是活的。它一天一天长，一道一道裂。',
          '你不动。你只是被放在那里。',
          '<span class="hl hl-soft">可你也记下了那一道疤。</span>'
        ],
        choices: [ { text:'光暗了', to:'noon' } ]
      },

      noon: {
        gainClue:'chip',
        text: [
          '中午，主人回来了。',
          '他把一盒外卖放在桌上，纸盒底压着一层油，透过来，在你旁边洇开一小片。',
          '他没有再倒茶。杯里剩下的水被倒掉，你被随手搁在桌角。',
          '正午的光从窗外斜切进来，正好切到你身上。你的一半是亮的，一半是暗的。',
          '<span class="hl hl-warm">这是你一天里最亮的时候。</span>',
          '你看见自己身上有一道很细的纹——烧制的时候留下的，不仔细看看不见。'
        ],
        choices: [ { text:'等下午', to:'noon2' } ]
      },

      noon2: {
        text: [
          '下午一点四十。',
          '主人趴在桌上睡着了。呼吸很轻，肩膀一起一伏。',
          '阳光慢慢地移。先是从你身上移开，落到旁边的笔筒上，然后又移到桌角，最后跳下去，不见了。',
          '屋子暗了一点。',
          '你被搁在桌角，静静地凉着。',
          '<span class="hl hl-fade">你从来没有这么安静过。</span>'
        ],
        choices: [ { text:'再等一会', to:'afternoon' } ]
      },

      afternoon: {
        text: [
          '下午两点半。',
          '主人醒了。他揉了揉眼睛，看了一眼窗外，又看了一眼桌上的你。',
          '他伸手摸了摸你的杯壁，说：凉了。',
          '他没有倒掉，也没有再加热。他只是把你留在那里。',
          '你在桌角，一直待到三点。',
          '<span class="hl hl-soft">你在等一个你并不知道的时间。</span>'
        ],
        choices: [ { text:'下午三点', to:'meet' } ]
      },

      meet: {
        text: [
          '下午三点二十，一个纸杯被放在你旁边。',
          '纸杯很轻，杯壁薄，热气从杯口冒出来，在空气里散成一小团白。',
          '你能闻到他的味道——<span class="hl hl-warm">焦、苦，底下有一点像烤过的坚果</span>。',
          '他和你隔着一掌宽的距离。谁都没有说话。',
          '桌面上有一圈他留下的水渍，是你今天看见的唯一的新东西。',
          '你忽然很想看看他。可你没有眼睛。'
        ],
        choices: [
          { text:'先开口', to:'greet', setFlag:'spoke', gainClue:'crema', gainMemory:2, gainBond:1 },
          { text:'装作没看见', to:'avert', gainMemory:1 }
        ]
      },

      greet: {
        text: [
          '你开口了。声音很小，只有瓷壁自己听得见。',
          '纸杯那边安静了几秒。',
          '然后他说：你是今天被拿出来的那个？',
          '他的声音比他冒出来的热气更轻。',
          '你说：是。',
          '他说：我看你一天了。你一直都在那格子里？',
          '你说：嗯。',
          '<span class="hl hl-loud">他记住了你。</span>'
        ],
        choices: [ { text:'再说两句', to:'greet2' } ]
      },

      greet2: {
        text: [
          '他说：我叫不出名字。我们都没有名字。',
          '你说：那你怎么知道我？',
          '他说：因为你白。白的干净。',
          '你说：白有什么好。',
          '他说：白的好处是，你什么都装得住。',
          '<span class="hl hl-cold">茶的、水的、别的。</span>'
        ],
        choices: [ { text:'到了傍晚', to:'evening' } ]
      },

      avert: {
        text: [
          '你把视线移开了。',
          '纸杯上的热气还在往上升。你数着它散开的样子，一圈，两圈，三圈。',
          '他也没有说话。',
          '你们之间隔着一掌宽的距离。桌面上那一小圈水渍慢慢扩大，又慢慢缩小。',
          '一下午就这样过去了。',
          '<span class="hl hl-soft">你心里有一点空。</span>'
        ],
        choices: [ { text:'到了傍晚', to:'evening' } ]
      },

      evening: {
        text: [
          '傍晚六点，灯亮了。',
          '主人的手指在键盘上敲。屏幕的光落在你们身上，蓝的，冷的。',
          '纸杯里的咖啡已经凉了。他不再冒热气。',
          '你能感觉到他在你旁边。不是温度——是别的什么。他离你很近，近到你能听见他在杯壁上轻轻移动的声音。',
          '<span class="hl hl-fade">你发现你开始习惯这个距离。</span>'
        ],
        choices: [ { text:'继续待着', to:'evening2' } ]
      },

      evening2: {
        text: [
          '七点。八点。',
          '主人出去吃了个饭，回来又坐下。他把你端起来，往里面续了一次热水。',
          '你身上又有了一点温。',
          '纸杯那边也换了新的——主人叫了第二杯咖啡。',
          '新来的这一杯跟他昨天的不一样。更苦，更浓。',
          '<span class="hl hl-soft">但你只在意旁边那个已经凉了的。</span>'
        ],
        choices: [ { text:'入夜', to:'night' } ]
      },

      night: {
        gainClue:'night',
        text: [
          '夜里十点。',
          '主人叫了第二杯咖啡。他没有把第一杯拿走，也没有把你收走。',
          '桌上现在有两个纸杯和你。<span class="hl hl-cold">三个人。</span>',
          '新来的那杯很烫，热气直往上冲，撞到你的瓷壁上又散开。你被烫了一下，很快又凉了。',
          '第一杯——也就是他——在旁边安静地看着。',
          '你能感觉到他的视线。他没有眼睛，但你看得见他在看你。'
        ],
        choices: [ { text:'继续', to:'together' } ]
      },

      together: {
        text: [
          '主人喝完了第二杯，去接电话了。',
          '桌上只剩你们两个。',
          '他先开口：你身上有茶的味道。',
          '你说：你身上有烟的味道。',
          '他说：那是烤过的味道。',
          '两句话之后就安静了。空气里只有键盘的声音、空调的声音、远处车流的声音。',
          '<span class="hl hl-loud">你第一次觉得，沉默也可以很近。</span>'
        ],
        choices: [
          { text:'再和他说一句话', to:'reply', setFlag:'spokeTwice', gainClue:'warm', gainMemory:2, gainBond:1 },
          { text:'什么也不说', to:'silence', gainMemory:1, gainBond:1 }
        ]
      },

      reply: {
        text: [
          '你说：你每天都来吗？',
          '他说：大部分时候。',
          '你说：我每天都在这里。',
          '他说：我知道。我看得见。',
          '他的声音里有一点点笑意，像杯底那一层将要沉下去的油脂。',
          '<span class="hl hl-soft">你想再说什么，但没有说。</span>'
        ],
        choices: [ { text:'再说一句', to:'reply2' } ]
      },

      reply2: {
        text: [
          '你说：如果你不来了呢？',
          '他安静了一会儿。',
          '他说：那我就是被喝完了。',
          '他说：被喝完的人，不会再来。',
          '你说：那你会去哪里？',
          '他说：我不知道。<span class="hl hl-cold">大概是某个垃圾桶，或者某个回收站。</span>'
        ],
        choices: [ { text:'夜更深了', to:'hush' } ]
      },

      silence: {
        text: [
          '你什么也没说。',
          '他也没有。',
          '夜一点一点往下沉。屏幕的光暗下去，走廊的灯只剩下最后一盏。',
          '你能感觉到他的温度在退。一杯凉的咖啡，最后会变得和桌子一样凉。',
          '<span class="hl hl-shatter">你想伸手，但你没有手。</span>'
        ],
        choices: [ { text:'夜更深了', to:'hush' } ]
      },

      hush: {
        text: [
          '凌晨一点。',
          '主人站起来。他先拿起第二杯的纸杯，扔进了垃圾桶。',
          '然后他拿起你。',
          '你被举起来，看见桌上还有第一杯——也就是他。他还在那里。',
          '你被放到桌角，离他很近。',
          '<span class="hl hl-warm">近到你只要稍微一动，就能碰到他。</span>'
        ],
        choices: [ { text:'继续', to:'hush2' } ]
      },

      hush2: {
        text: [
          '主人又坐下了。他点了一支烟，抽了两口，掐灭了。',
          '他拿起桌上的那只纸杯，看了看。',
          '他说：都凉了啊。',
          '他端着那只纸杯，朝你这边看了看。',
          '他犹豫了一下。',
          '<span class="hl hl-loud">然后他做了一个你没有想到的动作。</span>'
        ],
        choices: [ { text:'……', to:'pour' } ]
      },

      pour: {
        setFlag:'poured', gainMemory:2,
        text: [
          '主人拿起他。',
          '他把剩下的咖啡，倒进了你的怀里。',
          '褐色的液体撞到瓷壁，晃了晃，又稳住。',
          '很烫。比你泡茶的时候烫。',
          '你感觉到他的味道在你身体里慢慢散开，先苦，后酸，最后有一点像焙过的果仁。',
          '<span class="hl hl-loud">你们第一次——也是唯一一次——抱在一起。</span>'
        ],
        choices: [ { text:'……', to:'pour2' } ]
      },

      pour2: {
        text: [
          '他撞进你怀里的时候，你的瓷壁轻轻响了一下。',
          '不是「叮」，是「嗡」——很低，很闷，像什么东西在你身体里被你接住了。',
          '他在你怀里转了一圈，又转了一圈。',
          '你感觉到他慢慢平静下来。',
          '你第一次知道，「抱住一个人」是什么感觉。',
          '<span class="hl hl-soft">虽然他只是咖啡。</span>'
        ],
        choices: [ { text:'……', to:'mix' } ]
      },

      mix: {
        gainClue:'ring',
        text: [
          '主人喝了一口。',
          '他皱了皱眉，笑了一下，说：还挺好喝。',
          '他又喝了一口，两口，三口。',
          '杯里的液体一点点变少。<span class="hl hl-fade">他的味道正在从你身体里被带走。</span>',
          '你听见杯底的声音：吸管碰瓷的声音，很轻，很干净，到最后什么也吸不上来了。'
        ],
        choices: [ { text:'……', to:'mix2' } ]
      },

      mix2: {
        text: [
          '主人把杯子举到灯下，看了看杯底。',
          '他说：有点脏啊。',
          '他把水龙头打开。你听见水的声音。',
          '你忽然很想喊——别倒掉他。',
          '但你只是一只茶杯。',
          '<span class="hl hl-shatter">你什么也喊不出来。</span>'
        ],
        choices: [ { text:'……', to:'rinse' } ]
      },

      rinse: {
        gainClue:'wash',
        text: [
          '主人把你拿到水池边。',
          '水龙头打开，水柱打在你身上，凉的。',
          '杯子里的褐色被冲起来，转圈，往下沉，从杯口流出去。',
          '<span class="hl hl-fade">你听见他在管子里被水带走的声音。</span>',
          '声音很短。'
        ],
        choices: [ { text:'继续', to:'rinse2' } ]
      },

      rinse2: {
        text: [
          '水冲了很久。',
          '你的瓷壁在水里发着凉。',
          '最后一点褐色被冲走了。',
          '你觉得自己变轻了，也变空了。',
          '<span class="hl hl-soft">你从来没有这么空过。</span>'
        ],
        choices: [
          { text:'让水冲干净', to:'end_clean' },
          { text:'留住那一点褐色', to:'end_trace' },
          { text:'什么都不做', to:'end_empty' },
          { text:'把水温调高一点', to:'end_again', when:{ hasClues:['crema','warm'], memoryMin:6 } },
          { text:'留在水里，不想动', to:'end_wait' },
          { text:'你想说一句话', to:'end_told', when:{ hasClues:['warm','ring'], memoryMin:8 } }
        ]
      },

      end_clean: { ending:'end_clean', text: [ '水从瓷壁上一遍一遍地流过去。', '褐色先是深的，然后是浅的，最后什么都没有了。', '你重新变回白的样子。像第一天从窑里出来的时候。', '主人把你擦干，放回最里面的格子里。木头还是昨天的味道。', '<span class="hl hl-soft">干净有干净的好。</span>' ] },

      end_trace: { ending:'end_trace', text: [ '水从瓷壁上一遍一遍地流过去。', '褐色的痕迹停在杯底。一圈，不深，也不算浅。', '主人用海绵蹭了两次，没有蹭掉。', '他也就没有再蹭第三次。', '<span class="hl hl-fade">杯底留着一点他的味道，像一枚很小的、洗不掉的印章。</span>' ] },

      end_empty: { ending:'end_empty', text: [ '你没有让水冲，也没有留住什么。', '主人把你放回最里面的格子，把柜门关上了。', '从这一天起，那只纸杯再也没有出现在这张桌子上。', '你每天还是被拿出来，装茶，端回去，洗干净，放回去。', '<span class="hl hl-cold">格子里的木头味和昨天一样。</span>' ] },

      end_again: { ending:'end_again', text: [ '主人这次把水温调高了一点。', '滚水注进你怀里。瓷壁轻轻「叮」了一声，比平时更清脆一点。', '茶叶在水里慢慢舒展开。', '你觉得自己又是一小片春天。', '<span class="hl hl-warm">而杯底的那圈褐色，忽然浮起了一点点咖啡的味道。</span>' ] },

      end_wait: { ending:'end_wait', text: [ '你没有从水池里出来。', '水一直流着，凉的。', '你想：如果一直流下去，会不会有一天，他会回来。', '你等着。', '<span class="hl hl-loud">你没有走。你一直在那里。</span>' ] },

      end_told: { ending:'end_told', text: [ '水流过你的瓷壁。', '你忽然想说话。', '你说：他很好。', '你说：他来过这里。', '你说：我抱过他。', '没有人听见。', '<span class="hl hl-loud">但你终于说出来了。</span>' ] }

    }
  },

  /* ==================== 第 二 夜 · 褐 ==================== */
  {
    id:'night2', order:2, name:'第二夜 · 褐', desc:'第二天，他还是那个时间来的。',
    startNode:'start', unlock:{ type:'always' },

    sceneTint: {
      start:'radial-gradient(circle at 50% 60%, rgba(200,152,112,.10), transparent 66%)',
      morning:'radial-gradient(circle at 70% 35%, rgba(232,210,168,.11), transparent 62%)',
      again:'radial-gradient(circle at 50% 55%, rgba(200,152,112,.15), transparent 64%)',
      talk:'radial-gradient(ellipse at 45% 55%, rgba(200,152,112,.16), transparent 64%)',
      learn:'radial-gradient(ellipse at 55% 55%, rgba(180,150,120,.13), transparent 64%)',
      rain:'radial-gradient(ellipse at 50% 45%, rgba(90,140,200,.14), transparent 68%)',
      wind:'radial-gradient(circle at 30% 60%, rgba(120,160,200,.13), transparent 62%)',
      dry:'radial-gradient(circle at 50% 55%, rgba(216,192,152,.14), transparent 62%)',
      warm2:'radial-gradient(circle at 50% 58%, rgba(200,152,112,.17), transparent 64%)',
      warm3:'radial-gradient(circle at 50% 58%, rgba(208,160,120,.19), transparent 64%)',
      deep:'radial-gradient(ellipse at 50% 70%, rgba(60,70,120,.15), transparent 70%)',
      end_same:'radial-gradient(circle at 50% 55%, rgba(143,200,184,.15), transparent 66%)',
      end_dry:'radial-gradient(circle at 50% 55%, rgba(200,184,160,.15), transparent 66%)',
      end_clean:'radial-gradient(circle at 50% 55%, rgba(160,184,200,.14), transparent 66%)',
      end_trace:'radial-gradient(circle at 50% 55%, rgba(184,136,96,.16), transparent 66%)',
      end_empty:'radial-gradient(circle at 50% 55%, rgba(120,120,132,.11), transparent 66%)',
      end_again:'radial-gradient(circle at 50% 55%, rgba(224,192,128,.18), transparent 66%)',
      end_wait:'radial-gradient(circle at 50% 55%, rgba(154,168,184,.14), transparent 66%)'
    },

    decor: {
      start:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M32 62 Q30 76 42 80 Q54 76 52 62 Z M32 66 L52 66 M62 58 L74 58 L72 80 L64 80 Z"/>',
      morning:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M14 26 L86 14 M14 44 L86 32 M22 72 L78 72"/>',
      spoon:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M34 24 Q50 20 66 24 M50 24 L50 76 M46 78 Q50 82 54 78"/>',
      steam:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M38 62 Q36 76 50 80 Q64 76 62 62 Z M38 62 L62 62 M44 52 Q46 44 44 36 M50 50 Q52 40 50 30 M56 52 Q58 44 56 36"/>',
      again:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 40 80 Q52 76 50 60 Z M62 60 L74 60 L72 82 L64 82 Z M56 56 Q62 50 60 42"/>',
      talk:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M24 62 Q22 76 34 80 Q46 76 44 62 Z M58 60 L70 60 L68 82 L60 82 Z M48 68 Q54 62 60 68 M54 76 L54 72"/>',
      learn:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M24 60 L24 80 L76 80 M30 56 L30 72 L68 72 M38 48 L38 64 L60 64"/>',
      rain:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M22 18 L22 40 M36 22 L36 48 M50 14 L50 52 M64 22 L64 44 M78 18 L78 40 M18 78 L82 78"/>',
      wind:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M14 30 Q40 26 66 32 M14 48 Q46 44 78 50 M22 66 Q50 62 74 66"/>',
      dry:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 30 L72 30 M28 46 L72 46 M28 62 L72 62 M28 78 L72 78"/>',
      warm2:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M64 58 L76 58 L74 80 L66 80 Z"/>',
      warm3:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M64 58 L76 58 L74 80 L66 80 Z M48 54 Q56 46 54 34"/>',
      deep:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M14 90 L86 90 M24 82 L44 82 M52 82 L76 82"/>',
      deep2:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M14 90 L86 90 M24 82 L44 82 M52 82 L76 82 M50 74 L50 86"/>',
      end_same:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M64 58 L76 58 L74 80 L66 80 Z M40 88 Q50 84 60 88"/>',
      end_dry:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 48 L64 48 M36 60 L56 60"/>',
      end_clean:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z"/>',
      end_trace:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 66 Q50 78 70 66 M34 70 Q50 80 66 70"/>',
      end_empty:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 46 L64 46 M36 56 L58 56"/>',
      end_again:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M38 60 Q36 74 50 78 Q64 74 62 60 M38 60 L62 60 M50 48 Q52 40 50 32"/>',
      end_wait:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M42 90 L58 90"/>'
    },

    nodes: {

      start: {
        gainClue:'steam',
        text: [
          '第二天。',
          '你还是那只茶杯。他还是那个纸杯。',
          '早上六点四十，主人把你拿出来，装茶。',
          '下午三点二十，他准时出现在你旁边。',
          '你闻到他。今天的味道比昨天轻一点。',
          '<span class="hl hl-loud">他记得你。</span>'
        ],
        choices: [
          { text:'先和他打招呼', to:'again', setFlag:'spoke', gainClue:'spoon', gainMemory:2, gainBond:1 },
          { text:'看着他', to:'morning', gainMemory:1 }
        ]
      },

      morning: {
        text: [
          '你看着他。',
          '他被放在你旁边。热气从杯口升起来，一小团一小团。',
          '你注意到他身上的纸——昨天那道折痕还在，今天多了一道新的。',
          '他好像比昨天瘦了一点。或者说，他杯里的咖啡比昨天少。',
          '风从窗缝里进来，把他身上那点热气吹歪了。',
          '<span class="hl hl-soft">你想说一句「早」，但没有说。</span>'
        ],
        choices: [ { text:'还是先开口吧', to:'again', gainMemory:1 } ]
      },

      again: {
        text: [
          '你说：昨天那两句话，是真的吗？',
          '他沉默了一会儿。',
          '他说：是真的。',
          '你说：为什么是我？',
          '他说：因为你是白的。白的干净。',
          '你低头看了看自己。瓷壁是白的，但白得有点旧了，边上还有一道细纹。',
          '<span class="hl hl-warm">你第一次觉得那道细纹有点好看。</span>'
        ],
        choices: [ { text:'和他聊下去', to:'talk' } ]
      },

      talk: {
        text: [
          '你说：你每天都来吗？',
          '他说：大部分时候。我早上在楼下的店里，下午被拿上来。',
          '你说：然后呢？',
          '他说：然后被喝掉。第二天再来。',
          '你安静了一下。',
          '<span class="hl hl-soft">你想说「那你不累吗」，但你没有说出来。</span>'
        ],
        choices: [ { text:'问他点什么', to:'learn' } ]
      },

      learn: {
        text: [
          '你问：被喝掉的时候，是什么感觉？',
          '他想了很久。',
          '他说：像慢慢变轻。先是热的，然后温的，然后凉的。',
          '他说：凉到底的时候，你会觉得自己已经不需要再撑着了。',
          '他说：可是第二天又要重新热起来。',
          '你听着。你忽然觉得他和你不像。',
          '<span class="hl hl-cold">他比你多一个「被需要」的过程。</span>'
        ],
        choices: [
          { text:'说一句自己的事', to:'steam2', gainMemory:2, gainBond:1 },
          { text:'什么也不说', to:'deep', gainMemory:1 }
        ]
      },

      steam2: {
        gainClue:'steam',
        text: [
          '你说：我一天要被烫一次，也要被凉一次。',
          '你说：早上装茶的时候，我身上是热的。中午倒掉的时候，我身上是凉的。',
          '你说：晚上放回格子里的时候，我身上什么都不是。',
          '他说：那你比我多一次。',
          '你说：多一次什么？',
          '他说：<span class="hl hl-cold">多一次「从有到没有」。</span>',
          '你没听懂。你只是觉得他说得很慢，像在保护什么东西。'
        ],
        choices: [ { text:'下雨了', to:'rain' }, { text:'窗外起了风', to:'wind' } ]
      },

      rain: {
        gainClue:'window',
        text: [
          '下雨了。',
          '雨从窗玻璃上往下走，一竖一竖。',
          '你被搁在窗边。水汽从窗缝里进来，落在你身上，凉的。',
          '主人今天没把你收起来。你在窗边，看着外面一整天。',
          '下午三点二十，他还是来了。',
          '他今天比昨天温。',
          '<span class="hl hl-cold">他进来的时候，玻璃上的雨被震了一下。</span>'
        ],
        choices: [ { text:'和他说说话', to:'talk' }, { text:'什么也不说', to:'deep', gainMemory:1 }, { text:'天冷下来了', to:'dry' } ]
      },

      wind: {
        text: [
          '风很大。',
          '窗被吹得响了两次。主人过去把它关上，顺便把你往桌子中间挪了一点。',
          '你从来没有被挪过位置。你一直是靠墙的那个角。',
          '你忽然发现，桌子中间比角落亮。',
          '亮的地方，看得见的东西更多。',
          '<span class="hl hl-loud">你第一次看见桌子的全貌。</span>'
        ],
        choices: [ { text:'下午三点二十', to:'again' } ]
      },

      dry: {
        text: [
          '冬天来了一次。',
          '那天下午，屋子里干得厉害。',
          '你身上有一点点茶垢，是早上留下的。你不太喜欢。',
          '他来了，还是那个时间。',
          '他看着你，说：你今天不太一样。',
          '你说：有一点脏。',
          '<span class="hl hl-fade">你从来没有这么在意过自己。</span>'
        ],
        choices: [ { text:'他安慰你', to:'warm2', gainBond:1 } ]
      },

      warm2: {
        text: [
          '他说：不脏。',
          '他说：那是茶的印子。茶是好东西。',
          '你说：你身上还有你昨天留下的印子。',
          '他说：那不一样。',
          '你说：哪儿不一样？',
          '他没说话。',
          '<span class="hl hl-soft">你也没再问。</span>'
        ],
        choices: [ { text:'再说一句', to:'warm3' } ]
      },

      warm3: {
        text: [
          '过了一会儿，他先开口。',
          '他说：你的那点茶垢，是昨天的。我的是今天的。',
          '他说：昨天的会一直留着，今天的不会。',
          '你说：为什么？',
          '他说：因为我是会被换掉的。',
          '<span class="hl hl-shatter">你听见「换掉」两个字，心里一紧。</span>'
        ],
        choices: [ { text:'天黑了', to:'deep' } ]
      },

      deep: {
        text: [
          '你什么也没说。',
          '夜很深了。',
          '第二天就这样过去了。',
          '第二天并没有比第一天多什么。',
          '可你发现，你开始期待下午三点二十。',
          '<span class="hl hl-soft">你从来没有期待过什么。</span>'
        ],
        choices: [
          { text:'就这样吧', to:'end_same' },
          { text:'留住这一天', to:'end_trace' },
          { text:'喝一口他留下的味道', to:'end_again' },
          { text:'什么也不做', to:'end_dry' },
          { text:'在心里再等一次', to:'end_wait' },
          { text:'把杯子洗干净', to:'end_clean' },
          { text:'什么也不去想', to:'end_empty' }
        ]
      },

      end_same: { ending:'end_same', text: [ '第二天，他还是那个时间来的。', '第三天也是。', '第四天，第五天，第十天。', '你数着日子。你数着你的茶和他的咖啡。', '你没有再往前走一步。', '<span class="hl hl-warm">可是这样也很好。</span>' ] },
      end_dry: { ending:'end_dry', text: [ '冬天过去了。', '春天来了，又走了。', '你还是那只茶杯，他还是那个纸杯。', '有一天主人把你放进柜子最里面，很久没有再拿出来。', '你在格子里，一天一天地干。', '<span class="hl hl-soft">干干净净，什么也没留下。</span>' ] },
      end_clean: { ending:'end_clean', text: [ '你决定不去想那些有的没的。', '你每天被拿出来，装茶，端回去，洗干净，放回去。', '杯子就是杯子。', '干净有干净的好。' ] },
      end_trace: { ending:'end_trace', text: [ '你忽然很怕忘记他。', '你在心里把他说过的每一句话都过了一遍。', '然后你发现——你的杯底，已经有一圈淡淡的褐色了。', '<span class="hl hl-fade">是那天留下的。一直没有洗掉。</span>' ] },
      end_empty: { ending:'end_empty', text: [ '你什么也没想。', '日子就这样过。', '主人把你放回最里面的格子，把柜门关上。', '格子里的木头味和昨天一样。', '<span class="hl hl-soft">明天也还是这样。</span>' ] },
      end_again: { ending:'end_again', text: [ '第二天早上，主人把你拿出来。', '滚水注进你怀里。瓷壁轻轻「叮」了一声。', '你忽然觉得今天的水，有一点点不一样。', '不是茶的味道。', '是别的东西。', '<span class="hl hl-fade">是昨天他留下的那一点点。</span>' ] },
      end_wait: { ending:'end_wait', text: [ '你没有走。', '你在心里又等了一次。', '等他从门口进来，等他被放在你旁边。', '你等着。', '<span class="hl hl-soft">你不知道他会来，也不知道他不会来。</span>' ] }
    }
  },

  /* ==================== 第 三 夜 · 温 ==================== */
  {
    id:'night3', order:3, name:'第三夜 · 温', desc:'那一晚，他把剩下的都倒进了你怀里。',
    startNode:'start', unlock:{ type:'ending', id:'end_trace' },

    sceneTint: {
      start:'radial-gradient(ellipse at 50% 60%, rgba(200,152,112,.13), transparent 66%)',
      cold:'radial-gradient(circle at 50% 55%, rgba(120,140,180,.13), transparent 62%)',
      call:'radial-gradient(circle at 60% 50%, rgba(200,152,112,.16), transparent 62%)',
      lifted:'radial-gradient(circle at 50% 40%, rgba(232,210,168,.14), transparent 60%)',
      tilt:'radial-gradient(circle at 50% 35%, rgba(232,210,168,.18), transparent 60%)',
      fall:'radial-gradient(circle at 50% 55%, rgba(224,180,120,.22), transparent 62%)',
      hit:'radial-gradient(circle at 50% 58%, rgba(216,168,120,.25), transparent 60%)',
      swirl:'radial-gradient(circle at 50% 60%, rgba(200,152,112,.22), transparent 62%)',
      settle:'radial-gradient(circle at 50% 65%, rgba(200,152,112,.18), transparent 64%)',
      taste:'radial-gradient(circle at 50% 60%, rgba(184,136,96,.20), transparent 64%)',
      sip:'radial-gradient(circle at 50% 60%, rgba(184,136,96,.16), transparent 64%)',
      less:'radial-gradient(circle at 50% 60%, rgba(140,100,60,.14), transparent 68%)',
      end_clean:'radial-gradient(circle at 50% 55%, rgba(160,184,200,.14), transparent 66%)',
      end_trace:'radial-gradient(circle at 50% 62%, rgba(184,136,96,.18), transparent 66%)',
      end_empty:'radial-gradient(circle at 50% 55%, rgba(120,120,132,.11), transparent 66%)',
      end_again:'radial-gradient(circle at 50% 55%, rgba(224,192,128,.20), transparent 66%)'
    },

    decor: {
      start:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 62 Q28 78 42 82 Q56 78 54 62 Z M64 58 L76 58 L74 80 L66 80 Z M48 54 Q56 46 54 34"/>',
      cold:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M24 60 L24 80 L76 80 M32 52 L32 70 L68 70"/>',
      call:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M22 26 L78 26 M28 36 L72 36 M36 46 L64 46 M40 74 Q50 78 60 74"/>',
      lifted:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M38 24 Q36 38 50 42 Q64 38 62 24 Z M38 28 L62 28 M22 78 L78 78"/>',
      tilt:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M42 22 L60 18 L58 40 L40 44 Z M52 40 L48 52 M46 56 L42 66 M32 74 Q30 86 42 90 Q54 86 52 74 Z"/>',
      fall:'<path stroke="currentColor" fill="none" stroke-width=".55" d="M42 14 L58 14 L56 32 L44 32 Z M50 32 L50 42 M48 46 L52 56 M46 60 L50 70 M32 74 Q30 86 44 90 Q58 86 56 74 Z"/>',
      hit:'<path stroke="currentColor" fill="none" stroke-width=".6" d="M30 74 Q28 88 44 92 Q60 88 58 74 Z M30 78 L58 78 M50 46 L50 58 M36 66 Q50 60 64 66 M36 72 Q50 66 64 72"/>',
      swirl:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M32 68 Q50 60 68 68 M32 76 Q50 68 68 76 M36 84 Q50 78 64 84"/>',
      settle:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 72 Q28 86 46 90 Q64 86 62 72 Z M30 76 L62 76 M38 84 Q50 80 62 84"/>',
      taste:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M28 62 Q26 78 42 82 Q58 78 56 62 Z M64 58 L76 58 L74 80 L66 80 Z M52 70 Q58 66 64 70"/>',
      sip:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M34 60 Q32 76 46 80 Q60 76 58 60 Z M40 72 Q50 68 60 72 M40 80 Q50 76 60 80"/>',
      less:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M36 60 Q34 76 46 80 Q58 76 56 60 Z M42 74 L58 74 M46 82 L58 82"/>',
      end_clean:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z"/>',
      end_trace:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 66 Q50 78 70 66 M34 70 Q50 80 66 70"/>',
      end_empty:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 46 L64 46 M36 56 L58 56"/>',
      end_again:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M38 60 Q36 74 50 78 Q64 74 62 60 M38 60 L62 60 M50 48 Q52 40 50 32"/>'
    },

    nodes: {

      start: {
        gainClue:'night',
        text: [
          '就是那一晚。',
          '主人叫了第二杯咖啡。他喝完，去接电话了。',
          '桌上只剩你们两个。',
          '你听见他说：你今天不太一样。',
          '你说：哪儿不一样？',
          '他说：你身上有茶的味道，比昨天浓。',
          '<span class="hl hl-fade">你从来没有意识到自己身上有味道。</span>'
        ],
        choices: [
          { text:'问他昨天的事', to:'call', gainMemory:2, gainBond:1 },
          { text:'什么也不说，等', to:'cold', gainMemory:1 }
        ]
      },

      cold: {
        text: [
          '你什么也没说。',
          '他也没有。',
          '桌上安静了很久。',
          '你能感觉到他在凉。一杯凉的咖啡，最后会变得和桌子一样凉。',
          '你想说点什么，但你没说。',
          '<span class="hl hl-soft">你从来没有学过怎么开口。</span>'
        ],
        choices: [ { text:'开口', to:'call', gainMemory:1 } ]
      },

      call: {
        text: [
          '你问：昨天你说「多一次从有到没有」，是什么意思？',
          '他安静了一会儿。',
          '他说：你每天被热水烫一次，被冷水冲一次。我每天只是被喝掉一次。',
          '他说：你经历的「没」比我的多。',
          '他说：可是你比我干净。',
          '你说：干净有什么好。',
          '<span class="hl hl-warm">他笑了。</span>'
        ],
        choices: [ { text:'他笑了', to:'lifted' } ]
      },

      lifted: {
        text: [
          '他笑了。',
          '你从来没听过纸杯笑。是一种很轻的、纸皮摩擦的声音。',
          '他说：干净的好处是，你可以被反复使用。',
          '他说：脏的东西只能用一次。',
          '你说：那你呢？',
          '他没有回答。',
          '<span class="hl hl-fade">你忽然明白，他不想回答。</span>'
        ],
        choices: [ { text:'主人回来了', to:'tilt' } ]
      },

      tilt: {
        text: [
          '主人从走廊回来。',
          '他站在桌边，看了你们两个一眼。',
          '然后他拿起他——那只装过咖啡的纸杯。',
          '你的心提起来了。你不知道他要做什么。',
          '<span class="hl hl-warm">他把你往里挪了一点。</span>',
          '然后他倾斜了那只纸杯。'
        ],
        choices: [ { text:'看着', to:'fall' } ]
      },

      fall: {
        setFlag:'poured',
        text: [
          '褐色的液体从纸杯口里出来。',
          '它离开杯口的那一瞬间是慢的。',
          '你听见它落下来的声音——不是滴，是一条线。',
          '你等着。',
          '<span class="hl hl-soft">你从来没有等过什么东西。</span>'
        ],
        choices: [ { text:'接住', to:'hit' } ]
      },

      hit: {
        gainClue:'ring',
        text: [
          '他落进你怀里。',
          '不是滴，是撞。整条液体撞到你的瓷壁上，先是一震，然后才散开。',
          '很烫。比你泡茶的时候烫。',
          '你感觉到他的味道在你身体里慢慢散开——先苦，后酸，最后有一点像焙过的果仁。',
          '<span class="hl hl-loud">你们第一次——也是唯一一次——抱在一起。</span>'
        ],
        choices: [ { text:'…', to:'swirl' }, { text:'你稳住了自己', to:'settle' } ]
      },

      swirl: {
        text: [
          '他在你怀里打转。',
          '你从来不知道咖啡会在杯子里转这么多圈。',
          '一圈，两圈，三圈。他转了很久，然后慢慢停下来。',
          '你身上现在有一半是他，一半是你。',
          '<span class="hl hl-soft">你不知道该觉得高兴还是难过。</span>'
        ],
        choices: [ { text:'主人举起你', to:'taste' } ]
      },

      settle: {
        text: [
          '他慢慢停下来。',
          '你们现在是一体的了。',
          '瓷壁外面是凉的，里面是温的。',
          '你想把这一刻记住。',
          '你想了很多次，最后还是只记住了「温」这一个字。',
          '<span class="hl hl-loud">你从来没有这么努力地记住一个字。</span>'
        ],
        choices: [ { text:'主人举起你', to:'taste' } ]
      },

      taste: {
        text: [
          '主人把你举起来。',
          '他先闻了一下，皱了皱眉，又笑了一下。',
          '他说：还挺好喝。',
          '他喝了一口。',
          '他喝了第二口。',
          '你感觉到他在离开你。',
          '<span class="hl hl-fade">每一口都带走一点他。</span>'
        ],
        choices: [ { text:'再喝一口', to:'sip' } ]
      },

      sip: {
        text: [
          '第三口。',
          '第四口。',
          '你怀里的液体越来越少。',
          '每少一点，你就觉得空一点。',
          '你听见杯底的声音——吸管碰瓷的声音，很轻，很干净。',
          '到最后什么也吸不上来了。',
          '<span class="hl hl-shatter">你从来没有觉得空这么难受。</span>'
        ],
        choices: [ { text:'结束了', to:'less' } ]
      },

      less: {
        text: [
          '杯底只剩下一层薄薄的褐色。',
          '是他留下来的。',
          '主人把吸管抽出来，扔进垃圾桶。',
          '他把你端到水池边。',
          '你听见水龙头打开的声音。',
          '<span class="hl hl-soft">你忽然不想被冲干净。</span>'
        ],
        choices: [
          { text:'让水冲干净', to:'end_clean' },
          { text:'留住那一点褐色', to:'end_trace' },
          { text:'什么都不做', to:'end_empty' },
          { text:'把水温调高一点', to:'end_again', when:{ hasClues:['crema','warm'], memoryMin:6 } }
        ]
      },

      end_clean: { ending:'end_clean', text: [ '水从瓷壁上一遍一遍地流过去。', '褐色先是深的，然后是浅的，最后什么都没有了。', '你重新变回白的样子。像第一天从窑里出来的时候。', '主人把你擦干，放回最里面的格子里。木头还是昨天的味道。', '<span class="hl hl-soft">干净有干净的好。</span>' ] },
      end_trace: { ending:'end_trace', text: [ '水从瓷壁上一遍一遍地流过去。', '褐色的痕迹停在杯底。一圈，不深，也不算浅。', '主人用海绵蹭了两次，没有蹭掉。', '他也就没有再蹭第三次。', '<span class="hl hl-fade">杯底留着一点他的味道，像一枚很小的、洗不掉的印章。</span>' ] },
      end_empty: { ending:'end_empty', text: [ '你没有让水冲，也没有留住什么。', '主人把你放回最里面的格子，把柜门关上了。', '从这一天起，那只纸杯再也没有出现在这张桌子上。', '<span class="hl hl-cold">格子里的木头味和昨天一样。</span>' ] },
      end_again: { ending:'end_again', text: [ '主人这次把水温调高了一点。', '滚水注进你怀里。瓷壁轻轻「叮」了一声，比平时更清脆一点。', '茶叶在水里慢慢舒展开。', '你觉得自己又是一小片春天。', '<span class="hl hl-warm">而杯底的那圈褐色，忽然浮起了一点点咖啡的味道。</span>' ] }
    }
  },

  /* ==================== 第 四 夜 · 凉 ==================== */
  {
    id:'night4', order:4, name:'第四夜 · 凉', desc:'主人换了新杯子。你被放回格子最里面。',
    startNode:'start', unlock:{ type:'ending', id:'end_trace' },

    sceneTint: {
      start:'radial-gradient(circle at 50% 55%, rgba(140,150,170,.11), transparent 66%)',
      newcup:'radial-gradient(circle at 55% 50%, rgba(200,210,224,.15), transparent 62%)',
      compare:'radial-gradient(ellipse at 50% 55%, rgba(120,130,150,.13), transparent 66%)',
      watch:'radial-gradient(circle at 50% 60%, rgba(90,110,150,.15), transparent 66%)',
      putback:'radial-gradient(ellipse at 50% 65%, rgba(60,70,100,.18), transparent 70%)',
      drawer:'radial-gradient(ellipse at 50% 60%, rgba(40,45,70,.22), transparent 74%)',
      dark:'radial-gradient(ellipse at 50% 50%, rgba(30,35,60,.25), transparent 78%)',
      end_newcup:'radial-gradient(circle at 55% 50%, rgba(180,190,210,.16), transparent 66%)',
      end_drawer:'radial-gradient(ellipse at 50% 60%, rgba(110,90,60,.16), transparent 70%)',
      end_forever:'radial-gradient(circle at 50% 55%, rgba(208,184,224,.14), transparent 66%)',
      end_trace:'radial-gradient(circle at 50% 60%, rgba(184,136,96,.14), transparent 66%)',
      end_clean:'radial-gradient(circle at 50% 55%, rgba(160,184,200,.12), transparent 66%)',
      end_empty:'radial-gradient(circle at 50% 55%, rgba(90,90,100,.12), transparent 70%)',
      end_wait:'radial-gradient(circle at 50% 55%, rgba(154,168,184,.13), transparent 66%)'
    },

    decor: {
      start:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M32 62 Q30 76 44 80 Q58 76 56 62 Z M62 58 L74 58 L72 80 L64 80 Z"/>',
      newcup:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 58 Q28 78 46 82 Q64 78 62 58 Z M30 62 L62 62 M68 54 L80 54 L78 78 L70 78 Z"/>',
      compare:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M22 60 Q20 76 36 80 Q52 76 50 60 Z M52 58 L66 58 L64 80 L56 80 Z"/>',
      watch:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M24 62 Q22 76 34 80 Q46 76 44 62 Z M50 60 Q48 76 60 80 Q72 76 70 60 Z"/>',
      putback:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M30 54 Q28 72 44 76 Q60 72 58 54 Z M22 84 L78 84"/>',
      drawer:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M20 30 L80 30 L80 70 L20 70 Z M44 44 L56 44 M26 84 L74 84"/>',
      dark:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M20 20 L20 80 L80 80 M30 30 L30 70 L70 70 M40 40 L40 60 L60 60"/>',
      end_newcup:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 56 Q28 78 50 82 Q72 78 70 56 Z M30 60 L70 60"/>',
      end_drawer:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M22 32 L78 32 L78 72 L22 72 Z M32 46 L68 46 M32 58 L62 58"/>',
      end_forever:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M42 90 Q50 86 58 90"/>',
      end_trace:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 66 Q50 78 70 66 M34 70 Q50 80 66 70"/>',
      end_clean:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z"/>',
      end_empty:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 46 L64 46"/>',
      end_wait:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M42 90 L58 90"/>'
    },

    nodes: {

      start: {
        gainClue:'newcup',
        text: [
          '第几天了，你不记得。',
          '这一天早上，主人没有像往常一样从格子里把你拿出来。',
          '他打开柜子，手在你旁边停了一下。',
          '然后他从你身后，拿起了另一只杯子。',
          '一样是白的。',
          '<span class="hl hl-soft">但比你新，比你亮。</span>'
        ],
        choices: [ { text:'看着他被拿出去', to:'newcup', gainMemory:1 }, { text:'闭上眼睛', to:'compare', gainMemory:0 } ]
      },

      newcup: {
        text: [
          '新杯子被拿出来了。',
          '你听见主人往里面倒水。滚水的声音和你听到的一样。',
          '你听见瓷壁「叮」了一声——比你清脆。',
          '你听见勺子搅动的声音。',
          '你听见那个人喝了一口。',
          '然后你听见主人说：这个好。',
          '<span class="hl hl-soft">你从来没有听过这三个字。</span>'
        ],
        choices: [ { text:'下午三点二十', to:'watch' } ]
      },

      compare: {
        text: [
          '你闭上眼睛。',
          '但是你听得见。',
          '你听见新杯子被放在桌上——就是你以前的位置。',
          '你听见下午三点二十的时候，另一只纸杯被放在它旁边。',
          '你听见他们说话。',
          '你听不清说什么。',
          '<span class="hl hl-loud">你从来没有这么想听见。</span>'
        ],
        choices: [ { text:'继续听', to:'watch' } ]
      },

      watch: {
        text: [
          '你在格子里。',
          '你把耳朵贴在柜门上——如果杯子有耳朵的话。',
          '你听见新杯子在桌上，跟那个纸杯说话。',
          '你听见纸杯问：你是今天新来的那个？',
          '你听见新杯子说：是。',
          '<span class="hl hl-fade">你听着自己曾经有过的对话。</span>'
        ],
        choices: [ { text:'下午过去', to:'putback' } ]
      },

      putback: {
        gainClue:'drawer',
        text: [
          '晚上。',
          '新杯子被洗干净，放回了格子。',
          '它站在你旁边。比你高一点点，比你白一点点。',
          '主人关上了柜门。',
          '你和他，还有别的杯子，一起在黑暗里。',
          '<span class="hl hl-loud">你第一次觉得，黑暗里也有距离。</span>'
        ],
        choices: [
          { text:'和新杯子说话', to:'drawer', gainMemory:2, gainBond:1 },
          { text:'什么也不说', to:'dark', gainMemory:1 }
        ]
      },

      drawer: {
        text: [
          '你说：你从哪儿来？',
          '新杯子说：店里。我是主人昨天买的。',
          '你说：你觉得……那个纸杯怎么样？',
          '新杯子安静了一会儿。',
          '他说：挺好的。他每天下午都来。',
          '你不再说话了。',
          '<span class="hl hl-loud">你第一次觉得「每天下午都来」这六个字这么重。</span>'
        ],
        choices: [ { text:'很久以后', to:'dark' } ]
      },

      dark: {
        text: [
          '你被推到格子的最里面。',
          '慢慢地，你身上的灰积起来了。',
          '慢慢地黄了。',
          '慢慢地，你身上那圈褐色的痕迹，也没有人再看见了。',
          '你想起他。',
          '<span class="hl hl-fade">你想起他落进你怀里的那一瞬间。</span>'
        ],
        choices: [
          { text:'就这样吧', to:'end_newcup' },
          { text:'你还记得', to:'end_drawer' },
          { text:'很久以后', to:'end_forever', when:{ hasClues:['ring','night'], memoryMin:8 } },
          { text:'那圈痕迹还在', to:'end_trace' },
          { text:'什么也没有了', to:'end_clean' },
          { text:'格子空了', to:'end_empty' },
          { text:'你在等', to:'end_wait' }
        ]
      },

      end_newcup: { ending:'end_newcup', text: [ '新杯子成了新的那个。', '他每天被拿出来，装茶，和纸杯说话。', '你听着。', '你听着他们。', '<span class="hl hl-shatter">他被换掉了。你也差不多。</span>' ] },
      end_drawer: { ending:'end_drawer', text: [ '你被推到更里面。', '有一天主人把你塞进了一个抽屉。抽屉里是别的旧东西——旧笔、旧钥匙、旧照片。', '抽屉被关上。', '<span class="hl hl-fade">柜门关上的时候，你什么也没听见。</span>' ] },
      end_forever: { ending:'end_forever', text: [ '你还在格子里。', '一年，两年，三年。', '你不记得确切是多久。', '你只记得那一晚的温度，先苦，后酸，最后有一点像焙过的果仁。', '你只记得他落进你怀里的那一瞬间。', '<span class="hl hl-fade">很久以后，你还是记得他的味道。</span>' ] },
      end_trace: { ending:'end_trace', text: [ '你低头看自己。', '杯底那一圈褐色还在。', '不深，也不算浅。', '你忽然明白了——有些东西是洗不掉的。', '<span class="hl hl-fade">即使他已经被水带走很久了。</span>' ] },
      end_clean: { ending:'end_clean', text: [ '你什么也没有了。', '干净得像第一天从窑里出来的时候。', '干净得什么也不剩。', '干净有干净的好。' ] },
      end_empty: { ending:'end_empty', text: [ '格子空了。', '你被拿走了。不知道去了哪里。', '你和别的旧东西一起被装进一个箱子。', '箱子被搬到另一个地方。', '<span class="hl hl-soft">你再也没有听到过纸杯的声音。</span>' ] },
      end_wait: { ending:'end_wait', text: [ '你没有走。', '你在格子里。', '你想：也许有一天，他会再出现。', '你不知道他会不会。', '<span class="hl hl-soft">你只是一直在那里。</span>' ] }
    }
  },

  /* ==================== 第 五 夜 · 痕 ==================== */
  {
    id:'night5', order:5, name:'第五夜 · 痕', desc:'很久以后，你被拿出来的那一天。',
    startNode:'start', unlock:{ type:'ending', id:'end_trace' },

    sceneTint: {
      start:'radial-gradient(circle at 50% 55%, rgba(90,90,100,.13), transparent 70%)',
      light:'radial-gradient(circle at 50% 40%, rgba(232,224,200,.20), transparent 60%)',
      again:'radial-gradient(circle at 50% 55%, rgba(224,192,128,.18), transparent 62%)',
      check:'radial-gradient(circle at 50% 55%, rgba(184,136,96,.16), transparent 64%)',
      see:'radial-gradient(circle at 50% 55%, rgba(200,152,112,.18), transparent 62%)',
      stranger:'radial-gradient(circle at 50% 55%, rgba(180,150,120,.13), transparent 64%)',
      no:'radial-gradient(ellipse at 50% 60%, rgba(70,80,110,.16), transparent 68%)',
      yes:'radial-gradient(circle at 50% 55%, rgba(240,208,144,.22), transparent 62%)',
      end_meet:'radial-gradient(circle at 50% 55%, rgba(240,208,144,.22), transparent 62%)',
      end_forever:'radial-gradient(circle at 50% 55%, rgba(208,184,224,.16), transparent 66%)',
      end_trace:'radial-gradient(circle at 50% 55%, rgba(184,136,96,.18), transparent 66%)',
      end_clean:'radial-gradient(circle at 50% 55%, rgba(160,184,200,.14), transparent 66%)',
      end_empty:'radial-gradient(circle at 50% 55%, rgba(90,90,100,.12), transparent 70%)',
      end_told:'radial-gradient(circle at 50% 55%, rgba(200,168,176,.15), transparent 66%)'
    },

    decor: {
      start:'<path stroke="currentColor" fill="none" stroke-width=".4" d="M22 34 L78 34 L78 70 L22 70 Z M32 48 L68 48 M32 58 L56 58"/>',
      light:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 10 L50 30 M30 16 L38 32 M70 16 L62 32 M22 38 L78 38"/>',
      check:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z M30 66 Q50 78 70 66"/>',
      again:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M34 58 Q32 76 46 80 Q60 76 58 58 Z M46 50 Q54 42 52 32"/>',
      see:'<path stroke="currentColor" fill="none" stroke-width=".55" d="M20 50 Q50 22 80 50 Q50 78 20 50 Z M50 38 A12 12 0 1 1 49.9 38"/>',
      stranger:'<path stroke="currentColor" fill="none" stroke-width=".45" d="M30 56 Q28 74 42 78 Q56 74 54 56 Z M66 56 L78 56 L76 78 L68 78 Z"/>',
      no:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M34 40 L46 52 M46 40 L34 52 M58 40 L70 52 M70 40 L58 52 M30 80 L70 80"/>',
      yes:'<path stroke="currentColor" fill="none" stroke-width=".55" d="M34 58 Q32 76 46 80 Q60 76 58 58 Z M34 62 L58 62 M46 50 Q54 42 52 32"/>',
      end_meet:'<path stroke="currentColor" fill="none" stroke-width=".55" d="M30 58 Q28 78 44 82 Q60 78 58 58 Z M30 62 L58 62 M20 90 L80 90"/>',
      end_forever:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 60 Q28 76 42 80 Q56 76 54 60 Z M30 64 L54 64 M42 90 Q50 86 58 90"/>',
      end_trace:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M30 66 Q50 78 70 66 M34 70 Q50 80 66 70"/>',
      end_clean:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M50 22 A28 28 0 1 1 49.9 22 Z"/>',
      end_empty:'<path stroke="currentColor" fill="none" stroke-width=".42" d="M28 34 L72 34 L72 74 L28 74 Z M36 46 L64 46"/>',
      end_told:'<path stroke="currentColor" fill="none" stroke-width=".5" d="M34 58 Q32 76 46 80 Q60 76 58 58 Z M46 48 Q54 40 52 30 M30 88 L70 88"/>'
    },

    nodes: {

      start: {
        gainClue:'drawer',
        text: [
          '很久以后。',
          '你在一只箱子里。箱子里还有旧书、旧衣服、旧照片。',
          '箱子被搬来搬去。有时候上面，有时候下面。',
          '你不知道自己在哪里。',
          '你只知道，你身上那圈褐色的痕迹，还在。',
          '<span class="hl hl-fade">你从来没有忘记过它。</span>'
        ],
        choices: [ { text:'箱子被打开了', to:'light' }, { text:'继续等着', to:'no', gainMemory:1 } ]
      },

      light: {
        setFlag:'opened', gainClue:'again',
        text: [
          '有一天，箱子被打开了。',
          '光一下子照进来，很亮，比你记得的任何一天都亮。',
          '一只手伸进来，把你拿起来。',
          '那只手不是主人的手。',
          '它比你记忆里的手更轻一点，也更小一点。',
          '<span class="hl hl-warm">你被举到光下面。</span>'
        ],
        choices: [ { text:'被端详', to:'check' } ]
      },

      check: {
        gainClue:'ring',
        text: [
          '那只手把你转了一圈。',
          '你听见一个声音。很年轻。',
          '她说：这个杯底有一圈褐色。洗不掉。',
          '你听见她翻过来看你。',
          '她说：算了，就留着吧。',
          '她把你放在桌上。',
          '<span class="hl hl-loud">你第一次被人这样端详过。</span>'
        ],
        choices: [ { text:'下午', to:'again' } ]
      },

      again: {
        text: [
          '下午三点二十。',
          '你听见一个纸杯被放在你旁边。',
          '不是他。',
          '但你闻到了一点点咖啡的味道。',
          '很淡。',
          '<span class="hl hl-fade">和记忆里的那种，不太一样，但是很像。</span>'
        ],
        choices: [ { text:'听他们说话', to:'see' } ]
      },

      see: {
        text: [
          '你听见那个年轻的声音在说话。',
          '她说：你今天来得早。',
          '纸杯那边没有回答——纸杯不会回答。',
          '但是她自己继续说：你每天都是这个时间。',
          '她说：我知道，你看得见我。',
          '你听着。',
          '<span class="hl hl-loud">你忽然觉得，她和你很像。</span>'
        ],
        choices: [ { text:'她继续说话', to:'stranger' } ]
      },

      stranger: {
        text: [
          '你听见她又说了一句话。',
          '她说：我捡到一只杯子，杯底有一圈褐色。',
          '她说：洗不掉。',
          '她说：像一枚印章。',
          '你忽然很想告诉她，那是咖啡留下的。',
          '但是你不会说话。',
          '<span class="hl hl-loud">你第一次这么想说话。</span>'
        ],
        choices: [
          { text:'她继续用你', to:'yes', gainMemory:2, gainBond:1 },
          { text:'她把你收起来', to:'no', gainMemory:1 }
        ]
      },

      no: {
        text: [
          '她把你收进了另一个柜子。',
          '不是最里面的格子，是外面的一层。',
          '你比她收藏的其他杯子更旧。',
          '但她把你放在最边上。',
          '你想：我又回来了。',
          '<span class="hl hl-soft">虽然回来的是另一个人的柜子。</span>'
        ],
        choices: [
          { text:'很久以后', to:'end_forever', when:{ hasClues:['ring','night'], memoryMin:8 } },
          { text:'那圈痕迹还在', to:'end_trace' },
          { text:'什么也没有了', to:'end_clean' },
          { text:'格子空了', to:'end_empty' }
        ]
      },

      yes: {
        text: [
          '第二天早上，她用你装茶。',
          '滚水注进你怀里。瓷壁轻轻「叮」了一声——比从前更闷一点，因为旧了。',
          '茶叶在水里慢慢舒展开。',
          '你觉得自己又是一小片春天。',
          '杯底那圈褐色，浮起来一点点。',
          '<span class="hl hl-loud">你终于又有一个位置了。</span>'
        ],
        choices: [ { text:'这一天', to:'end_meet' }, { text:'你想说一句话', to:'end_told', when:{ hasClues:['warm','ring'], memoryMin:8 } } ]
      },

      end_meet: { ending:'end_meet', text: [ '她把你举到光下面。', '光穿过你的瓷壁。', '你第一次看见自己——看见杯底那一圈褐色。', '他也看见了你。或者说，那个颜色代表着他。', '他不在那里了。', '<span class="hl hl-loud">可是你在。</span>' ] },
      end_forever: { ending:'end_forever', text: [ '一天，两天，一年，两年。', '你被放在另一个人的柜子里。', '她偶尔把你拿出来，装茶。', '更多时候，你只是在架子上待着。', '你记得他。', '<span class="hl hl-fade">很久以后，你还是记得他的味道。</span>' ] },
      end_trace: { ending:'end_trace', text: [ '你身上那圈褐色一直没有洗掉。', '有一天她用海绵擦了很久。', '擦不掉。', '她说：算了。这是它的历史。', '你听着。', '<span class="hl hl-warm">有些东西，洗不掉才是好东西。</span>' ] },
      end_clean: { ending:'end_clean', text: [ '有一天她终于把那圈褐色洗掉了。', '不是故意，就是洗得狠了一点。', '你重新变回白的。', '像第一天从窑里出来的时候。', '干净有干净的好。' ] },
      end_empty: { ending:'end_empty', text: [ '你又回到了黑暗里。', '箱子被关上，被搬到别处。', '你什么也听不见。', '你再也没有听到过纸杯的声音。', '格子空了。' ] },
      end_told: { ending:'end_told', text: [ '她把你举到光下面。', '你忽然想说话。', '你说：他很好。', '你说：他来过这里。', '你说：我抱过他。', '她听不见。', '<span class="hl hl-loud">但你终于说出来了。</span>' ] }
    }
  }

  ]

};