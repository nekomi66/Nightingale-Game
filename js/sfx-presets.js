/* =========================================================
   《夜莺》音效方案（预置整套音效）· js/sfx-presets.js  v3.0
   ---------------------------------------------------------
   一句话：「已经排好的音效」放这里，玩家在
   「设置 › 音效 › 音效方案」里按 1、2、3… 整套换掉。

   ── v3.0 改了什么（重要）───────────────────────────────────
     · 新增第 0 套「钢 琴」：真实钢琴采样（music/piano/），
       28 个事件全部用钢琴表达；它同时是**新版默认方案**。
     · 其余 9 套原样保留，归到「旧版 · 合成音色」，
       一个音都没改 —— 老玩家点回去，听到的和以前完全一样。
     · 设置面板按 group 分两栏：
         group:'piano'   新版 · 钢琴（默认）
         group:'legacy'  旧版 · 合成音色（保留）
     · 钢琴方案会接管故事自带的音效素材（cover 行为由
       js/sfx.js 的 packEventOf 识别 'piano' 自动完成），
       这样「所有故事都用钢琴说话」才成立。旧方案不受影响。

   ── 和 music/storymusicN.js 的区别 ───────────────────────────
     music/storymusicN.js  = 故事作者给自己的故事配的音效（按故事走）
     js/sfx-presets.js     = 玩家可以挑的几套「成品音色方案」（跨故事生效）

   优先级（见 js/sfx.js §6）：
     玩家逐项自选 ＞ 故事配置(storymusicN.js) ＞ 本文件的方案 ＞ 内置默认

   ── 每条方案怎么写 ──────────────────────────────────────────
     '编号': {
       name: '名字',
       note: '一句话描述',
       group: 'piano' | 'legacy',      // 设置面板分栏（缺省 = legacy）
       events: { 事件名: '音色名', 事件名: 'piano', 事件名: 'none' }
     }
     事件名共 28 个（少写哪个，那个事件就用内置默认音色）：
       type punct comma para skip                       ← 正文
       choices choice                                    ← 选择
       clue memory bond hotspot achievement night        ← 收获
       panelOpen panelClose click theme slot title       ← 界面
       toggle tab slider wheel                           ← 界面（v1.7）
       start ending clock error                          ← 起落
       save                                              ← 起落（v1.7）

     'piano' 是 v3.0 新增的写法：交给 js/sfx-piano.js，
     按事件名选音型（每个故事的调式不同，见那边的 §1）。

   ── 加第 11 套（3 步）───────────────────────────────────────
     1) 复制一整块，改编号 '11'；
     2) 改 name / note，把 events 里的音色换成别的（音色表见 js/sfx.js §2，
        或打开「设置 › 音效 › 逐项音效」挨个点着听）；
     3) 把 '11' 加进文件末尾的 NG_SFX_PACK_ORDER。

   ── 注意事项 ────────────────────────────────────────────────
     · 本文件必须「纯数据」：只有一个 window.xxx = {...} 赋值。
     · 高频事件（type / punct / comma）请选短促的音色（dur < .08 的最稳），
       太长会和下一个字的音叠在一起，听起来像糊了一层。
     · 方案只管「音色」。整体音量在「设置 › 音效 › 音量」。
   ========================================================= */

