(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy1.js'] = {
  meta: {
    title: '睡眠药店',
    tagline: '第一夜 · 蓝',
    subtitle: '夜 里 十 一 点',
    hint: '门 铃 像 猫 打 哈 欠',
    titleChars: ['药', '店']
  },

  defaultTheme: 'vial',

  themes: {
    vial: {
      name: '药',
      colors: {
        bg: '#0a0e14',
        ink: '#c4ced8',
        inkDim: '#5e6a76',
        accent: '#8db8d4',
        accentDeep: '#5a8aa8',
        line: 'rgba(141,184,212,.13)'
      },
      titleGradient: ['#d0e4f0', '#8db8d4', '#5a8aa8'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC",serif',
        fontSizeBase: '17px',
        lineHeight: 2.15,
        letterSpacing: '.07em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: { enabled: true, count: 90, color: [141, 184, 212], speed: 0.28, shootingStars: false },
        fog: { enabled: true, animationDuration: 120, layers: [ { x: '28%', y: '20%', color: 'rgba(50,70,110,.14)', size: '55%' } ] },
        glow: { enabled: true, x: '50%', y: '108%', color: 'rgba(141,184,212,.07)', size: '68%' },
        grain: { enabled: true, opacity: 0.045 },
        vignette: { enabled: true, strength: 0.88 }
      }
    },
    lamp: {
      name: '灯',
      colors: {
        bg: '#0e0b08',
        ink: '#d8ccbc',
        inkDim: '#7a6e60',
        accent: '#d4a868',
        accentDeep: '#9a7448',
        line: 'rgba(212,168,104,.14)'
      },
      titleGradient: ['#ecd8b0', '#d4a868', '#9a7448'],
      typography: {
        fontFamily: '"Noto Serif SC","Songti SC",serif',
        fontSizeBase: '17px',
        lineHeight: 2.1,
        letterSpacing: '.06em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: { enabled: true, count: 60, color: [212, 168, 104], speed: 0.3, shootingStars: false },
        fog: { enabled: true, animationDuration: 110, layers: [ { x: '42%', y: '32%', color: 'rgba(120,90,60,.10)', size: '48%' } ] },
        glow: { enabled: true, x: '50%', y: '108%', color: 'rgba(212,168,104,.10)', size: '62%' },
        grain: { enabled: true, opacity: 0.04 },
        vignette: { enabled: true, strength: 0.84 }
      }
    }
  },

  settings: {
    typewriter: { baseDelay: 68, punctDelay: 560, commaDelay: 300, paraDelay: 480, endStartDelay: 2400 },
    hotspotDuration: 4200,
    features: {
      clock: true,
      clockTime: '23:00',
      statsBar: true,
      hotspots: true,
      achievements: true
    }
  },

  clues: {
    shelf: { name: '货架', desc: 'M-17 只剩最后一瓶。' },
    file: { name: '档案', desc: '城西医院，307 床。' },
    truth: { name: '真相', desc: '周远是林晚的丈夫。' },
    zhou: { name: '常客', desc: '他来了七次。' },
    secret: { name: '秘密', desc: '「她还没等到我。」' },
    mix: { name: '混合', desc: '两瓶睡眠倒进同一个杯子。' },
    hand: { name: '他的手', desc: '接过瓶子的时候，在抖。' },
    coat: { name: '灰外套', desc: '袖口磨白了。' },
    clock: { name: '墙上的钟', desc: '停在十一点整。' },
    sakura: { name: '樱花', desc: '城西医院庭院。2019 年春。匿名捐赠。' },
    petals: { name: '花瓣', desc: '淡粉色的雾。比睡眠轻。' },
    lastword: { name: '替她看', desc: '标签背面的铅笔字。' }
  },

  memories: [
    { id: 'end_mix', no: '01', name: '醒', symbol: '☀', color: '#c0a8d8',
      epilogue: '她醒了。火车站的钟终于走了。' },
    { id: 'end_sakura', no: '02', name: '樱花', symbol: '❀', color: '#e8b8c8',
      epilogue: '她醒来的时候，窗外的樱花正在落。' },
    { id: 'end_normal', no: '03', name: '第七年', symbol: '☾', color: '#7a8898',
      epilogue: '他还是来了。你还是卖了。' },
    { id: 'end_last', no: '04', name: '最后一瓶', symbol: '●', color: '#d4a868',
      epilogue: '货架空了。他再也没有来过。' },
    { id: 'end_truth', no: '05', name: '真相', symbol: '◉', color: '#9a8ab0',
      epilogue: '他坐了很久。然后走了。' },
    { id: 'end_peace', no: '06', name: '放手', symbol: '○', color: '#88b8b0',
      epilogue: '他把那瓶放回柜台。说不用了。' },
    { id: 'end_empty', no: '07', name: '关店', symbol: '✕', color: '#c8c0b8',
      epilogue: '你把所有睡眠都倒进了下水道。' },
    { id: 'end_stay', no: '08', name: '留下', symbol: '◐', color: '#b8a890',
      epilogue: '你继续卖睡眠。只是不再卖 M-17。' },
    { id: 'end_leave', no: '09', name: '离开', symbol: '→', color: '#a8c0d0',
      epilogue: '你锁了门。巷子尽头有一点光。' }
  ],

  achievements: [
    { id: 'ach_open', name: '开门', desc: '夜里十一点，你开了门。', symbol: '◦', color: '#e0a878',
      unlock: { type: 'flag', flag: 'opened' } },
    { id: 'ach_shelf', name: '看见', desc: '你检查了货架。', symbol: '◉', color: '#88b898',
      unlock: { type: 'flag', flag: 'checkedShelf' } },
    { id: 'ach_file', name: '翻开', desc: '你打开了档案。', symbol: '✎', color: '#a8b8d0',
      unlock: { type: 'flag', flag: 'readFile' } },
    { id: 'ach_zhou', name: '第七次', desc: '他来了。', symbol: '◈', color: '#c8a0b0',
      unlock: { type: 'flag', flag: 'metZhou' } },
    { id: 'ach_hand', name: '手在抖', desc: '你注意到了。', symbol: '◇', color: '#d0b8a0',
      unlock: { type: 'flag', flag: 'noticedHand' } },
    { id: 'ach_secret', name: '秘密', desc: '他留下了一片叶子。', symbol: '✦', color: '#b8c8a0',
      unlock: { type: 'flag', flag: 'gotSecret' } },
    { id: 'ach_sakura', name: '樱花', desc: '你找到了那瓶粉色的。', symbol: '❀', color: '#e8b8c8',
      unlock: { type: 'flag', flag: 'foundSakura' } },
    { id: 'ach_lastword', name: '替她看', desc: '你看见了那三个字。', symbol: '✿', color: '#e0a8b8',
      unlock: { type: 'flag', flag: 'readLastword' } },
    { id: 'ach_mix', name: '混合', desc: '你打破了规矩。', symbol: '✧', color: '#c890a0',
      unlock: { type: 'ending', id: 'end_mix' } },
    { id: 'ach_sakura_end', name: '花瓣落进梦里', desc: '你让樱花也睡进了那杯。', symbol: '✺', color: '#e0a8b8',
      unlock: { type: 'ending', id: 'end_sakura' } },
    { id: 'ach_truth', name: '告诉', desc: '你把真相说了出来。', symbol: '❋', color: '#8898b8',
      unlock: { type: 'ending', id: 'end_truth' } },
    { id: 'ach_clues', name: '看穿', desc: '你知道了全部。', symbol: '∞', color: '#d8c090',
      unlock: { type: 'cluesCount', count: 9 } },
    { id: 'ach_all', name: '所有结局', desc: '你见过醒，也见过离开。', symbol: '☽', color: '#e0b880',
      unlock: { type: 'memoryAll', ids: ['end_mix', 'end_leave'] } },
    { id: 'ach_night', name: '整夜', desc: '这一夜很长。', symbol: '☾', color: '#90a8c0',
      unlock: { type: 'night', id: 'night1' } },
    { id: 'ach_remember', name: '记住了', desc: '你记住了她的名字。', symbol: '❁', color: '#e0c0c8',
      unlock: { type: 'cluesCount', count: 11 } }
  ],

  nights: [{
    id: 'night1',
    order: 1,
    name: '第一夜 · 蓝',
    desc: '睡眠药店，今夜照常营业。',
    startNode: 'open',
    unlock: { type: 'always' },

    sceneTint: {
      open: 'radial-gradient(ellipse at 50% 50%, rgba(141,184,212,.03), transparent 74%)',
      shelf: 'radial-gradient(ellipse at 40% 45%, rgba(141,184,212,.05), transparent 70%)',
      file: 'radial-gradient(ellipse at 50% 50%, rgba(141,184,212,.07), transparent 68%)',
      zhou: 'radial-gradient(ellipse at 50% 55%, rgba(141,184,212,.09), transparent 66%)',
      usual: 'radial-gradient(ellipse at 50% 60%, rgba(141,184,212,.11), transparent 64%)',
      secret: 'radial-gradient(ellipse at 50% 58%, rgba(141,184,212,.13), transparent 62%)',
      sakura: 'radial-gradient(ellipse at 50% 55%, rgba(232,184,200,.14), transparent 62%)',
      sakura_back: 'radial-gradient(ellipse at 50% 52%, rgba(232,184,200,.18), transparent 60%)',
      mix: 'radial-gradient(ellipse at 50% 60%, rgba(192,168,216,.15), transparent 60%)',
      sakura_mix: 'radial-gradient(ellipse at 50% 55%, rgba(232,184,200,.22), transparent 58%)',
      end_mix: 'radial-gradient(ellipse at 50% 50%, rgba(192,168,216,.22), transparent 58%)',
      end_sakura: 'radial-gradient(ellipse at 50% 50%, rgba(232,184,200,.28), transparent 56%)',
      end_empty: 'radial-gradient(ellipse at 50% 50%, rgba(141,184,212,.02), transparent 74%)'
    },

    decor: {
      open: '<g opacity=".14"><line x1="14" y1="6" x2="14" y2="94" stroke="currentColor" stroke-width=".25"/><line x1="86" y1="6" x2="86" y2="94" stroke="currentColor" stroke-width=".25"/><line x1="6" y1="38" x2="94" y2="38" stroke="currentColor" stroke-width=".15"/><line x1="6" y1="62" x2="94" y2="62" stroke="currentColor" stroke-width=".15"/></g>',
      shelf: '<g opacity=".18"><rect x="12" y="20" width="18" height="28" rx="1" fill="none" stroke="currentColor" stroke-width=".25"/><rect x="34" y="20" width="18" height="28" rx="1" fill="none" stroke="currentColor" stroke-width=".25"/><rect x="56" y="20" width="18" height="28" rx="1" fill="none" stroke="currentColor" stroke-width=".25"/><rect x="78" y="20" width="10" height="28" rx="1" fill="none" stroke="currentColor" stroke-width=".25"/></g>',
      sakura: '<g opacity=".22"><circle cx="30" cy="30" r="2" fill="currentColor"/><circle cx="50" cy="18" r="1.5" fill="currentColor"/><circle cx="70" cy="34" r="2.2" fill="currentColor"/><circle cx="42" cy="55" r="1.8" fill="currentColor"/><circle cx="62" cy="62" r="1.4" fill="currentColor"/><circle cx="25" cy="70" r="1.6" fill="currentColor"/><circle cx="78" cy="72" r="1.2" fill="currentColor"/></g>',
      sakura_back: '<g opacity=".28"><circle cx="30" cy="30" r="2" fill="currentColor"/><circle cx="50" cy="18" r="1.5" fill="currentColor"/><circle cx="70" cy="34" r="2.2" fill="currentColor"/><circle cx="42" cy="55" r="1.8" fill="currentColor"/><circle cx="62" cy="62" r="1.4" fill="currentColor"/><circle cx="25" cy="70" r="1.6" fill="currentColor"/><circle cx="78" cy="72" r="1.2" fill="currentColor"/><circle cx="18" cy="48" r="1.3" fill="currentColor"/><circle cx="88" cy="52" r="1.5" fill="currentColor"/></g>',
      mix: '<g opacity=".26"><circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" stroke-width=".3"/><circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width=".2"/><circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" stroke-width=".1"/><circle cx="50" cy="50" r="4" fill="none" stroke="currentColor" stroke-width=".08"/></g>',
      end_mix: '<g opacity=".30"><line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" stroke-width=".12"/><line x1="0" y1="47" x2="100" y2="47" stroke="currentColor" stroke-width=".06"/><line x1="0" y1="53" x2="100" y2="53" stroke="currentColor" stroke-width=".06"/><circle cx="50" cy="50" r="3" fill="currentColor" opacity=".4"/></g>',
      end_sakura: '<g opacity=".36"><circle cx="20" cy="22" r="2.4" fill="currentColor"/><circle cx="38" cy="14" r="1.8" fill="currentColor"/><circle cx="58" cy="26" r="2.6" fill="currentColor"/><circle cx="78" cy="18" r="2" fill="currentColor"/><circle cx="30" cy="46" r="1.6" fill="currentColor"/><circle cx="52" cy="54" r="2.2" fill="currentColor"/><circle cx="72" cy="48" r="1.4" fill="currentColor"/><circle cx="22" cy="72" r="1.8" fill="currentColor"/><circle cx="46" cy="78" r="1.2" fill="currentColor"/><circle cx="68" cy="74" r="2" fill="currentColor"/><circle cx="86" cy="60" r="1.6" fill="currentColor"/><circle cx="14" cy="58" r="1.4" fill="currentColor"/><circle cx="62" cy="88" r="1.5" fill="currentColor"/></g>',
      end_empty: '<g opacity=".10"><line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" stroke-width=".1"/></g>'
    },

    hotspots: {
      open: [
        { x: '72%', y: '28%', text: '玻璃瓶轻轻晃。雾在里面转。' },
        { x: '22%', y: '70%', text: '柜台下面有一本登记册。' }
      ],
      shelf: [
        { x: '42%', y: '48%', text: 'M-17 的标签翘起一角。' },
        { x: '78%', y: '62%', text: '后面几排都空了。' },
        { x: '88%', y: '40%', text: '最里面那瓶，颜色不太一样。' }
      ],
      sakura: [
        { x: '50%', y: '42%', text: '淡粉色的雾。比睡眠轻。' },
        { x: '38%', y: '64%', text: '标签背面还有一行小字。' }
      ],
      sakura_back: [
        { x: '48%', y: '38%', text: '铅笔写的。很淡。' },
        { x: '62%', y: '58%', text: '「替她看。」' }
      ],
      file: [
        { x: '50%', y: '38%', text: '纸页边缘发黄。' }
      ],
      zhou: [
        { x: '50%', y: '35%', text: '他站在灯下。没有看货架。' },
        { x: '62%', y: '58%', text: '右手插在口袋里。' }
      ],
      usual: [
        { x: '48%', y: '52%', text: '他喝得很慢。' }
      ],
      secret: [
        { x: '55%', y: '45%', text: '柜台上多了一片叶子。' }
      ],
      mix: [
        { x: '50%', y: '50%', text: '两种颜色在杯子里缠。' }
      ],
      sakura_mix: [
        { x: '50%', y: '48%', text: '三种颜色。谁也分不开谁。' },
        { x: '38%', y: '62%', text: '有一片花瓣浮在杯口。' }
      ]
    },

    nodes: {
      open: {
        gainMemory: 0,
        gainBond: 0,
        setFlag: 'opened',
        text: [
          '城南巷子尽头有一家睡眠药店。',
          '夜里十一点开门。',
          '门铃是猫打哈欠的声音。',
          '你卖的是睡眠。',
          '<span class="hl hl-cold">别人的睡眠。</span>'
        ],
        choices: [
          { text: '整理货架', to: 'shelf' },
          { text: '坐在柜台后面等', to: 'wait' }
        ]
      },

      shelf: {
        gainClue: 'shelf',
        gainMemory: 1,
        gainBond: 0,
        setFlag: 'checkedShelf',
        text: [
          '玻璃瓶一排排摆着。',
          '淡蓝色的雾在里面慢慢转。',
          '你数了数。',
          '<span class="hl hl-cold">M-17 只剩最后一瓶。</span>',
          '标签上写着：城西医院，307 床。',
          '最里面还塞着一瓶。',
          '粉色的。'
        ],
        choices: [
          { text: '拿出那瓶粉色的', to: 'sakura' },
          { text: '打开档案', to: 'file' },
          { text: '回到柜台', to: 'wait' }
        ]
      },

      sakura: {
        gainClue: 'sakura',
        gainMemory: 2,
        gainBond: 0,
        setFlag: 'foundSakura',
        text: [
          '你把它拿出来。',
          '瓶身比别的矮一点。',
          '淡粉色的雾在里面慢慢转。',
          '标签上写着：樱花。',
          '<span class="hl hl-cold">城西医院庭院。2019 年春。</span>',
          '匿名捐赠。一批。'
        ],
        choices: [
          { text: '翻到标签背面', to: 'sakura_back' },
          { text: '放回去', to: 'shelf' }
        ]
      },

      sakura_back: {
        gainClue: 'petals',
        gainMemory: 2,
        gainBond: 0,
        setFlag: 'readLastword',
        text: [
          '标签背面有一行小字。',
          '铅笔写的。很淡。',
          '<span class="hl hl-warm">「替她看。」</span>',
          '你看了很久。',
          '2019 年。那一年。',
          '有人在医院庭院里种了一批樱花。'
        ],
        choices: [
          { text: '收好这瓶樱花', to: 'shelf_keep', setFlag: 'hasSakura', gainClue: 'lastword', gainMemory: 1 },
          { text: '放回去', to: 'shelf' }
        ]
      },

      shelf_keep: {
        gainMemory: 1,
        gainBond: 0,
        text: [
          '你把樱花瓶放在柜台下面。',
          '和 M-17 并排。',
          '<span class="hl hl-cold">一蓝一粉。</span>',
          '你回到货架前。'
        ],
        choices: [
          { text: '打开档案', to: 'file' },
          { text: '回到柜台', to: 'wait' }
        ]
      },

      file: {
        gainClue: 'file',
        gainMemory: 2,
        gainBond: 0,
        setFlag: 'readFile',
        text: [
          '你从柜台下面抽出档案。',
          '纸页边缘发黄。',
          '捐献者：林晚。',
          '城西医院，307 床。女性。',
          '<span class="hl hl-cold">昏迷七年。</span>',
          { type: 'whisper', content: '——七年。' }
        ],
        choices: [
          { text: '翻到最后一页', to: 'discover' },
          { text: '合上档案', to: 'wait' }
        ]
      },

      discover: {
        gainClue: 'truth',
        gainMemory: 3,
        gainBond: 0,
        text: [
          '家属签字那一栏。',
          '周远。',
          '关系：丈夫。',
          '<span class="hl hl-cold">七年前的那场车祸。</span>',
          '他去接她。他提前下了车。',
          '他想买一束花。'
        ],
        choices: [
          { text: '等他来', to: 'wait' },
          { text: '先把两种睡眠混在一起', to: 'mix' }
        ]
      },

      wait: {
        gainClue: 'clock',
        gainMemory: 1,
        gainBond: 0,
        text: [
          '你坐回柜台后面。',
          '灯很暗。',
          '货架上的瓶子在发光。',
          '<span class="hl hl-cold">墙上的钟停在十一点整。</span>',
          '你看着门。'
        ],
        choices: [
          { text: '门铃响了', to: 'zhou' }
        ]
      },

      zhou: {
        gainClue: 'zhou',
        gainMemory: 1,
        gainBond: 0,
        setFlag: 'metZhou',
        text: [
          '门铃响了。像猫打了一个哈欠。',
          '一个男人走进来。',
          '灰色外套。袖口磨白了。',
          '他站在灯下。',
          '<span class="hl hl-cold">第七次。</span>',
          '他每次都在同一个时间推门。'
        ],
        choices: [
          { text: '照常给他 M-17', to: 'usual' },
          { text: '问他为什么只买这个', to: 'ask' }
        ]
      },

      usual: {
        gainClue: 'hand',
        gainMemory: 2,
        gainBond: 0,
        setFlag: 'noticedHand',
        text: [
          '你从货架上取下 M-17。',
          '淡蓝色的雾在瓶里晃了一下。',
          '他接过瓶子。',
          '<span class="hl hl-warm">他的右手在抖。</span>',
          '很轻。但你看见了。',
          '他熟练地拧开。一口喝完。'
        ],
        choices: [
          { text: '收下他留下的秘密', to: 'secret' },
          { text: '趁他睡着查资料', to: 'peek' }
        ]
      },

      ask: {
        gainClue: 'coat',
        gainMemory: 1,
        gainBond: 0,
        text: [
          '你问：「为什么每次都买这个？」',
          '他沉默了一会儿。',
          '袖口磨白了。',
          '「习惯了。」',
          '<span class="hl hl-loud">「七年，不换。」</span>',
          { type: 'whisper', content: '——他说得很平。像在说别人的事。' }
        ],
        choices: [
          { text: '把 M-17 给他', to: 'usual' },
          { text: '拒绝', to: 'refuse' }
        ]
      },

      secret: {
        gainClue: 'secret',
        gainMemory: 2,
        gainBond: 1,
        setFlag: 'gotSecret',
        text: [
          '他醒了。',
          '眼睛比刚才亮了一点。',
          '他把一个秘密留在柜台上。',
          '这是规矩。',
          '秘密很轻。像一片叶子。',
          '<span class="hl hl-soft">「她还没等到我。」</span>'
        ],
        choices: [
          { text: '让他走', to: 'end_normal' },
          { text: '告诉他真相', to: 'tell', when: { memoryMin: 9 } }
        ]
      },

      peek: {
        gainClue: 'file',
        gainMemory: 1,
        gainBond: 0,
        text: [
          '你从柜台下面抽出登记本。',
          '周远。第七次。',
          '<span class="hl hl-cold">备注栏写着：妻子。</span>',
          '林晚。',
          { type: 'whisper', content: '——你早就知道了。' }
        ],
        choices: [
          { text: '查 M-17 的档案', to: 'file' },
          { text: '把两种睡眠混在一起', to: 'mix' }
        ]
      },

      mix: {
        gainClue: 'mix',
        gainMemory: 3,
        gainBond: 0,
        text: [
          '你打破了规矩。',
          '把周远的睡眠也取出来。',
          '灰白的雾。',
          '再把 M-17 倒进同一个杯子。',
          '淡蓝和灰白缠在一起。',
          '<span class="hl hl-loud">像两条终于汇合的河。</span>'
        ],
        choices: [
          { text: '把樱花也倒进去', to: 'sakura_mix', when: { flags: ['hasSakura'] } },
          { text: '等他来，给他喝下', to: 'end_mix' }
        ]
      },

      sakura_mix: {
        gainClue: 'petals',
        gainMemory: 3,
        gainBond: 0,
        text: [
          '你把那瓶樱花也打开。',
          '淡粉色的雾落进杯子里。',
          '蓝、灰、粉。',
          '三种颜色缠在一起。',
          '谁也分不开谁。',
          '<span class="hl hl-fade">像一场没有声音的春天。</span>'
        ],
        choices: [
          { text: '等他来，给他喝下', to: 'end_sakura' }
        ]
      },

      tell: {
        gainMemory: 2,
        gainBond: 1,
        text: [
          '你叫住了他。',
          '「M-17 的捐献者，叫林晚。」',
          '他停住了。',
          '「她在城西医院，307 床。」',
          '<span class="hl hl-loud">「她等的人，是你。」</span>',
          { type: 'whisper', content: '——他没有回头。' }
        ],
        choices: [
          { text: '他崩溃了', to: 'end_truth' },
          { text: '他平静地接受了', to: 'end_peace' }
        ]
      },

      refuse: {
        gainMemory: 1,
        gainBond: 0,
        text: [
          '你摇了摇头。',
          '<span class="hl hl-loud">「今晚不卖了。」</span>',
          '他看了你很久。',
          '没有问为什么。',
          '然后转身，推门走了出去。',
          { type: 'whisper', content: '——门铃响了一声。' }
        ],
        choices: [
          { text: '叫住他', to: 'end_last' },
          { text: '让他走', to: 'end_empty' },
          { text: '把 M-17 放回货架', to: 'end_stay' },
          { text: '锁上店门，走进巷子', to: 'end_leave' }
        ]
      },

      end_mix: {
        ending: 'end_mix',
        text: [
          '周远喝下那杯混合睡眠。',
          '他看了你一眼。',
          '「这次味道不一样。」',
          '「因为有人等到了。」',
          '',
          '那晚，火车站的钟终于走了。',
          '穿蓝裙子的女人不再看表。',
          '她看见一个男人从雾里跑出来。',
          '怀里抱着一束被风吹散的花。',
          '「你怎么才来？」',
          '<span class="hl hl-loud">「我买了七年的票。」</span>',
          '',
          '她醒了。'
        ]
      },

      end_sakura: {
        ending: 'end_sakura',
        text: [
          '周远喝下那杯。',
          '他看了你一眼。',
          '「这次味道不一样。」',
          '「有花香。」',
          '',
          '那晚，火车站的月台上长出了一棵樱花树。',
          '穿蓝裙子的女人站在树下。',
          '花瓣落在她的肩膀上。',
          '她不再看表。',
          '一个男人从雾里跑出来。',
          '怀里抱着一束樱花。',
          '「你怎么才来？」',
          '「我买了七年的票。」',
          '她笑了。',
          '<span class="hl hl-soft">「我知道。」</span>',
          '',
          '城西医院 307 床。',
          '窗外有一棵樱花树。',
          '正是春天。',
          '花瓣落了一地。',
          '她醒了。'
        ]
      },

      end_normal: {
        ending: 'end_normal',
        text: [
          '他走了。',
          '柜台上留着一片叶子。',
          '你把叶子收好。',
          '<span class="hl hl-cold">M-17 的编号还在货架上。</span>',
          { type: 'whisper', content: '——第七年。' }
        ]
      },

      end_last: {
        ending: 'end_last',
        text: [
          '你叫住了他。',
          '把最后一瓶 M-17 递过去。',
          '「最后一瓶了。」',
          '他接过去，看了很久。',
          '<span class="hl hl-soft">没有喝。</span>',
          '只是握在手里。',
          '货架空了。'
        ]
      },

      end_truth: {
        ending: 'end_truth',
        text: [
          '周远没有说话。',
          '他坐在店门口的台阶上。',
          '坐了很久。',
          '天快亮的时候，他站起来。',
          '他还是没有去看她。',
          '<span class="hl hl-fade">但他走的方向。</span>',
          { type: 'whisper', content: '——是城西。' }
        ]
      },

      end_peace: {
        ending: 'end_peace',
        text: [
          '周远听完，点了点头。',
          '他说：「我知道了。」',
          '然后他把那瓶 M-17 放回柜台。',
          '<span class="hl hl-soft">「不用了。」</span>',
          '他走出去。',
          '门铃响了一声，像猫打哈欠。',
          { type: 'whisper', content: '——你看着他的背影消失在巷子尽头。' }
        ]
      },

      end_empty: {
        ending: 'end_empty',
        text: [
          '你拒绝了。',
          '周远走了。',
          '你回到柜台后面。',
          '把 M-17 从货架上取下来。',
          '把所有睡眠都倒进水池。',
          '淡蓝色的雾顺着下水道流走。',
          '<span class="hl hl-cold">睡眠药店关门了。</span>',
          '你没有锁门。',
          '你只是把灯关了。'
        ]
      },

      end_stay: {
        ending: 'end_stay',
        text: [
          '你把 M-17 放回货架。',
          '最上面一格。',
          '<span class="hl hl-soft">不再卖。</span>',
          '也不再取下来。',
          '第二天夜里十一点。',
          '你照常开门。',
          '门铃像猫打哈欠。',
          { type: 'whisper', content: '——你继续卖睡眠。别人的睡眠。' }
        ]
      },

      end_leave: {
        ending: 'end_leave',
        text: [
          '你锁了门。',
          '巷子很暗。',
          '尽头有一点光。',
          '你走了很久。',
          '<span class="hl hl-soft">没有回头。</span>',
          { type: 'whisper', content: '——睡眠药店，今夜歇业。' }
        ]
      }
    }
  }]
};