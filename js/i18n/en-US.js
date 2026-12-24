/* =========================================================
   夜莺 · 英文语言包  js/i18n/en-US.js
   ---------------------------------------------------------
   两张表：

     D  静态短句（键 = 界面上的中文原文；写的时候带不带空格都行，
        载入时会统一去掉空白 —— 面板里的「开 始」和「开始」是同一个键）
     R  规则（带数字 / 会变的句子：记忆 +2、3 分钟前、第 7 夜…）
        —— 只按「去空白后的整串」匹配，不做全局替换，避免误伤正文

   译文风格：克制、书面、留白。不解释玩法，不堆形容词 —— 和中文
   原文一样，句子短，落点轻。专有名词对照：
     夜莺 Nightingale ｜ 夜 Night ｜ 记忆 Memory ｜ 羁绊 Bond
     线索 Clue ｜ 结局 Ending ｜ 成就 Award ｜ 存档 Save ｜ 回看 Review
   ========================================================= */
(function () {
  'use strict';

  var D = {

    /* =====================================================
       一 · 开屏 / 加载 / 标题页
       ===================================================== */
    '夜 莺': 'Nightingale',
    '夜莺': 'Nightingale',
    '夜 莺 · 卷 一': 'Nightingale · Volume I',
    '一 部 文 字 游 戏': 'A text game',
    '在所有人都睡着的时辰，故事才刚刚开始。': 'At the hour when everyone sleeps, the story has only just begun.',
    '移动光标 · 照亮夜色': 'Move the cursor · light the night',
    '点 亮 夜 色': 'Light the night',
    '声 · 开': 'Sound · On',
    '声 · 关': 'Sound · Off',
    '环 境 音 开 关': 'Ambient sound',
    '灯 还 没 点 亮': 'The lamp is not lit yet',
    '正 在 读 取 故 事': 'Reading the story',
    '正 在 读 取 清 单': 'Reading the index',
    '有 些 爱 只 能 记 住': 'Some love can only be remembered',
    '不 完 美 才 是 常 态': 'Nothing is ever whole',
    '· 一切权利保留': '· All rights reserved',
    '一切权利保留': 'All rights reserved',
    '结 局': 'Endings',
    '成 就': 'Awards',
    '开 始': 'Begin',
    '继 续': 'Continue',
    '从 头 开 始': 'Start over',
    '回 忆': 'Memories',
    '夜': 'Nights',
    '存 档': 'Saves',
    '设 置': 'Options',
    '关 于': 'About',
    '上 次 停 在 · ': 'Last time · ',
    '上 次 停 在': 'Last time',
    '再 按 住 一 会 儿': 'Hold a little longer',
    '退 出 沉 浸': 'Exit immersive',

    /* 开屏里那些飘着的低语：不解释、不押韵，只留画面 */
    '她只在第七夜唱歌': 'She only sings on the seventh night',
    '不要回头': 'Do not look back',
    '井里有回声，却不属于你': 'The well echoes, but not with your voice',
    '你听——': 'Listen —',
    '羽毛落在地上，是红的': 'A feather falls. It is red.',
    '这首歌没有结尾': 'This song has no ending',
    '所有人都睡着，只有你醒着': 'Everyone sleeps but you',
    '天亮之前': 'Before dawn',
    '如果你听见自己的名字': 'If you hear your own name',
    '不要答应': 'Do not answer',
    '别数台阶': 'Do not count the steps',
    '它在等天亮': 'It is waiting for dawn',
    '第一夜，你梦见自己在飞': 'The first night, you dreamed you were flying',
    '歌词只有一句': 'The song has only one line',
    '推 门 而 入': 'Push the door open',
    '让 灯 亮 起 来': 'Let the lamp light',

    /* 开屏 B 版「雨夜 · 窗」：一块起雾的玻璃 */
    '抹 一 下 · 玻 璃 上 有 雾': 'Wipe the glass · it is fogged up',
    '抹一下，玻璃上有雾': 'Wipe the glass — it is fogged up',
    '往 下 抹 · 门 在 下 面': 'Wipe downward · the door is below',
    '进入游戏': 'Enter the story',
    '抹 开 这 层 雾': 'Wipe the fog away',


    /* =====================================================
       二 · 正文 HUD / 菜单 / 结局
       ===================================================== */
    '线 索': 'Clues',
    '记 忆': 'Memory',
    '羁 绊': 'Bond',
    '菜单': 'Menu',
    '菜 单': 'Menu',
    '回看': 'Review',
    '回 看 读 过 的': 'Review what you read',
    '沉浸阅读 · 提灯（H）': 'Immersive reading · lamp (H)',
    '沉浸阅读': 'Immersive reading',
    '夜莺工坊 · 星图与声景': 'Nocturne Atelier · Atlas & Soundscapes',
    '夜莺工坊': 'Nocturne Atelier',
    '设 置': 'Settings',
    '关 闭': 'Close',
    '关 闭 面 板': 'Close panel',
    '继 续 阅 读': 'Resume reading',
    '收 集': 'Collection',
    '切 换 故 事': 'Switch story',
    '离 开': 'Leave',
    '从 头 开 始 本 夜': 'Restart this night',
    '返 回 主 界 面': 'Back to title',
    '当 前 · 第七夜 · 雨 · 夜莺': 'Now · Night VII · Rain · Nightingale',
    '打字 · 光影 · 朗读': 'Type · Light · Read aloud',
    '节 点': 'Nodes',
    '新 结 局': 'New ending',
    '再 来 一 夜': 'Another night',
    '回 到 标 题': 'Back to title',
    '已 点 亮': 'Lit',
    '开 启 自 动 阅 读': 'Start auto-read',
    '多选 / 结局 / 面板 / 回看 / 沉浸都会自动停下': 'Stops on choices, endings, panels, review and immersive mode',
    '自 动 阅 读': 'Auto-read',
    '自 动 阅 读（A）': 'Auto-read (A)',
    '退出沉浸阅读': 'Exit immersive reading',
    '进入沉浸阅读': 'Enter immersive reading',
    '沉浸阅读 · 提灯': 'Immersive reading · lamp',
    '樱': 'Sakura',
    '苔': 'Moss',
    '霞': 'Dusk',
    '炭': 'Charcoal',
    '暂 停 自 动 阅 读': 'Pause auto-read',

    /* =====================================================
       三 · 存档 / 成就 / 回忆 / 夜
       ===================================================== */
    '存 档 与 记 忆': 'Saves & memories',
    '记 忆 存 档': 'Memory saves',
    '故 事 存 档': 'Story saves',
    '无 记 录': 'Nothing here',
    '未 保 存 任 何 进 度': 'No progress saved yet',
    '上 下 滑 动 / 滚 轮 / 上 下 键 转 动 轮 盘 ， 点 击 居 中 的 卡 片 载 入 存 档 。':
      'Swipe, scroll or press up/down to turn the wheel. Tap the centred card to load a save.',
    '占 位': 'Empty slot',
    '灰 色 牌 = 该 文 件 没 加 载 成 功 · 点 它 看 原 因':
      'Grey card = the file did not load. Tap it to see why.',
    '这 个 筛 选 下 没 有 条 目 · 切 回「全 部」看 看':
      'Nothing under this filter. Try “All”.',
    '全 部': 'All',
    '已 解 锁': 'Unlocked',
    '未 解 锁': 'Locked',
    '尚 未 解 锁': 'Not yet unlocked',
    '怎 么 解 锁': 'How to unlock',
    '解 锁 时 间': 'Unlocked on',
    '最 近 解 锁': 'Latest unlock',
    '走 过 的 路': 'The way you came',
    '还 差 9 条 就 全 了': '9 more to go',
    '个 结 局 没 有 点 亮 · 已 点 亮 的 可 以 点 开 看 尾 声':
      'endings still dark. The lit ones open to their epilogues.',
    '记 忆 的 原 点': 'Where the memory begins',
    '稀 有 度': 'Rarity',
    '系 列': 'Series',
    '当 前': 'Current',
    '旅 程': 'Journey',
    '探 索': 'Exploration',
    '组 合': 'Combination',
    '收 集': 'Collection',
    '成 就 解 锁': 'Award unlocked',
    '记 忆 点 亮': 'Ending lit',
    '进 入 结 局': 'Ending reached',
    '选 定 选 项': 'Choice made',
    '得 到 线 索': 'Clue found',
    '已 点 亮': 'Lit',

    /* =====================================================
       四 · 设置 · 骨架与摘要
       ===================================================== */
    '常 用 设 置': 'Common settings',
    '画 面': 'Display',
    '文 字': 'Type',
    '阅 读': 'Reading',
    '音 效': 'Sound',
    '触 感': 'Haptics',
    '系 统': 'System',
    '主 题': 'Theme',
    '音 量': 'Volume',
    '速 度': 'Speed',
    '文 字 速 度': 'Text speed',
    '主 题 与 排 版': 'Theme & layout',
    '打 字 方 案': 'Typing preset',
    '音 效 方 案': 'Sound preset',
    '音 效 总 开 关 · 音 量': 'Sound master · volume',
    '总 开 关 · 音 量': 'Master · volume',
    '已 关 闭': 'Off',
    '已 开 启': 'On',
    '默 认': 'Default',
    '默 认 ': 'Default ',
    '标 准': 'Standard',
    '即 显': 'Instant',
    '轻 快': 'Brisk',
    '柔 和': 'Gentle',
    '完 整': 'Full',
    '跟 随': 'Follow',
    '跟 随 系 统': 'Follow system',
    '极 轻': 'Very light',
    '轻 触': 'Light tap',
    '已 开 启 · 轻 触': 'On · light tap',
    '保 留': 'Keep',
    '探 索 ': 'Exploration ',
    '旅 程 ': 'Journey ',
    '组 合 ': 'Combination ',
    '收 集 ': 'Collection ',

    /* =====================================================
       五 · 设置 · 画面
       ===================================================== */
    '主 题': 'Theme',
    '更 换 主 题': 'Change theme',
    '恢 复 主 题 默 认': 'Reset theme',
    '动 效 强 度': 'Motion strength',
    '光 影 层': 'Light layers',
    /* v4.7 · 氛围与磨砂玻璃两行标题。值本身在 JS 里按语言算过一遍，
       这两条是给 NGI18N.apply 扫 DOM 时兜底用的 —— 少一条，英文下
       标题就留着中文。 */
    '氛 围': 'Atmosphere',
    '磨 砂 玻 璃': 'Frosted glass',
    /* v5.1 · 液态玻璃 / 背景引擎 / 环境音 */
    '背 景 引 擎': 'Backdrop engine',
    '兼 容': 'Compat',
    '背景引擎': 'Backdrop',
    '环 境 音': 'Room tone',
    '环境音': 'Room tone',
    '背 景 亮 度': 'Background brightness',
    '暗': 'Dim',
    '亮': 'Bright',
    '只调底色与面板的明度，不改文字颜色。嫌黑就选「亮」，嫌灰就选「暗」。':
      'Adjusts only the base and panel brightness, never the text colour. Choose Bright if it feels too dark, Dim if it feels washed out.',
    '流 光': 'Flow',
    '渲 染 方 案': 'Render pipeline',
    '手 记': 'Notes',
    '作 品 导 览': 'Works',
    '12 篇 · 一 条 线': '12 works · one line',
    '看 全 部 故 事': 'Browse all stories',
    '主故事、记忆、档案按时间排成一条线，每篇标着它的主题色和那一句副题。':
      'Main story, memories and archive, laid out as one timeline — each with its own theme colour and one-line subtitle.',
    '逐层开关背景光效；滑块调整体浓淡。每层默认值来自当前主题。':
      'Turn each layer of background light on or off; the slider sets overall density. Defaults come from the current theme.',
    '护 眼 暖 光': 'Warm light',
    '给整屏叠一层暖色，压掉夜里发蓝的白光。只加一层合成层：不重排、不重建星空，低端机也不掉帧；主题切换自动跟随，沉浸 / 移动端同样可用。默认「关」= 与之前完全一致。':
      'A warm wash over the whole screen, to take the blue edge off the night. One composite layer only — no reflow, no rebuilding the starfield, no dropped frames on slow devices. It follows theme changes and works in immersive mode on mobile. Default “off” keeps the previous look exactly.',
    '深暖': 'Deep warm',
    '浅暖': 'Soft warm',
    '关': 'Off',
    '开': 'On',
    '星 空': 'Starfield',
    '极 光': 'Aurora',
    '辉 光': 'Glow',
    '颗 粒': 'Grain',
    '浮 尘': 'Dust',
    '暗 角': 'Vignette',
    '雾': 'Fog',
    '烛 火': 'Candlelight',
    '提 灯': 'Lamp',
    '粒 子': 'Particles',

    /* =====================================================
       六 · 设置 · 文字
       ===================================================== */
    '字 体': 'Typeface',
    '阅 读 字 号': 'Reading size',
    '阅 读 行 距': 'Line spacing',
    '在主题排版的基础上整体缩放正文字号。': 'Scales the body text on top of the theme’s own typography.',
    '行与行之间的距离；越大越松，夜里读得慢一些。': 'Space between lines. Wider reads slower at night.',
    '在所选方案的基础上，微调每个字的间隔。': 'Fine-tunes the gap between characters on top of the chosen preset.',
    '逐 字 动 效': 'Per-character effect',
    '老 打 字 机': 'Old typewriter',
    '粗 竖 条 · 经典打字机光标': 'Thick bar · classic typewriter caret',
    '细 竖 线 · 最安静': 'Thin bar · quietest',
    '小 圆 点 · 呼吸明灭': 'Breathing dot',
    '细响': 'Rustle',
    '默认：字只是浮现，最安静。': 'Default: characters simply surface. The quietest option.',
    '字 体 大 小': 'Text size',
    '字 距': 'Letter spacing',
    '段 距': 'Paragraph gap',

    /* =====================================================
       七 · 设置 · 阅读
       ===================================================== */
    '翻 页 方 式': 'Page turning',
    '翻 页': 'Turn page',
    '自 动 跟 随': 'Auto-follow',
    '文 中 流': 'Inline',
    '字到哪视线到哪：正在写的行始终停在视窗里，不做分段。':
      'The eye follows the ink: the line being written stays inside the viewport, with no paging.',
    '一屏最多显示几行。到达行数后正文自动向下滚动：输出一句 → 往下滚 → 再输出一句。拉到 0 = 不限行数，只做跟随。':
      'How many lines fit on screen. Past that the text scrolls down by itself: write a line, scroll, write the next. At 0 there is no limit — it only follows.',
    '每 屏 行 数': 'Lines per screen',
    '位 置': 'Position',
    '位置 = 正在写的那一行停在窗口的哪里（越小越靠上，能提前看到下文）；速度 = 每次滚动用多久。':
      'Position = where the line being written sits in the window (smaller is higher, showing more ahead); speed = how long each scroll takes.',
    '速 度': 'Speed',
    '固 定 底 栏': 'Fixed choice dock',
    '固定底栏：选项贴在屏幕下沿，全部文字输出完之后才滑上来。':
      'Choices sit against the bottom edge and only slide up once all the text has been written.',
    '全部文字输出完之后': 'after all the text is written',
    '选 项 样 式': 'Choice style',
    '选 项 栏': 'Choice bar',
    '平 滑 滚 动': 'Smooth scrolling',
    '开 启 平 滑 滚 动': 'Turn on smooth scrolling',
    '关 闭 平 滑 滚 动': 'Turn off smooth scrolling',
    '给正文阅读区加一层惯性：滚轮停下后还会自己滑一小段，读长句时不容易一顿一顿。打字与自动跟随期间它会让位，不会和跟着字走的滚动打架；关掉就是系统自己的滚动。':
      'Adds inertia to the reading area: after the wheel stops, the page glides a little further, which keeps long sentences from stuttering. It steps aside while typing and auto-following; off means the system’s own scrolling.',
    '记 忆 褪 色': 'Memory fade',
    '关 闭 记 忆 褪 色': 'Turn off memory fade',
    '同一段重新读到第 2 遍：字会变重，标点先淡下去；第 3 遍：标点不见，整段多一道很淡的下划线。关掉就是「永远是第一次读的样子」。':
      'On the second reading of a passage the words grow heavier and punctuation fades; on the third, punctuation disappears and a faint underline appears. Off means every reading looks like the first.',
    '逐 字 输 出': 'Character by character',
    '由 TypeIt（本地 js/vendor/typeit.umd.js）驱动逐字输出。':
      'Character-by-character output driven by TypeIt (bundled at js/vendor/typeit.umd.js).',
    '输 出 引 擎': 'Output engine',
    '多选 / 结局 / 面板 / 回看 / 沉浸都会自动停下': 'Stops for choices, endings, panels, review and immersive mode',
    '只在「当前只有一个去处」时自动往前走：字打完之后才开始计时，时长按本段字数温和加权。':
      'Only advances when there is a single way forward: the timer starts after the text finishes, weighted gently by the length of the passage.',

    /* =====================================================
       八 · 设置 · 音效 / 触感
       ===================================================== */
    '开 启 音 效': 'Turn sound on',
    '关 闭 音 效': 'Turn sound off',
    '音效的总音量（不影响背景音乐）；拉到 0 = 静音。': 'Overall sound volume (background music has its own). 0 = silent.',
    '音效的总音量（不影响背景音乐）；拉到 0 = 静音。这一根乘在「方案 / 逐项」之上，所以先在这里定个总响度，再细调单项。':
      'Overall sound volume (background music has its own). 0 = silent. This multiplies the preset and per-event levels, so set the room volume here first, then trim individual sounds.',
    '新 版 · 钢 琴': 'New · Piano',
    '旧 版 · 合 成 音 色': 'Classic · Synth',
    '钢 琴 · 近 距': 'Piano · Close',
    '钢 琴 · 厅 堂': 'Piano · Hall',
    '钢琴（真实采样）': 'Piano (recorded)',
    '17 个真实钢琴采样（Salamander Grand Piano，CC BY 3.0），分三片预加载，中音区先到先用。每个故事按标题选调：夜莺用自然小调、竹与风用五声、墨与纸用多利亚；逐字是高频区的碎步，句末落回主音，收获是上行琶音。':
      'Seventeen real piano samples (Salamander Grand Piano, CC BY 3.0), preloaded in three slices, mid-register first. Each story picks a key from its title: Nightingale in natural minor, Bamboo & Wind pentatonic, Ink & Paper Dorian. Typing steps high, sentence ends fall home, rewards rise in arpeggios.',
    'A / B 是同一架琴的两套混音：A 近距（干、颗粒清楚），B 厅堂（宽、尾音长）。':
      'A and B are two mixes of the same piano: A close (dry, clear grain), B hall (wide, long tail).',
    '点一下整套换掉，并立刻试听四记（点击 → 线索 → 成就 → 幕布）。开着这个面板时，键盘按 1–9 切旧版，按 0 在两套钢琴之间切换。钢琴方案会接管故事自带的音效素材 —— 想让某个故事用它作者的原声，切回旧版方案。':
      'One tap swaps the whole set and plays four notes (tap → clue → award → curtain). With this panel open, keys 1–9 switch the classic sets and 0 toggles between the two pianos. The piano set takes over a story’s own sound assets — if you want a story’s original voice, switch back to the classic set.',
    '这 9 套是 v2.0 的原样：全部由振荡器与噪声实时合成，没有一个音频文件。想听回以前的声音，点一下即可。':
      'These nine are exactly as they were in v2.0: all synthesised live from oscillators and noise, not a single audio file. Tap to hear the old voice again.',
    '逐 项 音 效': 'Per-event sound',
    '展 开 全 部 28 项': 'Show all 28 events',
    '收 起 逐 项': 'Collapse per-event',
    '每个事件都能单独挑音色、单独调轻重：滑杆是这一项的音量百分比（100% = 这个音色本来的响度），点「换音色」列出全部内置音色（按家族分组）。「跟随方案」= 用当前方案排好的那个音色；改动立刻生效，不用重启。':
      'Every event can take its own voice and its own weight: the slider is that event’s volume (100% = the voice’s natural loudness), and “change voice” lists every built-in tone by family. “Follow preset” means the voice the current set assigned. Changes apply at once, no restart.',
    '换 音 色': 'Change voice',
    '全 部 跟 随 钢 琴': 'All follow piano',
    '试 听 一 下': 'Preview',
    '试 听': 'Preview',
    '试 听 · 复 位': 'Preview · Reset',
    '恢 复 音 效 默 认': 'Reset sound',
    '「试听」依次响点击 → 线索 → 成就 → 幕布；「恢复默认」把方案、逐项音色、逐项音量、背景音乐音量全部清回初始值（不会动总开关与总音量）。':
      '“Preview” plays tap → clue → award → curtain in turn; “reset” returns the preset, per-event voices, per-event volumes and music level to their starting values (leaving the master switch and volume alone).',
    '背 景 音 乐': 'Background music',
    '开 启 背 景 音 乐': 'Turn music on',
    '关 闭 背 景 音 乐': 'Turn music off',
    '背景音乐的音量与音效分开，拖动即时生效。曲目由故事的 music/storymusicN.js 的 bgm 决定（故事没写就没有 BGM）；音效总开关关掉时，背景音乐一起停。':
      'Music has its own volume and responds as you drag. The track comes from the story’s music/storymusicN.js; with no bgm entry there is no music. Turning sound off stops the music too.',
    '空 间 感': 'Space',
    '立 体 声': 'Stereo',
    '环 绕': 'Wide',
    '低音偏左、高音偏右，有房间的早期反射；日常推荐。':
      'Lows lean left, highs lean right, with early reflections from the room. The everyday choice.',
    '「环绕」会把早期反射与尾音摊到两边，戴耳机最明显；手机外放受两个扬声器的间距限制，但仍有空间。关掉 = 全部挤在正中间（最省电）。':
      '“Wide” spreads early reflections and tails to both sides — most obvious on headphones, still present on phone speakers. Off squeezes everything into the centre (and saves the most power).',
    '本故事音效 · 夜莺 · 音效（定制 28 个事件 · 带背景音乐）。':
      'This story’s sound · Nightingale · custom 28 events, with music.',
    '震 动': 'Vibration',
    '开 启 震 动': 'Turn vibration on',
    '关 闭 震 动': 'Turn vibration off',
    '震 动 方 式': 'Vibration style',
    '打 字 震 动': 'Typing vibration',
    '短促的一记，像指尖敲在桌面上。': 'One short tap, like a fingertip on a desk.',
    '震 动 自 检': 'Vibration check',
    '排查用': 'For troubleshooting',
    '试 一 下': 'Try it',
    '点上面的按钮，结果会显示在这里。': 'Tap the button above; the result appears here.',

    /* =====================================================
       九 · 设置 · 系统
       ===================================================== */
    '界 面 语 言': 'Language',
    '语 言': 'Language',
    '中 文': '中文',
    'English': 'English',
    '朗 读': 'Read aloud',
    '开 启 朗 读': 'Turn read-aloud on',
    '关 闭 朗 读': 'Turn read-aloud off',
    '朗 读 时 静 音 打 字 音 · 已 开': 'Mute typing sound while reading · on',
    '朗 读 时 静 音 打 字 音 · 已 关': 'Mute typing sound while reading · off',
    '语 速 偏 慢 、 声 线 偏 低 。 一 段 字 浮 现 后 念 一 段 ， 点 屏 幕 可 打 断 。':
      'Slow, low voice. Each passage is read once it appears; tap the screen to interrupt.',
    '这 台 设 备 没 有 可 用 的 语 音 引 擎 。': 'This device has no speech engine available.',
    '不 支 持': 'Unavailable',
    '检 测 报 告': 'Entry report',
    '看 一 下': 'Show',
    '进游戏时若有报错会自动弹一次；这里可以把最近一次的结果再翻出来看（含链接、故事文件、运行环境）。':
      'If something fails on entry it pops up once; here you can bring the last report back (links, story files, runtime).',
    '性 能 监 测': 'Performance',
    '卡顿排查': 'For stutter hunting',
    '打 开 性 能 中 心': 'Open performance centre',
    '只 显 浮 窗': 'Overlay only',
    '性能中心：屏幕实测刷新率（启动即持续测量，可手动重测）、帧率档位（60 / 90 / 120）、帧时间曲线、p95 / p99、掉帧密度、主线程延迟、内存与 DOM、分场景排行、面板打开耗时。档位是「请求」而不是「保证」：选高于实测的值不会报错，实际帧率由系统与屏幕决定。浮窗只把最关键的三行挂在右下角。':
      'Measured refresh rate (sampled from launch, re-testable), frame-rate tier (60 / 90 / 120), frame-time graph, p95 / p99, dropped-frame density, main-thread latency, memory and DOM counts, per-scene ranking, panel open time. The tier is a request, not a promise: choosing above the measured value is harmless, and the real rate is decided by the OS and the panel. The overlay keeps only three lines in the bottom-right corner.',
    '诊 断 中 心': 'Diagnostics',
    '打 开 诊 断': 'Open diagnostics',
    '19 项自检（脚本 / 故事 / 存档 / 音效 / 素材 / 主题 / 性能 / 存储 / 标题 / 切档 / 轮盘 / 清单 / 主题注册 / 语言 / 字体 / 资源 / 遮挡 / 版本 / 异常）。报告可一键复制发给开发者。':
      'Nineteen self-checks (scripts, stories, saves, sound, assets, themes, performance, storage, title entrance, slot switching, save wheel, manifest, theme registry, language pack, typefaces, resources, overlays, version, runtime errors). The report can be copied in one tap.',
    '未 自 检': 'Not run',
    '快 捷 键': 'Shortcuts',
    '? 键 也 能 开': 'or press ?',
    '查 看 全 部 快 捷 键': 'See all shortcuts',
    '翻页 / 跳过、沉浸、自动阅读、回看、关闭面板……一屏看完，以当前版本实际绑定的键为准。':
      'Paging, skipping, immersive, auto-read, review, closing panels — all on one screen, as actually bound in this build.',
    '当 前 夜': 'This night',
    '存 档 码': 'Save code',
    '收 / 发 进 度': 'Send / receive progress',
    '生 成 / 导 入 存 档 码': 'Generate / import a save code',
    '把这一档压成一串码交给别人，或粘入别人的码同步进度。':
      'Pack this save into a string to hand over, or paste someone else’s to sync progress.',
    '把这段进度发给别人 · 或用别人的码接住进度': 'Send this progress, or catch someone else’s',
    '重 置 当 前 存 档': 'Reset this save',
    '删 除 当 前 存 档': 'Delete this save',
    '重新开始这一夜': 'Restart this night',

    /* =====================================================
       十 · 设置里的「档位名」—— 每一种都是一个短词
       ===================================================== */
    /* 逐字动效 */
    '淡 入': 'Fade in',
    '上 浮': 'Rise',
    '聚 焦': 'Focus',
    '落 点': 'Settle',
    '即 现': 'Instant',
    '每个字从下方浮上来一小段。': 'Each character rises a little from below.',
    '每个字从模糊里慢慢对焦。': 'Each character comes slowly into focus from a blur.',
    '每个字有一点点缩放回弹。': 'Each character gives a small bounce as it lands.',
    '不做逐字动画，只做显示 —— 最省电。': 'No per-character animation, only display — the kindest to the battery.',

    /* 翻页方式 */
    '上 卷': 'Roll',
    '满一行卷一行：到行数上限后整行上移，像老式终端。':
      'A line at a time: once the limit is reached the whole line moves up, like an old terminal.',
    '满一屏翻一屏：到行数上限后整屏上移，一次换一页。':
      'A screen at a time: once the limit is reached the page moves up whole.',

    /* 光标 */
    '方 块': 'Block',
    '竖 线': 'Bar',
    '圆 点': 'Dot',
    '无': 'None',
    '| 细竖线，最安静': '| A thin bar. The quietest.',
    '● 呼吸小圆点': '● A small breathing dot',
    '不显示光标': 'No caret',

    /* 输出引擎 */
    '原 生': 'Native',
    '引擎自带实现；TypeIt 缺失时会自动退回这里。':
      'The engine’s own renderer; falls back here if TypeIt is missing.',

    /* 选项样式 */
    '旧 效 果': 'Classic',
    '页 边 小 注': 'Marginalia',
    '灯 笼': 'Lantern',
    '刻 印': 'Seal',
    '墨 迹': 'Ink',
    '宣 纸': 'Rice paper',
    '玻 璃': 'Glass',
    '去掉框，只留序号、细线和一条会从右往左画出来的横线；像书页边上的批注。':
      'No frame: just a number, a hairline, and a rule that draws itself right to left, like a note in the margin.',
    '药丸形，字悬在一团暖光上，光会慢慢呼吸；适合夜里读。':
      'A pill of warm light with the words suspended in it, breathing slowly. Made for reading at night.',
    '双线框、纸纹底，左侧一枚菱形；悬停时菱形转半圈，像盖了一下章。':
      'A double rule on paper grain, with a diamond at the left; on hover it turns half a circle, like a stamp pressed once.',
    '没有边框，字浮在一小片洇开的墨上；悬停时墨迹会再散开一点。':
      'No border: the words float on a small spreading stain of ink, which widens a little on hover.',
    '渐变描边的薄片，悬停时整块浮起来；最「现代」的一套。':
      'A thin sheet with a gradient edge that lifts as a whole on hover. The most modern of the set.',
    '霓 虹': 'Neon',
    '终 端': 'Terminal',
    '极 简': 'Minimal',
    '胶 囊': 'Pill',
    '冷青色的霓虹描边带电光，悬停时整块亮起来；夜里最亮眼的一套。':
      'A cool cyan neon rim that glows, with the whole pane lighting up on hover — the brightest set for night reading.',
    '等宽字、命令行前缀，像在终端里敲下一行指令；悬停时光标闪一下。':
      'Monospace type with a command-line prompt, like entering a line in a terminal; the caret blinks on hover.',
    '几乎什么都没有：大量留白，悬停时才从字下抽出一根细线；最安静的一套。':
      'Almost nothing: generous whitespace, with a hairline drawn under the words only on hover — the quietest set.',
    '半透明磨砂胶囊，序号浮在左侧的柔光里；比灯笼更利落、更现代。':
      'A frosted translucent pill with the number floating in a soft glow on the left — sleeker and more modern than Lantern.',

    /* 震动方案 */
    '极 轻': 'Feather',
    '标 准': 'Standard',
    '低 沉': 'Deep',
    '双 响': 'Double',
    '一记极短的轻触，几乎听不见，最省电。': 'The briefest touch, almost inaudible. The kindest to the battery.',
    '不快不重的默认手感。': 'The default weight — neither quick nor heavy.',
    '更长的一记闷响，存在感很强。': 'A longer, muffled thud. Hard to ignore.',
    '两记相连；标点处会补上一记尾音。': 'Two taps in sequence; punctuation adds a small tail.',

    /* =====================================================
       十一 · 音效方案（九套旧版 + 两套钢琴）
       ===================================================== */
    '墨 与 纸': 'Ink & Paper',
    '老 打 字 机': 'Old Typewriter',
    '玻 璃 与 铃': 'Glass & Bell',
    '雨 夜 收 音 机': 'Rainy Radio',
    '星 野 静 默': 'Silent Field',
    '烛 火': 'Candlelight',
    '竹 与 风': 'Bamboo & Wind',
    '深 井': 'Deep Well',
    '木头打字 · 古琴作答 · 夜莺报喜；最贴题的一套':
      'Wooden keys, a guqin answering, a nightingale for good news. The most fitting set.',
    '轻、干、利落；打字像铅笔尖，收获像薄铃':
      'Light, dry, decisive: typing like a pencil tip, rewards like a thin bell.',
    '字锤落下、拨杆与木块；机械感最强的一套':
      'Type bars, a carriage lever, a block of wood. The most mechanical set.',
    '清透偏高，尾音细长；打字像玻璃轻碰':
      'Clear and high, with long thin tails: typing like glass touched lightly.',
    '沙沙的底噪与低频；像旧磁带，最压抑的一套':
      'Hiss and low end, like an old cassette. The heaviest set.',
    '极简留白；打字几乎无声，只有重要的事才响':
      'Bare and quiet: typing almost silent, sound only for what matters.',
    '暖木与烛芯的噼啪；近、软、不惊动人':
      'Warm wood and a crackling wick. Close, soft, never startling.',
    '竹笛与芦管，风里带一点铃；最清的一套':
      'Bamboo flute and reed pipe, a bell somewhere in the wind. The clearest set.',
    '低频与长尾；每个声音都像从井底传上来':
      'Low end and long tails: every sound rises as if from the bottom of a well.',
    '贴耳的一架琴 · 声场窄、颗粒清楚；逐字与点击最干净':
      'A piano at your ear: narrow field, clear grain. The cleanest typing and taps.',
    '同一架琴的远景 · 声场宽、尾音长；适合慢读与结局':
      'The same piano from a distance: wide field, long tails. Made for slow reading and endings.',

    /* =====================================================
       十二 · 沉浸 / 提示 / 零碎标签
       ===================================================== */
    '沉 浸 阅 读': 'Immersive reading',
    '进 入 沉 浸': 'Enter immersive',
    '把 灯 关 掉': 'Turn the lamp off',
    '隐藏界面、只留正文，一盏暖光跟着指针照亮夜色；快捷键 H。':
      'Hides the interface, leaving only the text and a warm lamp that follows the pointer. Shortcut H.',
    '隐藏界面、只留正文，一盏暖光跟着指针照亮夜色；快捷键 H。（进入正文后生效）':
      'Hides the interface, leaving only the text and a warm lamp that follows the pointer. Shortcut H. (Active in the story.)',
    '「柔 和」保留淡入淡出、停掉循环漂移；「关 闭」直落终态。':
      '“Gentle” keeps fades but stops ambient drift; “Off” goes straight to the final state.',
    '存档分页 / 设置分区折叠头': 'Save tabs / settings section headers',
    '红色提示条': 'Red toast',
    '成就弹出来': 'Award pop-up',
    '结局页拉开': 'Ending reveal',
    '玩家点中某一个选项': 'A choice is picked',
    '开关切换': 'Toggling a switch',
    '切换分页': 'Switching tabs',
    '句末标点': 'Sentence end',
    '顿逗标点': 'Comma pause',
    '羁绊增加': 'Bond gained',
    '出错提示': 'Error',
    '故 事': 'Stories',
    '返 回': 'Back',
    '还 有': 'Still',
    '已 发 现': 'Found',
    '还 没 有 找 到': 'Not found yet',
    '先 说 几 句': 'A few words first',
    '知 道 了': 'Understood',
    '点 一 夜 就 能 走 进 去 · 没 解 锁 的 会 在 某 个 结 局 之 后 亮 起 来':
      'Tap a night to enter. Locked nights light up after certain endings.',
    '滑 动 · 滚 轮 · 上 下 键 切 换': 'Swipe · scroll · up/down to switch',
    '预 览 · 会 变 成 这 样': 'Preview · it will look like this',
    '在 窗 边 再 站 一 会 儿': 'Stand at the window a little longer',
    '固定底栏：选项贴在屏幕下沿，': 'Fixed dock: choices sit against the bottom edge,',
    '才滑上来。': 'and only slide up at the end.',
    '默认的夜读节奏——不快不慢，像有人在灯下念给你听。':
      'The default night-reading pace — neither fast nor slow, like someone reading to you under a lamp.',
    '开关类按钮：音效 / BGM / 震动 / 朗读…': 'Switch buttons: sound / music / vibration / read-aloud…',
    '每打出一个字响一次；节流 52ms，别调太响': 'One note per character, throttled to 52 ms. Keep it soft.',
    '，回到正文按剩余时间续上。快捷键 A；HUD 右侧也有同一枚按钮（播放 / 暂停）。':
      '; back in the story it resumes with the time left. Shortcut A; the same button sits at the right of the HUD (play / pause).',
    '。！？ 之后': 'after . ! ?',
    '，、；：—… 之后': 'after , ; : — …',
    '界 面 语 言': 'Language',
    '界面与故事文本的语言。切换会立刻重绘，进度与设置都保留。':
      'The language of the interface and story text. Switching redraws at once; progress and settings are kept.',
    '当 前 · ': 'Now · ',
    '正 在 读': 'reading',
    '最 近 读 过 的 段 落 · 新 的 在 上': 'Recently read passages · newest first',

    /* 关于面板（公告） */
    /* 公告的整段：模板里一段就是一个文本节点，逐句的键也留着（分句渲染时用） */
    '花开的时候我看见了，落的时候我也在，前后不过十来天。可第二年再开的那一树，已经不是我看过的那一树了。':
      'I saw the blossoms open, and I was there when they fell — ten days, no more. But the tree that flowered the next year was not the one I had seen.',
    '人也是这样。今天过了，就没有第二个今天。想说的话、想见的人、想做的事，别都推给「以后」——以后那个地方很小，装不下今天答应下来的事。':
      'People are the same. Once today is gone there is no second today. The words you mean to say, the people you mean to see, the things you mean to do — do not leave them all for “later”. Later is a small place; it cannot hold what today promised.',
    '所以我没把它写成一个能重来的故事。你读到的每一段，都只发生一次，过了就真的过了。':
      'That is why I did not write this as a story you can redo. Every passage you read happens once; once it has passed, it has passed.',
    '已经走掉的日子，追不回来。还握在手里的，别松手。':
      'Days already gone cannot be called back. What is still in your hands — do not let go.',
    '左侧一道竖线，内壁有很淡的呼吸光；最克制的一套。':
      'A single rule at the left, with the faintest breathing light inside. The most restrained of the set.',
    '沉 浸': 'Immersive',
    '光 标': 'Caret',
    '钢 琴': 'Piano',
    '近 距': 'Close',
    '厅 堂': 'Hall',
    '慢': 'Slow',
    '中': 'Mid',
    '快': 'Fast',
    '暖': 'Warm',
    '更深': 'Deeper',
    '花开的时候我看见了，落的时候我也在，前后不过十来天。': 'I saw the blossoms open, and I was there when they fell — ten days, no more.',
    '可第二年再开的那一树，已经不是我看过的那一树了。': 'But the tree that flowered the next year was not the one I had seen.',
    '人也是这样。今天过了，就没有第二个今天。': 'People are the same. Once today is gone there is no second today.',
    '想说的话、想见的人、想做的事，别都推给「以后」——以后那个地方很小，装不下今天答应下来的事。':
      'The words you mean to say, the people you mean to see, the things you mean to do — do not leave them all for “later”. Later is a small place; it cannot hold what today promised.',
    '所以我没把它写成一个能重来的故事。': 'That is why I did not write this as a story you can redo.',
    '你读到的每一段，都只发生一次，过了就真的过了。': 'Every passage you read happens once; once it has passed, it has passed.',
    '已经走掉的日子，追不回来。': 'Days already gone cannot be called back.',
    '还握在手里的，别松手。': 'What is still in your hands — do not let go.',

    /* =====================================================
       十三 · 其它故事的标题 / 夜名（存档牌与夜地图上要读得懂）
       —— 正文若还没翻译，这几行至少让目录是英文的
       ===================================================== */
    '抑郁生活的一天': 'A Day of Depression',
    '上学的一天': 'A Day at School',
    '末班车': 'The Last Bus',
    '被遗忘的世界': 'The Forgotten World',
    '少了一样': 'Something Missing',
    '月夜归人': 'The One Who Returns by Moonlight',
    '睡眠药店': 'The Sleep Pharmacy',
    '暗夜行': 'Nightflight',
    '杯底': 'The Bottom of the Cup',
    '蓝灯匣': 'The Blue Lantern Box',
    '第零夜 · 灰白': 'Night Zero · Ash White',
    '第一天 · 灰': 'Day One · Grey',
    '第一日 · 晨雾': 'Day One · Morning Mist',
    '第六天 · 月': 'Day Six · Moon',
    '第末班 · 青雾': 'Last Bus · Blue Mist',
    '那一夜 · 靛': 'That Night · Indigo',
    '第七夜 · 雨': 'Night VII · Rain',
    '第七夜 · 听雨': 'Night VII · Listening to Rain',
    '第八夜 · 黑狗': 'Night VIII · The Black Dog',
    '第九夜 · 后来': 'Night IX · Afterwards',

    '从 头 开 始 本 夜': 'Restart this night',

    /* =====================================================
       十四 · 提示条 / 存档摘要 / 面板里的零散文案
       ===================================================== */
    '故 事 的 原 点': 'Where the story begins',
    '它 藏 在 某 个 地 方': 'It is hidden somewhere',
    '跳 过 打 字': 'Skip typing',
    '面 板': 'Panels',
    '内 置 默 认': 'Built-in default',
    '未知错误': 'Unknown error',
    '未知问题': 'Unknown problem',
    '请确认': 'Please check',
    '从未保存': 'Never saved',
    '故事加载失败': 'Story failed to load',
    '存档与当前故事不匹配 · 已从本夜开头开始':
      'This save belongs to another story · restarted from the start of the night',
    '存档里的节点在当前故事中不存在，已回到本夜开头':
      'That node is not in this story · back to the start of the night',
    '重新开始本夜？本夜已得到的线索与进度会清空。':
      'Restart this night? Clues and progress from tonight will be cleared.',
    '确定要重置当前存档吗？此操作不可撤销。':
      'Reset this save? This cannot be undone.',
    '已全选 · 长按复制': 'Selected · long-press to copy',
    '已输出到控制台': 'Sent to the console',
    '这台设备没有可用的语音引擎': 'No speech engine available on this device',
    '朗读语速': 'Speech rate',
    '音效试听': 'Sound preview',
    '音效方案': 'Sound preset',
    '空间感': 'Spatial',
    '护眼暖光': 'Warm reading light',
    '自动阅读': 'Auto-read',
    '已注入': 'Injected',
    '未注入': 'Not injected',
    '未调用': 'Not called',
    '权限查询失败': 'Permission query failed',
    'permission 接口：无': 'permission API: none',
    '（已排入 80ms / 200ms 两记长震）': '(queued two long buzzes at 80 ms / 200 ms)',
    '[震动自检]': '[haptics self-test]',
    '性能模块还没加载完 · 稍后再试': 'The performance module is still loading · try again shortly',
    '性能浮窗已开 · 在右下角': 'Performance overlay on · bottom right',
    '性能报告已复制': 'Performance report copied',
    '已清空采样 · 重新开始': 'Samples cleared · starting over',
    'Hz · 正在重测屏幕': 'Hz · re-measuring the display',
    '帧率档位 · 自动跟随屏幕': 'Frame rate · follows the display',
    '帧率档位 · 目标': 'Frame rate · target',
    '正在重测刷新率 · 让动画跑几秒最准':
      'Re-measuring the refresh rate · a few seconds of animation reads best',
    '再点一次 · 确认清理': 'Tap again · confirm cleanup',
    '会先整份备份，再删掉孤儿存档': 'A full backup is taken first, then the orphan saves are removed',
    '备份失败 · 没有删除任何东西': 'Backup failed · nothing was deleted',
    '已清理': 'Cleaned up',
    '收起运行环境': 'Hide runtime details',
    '查看运行环境': 'Show runtime details',
    '平滑滚动已开启': 'Smooth scrolling on',
    '平滑滚动已关闭': 'Smooth scrolling off',
    '背景音乐已开启': 'Background music on',
    '音效已恢复默认': 'Sound restored to defaults',
    '光影已恢复主题默认': 'Lighting restored to theme default',
    '提灯 · 开': 'Lamp · on',
    '提灯 · 关': 'Lamp · off',
    '提灯照字 · H 退出': 'Lamp · H to exit',
    '沉浸阅读 · 开': 'Immersive reading · on',
    '沉浸阅读 · 关': 'Immersive reading · off',
    '把 文 件 放 进 memory/ 或 archive/ 即 可 · 或 运 行 python3 tools/scan.py':
      'Drop the file into memory/ or archive/ · or run python3 tools/scan.py',
    '不 限': 'No limit',

    /* =====================================================
       十五 · 阅读统计（「夜」面板里的数字卡）
       ===================================================== */
    '还 没 有 脚 印': 'No footprints yet',
    '读 一 会 儿 · 这 里 就 会 有 数 字': 'Read a while · numbers will appear here',
    '读 过 的 字': 'Words read',
    '停 留 的 时 间': 'Time spent',
    '做 过 的 选 择': 'Choices made',
    '最 常 出 现 的 时 刻': 'Most frequent hour',
    '走 过 的 段 落': 'Passages read',
    '最 长 的 一 夜': 'Longest night',
    '今 年 的 脚 印': 'This year\u2019s footprints',
    '第 一 次 翻 开 是': 'First opened',
    '· 最 近 一 次 是': '· last opened',
    '统 计 只 存 在 本 机 · 换 设 备 不 会 带 走':
      'Stats stay on this device · they do not travel with you',

    /* =====================================================
       十六 · 成就的解锁条件（成就面板里那几行说明）
       ===================================================== */
    '在故事里做出某个选择': 'Make a certain choice in the story',
    '抵达结局': 'Reach the ending',
    '并走进去': 'and step into it',
    '在一次旅程中收集': 'Collect in a single journey',
    '条线索': 'clues',
    '收齐本夜全部线索': 'Collect every clue in this night',
    '记忆累积到': 'Accumulate memory to',
    '羁绊累积到': 'Accumulate bond to',
    '点亮全部': 'Light all',
    '满足一组剧情条件': 'Meet a set of story conditions',
    '继续读下去 · 它会在某个时刻亮起来':
      'Keep reading · it will light up at some point',
    '成 就 还 没 准 备 好': 'Awards are not ready yet',
    '检查 nightingale.config.js 的 achievements 段':
      'Check the achievements section of nightingale.config.js',

    /* =====================================================
       十七 · 启动失败时的提示（正常情况下看不到）
       ===================================================== */
    '故 事 文 件 未 找 到': 'Story file not found',
    '与此 HTML 文件位于同一目录。': 'must sit in the same folder as this HTML file.',
    '与此 HTML 位于同一目录。': 'must sit in the same folder as this HTML file.',
    '提示：请通过本地服务器打开，例如': 'Tip: open it through a local server, for example',
    '没 有 可 用 的 故 事': 'No story available',
    '记忆文件请放进': 'Put memory files in',
    '，故事文件放进': ', and story files in',
    '重新生成清单。': 'to regenerate the manifest.',
    '这一条路还没有写出来 ·': 'This path has not been written yet ·',
    '新的夜已解锁 ·': 'A new night has unlocked ·',

    /* =====================================================
       十八 · 存档码 / 导入导出 / 音效方案说明
       ===================================================== */
    '你 把 这 个 故 事 读 完 了': 'You have read this story to the end',
    '我 的 存 档': 'My save',
    '把 一 段 进 度 交 给 别 人 · 或 者 接 住 别 人 的':
      'Hand a run to someone else · or catch someone else\u2019s',
    '复 制 存 档 码': 'Copy save code',
    '生 成 存 档 码': 'Generate save code',
    '导 入 别 人 的 存 档': 'Import someone else\u2019s save',
    '载 入 这 份 进 度': 'Load this progress',
    '校 验 通 过': 'Check passed',
    '已 复 制': 'Copied',
    '复 制 失 败 · 请 手 动 全 选': 'Copy failed · select it manually',
    '存 档 已 同 步 ·': 'Save synced ·',
    '存 档 码 已 生 成 ·': 'Save code generated ·',
    '存 档 码 模 块 未 加 载': 'Save-code module not loaded',
    '生 成 失 败 ·': 'Generation failed ·',
    '载 入 失 败 ·': 'Load failed ·',
    '再 点 一 次 确 认 · 5 秒 内 有 效': 'Tap again to confirm · valid for 5 seconds',
    '再 点 一 次 · 覆 盖 当 前 进 度': 'Tap again · overwrite current progress',
    '载入会覆盖「': 'Loading will overwrite',
    '」这一档的当前进度。': '\u2019s current progress.',
    '把别人给你的码粘在上面，先「校 验」，确认无误再载入。':
      'Paste the code you were given, check it, then load.',
    '还 没 有 粘 入 存 档 码': 'No save code pasted yet',
    '还 没 有 可 导 出 的 存 档': 'No save to export yet',
    '暂 无 记 忆 存 档': 'No memory saves yet',
    '故 事 存 档 暂 时 为 空': 'No story saves yet',
    '这 份 存 档 来 自 另 一 个 故 事 · 本 机 没 有 它':
      'This save is from another story · it is not on this device',
    '时 间 未 知': 'Time unknown',
    '还 没 有 解 锁': 'Not unlocked yet',
    '这 一 夜 还 没 有 路': 'This night has no road yet',
    '故 事 配 置 里 没 有 nodes': 'This story config has no nodes',
    '生成后会出现一串以': 'The code begins with',
    '位。直接把这段字符发给对方，': 'characters. Just send this text to the other person,',
    '开头的码；发微信 / 纸条都行。': 'the code that starts with; send it by message or on paper.',
    '开头的码；发微信 / 纸条都行。同一份进度重复生成，码会不一样（多了时间戳），但导入后完全一致。':
      'the code at the start; send it by message or on paper. Generating the same save twice gives different codes (the timestamp changes), but what gets imported is identical.',
    '到 过': 'Reached',
    '处': 'places',
    '校 验': 'Check',
    '清 空': 'Clear',
    '全 部 跟 随 方 案': 'All follow the preset',
    '跟 随 方 案': 'Follow the preset',
    '本故事音效 ·': 'This story\u2019s sound ·',
    '内置合成音色 · 本故事没有 music/ 配置也能响':
      'Built-in synth · plays even when the story has no music/ config',
    '还没找到方案文件 js/sfx-presets.js；音效仍按内置默认播放。':
      'No js/sfx-presets.js found; sound falls back to the built-in default.',
    '音效层未加载（js/sfx.js 缺失）': 'Sound layer not loaded (js/sfx.js missing)',
    '音效试听 · 音量': 'Sound preview · volume',
    '点一下整套换掉，并立刻试听四记（点击 → 线索 → 成就 → 幕布）。':
      'One tap swaps the whole set and previews four hits (click → clue → award → curtain).',
    '切旧版，按 0 在两套钢琴之间切换。':
      'switch to the older set; press 0 to toggle between the two pianos.',
    '套是 v2.0 的原样：全部由振荡器与噪声实时合成，':
      'set is the v2.0 original: all synthesised live from oscillators and noise,',
    '不做声场展开：所有音都在正中间，最省电。':
      'No stereo spread: everything sits dead centre, the cheapest on battery.',
    '反射更远、尾音在左右之间来回；像坐在音乐厅中排。':
      'Farther reflections, tails drifting between left and right; like sitting mid-hall.',
    '故 事 素 材': 'Story assets',
    '· 带背景音乐': '· with music',
    '个 地 方 · 点 节 点 看 详 情': 'places · tap a node for details',

    /* =====================================================
       十九 · 键位速查面板
       ===================================================== */
    'Shift + / ；再按一次（或 Esc）收起': 'Shift + / · press again (or Esc) to close',
    '下面每一条都对应这一版真正绑定的操作；点遮罩、按 Esc 或右上角都能关掉。':
      'Every line below is a binding that really works in this build. Tap the veil, press Esc or use the top-right corner to close.',
    '不想等逐字输出时，点一下正文空白处':
      'To skip the typing, tap an empty spot in the text',
    '关 闭 面 板 / 浮 层': 'Close panel / overlay',
    '切换失败 ·': 'Switch failed ·',
    '切 换 音 效 方 案': 'Switch sound preset',
    '只在设置面板内生效：数字 = 方案卡片左上角那个编号':
      'Only inside Settings: the number is the one in the corner of each preset card',
    '只走「唯一去处」，字打完之后才开始计时；HUD 右上角同一枚按钮可直接点':
      'Takes the only exit; timing starts once the text is done. The same button sits top-right in the HUD.',
    '右上角四枚图标；沉浸态下它们会淡出，退出按钮浮在右上角':
      'Four icons top-right; they fade in immersive mode, where the exit button floats top-right',
    '已切换到 ·': 'Switched to ·',
    '性能模块没加载（js/panels/14-perf-center.js）。':
      'Performance module not loaded (js/panels/14-perf-center.js).',
    '成就详情浮层先关浮层；从「菜单」进来的子面板退回菜单一层':
      'In award details, close the overlay first; sub-panels opened from the menu step back to the menu',
    '正在逐字输出：一次铺完这一段；字打完之后：走第一个可用选项':
      'While typing: lay out the whole passage at once. After typing: take the first available choice',
    '沉 浸 / 自 动 / 回 看 / 菜 单': 'Immersive / Auto / Review / Menu',
    '没 走 过': 'Not yet visited',
    '点 正 文': 'Tap the text',
    '移 动 端 同 样 可 用 · 键 盘 只 在 有 键 盘 的 设 备 上 需 要':
      'Works on mobile too · keys are only needed where there is a keyboard',
    '翻读过的段落，新的在上；面板里上下滚动':
      'Browse the passages you have read, newest first; scroll the panel up and down',
    '自 动 阅 读 开 / 关': 'Auto-read on / off',
    '触 屏 / 鼠 标': 'Touch / mouse',
    '跳 过 打 字 / 选 第 一 个': 'Skip typing / take the first',
    '这 一 页': 'This page',
    '空格': 'Space',
    '回车': 'Enter',
    '退格': 'Backspace',

    /* =====================================================
       二十 · 设置 → 系统 → 自检（诊断报告）
       ===================================================== */
    '一 切 正 常': 'All good',
    '技 术 细 节': 'Technical details',
    '—— 运行环境 ——': '—— Runtime ——',
    '探测中': 'Probing',
    '复制报告': 'Copy report',
    '复制报告给开发者': 'Copy the report for the developer',
    '报告已复制': 'Report copied',
    '当前牌位': 'Current slot',
    '故事注册': 'Story registration',
    '脚本加载': 'Script loading',
    '主题完整性': 'Theme integrity',
    '素材缺失': 'Missing assets',
    '存档兼容': 'Save compatibility',
    '性能开关': 'Performance switches',
    '音效链路': 'Sound chain',
    '标题入场': 'Title entrance',

    /* ---- v4.6 · 诊断中心扩到 18 项（新增项名与状态条） ---- */
    '自 检 项 目': 'Checks',
    '没 有 发 现 问 题': 'No issues found',
    '项 自 检 的 细 节': 'checks · details below',
    '问 题': 'Issues',
    '重 新 自 检': 'Run again',
    '复 制 全 部 报 告': 'Copy full report',
    '建 议': 'Suggested',
    '复 制 这 条': 'Copy this one',
    '清 理 孤 儿 存 档': 'Clean orphan saves',
    '存储': 'Storage',
    '切档链路': 'Slot switching',
    '轮盘可点': 'Wheel hit test',
    '清单一致': 'Manifest match',
    '主题注册': 'Theme registry',
    '语言包': 'Language pack',
    '资源加载': 'Resource loading',
    '界面遮挡': 'Overlay check',
    '版本一致': 'Version match',
    '运行时异常': 'Runtime errors',
    '字体加载': 'Typefaces',
    '条阻断，先修好再玩': 'blocking — fix these first',
    '条警告，不影响游玩': 'warnings — play is unaffected',
    '自检于': 'Checked',
    '通过': 'passed',
    '· 核心片': '· core chunk',
    '故事打不开': 'The story will not open',
    '故事没加载出来': 'The story did not load',
    '文件不在该路径，或第 1 行注册名写错':
      'The file is not at that path, or the name on line 1 is wrong',
    '注册名写错了': 'The registered name is wrong',
    '命名不合规范': 'Naming does not follow the convention',
    '同一故事两个位置': 'Same story in two places',
    '文件不在约定目录': 'The file is not in the agreed folder',
    '清单版本不一致': 'Manifest version mismatch',
    '清单路径写法不对': 'The manifest path is malformed',
    '路径应为 ./ 开头且与文件名一致': 'The path should start with ./ and match the file name',
    '按清单路径加载，不影响游玩': 'Loading by the manifest path; play is unaffected',
    '已采用目录版本，另一份忽略': 'Using the copy in the story folder; the other is ignored',
    '同一条目出现多次，只保留第一条': 'The entry appears several times; only the first is kept',
    '卡片会重名，改其中一份的 meta.title':
      'The cards will share a name; change meta.title in one of them',
    '不影响游玩，已改用序号探测': 'Play is unaffected; falling back to numeric probing',
    '已退回序号探测，请重新生成清单': 'Fell back to numeric probing; regenerate the manifest',
    '已命中的照常登记，建议改用清单':
      'What was found is still registered; switching to a manifest is recommended',
    '扫描时间用完了': 'The scan ran out of time',
    '扫描跳过空序号': 'The scan skipped empty numbers',
    '到了扫描上限': 'Reached the scan limit',
    '序号超过 99 后不再续探': 'Probing stops after 99',
    '这些序号没有文件，属于正常情况': 'No files for these numbers; this is normal',
    '引擎只做提示，不影响加载': 'The engine only warns; loading is unaffected',
    '无需处理': 'Nothing to do',
    '删掉多余文件': 'Delete the extra file',
    '整理目录': 'Tidy the folder',
    '改第 1 行': 'Edit line 1',
    '用清单声明': 'Declare it in the manifest',
    '补字段': 'Add the field',
    '第 1 行与实际路径不一致，按提示那行改':
      'Line 1 does not match the real path; change it to the suggested line',
    '路径应为 ./ 开头且与文件名一致。': 'The path should start with ./ and match the file name.',
    '确认 js/vendor/gsap.min.js 与 js/motion.js 都在包里；再次进入标题页即可自愈':
      'Make sure js/vendor/gsap.min.js and js/motion.js are both in the package; re-entering the title screen fixes it',
    '页面被标记为「有动画引擎」，但引擎实际不在 —— CSS 动画被关掉、时间线又没跑，首屏就什么动画都没有了':
      'The page is marked as having the motion engine, but the engine is missing — CSS animation is off and the timeline never runs, so the opening screen has no animation at all',
    '动效库没加载': 'Motion library not loaded',
    '动画会退化为无动画，剧情照常': 'Animation degrades to none; the story plays as usual',
    '开屏动画可能全部消失': 'The opening animation may disappear entirely',
    '浏览器把声音挡住了': 'The browser is blocking sound',
    '音频等待第一次点击': 'Audio is waiting for the first tap',
    '点屏幕': 'Tap the screen',
    '音效层没加载': 'Sound layer not loaded',
    '进度存不下来': 'Progress cannot be saved',
    '旧存档迁移没做完': 'The old-save migration did not finish',
    '加载失败，已保留原存档不动': 'Load failed; the existing save was left untouched',
    '已解锁（': 'Unlocked (',
    'js/sfx.js 不在包里。检查 js/ 是否齐全':
      'js/sfx.js is not in the package. Check that js/ is complete',
    'Story1.js 应为 story1.js，探测找不到它':
      'Story1.js should be story1.js; the probe cannot find it',
    '换普通窗口': 'Use a normal window',
    '方向键': 'Arrow keys',
    '隐藏界面、只留正文与一盏提灯；再按一次退出（触摸设备点右上角）':
      'Hide the interface, keep only the text and one lamp; press again to leave (tap top-right on touch devices)',
    '阅读舱': 'Reading Room',
    'v12·50项': 'v12 · 50 items',
    '夜莺工坊': 'Nocturne Atelier',
    'v14·90项': 'v14 · 90 items',
    'v14.1·100项': 'v14.1 · 100 items',
    '工坊': 'Atelier',
    '增强': 'Boost',
    '旧电台': 'The Old Radio',
    '冬夜温室': 'The Winter Greenhouse',
    '无名车站': 'The Nameless Station',
    '夜航渡轮': 'The Night Ferry',
    '折纸信笺': 'Paper-Folded Letters',
    '失眠钟表行': 'The Insomniac Clockmaker',
    '雨天洗衣店': 'The Rainy Laundromat',
    '缺氧': 'Hypoxia',
    '潮汐来信': 'Letters of the Tide',
    '读过': 'READ',
    '夜莺调音台·设置': 'Settings',
    '防闪稳帧护航': 'Anti-Flicker & Stability',
    '自动护航': 'Auto Guard',
    '强力防闪': 'Max Stability',
    '完整画质': 'Full Visuals',
    '一键场景方案': 'Quick Visual Presets',
    '极致流畅·防闪': 'Anti-Flicker',
    '夜读均衡': 'Balanced Night',
    '电影全效': 'Cinema Rich',
    '主题配色': 'Theme Palette',
    '谨慎操作': 'Careful',
    '版本更新说明': 'Release Notes',
    '查看v16更新介绍': 'View v16 Update Notes',
    '首次打开时在开始画面展示一次；之后随时可在这里重新翻阅。': 'Shown once on the title screen at first launch; re-read here anytime.',
    '新手激活引导': 'Setup Assistant',
    '重新体验新手引导': 'Replay Setup Assistant',
    '重新打开手机激活式11步新手引导，逐步调校语言、画质防闪、夜色、字迹、音效、夜莺工坊更新与实验功能。': 'Re-open the 11-step setup flow to tune language, anti-flicker visuals, night backdrop, typography, audio, Atelier updates, and experimental labs.',
    '手账·摘句·专注': 'Journal · Quotes · Focus',
    '氛围·声景·星图': 'Atmosphere · Sound · Atlas',
    '分类导航': 'CATEGORIES',
    '设置分类': 'SECTION',
    '已回到此处分岔': 'Returned to this branch',
    '夜莺笺已导出': 'Nightingale Card exported',
    '回到此处重选': 'Rewind here',
    '分岔': 'branch',
    '这一夜的潮汐': 'Tide of Tonight',
    '夜莺笺·离线制笺': 'Keepsake Studio · Offline',
    '夜莺纸墨书签': 'Nightingale Card',
    '墨夜金': 'Ink Night',
    '宣纸暖': 'Warm Paper',
    '竖版书签': 'Bookmark',
    '横版明信片': 'Postcard',
    '导出高清PNG': 'Export Offline PNG',
    '换一句故事原文': 'Another line from story'
  };

  /* =======================================================
     规则：带数字 / 会变的句子
     —— 输入是「去掉所有空白」的整串，只做一次整串替换
     ======================================================= */
  var R = [
    [/^记忆\+(\d+)$/, 'Memory +$1'],
    [/^羁绊\+(\d+)$/, 'Bond +$1'],
    [/^线索\+(\d+)$/, 'Clue +$1'],
    [/^回忆\+(\d+)$/, 'Memories +$1'],
    [/^线索·(.+)$/, 'Clue · $1'],
    [/^进入·(.+)$/, 'Enter · $1'],
    [/^新成就·(\d+)$/, 'New award · $1'],
    [/^已点亮(\d+)\/(\d+)个结局$/, '$1 / $2 endings lit'],
    [/^还差(\d+)条就全了$/, 'Only $1 to go'],
    [/^(\d+)分钟前$/, '$1 min ago'],
    [/^(\d+)小时前$/, '$1 hr ago'],
    [/^(\d+)天前$/, '$1 days ago'],
    [/^(\d+)个孤儿存档$/, '$1 orphan saves'],
    [/^(\d+)个失败$/, '$1 failed'],
    [/^(\d+)个结局$/, '$1 endings'],
    [/^(\d+)\s*点$/, '$1:00'],
    [/^1月$/, 'January'],
    [/^2月$/, 'February'],
    [/^3月$/, 'March'],
    [/^4月$/, 'April'],
    [/^5月$/, 'May'],
    [/^6月$/, 'June'],
    [/^7月$/, 'July'],
    [/^8月$/, 'August'],
    [/^9月$/, 'September'],
    [/^10月$/, 'October'],
    [/^11月$/, 'November'],
    [/^12月$/, 'December'],
    [/^抵达结局「(.+)」并走进去$/, 'Reach the ending \u201c$1\u201d and step into it'],
    [/^载入会覆盖「(.+)」这一档的当前进度。$/, 'Loading will overwrite the current progress of \u201c$1\u201d.'],
    [/^这(\d+)套是v2\.0的原样：全部由振荡器与噪声实时合成，没有一个音频文件。想听回以前的声音，点一下即可。$/,
      'The $1 sets are the v2.0 originals: all synthesised live from oscillators and noise, with not a single audio file. Tap one to hear the old sound again.'],
    [/^点一下整套换掉，并立刻试听四记（点击→线索→成就→幕布）。开着这个面板时，键盘按1–(\d+)切旧版，按0在两套钢琴之间切换。钢琴方案会接管故事自带的音效素材——想让某个故事用它作者的原声，切回旧版方案。$/,
      'One tap swaps the whole set and previews four hits (click \u2192 clue \u2192 award \u2192 curtain). With this panel open, press 1\u2013$1 for the older sets and 0 to toggle between the two pianos. The piano sets take over the story\u2019s own sound assets \u2014 to hear a story\u2019s original audio, switch back to an older set.'],
    [/^(\d+)天前$/, '$1 d ago'],
    [/^刚刚$/, 'Just now'],
    [/^从未保存$/, 'Never saved'],
    [/^第(\d+)夜$/, 'Night $1'],
    [/^(\d+)行$/, '$1 lines'],
    [/^(\d+)行·(\d+)%$/, '$1 lines · $2%'],
    [/^位置(\d+)%$/, 'Position $1%'],
    [/^速度([\d.]+)s$/, 'Speed $1s'],
    [/^(\d+)%·(.+)$/, '$1% · $2'],
    [/^(\d+)%$/, '$1%']
  ];

  var dict = {}, k;
  for (k in D){
    if (Object.prototype.hasOwnProperty.call(D, k)){
      dict[k.replace(/[\s\u3000\u200b]+/g, '')] = D[k];
    }
  }

  window.NG_LOCALES = window.NG_LOCALES || {};
  window.NG_LOCALES['en-US'] = {
    name: 'English',
    short: 'EN',
    dict: dict,
    rules: R
  };
})();