window.NG_SFX_PACKS = {

  /* =======================================================
     方案 0 · 钢 琴 · 近 距（v3.0 新版默认）
     -------------------------------------------------------
     一架真实的立式钢琴：击槌、非谐泛音、制音器都来自采样。
     每个故事按标题选调（夜 → 小调，竹 → 五声，纸 → 多利亚），
     所以同一套「语法」在不同故事里听起来不一样。

     v3.8：同一架琴，两种录音方式。mix 交给 js/sfx-piano.js：
       close  琴盖半开、麦克风在琴旁 —— 近、干、动态大
       hall   音乐厅中排             —— 宽、润、尾音长
     音型与调式完全一样，换的是「你在哪儿听它」。
     ======================================================= */
  'piano': {
    name: '钢 琴 · 近 距',
    note: '贴耳的一架琴 · 声场窄、颗粒清楚；逐字与点击最干净',
    group: 'piano',
    mix: 'close',
    events: {
      type:  'piano',
      punct: 'piano',
      comma: 'piano',
      para:  'piano',
      skip:  'piano',
      choices: 'piano',
      choice:  'piano',
      clue:        'piano',
      memory:      'piano',
      bond:        'piano',
      hotspot:     'piano',
      achievement: 'piano',
      night:       'piano',
      panelOpen:  'piano',
      panelClose: 'piano',
      click:      'piano',
      theme:      'piano',
      slot:       'piano',
      title:      'piano',
      start:   'piano',
      ending:  'piano',
      clock:   'piano',
      error:   'piano',
      toggle:  'piano',
      tab:     'piano',
      slider:  'piano',
      wheel:   'piano',
      save:    'piano'
    }
  },

  /* =======================================================
     方案 0B · 钢 琴 · 厅 堂（v3.8 新增）
     -------------------------------------------------------
     和「近距」是同一份采样、同一套音型，只换混音：
       · 声场宽度 0.42 → 0.98（低音更靠左、高音更靠右）
       · 混响量 ×1.42，尾音 ×1.30，整体略暗
       · 长音叠一条 +5 音分的失谐影子，左右略分开
     读慢故事、看结局时用它，琴声像从房间另一头过来。
     ======================================================= */
  'piano2': {
    name: '钢 琴 · 厅 堂',
    note: '同一架琴的远景 · 声场宽、尾音长；适合慢读与结局',
    group: 'piano',
    mix: 'hall',
    events: {
      type:  'piano',
      punct: 'piano',
      comma: 'piano',
      para:  'piano',
      skip:  'piano',
      choices: 'piano',
      choice:  'piano',
      clue:        'piano',
      memory:      'piano',
      bond:        'piano',
      hotspot:     'piano',
      achievement: 'piano',
      night:       'piano',
      panelOpen:  'piano',
      panelClose: 'piano',
      click:      'piano',
      theme:      'piano',
      slot:       'piano',
      title:      'piano',
      start:   'piano',
      ending:  'piano',
      clock:   'piano',
      error:   'piano',
      toggle:  'piano',
      tab:     'piano',
      slider:  'piano',
      wheel:   'piano',
      save:    'piano'
    }
  },

  '6': {
    name: '夜 莺',
    note: '木头打字 · 古琴作答 · 夜莺报喜；最贴题的一套',
    events: {
      type:  'woodsoft',
      punct: 'guqin3',
      comma: 'dot',
      para:  'paper3',
      skip:  'dot',
      choices: 'paper3',
      choice:  'guqin',
      clue:        'nightbird3',
      memory:      'nightbird',
      bond:        'guqin2',
      hotspot:     'glassbell',
      achievement: 'warmbell',
      night:       'deepbell',
      panelOpen:  'air',
      panelClose: 'air2',
      click:      'tap',
      theme:      'warmbell2',
      slot:       'paper2',
      title:      'air2',
      start:   'swell2',
      ending:  'warmbell2',
      clock:   'pulse',
      error:   'thud',
      toggle:  'woodsoft2',
      tab:     'paper',
      slider:  'dot',
      wheel:   'woodsoft2',
      save:    'air2'
    }
  },

  /* =======================================================
     方案 2 · 墨 与 纸
     轻、干、利落 —— 安静的书房，笔尖划在纸上
     ======================================================= */
  '1': {
    name: '墨 与 纸',
    note: '轻、干、利落；打字像铅笔尖，收获像薄铃',
    events: {
      type:  'woodsoft',
      punct: 'tap',
      comma: 'dot',
      para:  'paper',
      skip:  'dot',
      choices: 'paper2',
      choice:  'clave',
      clue:        'chime',
      memory:      'chime2',
      bond:        'chime3',
      hotspot:     'glass',
      achievement: 'bell',
      night:       'bowl',
      panelOpen:  'air',
      panelClose: 'air2',
      click:      'tap',
      theme:      'chime4',
      slot:       'paper2',
      title:      'air2',
      start:   'swell2',
      ending:  'swell',
      clock:   'pulse',
      error:   'thud',
      toggle:  'woodsoft2',
      tab:     'paper',
      slider:  'dot',
      wheel:   'woodsoft2',
      save:    'air2'
    }
  },

  /* =======================================================
     方案 3 · 老 打 字 机
     机械、木头、带一点金属回弹 —— 适合现实主义 / 回忆向
     ======================================================= */
  '2': {
    name: '老 打 字 机',
    note: '字锤落下、拨杆与木块；机械感最强的一套',
    events: {
      type:  'typebar',
      punct: 'clack',
      comma: 'tick',
      para:  'paper2',
      skip:  'clack',
      choices: 'lever',
      choice:  'woodblock',
      clue:        'musicbox',
      memory:      'chime',
      bond:        'chime2',
      hotspot:     'clack',
      achievement: 'bell3',
      night:       'bell',
      panelOpen:  'lever',
      panelClose: 'lever',
      click:      'tap',
      theme:      'coin',
      slot:       'paper2',
      title:      'paper2',
      start:   'swell2',
      ending:  'gong',
      clock:   'pulse',
      error:   'boom',
      toggle:  'lever',
      tab:     'paper2',
      slider:  'dot',
      wheel:   'tick',
      save:    'paper2'
    }
  },

  /* =======================================================
     方案 4 · 玻 璃 与 铃
     清透、偏高、尾音细长 —— 适合安静的夜、梦境、奇幻
     ======================================================= */
  '3': {
    name: '玻 璃 与 铃',
    note: '清透偏高，尾音细长；打字像玻璃轻碰',
    events: {
      type:  'glass2',
      punct: 'drop',
      comma: 'spark',
      para:  'air2',
      skip:  'spark',
      choices: 'tinkle',
      choice:  'icicle',
      clue:        'glassbell',
      memory:      'chime4',
      bond:        'tinkle',
      hotspot:     'glass',
      achievement: 'bell3',
      night:       'bell',
      panelOpen:  'air2',
      panelClose: 'air',
      click:      'pop',
      theme:      'crystal',
      slot:       'tinkle',
      title:      'air',
      start:   'rise',
      ending:  'shimmer',
      clock:   'pulse',
      error:   'thud',
      toggle:  'pop',
      tab:     'air2',
      slider:  'dot',
      wheel:   'tinkle',
      save:    'air2'
    }
  },

  /* =======================================================
     方案 5 · 雨 夜 收 音 机
     沙沙的底噪 + 低频心跳 —— 适合悬疑、孤独、雨夜
     ======================================================= */
  '4': {
    name: '雨 夜 收 音 机',
    note: '沙沙的底噪与低频；像旧磁带，最压抑的一套',
    events: {
      type:  'rustle',
      punct: 'thock',
      comma: 'dot',
      para:  'rain',
      skip:  'hiss',
      choices: 'hiss',
      choice:  'knock',
      clue:        'musicbox',
      memory:      'breath',
      bond:        'chime3',
      hotspot:     'drop',
      achievement: 'bell2',
      night:       'bowl',
      panelOpen:  'wind',
      panelClose: 'wind',
      click:      'dot',
      theme:      'chime',
      slot:       'hiss',
      title:      'wind',
      start:   'swell',
      ending:  'veil',
      clock:   'heart',
      error:   'boom',
      toggle:  'hiss',
      tab:     'rustle',
      slider:  'dot',
      wheel:   'rustle',
      save:    'hiss'
    }
  },

  /* =======================================================
     方案 6 · 星 野 静 默
     极简、很空、留白多 —— 打字几乎听不见
     ======================================================= */
  '5': {
    name: '星 野 静 默',
    note: '极简留白；打字几乎无声，只有重要的事才响',
    events: {
      type:  'dot',
      punct: 'pop',
      comma: 'dot',
      para:  'breath',
      skip:  'dot',
      choices: 'wind',
      choice:  'low',
      clue:        'bowl',
      memory:      'shimmer',
      bond:        'crystal',
      hotspot:     'spark',
      achievement: 'gong',
      night:       'gong',
      panelOpen:  'veil',
      panelClose: 'veil',
      click:      'dot',
      theme:      'chime4',
      slot:       'air',
      title:      'veil',
      start:   'rise',
      ending:  'shimmer',
      clock:   'heart',
      error:   'boom',
      toggle:  'dot',
      tab:     'air',
      slider:  'dot',
      wheel:   'dot',
      save:    'air'
    }
  },

  /* =======================================================
     方案 7 · 烛 火
     暖、近、带一点噼啪 —— 像趴在桌上读信
     ======================================================= */
  '7': {
    name: '烛 火',
    note: '暖木与烛芯的噼啪；近、软、不惊动人',
    events: {
      type:  'woodsoft3',
      punct: 'woodsoft',
      comma: 'dot',
      para:  'ember',
      skip:  'dot',
      choices: 'paper3',
      choice:  'woodsoft',
      clue:        'warmbell',
      memory:      'guqin3',
      bond:        'warmbell2',
      hotspot:     'ember',
      achievement: 'warmbell',
      night:       'deepbell',
      panelOpen:  'paper3',
      panelClose: 'air',
      click:      'woodsoft2',
      theme:      'warmbell2',
      slot:       'paper3',
      title:      'air',
      start:   'swell2',
      ending:  'deepbell',
      clock:   'ember',
      error:   'thud',
      toggle:  'woodsoft2',
      tab:     'paper3',
      slider:  'dot',
      wheel:   'woodsoft',
      save:    'ember'
    }
  },

  /* =======================================================
     方案 8 · 竹 与 风
     笛、芦管、风铃 —— 适合山野、旧事、久别
     ======================================================= */
  '8': {
    name: '竹 与 风',
    note: '竹笛与芦管，风里带一点铃；最清的一套',
    events: {
      type:  'woodsoft2',
      punct: 'reed',
      comma: 'dot',
      para:  'wind',
      skip:  'dot',
      choices: 'wind',
      choice:  'dizi',
      clue:        'windbell',
      memory:      'dizi',
      bond:        'dizi2',
      hotspot:     'nightbird4',
      achievement: 'bell',
      night:       'deepbell',
      panelOpen:  'wind',
      panelClose: 'air',
      click:      'woodsoft2',
      theme:      'windbell',
      slot:       'paper',
      title:      'wind',
      start:   'rise',
      ending:  'shimmer',
      clock:   'reed',
      error:   'thud',
      toggle:  'woodsoft2',
      tab:     'paper',
      slider:  'dot',
      wheel:   'woodsoft2',
      save:    'air'
    }
  },

  /* =======================================================
     方案 9 · 深 井
     低、远、长尾 —— 回声比声音本身更响
     ======================================================= */
  '9': {
    name: '深 井',
    note: '低频与长尾；每个声音都像从井底传上来',
    events: {
      type:  'dot',
      punct: 'deepbell',
      comma: 'dot',
      para:  'breath',
      skip:  'dot',
      choices: 'veil',
      choice:  'low',
      clue:        'nightbird4',
      memory:      'deepbell',
      bond:        'guqin2',
      hotspot:     'drop',
      achievement: 'deepbell',
      night:       'gong',
      panelOpen:  'veil',
      panelClose: 'veil',
      click:      'dot',
      theme:      'deepbell',
      slot:       'air',
      title:      'veil',
      start:   'swell',
      ending:  'gong',
      clock:   'heart',
      error:   'boom',
      toggle:  'dot',
      tab:     'air2',
      slider:  'dot',
      wheel:   'dot',
      save:    'breath'
    }
  }

};

/* 方案在设置面板里的显示顺序（= 「1、2、3…」这几个键的顺序）
   v3.0：钢琴排第一，它是新版默认；旧版 9 套按原顺序跟在后面。
   设置面板会按 group 分成两栏，所以这里的顺序只影响栏内次序。 */
window.NG_SFX_PACK_ORDER = ['piano', 'piano2', '6', '1', '2', '3', '4', '5', '7', '8', '9'];
