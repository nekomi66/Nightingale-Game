/* ng-es5 5285cce1f0af5ec0 */
/* =========================================================
   《夜莺》· 23-atelier.js · v14 夜莺工坊（Nocturne Atelier）
   ---------------------------------------------------------
   · 90 项全新贴合《夜莺》的沉浸与文学功能（与 v12 50项 / v13 90项零重复）
   · 100 项沉浸动画优化注册表与实时预览（配合 css/09-atelier.css）
   · 独立本地存储（ng.v14.*），绝不修改原游戏存档 S 结构
   · 完整中英双语界面（zh-CN / en-US）
   · 对外：window.NGAtelier = {
       version, features(), animations(), count(), animCount(),
       get(id), set(id,v), toggle(id), state(), openPanel(tab), closePanel(),
       releaseLantern(text), exportMarkdown(), exportQuoteCard(),
       exportSnapshot(), importSnapshot(json), moonPhase(), stats()
     }
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var PREF_KEY = 'ng.v14.prefs';
  var DATA_KEY = 'ng.v14.data';

  /* =========================================================
     1 · 90 项全新功能注册表（9 大类 × 10 项 = 90 项）
     [id, 中文名, 英文名, 分类, 默认开关, 中文说明, 英文说明]
     ========================================================= */
  var FEATURES = [/* 1 · 叙事阅读工坊 01–10 */
  ['dropCap', '章首沉降大字', 'Drop-Cap Initial', 'narrative', 0, '每夜开篇首段呈现古典书页沉降首字', 'Classic literary drop-cap at the start of each night'], ['speakerTint', '对话引号微色', 'Dialogue Tint', 'narrative', 0, '为「」与引号对话叠加轻柔暖色', 'Soft warm tint on quoted dialogue lines'], ['paraIndex', '段落序号暗标', 'Margin Line Index', 'narrative', 0, '悬停段落时在左侧显露微弱文学段号', 'Subtle literary paragraph numbers in margin on hover'], ['sceneDivider', '场景星芒分隔', 'Scene Star Divider', 'narrative', 0, '在关键转折节点顶部点缀星芒分隔符', 'Delicate star divider at major narrative turns'], ['readingEta', '本节预计耗时', 'Reading Time ETA', 'narrative', 0, '依据本节点字数与语速估算阅读秒数', 'Live reading time estimate in the mini bar'], ['wordCounter', '字数与句数计数', 'Word & Line Count', 'narrative', 0, '在阅读条展示当前节点字数与段落数', 'Display live character and paragraph counts'], ['prevLineGhost', '上节末句残影', 'Previous Line Echo', 'narrative', 0, '在段首以低透明斜体回显上一节点末句', 'Show translucent final line from previous node'], ['sentenceFocus', '逐句阅读光带', 'Paragraph Spotlight', 'narrative', 0, '悬停正文段落时聚焦当前句并轻柔压暗其余', 'Highlight hovered paragraph while gently dimming siblings'], ['bilingualPeek', '双语对照轻览', 'Bilingual Peek', 'narrative', 1, '按 B 键或在阅读栏展开当前节点的中英对照译文', 'Toggle side-by-side CN/EN text peek for current node'], ['copyParagraph', '段落金句快拷', 'Quick Copy Line', 'narrative', 0, '悬停段落右侧浮出复制按钮，一键收进剪贴板', 'Hover any paragraph to copy the sentence cleanly'], /* 2 · 抉择与分支辅助 11–20 */
  ['choiceNumbers', '选项数字键 1–9', 'Choice Keys 1–9', 'choices', 0, '按键盘 1–9 直接选对应选项并展示键帽徽标', 'Press 1–9 to pick choices directly with keycap badges'], ['choiceVisitedMark', '已选分支微记', 'Visited Branch Mark', 'choices', 0, '标记通往已读节点的选项，方便多结局探索', 'Subtle mark on choices leading to already visited nodes'], ['choiceUnseenGlow', '未踏足路径微光', 'Unseen Path Glint', 'choices', 0, '为通往未探索新节点的选项添一点星光', 'Soft golden glint on choices leading to new nodes'], ['choiceConfirm', '终局抉择防误触', 'Ending Confirm Guard', 'choices', 0, '通往结局的选项需要轻点两次确认防误触', 'Double-tap guard on choices leading directly to an ending'], ['choicePreviewHint', '锁定线索计数提示', 'Locked Clue Hint', 'choices', 0, '在不剧透的前提下提示还缺几条线索', 'Show missing clue count on locked choices without spoilers'], ['choiceTimerBar', '沉默选项计时丝', 'Silent Choice Silk', 'choices', 0, '为沉默/等待类选项底部点亮呼吸进度丝', 'Breathing progress hairline on silent choices'], ['choiceOrderCalm', '选项舒朗间距', 'Spacious Choices', 'choices', 0, '增大选项间距与留白，阅读更从容', 'Generous vertical rhythm and breathing room for choices'], ['branchBreadcrumbs', '本夜路径面包屑', 'Path Breadcrumbs', 'choices', 0, '在正文上方展示最近经过的 5 个节点轨迹', 'Show last 5 traversed nodes in current night'], ['forkBookmark', '分岔点自动书签', 'Auto Fork Bookmark', 'choices', 0, '自动记录本夜最近一次多选分岔节点', 'Automatically tracks the latest multi-choice fork'], ['endingProximity', '终章临近感应', 'Ending Proximity Aura', 'choices', 0, '当前节点可直达结局时正文边缘泛起暖光', 'Subtle warm border glow when an ending is one step away'], /* 3 · 记忆·线索·图鉴 21–30 */
  ['clueToastPreview', '线索悬浮速览卡', 'Quick Clue Dossier', 'archive', 0, '阅读栏可随时展开本夜已得线索详情', 'Inspect discovered clues directly from the mini bar'], ['clueCrossRef', '线索发现节点记', 'Clue Origin Tracker', 'archive', 1, '自动记录每条线索首次发现的节点与时刻', 'Records which node each clue was first discovered in'], ['endingProgressBar', '全库结局收集条', 'Global Ending Meter', 'archive', 1, '汇总所有故事的结局收集进度', 'Cross-story ending completion bar across all stories'], ['storyRecommend', '今夜推荐故事', 'Tonight Pick', 'archive', 1, '按此刻时辰与氛围为你推荐一篇适合的故事', 'Time-and-mood aware story suggestion in Atelier'], ['storyFilterTag', '氛围标签筛选', 'Mood Tag Filter', 'archive', 1, '在星图页按雨夜/海潮/雪夜/科幻/静谧筛选故事', 'Filter stories in the Atlas by mood tags'], ['readingStreak', '连续夜读天数', 'Nightly Streak', 'archive', 1, '统计你连续打开《夜莺》阅读的日历天数', 'Tracks consecutive days of reading Nightingale'], ['nightMoodJournal', '每夜一句话手记', 'Night Mood Journal', 'archive', 1, '为每个故事写下属于你的一句读后随笔', 'Private per-story reflection journal stored locally'], ['quoteCardMaker', '金句书签图卡导出', 'Quote Bookmark PNG', 'archive', 1, '用画布将摘句或高亮句生成可保存的书签 PNG', 'Render any quote or highlight as a downloadable PNG card'], ['archiveExportMd', '全手记 Markdown 导出', 'Export Archive MD', 'archive', 1, '将摘句、随笔、线索与许愿灯导出为 Markdown', 'Export notes, quotes, clues and wishes as a .md file'], ['unseenStoryDot', '未读故事星点', 'Unread Story Star', 'archive', 1, '在故事星图中用星点标出尚未翻开的作品', 'Highlights unstarted stories in the Story Atlas'], /* 4 · 声景与听觉沉浸 31–40 */
  ['ambientRainBed', '合成微雨白噪', 'Procedural Rain Bed', 'audio', 0, '纯本地 WebAudio 合成细雨声铺底，零外链', 'Offline procedural gentle rain soundscape via WebAudio'], ['ambientWindBed', '合成夜风低鸣', 'Procedural Night Wind', 'audio', 0, '纯本地合成低频夜风呼吸声景', 'Offline procedural soft midnight breeze'], ['ambientFireplace', '合成炉火轻噼', 'Procedural Hearth', 'audio', 0, '纯本地合成壁炉木柴温热微响', 'Offline procedural warm fireplace crackle'], ['ambientOceanTide', '合成远海潮声', 'Procedural Ocean Tide', 'audio', 0, '纯本地合成缓慢涨落的海潮声，极配海滨故事', 'Offline procedural ocean swell ideal for coastal nights'], ['pageTurnChime', '翻页轻铃微音', 'Page-Turn Chime', 'audio', 1, '切换剧情节点时奏一声极轻的五声音阶泛音', 'Delicate pentatonic harmonic chime on node transitions'], ['endingChord', '结局和弦余韵', 'Ending Chord Swell', 'audio', 1, '抵达结局画面时轻缓奏响温暖收束和弦', 'Warm resolving chord swell when reaching an ending'], ['hoverHarmonic', '选项悬停泛音', 'Choice Hover Tone', 'audio', 0, '鼠标滑过选项时触发克制的微弱玻璃泛音', 'Ultra-soft crystalline tone on choice hover'], ['muteOnBlur', '切窗自动淡出声景', 'Fade Audio on Blur', 'audio', 1, '切换标签页或息屏时自动柔和暂停合成声景', 'Gracefully pauses procedural soundscape when tab hides'], ['soundVisualizer', '底部微光声波丝', 'Ambient Wave Line', 'audio', 0, '开启声景时在视口底部浮现 1.5px 律动光丝', 'Subtle reactive luminous wave hairline at bottom edge'], ['sleepFadeTimer', '伴眠定时渐隐', 'Sleep Fade Timer', 'audio', 0, '睡前阅读可设 15/30/45 分钟渐暗与淡出声景', '15/30/45-min gentle dim and audio fade-out sleep timer'], /* 5 · 氛围光照与场景质感 41–50 */
  ['candleGlow', '烛火暖晕跟随', 'Candlelight Halo', 'atmos', 0, '一圈极淡的琥珀烛光柔和跟随阅读视线', 'Soft amber candlelight halo following pointer softly'], ['moonPhaseBadge', '真实月相徽记', 'Live Moon Phase', 'atmos', 0, '按实时天文周期计算并展示今晚月相与诗名', 'Astronomically computed live moon phase in mini bar'], ['timeOfDayTint', '现实昼夜微调光', 'Real-Time Light Wash', 'atmos', 0, '依清晨/正午/黄昏/子夜为画面铺一层柔光', 'Subtle ambient color wash synced to your local clock'], ['paperWatermark', '信纸水印纹路', 'Letterpress Lines', 'atmos', 0, '为正文背景叠加极轻的古典信纸横格水印', 'Subtle letter-paper horizontal ruling texture'], ['inkVignetteSoft', '墨边柔光暗角', 'Editorial Vignette', 'atmos', 0, '为阅读视野四周加上沉静的书页柔暗角', 'Calm editorial vignette framing around reading column'], ['starConstellation', '星空微连线', 'Constellation Lines', 'atmos', 0, '在背景浮现缓慢呼吸的极细星宿几何连线', 'Ultra-fine pulsing constellation geometry overlay'], ['rainOnGlass', '窗玻璃水珠折射', 'Window Raindrops', 'atmos', 0, '沿屏幕边缘缓缓滑落的轻量化雨丝水珠', 'Lightweight CSS raindrops sliding along window edges'], ['fireflyDrift', '萤火微点游离', 'Drifting Fireflies', 'atmos', 0, '六颗低功耗合成层萤火在夜色中八字游移', 'Six compositor-only fireflies drifting in figure-eight paths'], ['petalFall', '落瓣慢飘前景', 'Slow Falling Petals', 'atmos', 0, '前景飘落零星半透明花瓣或灰烬剪影', 'Sparse slow-tumbling translucent petals in foreground'], ['auroraRibbon', '天际极光柔带', 'Top Aurora Ribbon', 'atmos', 0, '屏幕最上方缓缓起伏的柔光极光丝带', 'Soft breathing northern-lights ribbon at top edge'], /* 6 · 排版与护眼精调 51–60 */
  ['indentFirstLine', '中文首行两字缩进', 'First-Line Indent', 'typo', 0, '为叙事正文启用传统纸书首行缩进 2em', 'Traditional book 2em first-line indent on narrative text'], ['panguSpacing', '中英数字光学微距', 'CJK-Latin Spacing', 'typo', 1, '自动优化正文里中英文与数字间的呼吸间距', 'Optical breathing spacing between CJK and Latin/digits'], ['hangPunct', '行尾标点悬挂对齐', 'Hanging Punctuation', 'typo', 1, '启用 CSS 标点悬挂与优雅换行减少参差', 'CSS hanging punctuation and pretty line wrapping'], ['sepiaBookMode', '羊皮纸护眼色温', 'Warm Parchment Mode', 'typo', 0, '切换柔和羊皮纸深棕暖调，减轻夜间刺眼感', 'Warm dark-parchment palette reducing blue-white glare'], ['oledPureDark', 'OLED 极夜纯黑底', 'OLED Pure Black', 'typo', 0, '纯黑 #000 背景，适合暗室 OLED 屏零漏光', 'True #000000 OLED dark background for pitch-black rooms'], ['blueLightShield', '深蓝光柔滤层', 'Amber Blue Shield', 'typo', 0, '叠加一层柔和琥珀滤镜，夜间久读更护眼', 'Gentle warm amber blue-light filter overlay'], ['dyslexiaCalm', '易读舒展排版', 'Calm Legibility Mode', 'typo', 0, '加宽字距、词距与行高，缓解视觉拥挤疲劳', 'Wider tracking, word spacing, and airy line-height'], ['verticalTitle', '章回题头礼饰', 'Chapter Header Trim', 'typo', 0, '为章节标题添上疏朗字距与细金底线', 'Refined wide-tracked chapter header with gilded hairline'], ['quoteBorderGlow', '回响金线左侧饰', 'Gilded Echo Border', 'typo', 0, '为 echo 回响段落加上细金左框与微辉', 'Refined gilded left border and soft glow on echo blocks'], ['whisperBlurReveal', '低语近看渐清', 'Whisper Mist Reveal', 'typo', 0, '低语文字微带雾气，悬停靠近时缓缓转清', 'Whispers appear faintly misty and clear softly on hover'], /* 7 · 交互手势与操控增强 61–70 */
  ['doubleTapSkip', '双击正文快进打字', 'Double-Tap Skip', 'controls', 1, '双击正文区域立刻铺完当前打字动画', 'Double-tap or double-click text box to finish typing'], ['scrollToChoices', '一键轻滑至选项', 'Scroll to Choices', 'controls', 0, '当选项在视口下方时浮出轻盈向下箭头', 'Floating down-arrow pill when choices sit below fold'], ['backToTopPill', '一键轻滑回段首', 'Back to Top Pill', 'controls', 0, '长段落滚下后右下角出现柔滑回顶按钮', 'Floating up-arrow pill to return smoothly to paragraph top'], ['oneHandDock', '单手拇指底栏模式', 'One-Hand Thumb Dock', 'controls', 0, '手机端把选项吸附在下方拇指舒适触控区', 'Pins mobile choices into the bottom thumb zone'], ['wheelPageStep', '滚轮柔和节拍滚动', 'Smooth Wheel Step', 'controls', 1, '为长节点滚轮提供柔和顺滑的翻阅手感', 'Softly damped smooth wheel scrolling in long nodes'], ['keyRepeatGuard', '按键连点防误跳', 'Key Repeat Guard', 'controls', 1, '阻止按住空格/回车时误触发连续选项跳转', 'Blocks held key-repeat from accidentally skipping choices'], ['longPressQuote', '长按段落直接摘句', 'Long-Press Quote', 'controls', 0, '在任意段落按住 0.5 秒即可直接收进摘句手账', 'Hold any paragraph for 500ms to capture it as a quote'], ['quickPanelBar', '悬浮迷你快捷栏', 'Mini Atelier Bar', 'controls', 0, '在阅读顶部展示紧凑的工坊与双语快捷条', 'Compact top quick-access bar for Atelier, Bilingual & tools'], ['fullscreenToggle', '一键全屏沉浸', 'Fullscreen Toggle', 'controls', 0, '快捷栏提供一键进入/退出浏览器全屏按钮', 'One-click browser fullscreen toggle in quick bar'], ['hapticPulseChoice', '选项轻触微震动', 'Choice Micro-Haptic', 'controls', 0, '支持震动的移动设备点选项时给 12ms 轻反馈', 'Gentle 12ms haptic pulse on choice tap on mobile'], /* 8 · 沉浸仪表与探索反馈 71–80 */
  ['chapterProgressLine', '顶部细线阅读进度', 'Top Progress Hairline', 'telemetry', 0, '视口最顶缘 2px 金丝实时映射本夜探索进度', '2px luminous top hairline tracking current night exploration'], ['sessionClockPill', '柔和夜读挂钟', 'Discrete Night Clock', 'telemetry', 0, '在快捷条安静显示当前真实时间，不忘天色', 'Quiet real-world time indicator in the mini bar'], ['discoveryCounter', '本夜探索完成度', 'Night Discovery Pill', 'telemetry', 0, '实时显示本夜已抵达节点数与总节点数', 'Live visited/total node counter for current night'], ['hotspotRadar', '隐藏热点微光提示', 'Hotspot Radar Pulse', 'telemetry', 0, '为场景中隐藏可点热点叠一圈极轻雷达波', 'Subtle periodic radar ring around unclicked hotspots'], ['rereadDiffBadge', '重读次数微标', 'Revisit Count Badge', 'telemetry', 0, '在重读过的节点旁标出 ×2 / ×3 轻水印', 'Subtle ×2 / ×3 badge when revisiting familiar nodes'], ['milestoneToast', '阅读里程碑贺卡', 'Milestone Cards', 'telemetry', 0, '累计阅读 10/25/50/100 节点或新结局时轻声致意', 'Poetic non-intrusive card at reading & ending milestones'], ['speedPresetCycle', '一键切打字速度', 'Quick Typing Cycle', 'telemetry', 0, '无需进设置，在快捷条一键轮换四档打字速度', 'Cycle Instant/Brisk/Standard/Immersive typing from mini bar'], ['themeQuickCycle', '一键轮换故事主题', 'Quick Theme Cycle', 'telemetry', 0, '快捷条一键切换当前故事自带的多套色板', 'Cycle the active story’s custom color themes in one click'], ['storyAtlasModal', '全故事星图总览', 'Full Story Atlas', 'telemetry', 1, '在工坊中一览全部故事的书名、双语与完成度', 'Interactive Atlas of all stories with tags & completion'], ['perfGuardBanner', '智能帧率护航', 'Auto FPS Guard', 'telemetry', 1, '周期轻量采样帧率，低于 28fps 自动休眠重粒子层', 'Periodically probes frame rate and softens heavy layers if laggy'], /* 9 · 仪式感与文学彩蛋 81–90 */
  ['nightEnvelope', '开篇拆信仪式', 'Chapter Unseal Intro', 'ritual', 0, '进入新故事首节点时展示一闪而过的拆信题签', 'Delicate unseal header ceremony at night start'], ['dawnGreeting', '破晓与深夜问候', 'Hour-Aware Greeting', 'ritual', 1, '工坊首页按深夜/破晓/午后/傍晚写一句问候', 'Poetic greeting tailored to midnight, dawn, noon, dusk'], ['constellationStamp', '结局星印签章', 'Ending Star Seal', 'ritual', 0, '每次抵达结局都盖上一枚独属该结局的星印', 'Unique geometric seal stamped onto every ending view'], ['featherCursorTrail', '夜莺羽光指针尾迹', 'Feather Cursor Trail', 'ritual', 0, '桌面端移动鼠标时留下极轻的淡金羽光微点', 'Delicate fading gold stardust trail on desktop mousemove'], ['secretWhisperPool', '随机夜语签筒', 'Night Whisper Slip', 'ritual', 1, '在工坊中随机抽一句《夜莺》世界的夜语签', 'Draw a poetic whisper slip from the Nightingale archive'], ['bookmarkRibbon', '虚拟丝带书签', 'Silk Ribbon Bookmark', 'ritual', 0, '页面右上角垂落一枚可点击别住当前节点的红金丝带', 'Clickable crimson-gold silk ribbon pinned to reading view'], ['endingCountdown', '静默余味锁', 'Ending Breath Pause', 'ritual', 1, '抵达结局后按钮缓呼吸浮现，留足情感停顿', 'Gentle 1.2s breath before ending buttons settle in'], ['anniversaryMark', '初遇夜莺纪念日', 'First-Met Counter', 'ritual', 1, '记下首次打开游戏的日期，展示相伴第几天', 'Records your first visit date and counts nights together'], ['lanternWish', '放一盏许愿灯', 'Release Wish Lantern', 'ritual', 1, '写下一句心事放飞漂浮暖灯，并收藏进灯笺记录', 'Write a short line and float a glowing lantern up screen'], ['atelierSnapshot', '工坊配置导入导出', 'Atelier JSON Backup', 'ritual', 1, '一键导出或恢复工坊偏好、随笔与许愿灯', 'Export/import JSON snapshot of Atelier prefs, notes & wishes'], /* 10 · 玩家体验精调 91–100 */
  ['autoCollapseBar', '阅读时静默收纳条', 'Quiet Auto-Collapse Bar', 'craft', 0, '阅读栏默认单行轻隐，不抢正文，悬停或点「⋯」展开', 'Keeps mini reading bar single-line & quiet until hovered or expanded'], ['atlasQuickJump', '星图与导览一键直达', 'One-Click Story Launch', 'craft', 1, '在故事星图或作品导览中点击任意卡片直接进入该故事', 'Click any card in Story Atlas or Works Gallery to jump straight in'], ['readingPaceHint', '段落节奏柔停顿', 'Soft Cadence Pause', 'craft', 1, '为低语与回响段落增加舒缓呼吸留白，不急促', 'Adds gentle visual breathing room around echo & whisper beats'], ['endingGallerySort', '星图进度与未读排序', 'Atlas Smart Sort', 'craft', 1, '支持在故事星图按默认、未读优先或结局进度排序', 'Sort Story Atlas by Default, Unread First, or Ending Progress'], ['clueFlashRing', '新线索微光环提示', 'Clue Ping Halo', 'craft', 0, '刚获得新线索时在快捷栏轻闪一圈微光提示', 'Soft golden halo ping on Clues button whenever a new clue is gained'], ['choiceKeyboardHint', '桌面轻键盘提示条', 'Discrete Key Hint', 'craft', 0, '桌面端正文下方安静提示空格跳过、1–9 选路与 B 键双语', 'Subtle desktop-only key hint ribbon below choices'], ['bilingualShortcut', 'B 键一键双语对照', 'B-Key Bilingual Toggle', 'craft', 1, '阅读时按键盘 B 键立即展开或收起当前节中英对照', 'Press B while reading to instantly toggle CN/EN side-by-side peek'], ['nightThemeAutoSync', '工坊跟随故事色板', 'Sync Atelier to Theme', 'craft', 1, '工坊配色自动适配当前故事主题强调色', 'Dynamically tints Atelier UI to active story theme'], ['quoteAutoCollectHl', '点高亮句快捷收句', 'Tap Highlight to Quote', 'craft', 1, '轻点正文高亮句即可直接收进摘句并绽放一圈柔光', 'Click any highlighted story line to copy & capture it with a soft spark'], ['gentleWakeToast', '久别重逢轻问候', 'Gentle Return Greeting', 'craft', 0, '隔逾六小时重返《夜莺》时轻声致意灯火等你多久', 'Softly greets you with how long the lamp waited after >6 hours away']];

  /* =========================================================
     2 · 120 项沉浸动画优化目录（与 css/09-atelier.css 严格一一对应）
     ========================================================= */
  var ANIMATIONS = [['001', 'ngat-001-curtain-lift', '入夜幕启', 'Curtain Lift'], ['002', 'ngat-002-ink-bloom', '墨韵绽形', 'Ink Bloom'], ['003', 'ngat-003-starfield-settle', '星穹沉定', 'Starfield Settle'], ['004', 'ngat-004-moon-halo-rise', '月晕初升', 'Moon Halo Rise'], ['005', 'ngat-005-envelope-unseal', '信笺启封', 'Envelope Unseal'], ['006', 'ngat-006-wax-stamp', '火漆落印', 'Wax Stamp'], ['007', 'ngat-007-banner-sweep', '题头横展', 'Banner Sweep'], ['008', 'ngat-008-veil-dissolve', '薄纱化开', 'Veil Dissolve'], ['009', 'ngat-009-horizon-breathe', '天际呼吸', 'Horizon Breathe'], ['010', 'ngat-010-wake-focus', '醒屏聚清', 'Wake Focus'], ['011', 'ngat-011-dropcap-ink', '首字落墨', 'Drop-Cap Ink'], ['012', 'ngat-012-cadence-lift', '逐句轻抬', 'Cadence Lift'], ['013', 'ngat-013-dialogue-shimmer', '对话微光', 'Dialogue Shimmer'], ['014', 'ngat-014-echo-bar-draw', '回响金线', 'Echo Bar Draw'], ['015', 'ngat-015-whisper-mist', '低语散雾', 'Whisper Mist'], ['016', 'ngat-016-hl-gold-wash', '高亮流金', 'Highlight Gold Wash'], ['017', 'ngat-017-prev-ghost', '前句残影', 'Prev Line Ghost'], ['018', 'ngat-018-divider-star', '星芒初现', 'Divider Star'], ['019', 'ngat-019-bilingual-slide', '双语滑展', 'Bilingual Slide'], ['020', 'ngat-020-para-spotlight', '段落聚光', 'Para Spotlight'], ['021', 'ngat-021-choice-silk', '选项丝入', 'Choice Silk'], ['022', 'ngat-022-hover-sheen', '悬停掠光', 'Hover Sheen'], ['023', 'ngat-023-keycap-pop', '键帽弹现', 'Keycap Pop'], ['024', 'ngat-024-visited-glide', '已读轻滑', 'Visited Glide'], ['025', 'ngat-025-unseen-glint', '新途星闪', 'Unseen Glint'], ['026', 'ngat-026-locked-frost', '锁项凝霜', 'Locked Frost'], ['027', 'ngat-027-confirm-ring', '确认护环', 'Confirm Ring'], ['028', 'ngat-028-timer-silk', '沉默计时丝', 'Timer Silk'], ['029', 'ngat-029-press-sink', '轻按微沉', 'Press Sink'], ['030', 'ngat-030-ending-aura', '终章光气', 'Ending Aura'], ['031', 'ngat-031-clue-unfold', '线索展卷', 'Clue Unfold'], ['032', 'ngat-032-clue-ribbon', '线索微辉', 'Clue Ribbon'], ['033', 'ngat-033-hotspot-radar', '热点雷达', 'Hotspot Radar'], ['034', 'ngat-034-hotspot-burst', '热点星绽', 'Hotspot Burst'], ['035', 'ngat-035-reread-mark', '重读水印', 'Reread Mark'], ['036', 'ngat-036-stat-float', '数值轻升', 'Stat Float'], ['037', 'ngat-037-memory-orb', '记忆光珠', 'Memory Orb'], ['038', 'ngat-038-bond-weave', '羁绊织丝', 'Bond Weave'], ['039', 'ngat-039-progress-grow', '进度丝长', 'Progress Grow'], ['040', 'ngat-040-count-tick', '计数轻跳', 'Count Tick'], ['041', 'ngat-041-candle-sway', '烛晕轻摇', 'Candle Sway'], ['042', 'ngat-042-raindrop-slide', '窗雨滑落', 'Raindrop Slide'], ['043', 'ngat-043-firefly-eight', '萤火八字', 'Firefly Eight'], ['044', 'ngat-044-petal-tumble', '落瓣翻飞', 'Petal Tumble'], ['045', 'ngat-045-aurora-ribbon', '极光柔带', 'Aurora Ribbon'], ['046', 'ngat-046-constellation-pulse', '星宿脉动', 'Constellation Pulse'], ['047', 'ngat-047-ink-vignette', '墨角呼吸', 'Ink Vignette'], ['048', 'ngat-048-moon-glow', '月相清辉', 'Moon Glow'], ['049', 'ngat-049-dust-parallax', '浮尘视差', 'Dust Parallax'], ['050', 'ngat-050-twilight-wash', '暮色轻移', 'Twilight Wash'], ['051', 'ngat-051-sound-wave', '声波丝韵', 'Sound Wave'], ['052', 'ngat-052-bed-pulse', '声景脉搏', 'Bed Pulse'], ['053', 'ngat-053-rain-beat', '雨滴节拍', 'Rain Beat'], ['054', 'ngat-054-wind-sway', '夜风摇丝', 'Wind Sway'], ['055', 'ngat-055-hearth-ember', '炉火明灭', 'Hearth Ember'], ['056', 'ngat-056-tide-swell', '潮汐起伏', 'Tide Swell'], ['057', 'ngat-057-sleep-dim', '伴眠渐暗', 'Sleep Dim'], ['058', 'ngat-058-chime-ripple', '铃音涟漪', 'Chime Ripple'], ['059', 'ngat-059-chord-bloom', '和弦绽开', 'Chord Bloom'], ['060', 'ngat-060-mute-fade', '失焦淡隐', 'Mute Fade'], ['061', 'ngat-061-drawer-glide', '工坊丝滑', 'Drawer Glide'], ['062', 'ngat-062-tab-underline', '页签底线', 'Tab Underline'], ['063', 'ngat-063-switch-spring', '开关回弹', 'Switch Spring'], ['064', 'ngat-064-grid-wave', '卡片波入', 'Grid Wave'], ['065', 'ngat-065-swatch-glow', '色板微辉', 'Swatch Glow'], ['066', 'ngat-066-chip-settle', '标签落位', 'Chip Settle'], ['067', 'ngat-067-journal-unfold', '手记展开', 'Journal Unfold'], ['068', 'ngat-068-backdrop-velvet', '丝绒幕淡', 'Backdrop Velvet'], ['069', 'ngat-069-check-draw', '勾选描入', 'Check Draw'], ['070', 'ngat-070-close-rotate', '关闭轻旋', 'Close Rotate'], ['071', 'ngat-071-scroll-bob', '选项轻引', 'Scroll Bob'], ['072', 'ngat-072-top-rise', '回顶轻浮', 'Top Rise'], ['073', 'ngat-073-quickbar-expand', '快捷条展', 'Quickbar Expand'], ['074', 'ngat-074-ribbon-sway', '丝带轻摆', 'Ribbon Sway'], ['075', 'ngat-075-crumb-pop', '轨迹浮现', 'Crumb Pop'], ['076', 'ngat-076-longpress-ring', '长按光环', 'Longpress Ring'], ['077', 'ngat-077-doubletap-flash', '双击轻闪', 'Doubletap Flash'], ['078', 'ngat-078-swipe-hint', '横滑微示', 'Swipe Hint'], ['079', 'ngat-079-onehand-lift', '单手底浮', 'Onehand Lift'], ['080', 'ngat-080-fullscreen-settle', '全屏定帧', 'Fullscreen Settle'], ['081', 'ngat-081-ending-bloom', '结局星绽', 'Ending Bloom'], ['082', 'ngat-082-stamp-press', '星印盖章', 'Stamp Press'], ['083', 'ngat-083-epilogue-dissolve', '尾注溶解', 'Epilogue Dissolve'], ['084', 'ngat-084-countdown-breath', '余味缓显', 'Countdown Breath'], ['085', 'ngat-085-lantern-ascend', '许愿灯升', 'Lantern Ascend'], ['086', 'ngat-086-lantern-flame', '灯焰微颤', 'Lantern Flame'], ['087', 'ngat-087-card-shimmer', '图卡流光', 'Card Shimmer'], ['088', 'ngat-088-milestone-arrive', '贺卡轻临', 'Milestone Arrive'], ['089', 'ngat-089-anniversary-gleam', '纪念微芒', 'Anniversary Gleam'], ['090', 'ngat-090-whisper-draw', '抽签展纸', 'Whisper Draw'], ['091', 'ngat-091-gpu-settle', '合成层落定', 'GPU Settle'], ['092', 'ngat-092-reduced-fade', '减动淡显', 'Reduced Fade'], ['093', 'ngat-093-soft-damped', '柔和阻尼', 'Soft Damped'], ['094', 'ngat-094-mobile-light', '移动轻淡', 'Mobile Light'], ['095', 'ngat-095-oled-cut', '纯黑洁切', 'OLED Cut'], ['096', 'ngat-096-a11y-ring', '焦点金环', 'A11y Focus Ring'], ['097', 'ngat-097-hc-border', '高对比框', 'HC Border'], ['098', 'ngat-098-kbd-glide', '键盘显标', 'Kbd Glide'], ['099', 'ngat-099-fps-sleep', '低帧休眠', 'FPS Sleep'], ['100', 'ngat-100-resume-luma', '复光回亮', 'Resume Luma'], ['101', 'ngat-101-bar-whisper', '快捷静隐', 'Bar Whisper'], ['102', 'ngat-102-bar-bloom', '快捷舒展', 'Bar Bloom'], ['103', 'ngat-103-ribbon-popover', '书签浮展开', 'Ribbon Popover'], ['104', 'ngat-104-hl-tap-spark', '高亮轻闪', 'Highlight Spark'], ['105', 'ngat-105-atlas-launch', '星图直达', 'Atlas Launch'], ['106', 'ngat-106-clue-ring-ping', '线索光环', 'Clue Ring Ping'], ['107', 'ngat-107-kbd-hint-fade', '键位淡显', 'Key Hint Fade'], ['108', 'ngat-108-dialogue-ink', '对话落墨', 'Dialogue Ink'], ['109', 'ngat-109-dock-wrap-settle', '底栏折行', 'Dock Wrap'], ['110', 'ngat-110-progress-sheen', '进度流光', 'Progress Sheen'], ['111', 'ngat-111-bilingual-flip', '双语翻页', 'Bilingual Flip'], ['112', 'ngat-112-choice-glide-l', '选项左滑', 'Choice Glide'], ['113', 'ngat-113-ending-seal-glow', '星印微辉', 'Seal Glow'], ['114', 'ngat-114-scroll-pill-soft', '翻页轻浮', 'Scroll Pill'], ['115', 'ngat-115-wake-banner', '重逢轻示', 'Wake Banner'], ['116', 'ngat-116-sort-reorder', '星图重排', 'Sort Reorder'], ['117', 'ngat-117-toast-silk-out', '提示丝退', 'Toast Silk Out'], ['118', 'ngat-118-gallery-card-lift', '导览轻抬', 'Gallery Lift'], ['119', 'ngat-119-bookmark-pin-bounce', '书签微弹', 'Ribbon Bounce'], ['120', 'ngat-120-night-calm-pulse', '夜色缓息', 'Night Calm']];
  var CATS = [['all', '全部', 'All'], ['narrative', '叙事阅读', 'Narrative'], ['choices', '抉择分支', 'Choices'], ['archive', '记忆图鉴', 'Archive'], ['audio', '声景听觉', 'Soundscape'], ['atmos', '光影氛围', 'Atmosphere'], ['typo', '排版护眼', 'Typography'], ['controls', '交互手势', 'Controls'], ['telemetry', '探索仪表', 'Telemetry'], ['ritual', '仪式彩蛋', 'Rituals'], ['craft', '体验精调', 'Player Craft']];
  var WHISPERS_ZH = ['灯还没亮的时候，夜色其实已经替你留了位置。', '有些话不是忘了说，是留给下一个醒着的夜。', '潮水退下去之后，栈桥才肯露出它真正的长度。', '收音机在两点的杂音里，藏着一座没搬走的城。', '如果今晚睡不着，就听完这一页再闭眼。', '折痕记得信纸被打开过多少次，比人记得更牢。', '停掉的表不是坏了，它只是停在最不想走的那一分。', '玻璃上起雾的时候，外面反而显得更近。'];
  var WHISPERS_EN = ['Before the lamp is lit, the night has already kept a place for you.', 'Some words were not forgotten; they were saved for another waking night.', 'Only after the tide recedes does the pier reveal its true length.', 'Inside two-o-clock static, a city you left still broadcasts softly.', 'If sleep will not come tonight, finish just this one page first.', 'Paper creases remember every reopening longer than hands ever do.', 'A stopped watch is not broken; it only chose a minute worth keeping.', 'When frost fogs the glass, everything outside feels quietly closer.'];

  /* =========================================================
     3 · 本地存储与状态工具（绝不碰主存档 S）
     ========================================================= */
  var byId = {};
  FEATURES.forEach(function (f) {
    byId[f[0]] = {
      id: f[0],
      zh: f[1],
      en: f[2],
      cat: f[3],
      def: f[4],
      descZh: f[5],
      descEn: f[6]
    };
  });
  function readJSON(k, fb) {
    try {
      var v = JSON.parse(global.localStorage.getItem(k) || 'null');
      return v && typeof v === 'object' ? v : fb;
    } catch (e) {
      return fb;
    }
  }
  function writeJSON(k, v) {
    try {
      global.localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
  var prefs = readJSON(PREF_KEY, {});
  var store = readJSON(DATA_KEY, {
    firstMet: '',
    streakDays: [],
    notes: {},
    wishes: [],
    clueOrigins: {},
    bookmarks: {},
    crumbs: {},
    lastFork: {},
    totalNodesRead: 0,
    milestones: {}
  });
  if (!store.v16PureUi) {
    prefs = {};
    writeJSON(PREF_KEY, prefs);
    store.v16PureUi = 2;
    writeJSON(DATA_KEY, store);
  } else if (store.v16PureUi < 2) {
    ['pageTurnChime', 'endingChord', 'endingCountdown', 'readingPaceHint', 'quoteAutoCollectHl'].forEach(function (k) {
      if (prefs[k] === undefined || prefs[k] === 0) prefs[k] = 1;
    });
    writeJSON(PREF_KEY, prefs);
    store.v16PureUi = 2;
    writeJSON(DATA_KEY, store);
  }
  function isEn() {
    try {
      return !!(global.NGI18N && global.NGI18N.locale === 'en-US');
    } catch (e) {
      return false;
    }
  }
  function L(zh, en) {
    return isEn() ? en : zh;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function stripHtml(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
  function toast(msg) {
    try {
      if (typeof global.showToast === 'function') global.showToast(msg, '✦');
    } catch (e) {}
  }
  function get(id) {
    if (byId[id] && prefs[id] === undefined) prefs[id] = byId[id].def;
    return !!prefs[id];
  }
  function set(id, v) {
    prefs[id] = v ? 1 : 0;
    writeJSON(PREF_KEY, prefs);
    applyAll();
    return prefs[id];
  }
  function toggle(id) {
    return set(id, !get(id));
  }
  function saveStore() {
    writeJSON(DATA_KEY, store);
  }

  /* 核心引擎在 01-foundation.js 使用顶层 let 声明（不在 window 属性上），必须通过词法标识符读取 */
  function gView() {
    try {
      return typeof view !== 'undefined' ? view : '';
    } catch (e) {
      return '';
    }
  }
  function gPanel() {
    try {
      return typeof panel !== 'undefined' ? panel : null;
    } catch (e) {
      return null;
    }
  }
  function gCfg() {
    try {
      return typeof CFG !== 'undefined' ? CFG : null;
    } catch (e) {
      return null;
    }
  }
  function gS() {
    try {
      return typeof S !== 'undefined' ? S : null;
    } catch (e) {
      return null;
    }
  }
  function gStoryFile() {
    try {
      return typeof currentStoryFile !== 'undefined' ? currentStoryFile : 'nightingale.config.js';
    } catch (e) {
      return 'nightingale.config.js';
    }
  }
  function gTyper() {
    try {
      return typeof typer !== 'undefined' ? typer : null;
    } catch (e) {
      return null;
    }
  }
  function gThemeId() {
    try {
      return typeof currentThemeId !== 'undefined' ? currentThemeId : '';
    } catch (e) {
      return '';
    }
  }

  /* 记录初遇日期与连续夜读天数 */
  function touchCalendar() {
    var today = new Date().toISOString().slice(0, 10);
    if (!store.firstMet) store.firstMet = today;
    if (!Array.isArray(store.streakDays)) store.streakDays = [];
    if (store.streakDays.indexOf(today) < 0) {
      store.streakDays.push(today);
      if (store.streakDays.length > 180) store.streakDays = store.streakDays.slice(-180);
    }
    saveStore();
  }
  function computeStreak() {
    var days = (store.streakDays || []).slice().sort();
    if (!days.length) return 1;
    var count = 1;
    for (var i = days.length - 1; i > 0; i--) {
      var a = new Date(days[i] + 'T00:00:00Z').getTime();
      var b = new Date(days[i - 1] + 'T00:00:00Z').getTime();
      if (Math.round((a - b) / 86400000) === 1) count++;else break;
    }
    return count;
  }
  function daysSinceFirstMet() {
    if (!store.firstMet) return 1;
    var d0 = new Date(store.firstMet + 'T00:00:00Z').getTime();
    var now = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime();
    return Math.max(1, Math.round((now - d0) / 86400000) + 1);
  }

  /* 真实天文月相计算 */
  function moonPhase() {
    var synodic = 29.53058867;
    var ref = Date.UTC(2000, 0, 6, 18, 14, 0);
    var days = (Date.now() - ref) / 86400000;
    var phase = (days % synodic + synodic) % synodic / synodic;
    var idx = Math.floor(phase * 8 + 0.5) % 8;
    var icons = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
    var zh = ['朔月', '蛾眉月', '上弦月', '盈凸月', '望月', '亏凸月', '下弦月', '残月'];
    var en = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
    return {
      icon: icons[idx],
      zh: zh[idx],
      en: en[idx],
      ratio: phase
    };
  }
  function hourGreeting() {
    var h = new Date().getHours();
    if (h < 5) return L('子夜已深，留一盏小灯读完这一节。', 'Deep past midnight — keep a small lamp for one more page.');
    if (h < 8) return L('天边将亮，早安，守夜人。', 'The horizon is thinning. Good morning, night watcher.');
    if (h < 18) return L('白日喧嚣里，也可以随时拉上窗帘进一页故事。', 'Even in daylight, you can draw the curtain for a quiet page.');
    return L('夜色刚落，今晚想走进哪一扇门？', 'Dusk has settled. Which door would you like to open tonight?');
  }

  /* =========================================================
     4 · 纯本地 WebAudio 合成声景（微雨 / 夜风 / 炉火 / 海潮 / 轻铃 / 结局和弦）
     ========================================================= */
  var audioCtx = null;
  var activeBeds = {};
  var sleepTimerId = null;
  var sleepMinutes = 0;
  function ensureAudio() {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      try {
        audioCtx.resume();
      } catch (e) {}
    }
    return audioCtx;
  }
  function makeNoiseBuffer(ctx, secs) {
    var len = Math.floor(ctx.sampleRate * secs);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var out = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      out[i] = last * 2.6;
    }
    return buf;
  }
  function startBed(kind) {
    if (activeBeds[kind]) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 4);
      src.loop = true;
      var filter = ctx.createBiquadFilter();
      var gain = ctx.createGain();
      var lfo = null;
      var lfoGain = null;
      if (kind === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.6;
        gain.gain.value = 0.042;
      } else if (kind === 'wind') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        filter.Q.value = 1.6;
        gain.gain.value = 0.055;
        lfo = ctx.createOscillator();
        lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 130;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      } else if (kind === 'fireplace') {
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        filter.Q.value = 0.9;
        gain.gain.value = 0.045;
      } else {
        // ocean
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        filter.Q.value = 0.7;
        gain.gain.value = 0.048;
        lfo = ctx.createOscillator();
        lfoGain = ctx.createGain();
        lfo.frequency.value = 0.11;
        lfoGain.gain.value = 0.03;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();
      }
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      activeBeds[kind] = {
        src: src,
        gain: gain,
        lfo: lfo
      };
      syncSoundWaveClass();
    } catch (e) {}
  }
  function stopBed(kind) {
    var b = activeBeds[kind];
    if (!b) return;
    try {
      if (b.src) b.src.stop();
      if (b.lfo) b.lfo.stop();
    } catch (e) {}
    delete activeBeds[kind];
    syncSoundWaveClass();
  }
  function syncBeds() {
    var map = {
      rain: 'ambientRainBed',
      wind: 'ambientWindBed',
      fireplace: 'ambientFireplace',
      ocean: 'ambientOceanTide'
    };
    Object.keys(map).forEach(function (k) {
      if (get(map[k]) && !doc.hidden) startBed(k);else stopBed(k);
    });
  }
  function syncSoundWaveClass() {
    var any = Object.keys(activeBeds).length > 0;
    doc.documentElement.classList.toggle('ngat-sound-active', any);
  }
  function playTone(freqs, dur, vol) {
    if (doc.hidden) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var now = ctx.currentTime;
      freqs.forEach(function (hz, i) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now + i * 0.06);
        g.gain.setValueAtTime(0.0001, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(vol, now + i * 0.06 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + dur + 0.05);
      });
    } catch (e) {}
  }
  var lastHoverToneAt = 0;
  function playHoverHarmonic() {
    if (!get('hoverHarmonic')) return;
    var now = Date.now();
    if (now - lastHoverToneAt < 260) return;
    lastHoverToneAt = now;
    playTone([587.33], 0.24, 0.016);
  }
  function setSleepTimer(mins) {
    if (sleepTimerId) {
      clearInterval(sleepTimerId);
      sleepTimerId = null;
    }
    sleepMinutes = mins || 0;
    doc.documentElement.style.setProperty('--ngat-sleep-dim', '0');
    if (!mins) {
      set('sleepFadeTimer', 0);
      toast(L('伴眠定时已取消', 'Sleep timer cancelled'));
      return;
    }
    set('sleepFadeTimer', 1);
    var start = Date.now();
    var totalMs = mins * 60000;
    toast(L('伴眠定时 · ' + mins + ' 分钟后渐暗', 'Sleep timer · fading in ' + mins + ' min'));
    sleepTimerId = setInterval(function () {
      var ratio = Math.min(1, (Date.now() - start) / totalMs);
      if (ratio > 0.7) {
        var dim = (ratio - 0.7) / 0.3 * 0.65;
        doc.documentElement.style.setProperty('--ngat-sleep-dim', dim.toFixed(3));
      }
      if (ratio >= 1) {
        clearInterval(sleepTimerId);
        sleepTimerId = null;
        ['rain', 'wind', 'fireplace', 'ocean'].forEach(stopBed);
        toast(L('夜深了，声景已为你轻柔淡出', 'Goodnight — soundscapes softly faded'));
      }
    }, 3000);
  }

  /* =========================================================
     5 · 环境光影 DOM 层按需懒挂载（未开启时不占任何合成层与 DOM 节点）
     ========================================================= */
  var AMBIENT_LAYER_IDS = ['candleGlow', 'auroraRibbon', 'paperWatermark', 'inkVignetteSoft', 'timeOfDayTint', 'rainOnGlass', 'fireflyDrift', 'petalFall', 'starConstellation'];
  function hasAnyAmbientLayer() {
    for (var i = 0; i < AMBIENT_LAYER_IDS.length; i++) {
      if (get(AMBIENT_LAYER_IDS[i])) return true;
    }
    return false;
  }
  function ensureOptionalEl(id, cls, tag, setup) {
    var existing = id ? doc.getElementById(id) : doc.querySelector('.' + cls);
    return existing || function () {
      var el = doc.createElement(tag || 'div');
      if (id) el.id = id;
      if (cls) el.className = cls;
      if (setup) setup(el);
      doc.body.appendChild(el);
      return el;
    }();
  }
  function removeOptionalEl(id, cls) {
    var existing = id ? doc.getElementById(id) : doc.querySelector('.' + cls);
    if (existing && existing.remove) existing.remove();
  }
  function ensureLayers() {
    if (hasAnyAmbientLayer()) {
      if (!doc.getElementById('ngatLayers')) {
        var wrap = doc.createElement('div');
        wrap.id = 'ngatLayers';
        wrap.setAttribute('aria-hidden', 'true');
        var rainHtml = '';
        for (var r = 0; r < 12; r++) {
          var lx = r < 6 ? 2 + r * 3.5 : 78 + (r - 6) * 3.4;
          rainHtml += '<i class="ngat-drop" style="left:' + lx.toFixed(1) + '%;--d:' + (5.4 + r % 5 * 1.1) + 's;--dl:' + -r * 0.7 + 's"></i>';
        }
        var flyHtml = '';
        for (var f = 0; f < 6; f++) {
          flyHtml += '<i class="ngat-fly" style="left:' + (12 + f * 15) + '%;top:' + (24 + f % 3 * 24) + '%;--d:' + (9 + f * 1.6) + 's;--dl:' + -f * 1.3 + 's"></i>';
        }
        var petalHtml = '';
        for (var p = 0; p < 6; p++) {
          petalHtml += '<i class="ngat-petal" style="left:' + (10 + p * 14) + '%;--d:' + (12 + p % 4 * 2.5) + 's;--dl:' + -p * 1.8 + 's"></i>';
        }
        wrap.innerHTML = '' + '<div class="ngat-candle"></div>' + '<div class="ngat-aurora-top"></div>' + '<div class="ngat-watermark"></div>' + '<div class="ngat-ink-frame"></div>' + '<div class="ngat-daylight"></div>' + '<div class="ngat-rain-glass">' + rainHtml + '</div>' + '<div class="ngat-fireflies">' + flyHtml + '</div>' + '<div class="ngat-petals">' + petalHtml + '</div>' + '<div class="ngat-constellation"><svg viewBox="0 0 1000 600" preserveAspectRatio="none">' + '<polyline points="90,110 210,70 330,130 420,90"/><polyline points="620,85 740,140 855,95 920,170"/>' + '<circle cx="90" cy="110" r="2"/><circle cx="210" cy="70" r="2.2"/><circle cx="330" cy="130" r="1.8"/>' + '<circle cx="740" cy="140" r="2.2"/><circle cx="855" cy="95" r="2"/></svg></div>';
        doc.body.appendChild(wrap);
      }
    } else {
      removeOptionalEl('ngatLayers');
      candleEl = null;
    }
    if (get('blueLightShield')) ensureOptionalEl('', 'ngat-blue-veil', 'div', function (el) {
      el.setAttribute('aria-hidden', 'true');
    });else removeOptionalEl('', 'ngat-blue-veil');
    if (sleepMinutes > 0) ensureOptionalEl('', 'ngat-sleep-veil', 'div', function (el) {
      el.setAttribute('aria-hidden', 'true');
    });else removeOptionalEl('', 'ngat-sleep-veil');
    if (get('chapterProgressLine')) ensureOptionalEl('ngatProg', 'ngat-progress-line', 'div', function (el) {
      el.setAttribute('aria-hidden', 'true');
    });else removeOptionalEl('ngatProg');
    if (get('soundVisualizer')) ensureOptionalEl('', 'ngat-sound-wave', 'div', function (el) {
      el.setAttribute('aria-hidden', 'true');
    });else removeOptionalEl('', 'ngat-sound-wave');
    if (get('bookmarkRibbon')) {
      ensureOptionalEl('ngatRibbon', 'ngat-ribbon', 'button', function (el) {
        el.type = 'button';
        el.setAttribute('title', L('点击别住当前阅读位置', 'Pin current reading node'));
      });
    } else {
      removeOptionalEl('ngatRibbon');
    }
    if (get('backToTopPill') || get('scrollToChoices')) {
      ensureOptionalEl('ngatFloatNav', 'ngat-float-nav', 'div', function (el) {
        el.innerHTML = '<button type="button" class="ngat-float-btn is-up" data-ngat-float="up" aria-label="Top">↑</button>' + '<button type="button" class="ngat-float-btn is-down" data-ngat-float="down" aria-label="Choices">↓</button>';
      });
    } else {
      removeOptionalEl('ngatFloatNav');
    }
  }
  function updateDaylightWash() {
    if (!get('timeOfDayTint')) return;
    var el = doc.querySelector('.ngat-daylight');
    if (!el) return;
    var h = new Date().getHours();
    var grad = h < 6 ? 'radial-gradient(120% 80% at 50% 10%, rgba(44,64,110,.16), transparent 65%)' : h < 10 ? 'radial-gradient(120% 80% at 50% 15%, rgba(210,168,128,.11), transparent 65%)' : h < 17 ? 'radial-gradient(120% 80% at 50% 10%, rgba(140,180,204,.08), transparent 65%)' : 'radial-gradient(120% 80% at 50% 20%, rgba(190,126,96,.12), transparent 65%)';
    el.style.background = grad;
  }

  /* =========================================================
     6 · 统一应用 90 项开关到 DOM
     ========================================================= */
  var HTML_CLASSES = {
    dropCap: 'ngat-dropcap',
    speakerTint: 'ngat-speaker-tint',
    paraIndex: 'ngat-para-index',
    sentenceFocus: 'ngat-sentence-focus',
    choiceOrderCalm: 'ngat-choice-calm',
    candleGlow: 'ngat-candle-on',
    auroraRibbon: 'ngat-aurora-on',
    paperWatermark: 'ngat-watermark-on',
    inkVignetteSoft: 'ngat-inkframe-on',
    timeOfDayTint: 'ngat-daylight-on',
    rainOnGlass: 'ngat-rain-on',
    fireflyDrift: 'ngat-fireflies-on',
    petalFall: 'ngat-petals-on',
    starConstellation: 'ngat-constellation-on',
    indentFirstLine: 'ngat-indent',
    hangPunct: 'ngat-hang-punct',
    sepiaBookMode: 'ngat-sepia',
    oledPureDark: 'ngat-oled',
    blueLightShield: 'ngat-blue-on',
    dyslexiaCalm: 'ngat-dyslexia',
    verticalTitle: 'ngat-vertical-title',
    quoteBorderGlow: 'ngat-quote-glow',
    whisperBlurReveal: 'ngat-whisper-reveal',
    oneHandDock: 'ngat-onehand',
    chapterProgressLine: 'ngat-progress-on',
    soundVisualizer: 'ngat-wave-on',
    hotspotRadar: 'ngat-hotspot-radar',
    bookmarkRibbon: 'ngat-ribbon-on',
    endingCountdown: 'ngat-end-breath',
    autoCollapseBar: 'ngat-auto-collapse',
    quoteAutoCollectHl: 'ngat-hl-tap'
  };
  function applyAll() {
    ensureLayers();
    var r = doc.documentElement;
    if (!r) return;
    r.classList.add('ngat-on');
    Object.keys(HTML_CLASSES).forEach(function (id) {
      r.classList.toggle(HTML_CLASSES[id], get(id));
    });
    updateDaylightWash();
    syncBeds();
    syncFloatingNav();
  }

  /* =========================================================
     7 · 双语对照轻览（从 NGI18N 英文覆盖层 / 原件实时拉取另一语言文本）
     ========================================================= */
  function getPairedNodeText() {
    try {
      var file = String(gStoryFile() || 'nightingale.config.js').replace(/^\.\//, '');
      var night = typeof global.currentNightCfg === 'function' ? global.currentNightCfg() : null;
      var ns = typeof global.currentNightState === 'function' ? global.currentNightState() : null;
      if (!night || !ns || !ns.node) return null;
      var nIdx = gCfg() && Array.isArray(gCfg().nights) ? gCfg().nights.indexOf(night) : 0;
      if (nIdx < 0) nIdx = 0;
      var enPack = global.NG_LOCALE_STORIES && global.NG_LOCALE_STORIES['en-US'] && global.NG_LOCALE_STORIES['en-US'][file];
      var node = night.nodes && night.nodes[ns.node];
      if (!node || !Array.isArray(node.text)) return null;
      if (!isEn()) {
        // 当前中文 → 查英文覆盖层
        if (!enPack || !Array.isArray(enPack.paths)) return null;
        var map = {};
        enPack.paths.forEach(function (pair) {
          var p = pair[0];
          if (p && p[0] === 'nights' && p[1] === nIdx && p[2] === 'nodes' && p[3] === ns.node && p[4] === 'text') {
            map[p[5]] = pair[1];
          }
        });
        var lines = [];
        for (var i = 0; i < node.text.length; i++) {
          if (map[i]) lines.push(stripHtml(map[i]));
        }
        return lines.length ? {
          lang: 'English',
          lines: lines
        } : null;
      } else {
        // 当前英文 → 从原始注册表读中文
        var raw = file === 'nightingale.config.js' ? global.NIGHTINGALE_CONFIG : global.NIGHTINGALE_STORIES && (global.NIGHTINGALE_STORIES['./' + file] || global.NIGHTINGALE_STORIES[file]);
        if (!raw || !raw.nights || !raw.nights[nIdx]) return null;
        var zhNode = raw.nights[nIdx].nodes && raw.nights[nIdx].nodes[ns.node];
        if (!zhNode || !Array.isArray(zhNode.text)) return null;
        var zhLines = zhNode.text.map(function (seg) {
          return stripHtml(typeof seg === 'string' ? seg : seg && seg.content || '');
        }).filter(Boolean);
        return zhLines.length ? {
          lang: '中文原文',
          lines: zhLines
        } : null;
      }
    } catch (e) {
      return null;
    }
  }

  /* =========================================================
     8 · 正文与结局渲染后增强（每次 render() 后自动执行）
     ========================================================= */
  var lastSeenNodeId = '';
  var lastNodeFinalLine = '';
  var bilingualOpen = false;
  var armedConfirmChoice = null;
  function currentStoryKey() {
    return String(gStoryFile() || 'nightingale.config.js').replace(/^\.\//, '');
  }
  function enhanceTitleView() {
    var stray = doc.querySelector('.title-dock .ngat-entry');
    if (stray && stray.remove) stray.remove();
  }
  function enhanceGameView() {
    var box = doc.querySelector('.text-box');
    var flow = doc.querySelector('.text-flow');
    var night = typeof global.currentNightCfg === 'function' ? global.currentNightCfg() : null;
    var ns = typeof global.currentNightState === 'function' ? global.currentNightState() : null;
    if (!box || !flow || !night || !ns) return;
    var skey = currentStoryKey();
    var nodeId = ns.node || '';
    var node = night.nodes && night.nodes[nodeId] || {};
    var fullKey = skey + '|' + night.id + '|' + nodeId;

    // 记录节点切换、翻页轻铃、面包屑、里程碑与线索来源
    if (fullKey !== lastSeenNodeId) {
      if (lastSeenNodeId && get('pageTurnChime')) playTone([523.25, 659.25], 0.34, 0.018);
      lastSeenNodeId = fullKey;
      store.totalNodesRead = (store.totalNodesRead || 0) + 1;
      if (!store.crumbs[skey]) store.crumbs[skey] = [];
      if (store.crumbs[skey][store.crumbs[skey].length - 1] !== nodeId) {
        store.crumbs[skey].push(nodeId);
        if (store.crumbs[skey].length > 8) store.crumbs[skey] = store.crumbs[skey].slice(-8);
      }
      if (Array.isArray(node.choices) && node.choices.length >= 2 && get('forkBookmark')) {
        store.lastFork[skey] = {
          night: night.id,
          node: nodeId,
          at: Date.now()
        };
      }
      if (node.gainClue && get('clueCrossRef')) {
        if (!store.clueOrigins[skey]) store.clueOrigins[skey] = {};
        if (!store.clueOrigins[skey][node.gainClue]) {
          store.clueOrigins[skey][node.gainClue] = {
            node: nodeId,
            at: Date.now()
          };
        }
      }
      // 阅读里程碑贺卡
      if (get('milestoneToast')) {
        [10, 25, 50, 100, 200].forEach(function (m) {
          if (store.totalNodesRead === m && !store.milestones['n_' + m]) {
            store.milestones['n_' + m] = Date.now();
            showMilestone(L('夜读里程碑 · 已走过 ' + m + ' 个夜晚片段', 'Milestone · ' + m + ' story moments traversed'));
          }
        });
      }
      saveStore();
      bilingualOpen = false;
    }

    // 顶部探索进度丝
    var totalNodes = Object.keys(night.nodes || {}).length || 1;
    var visitedMap = ns.visited || {};
    var visitedCount = Object.keys(visitedMap).length || 1;
    var progEl = doc.getElementById('ngatProg');
    if (progEl) progEl.style.width = Math.min(100, Math.round(visitedCount / totalNodes * 100)) + '%';

    // 终章临近感应
    var nearEnding = (node.choices || []).some(function (c) {
      var target = c && c.to && night.nodes && night.nodes[c.to];
      return !!(target && target.ending);
    });
    doc.documentElement.classList.toggle('ngat-ending-near', get('endingProximity') && nearEnding);

    // 丝带书签状态
    var rib = doc.getElementById('ngatRibbon');
    if (rib) rib.classList.toggle('is-pinned', store.bookmarks[skey] === fullKey);

    // 注入静默可折叠悬浮快捷栏（默认单行 4 枚，点「⋯」按需展开全部工具）
    if (get('quickPanelBar') && !box.querySelector('.ngat-hud-bar')) {
      var bar = doc.createElement('div');
      bar.className = 'ngat-hud-bar';
      var core = [];
      var extra = [];
      if (get('moonPhaseBadge')) {
        var mp = moonPhase();
        core.push('<span class="ngat-hud-pill" title="' + L('今晚月相', 'Tonight moon phase') + '">' + mp.icon + ' ' + L(mp.zh, mp.en) + '</span>');
      }
      var rawChars = (node.text || []).reduce(function (acc, seg) {
        return acc + stripHtml(typeof seg === 'string' ? seg : seg && seg.content || '').length;
      }, 0);
      if (get('discoveryCounter')) {
        core.push('<span class="ngat-hud-pill">' + L('探索', 'Seen') + ' <b>' + visitedCount + '/' + totalNodes + '</b></span>');
      } else if (get('readingEta')) {
        var eta0 = Math.max(5, Math.round(rawChars / 7));
        core.push('<span class="ngat-hud-pill">≈ <b>' + eta0 + 's</b></span>');
      }
      if (get('bilingualPeek')) {
        core.push('<button type="button" class="ngat-hud-btn" data-ngat-act="bilingual" title="' + L('快捷键 B', 'Shortcut B') + '">' + L('双语', 'EN/中') + '</button>');
      }
      if (get('wordCounter')) {
        extra.push('<span class="ngat-hud-pill"><b>' + rawChars + '</b> ' + L('字', 'ch') + ' · ' + (node.text || []).length + L('段', 'p') + '</span>');
      }
      if (get('readingEta')) {
        var eta = Math.max(5, Math.round(rawChars / 7));
        extra.push('<span class="ngat-hud-pill">≈ <b>' + eta + 's</b></span>');
      }
      if (get('rereadDiffBadge') && visitedMap[nodeId] > 1) {
        extra.push('<span class="ngat-hud-pill">×' + visitedMap[nodeId] + '</span>');
      }
      if (get('sessionClockPill')) {
        var d = new Date();
        var hh = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        extra.push('<span class="ngat-hud-pill">' + hh + '</span>');
      }
      if (get('clueToastPreview')) {
        extra.push('<button type="button" class="ngat-hud-btn" data-ngat-act="clue-quick">' + L('线索', 'Clues') + ' (' + (ns.clues || []).length + ')</button>');
      }
      if (get('speedPresetCycle')) {
        extra.push('<button type="button" class="ngat-hud-btn" data-ngat-act="cycle-speed">' + L('语速', 'Speed') + '</button>');
      }
      if (get('themeQuickCycle')) {
        extra.push('<button type="button" class="ngat-hud-btn" data-ngat-act="cycle-theme">' + L('色板', 'Theme') + '</button>');
      }
      if (get('fullscreenToggle')) {
        extra.push('<button type="button" class="ngat-hud-btn" data-ngat-act="fullscreen">' + L('全屏', 'Full') + '</button>');
      }
      core.push('<button type="button" class="ngat-hud-btn" data-ngat-act="toggle-bar-extra" title="' + L('展开/收起更多工具', 'More reading tools') + '">⋯</button>');
      core.push('<button type="button" class="ngat-hud-btn" data-act="ngat-open">❖ ' + L('工坊', 'Atelier') + '</button>');
      bar.innerHTML = core.join('') + (extra.length ? '<span class="ngat-hud-extra">' + extra.join('') + '</span>' : '');
      box.insertBefore(bar, box.firstChild);
      if (node.gainClue && get('clueFlashRing')) {
        var clueBtn = bar.querySelector('[data-ngat-act="clue-quick"]');
        if (clueBtn) clueBtn.classList.add('ngat-clue-ping');
      }
    }

    // 面包屑路径轨迹
    if (get('branchBreadcrumbs') && !box.querySelector('.ngat-crumbs')) {
      var list = (store.crumbs[skey] || []).slice(-5);
      if (list.length > 1) {
        var cr = doc.createElement('div');
        cr.className = 'ngat-crumbs';
        cr.innerHTML = list.map(function (id) {
          return '<span>' + esc(id) + '</span>';
        }).join('<i>›</i>');
        box.insertBefore(cr, flow);
      }
    }

    // 上节末句残影
    if (get('prevLineGhost') && lastNodeFinalLine && !box.querySelector('.ngat-prev-ghost')) {
      var gh = doc.createElement('div');
      gh.className = 'ngat-prev-ghost';
      gh.textContent = '… ' + lastNodeFinalLine.slice(0, 64);
      box.insertBefore(gh, flow);
    }

    // 开篇拆信仪式 / 场景星芒分隔
    if (get('sceneDivider') && !box.querySelector('.ngat-divider') && (nodeId === night.startNode || nearEnding)) {
      var dv = doc.createElement('div');
      dv.className = 'ngat-divider';
      dv.textContent = nodeId === night.startNode && get('nightEnvelope') ? L('✉  启 封  ·  ', '✉  UNSEAL  ·  ') + (night.name || '') : '·  ✦  ·';
      box.insertBefore(dv, flow);
    }

    // 桌面端底部轻键盘提示条
    if (get('choiceKeyboardHint') && !box.querySelector('.ngat-kbd-hint')) {
      var kh = doc.createElement('div');
      kh.className = 'ngat-kbd-hint';
      kh.textContent = L('空格 跳过打字 · 1–9 选路 · B 双语对照 · F 专注 · Q 摘句', 'Space skip · 1–9 choose · B bilingual · F focus · Q quote');
      box.appendChild(kh);
    }

    // 记录本节最后一句，留给下一节残影
    var lastSeg = (node.text || [])[(node.text || []).length - 1];
    lastNodeFinalLine = stripHtml(typeof lastSeg === 'string' ? lastSeg : lastSeg && lastSeg.content || '');

    // 用轻量化 MutationObserver 监听打字完成与选项出现，彻底避免打字中途截断文本
    mountReadingObserver(box, flow, night, ns);
  }
  var readObserver = null;
  var readDecTimer = 0;
  var readWaitPoll = 0;
  function needsParagraphDec() {
    return get('panguSpacing') || get('speakerTint') || get('copyParagraph') || get('paraIndex');
  }
  function needsChoiceDec() {
    return get('choiceNumbers') || get('choicePreviewHint') || get('choiceVisitedMark') || get('choiceUnseenGlow') || get('endingProximity');
  }
  function mountReadingObserver(box, flow, night, ns) {
    if (readObserver) {
      try {
        readObserver.disconnect();
      } catch (e) {}
      readObserver = null;
    }
    clearTimeout(readDecTimer);
    readDecTimer = 0;
    clearInterval(readWaitPoll);
    readWaitPoll = 0;
    var doPara = needsParagraphDec();
    var doChoice = needsChoiceDec();
    var doFloat = get('backToTopPill') || get('scrollToChoices');
    if (!doPara && !doChoice && !doFloat) return;
    var done = false;
    function runPass() {
      if (done) return;
      var tp = gTyper();
      if (tp && tp.active) return;
      done = true;
      clearInterval(readWaitPoll);
      readWaitPoll = 0;
      if (doPara) decorateParagraphs(flow);
      if (doChoice) decorateChoices(night, ns);
      if (doFloat) syncFloatingNav();
    }
    readDecTimer = setTimeout(function () {
      runPass();
      if (!done) {
        var tries = 0;
        readWaitPoll = setInterval(function () {
          tries++;
          runPass();
          if (done || tries > 80) {
            clearInterval(readWaitPoll);
            readWaitPoll = 0;
          }
        }, 350);
      }
    }, 220);
  }
  function decorateParagraphs(flow) {
    if (!flow) return;
    var ps = flow.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      p.setAttribute('data-ngat-pidx', ('0' + (i + 1)).slice(-2));
      if (get('panguSpacing') && !p.getAttribute('data-ngat-pangu')) {
        p.setAttribute('data-ngat-pangu', '1');
        var cn = p.childNodes;
        for (var j = 0; j < cn.length; j++) {
          if (cn[j].nodeType === 3 && cn[j].nodeValue) {
            cn[j].nodeValue = cn[j].nodeValue.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2').replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2');
          }
        }
      }
      // 对话引号微色（优先作用于纯文本节点；若打字机拆字导致无完整文本节点，则对对话段柔和着色）
      if (get('speakerTint') && !p.getAttribute('data-ngat-quote')) {
        p.setAttribute('data-ngat-quote', '1');
        var wrappedQuote = false;
        var nodes = Array.prototype.slice.call(p.childNodes);
        nodes.forEach(function (nd) {
          if (nd.nodeType === 3 && nd.nodeValue && /[「“]/.test(nd.nodeValue)) {
            var frag = doc.createDocumentFragment();
            var parts = nd.nodeValue.split(/(「[^」]+」|“[^”]+”)/g);
            parts.forEach(function (seg) {
              if (!seg) return;
              if (/^(「|“)/.test(seg)) {
                var sp = doc.createElement('span');
                sp.className = 'ngat-quote-span';
                sp.textContent = seg;
                frag.appendChild(sp);
                wrappedQuote = true;
              } else {
                frag.appendChild(doc.createTextNode(seg));
              }
            });
            if (nd.parentNode) nd.parentNode.replaceChild(frag, nd);
          }
        });
        if (!wrappedQuote && /[「“][^」”]{2,}[」”]/.test(p.textContent || '')) {
          p.classList.add('ngat-dialogue-line');
        }
      }
      if (get('copyParagraph')) {
        var existingCb = p.querySelector('.ngat-copy-btn');
        // 读取去掉复制按钮自身文字后的完整正文
        var cloneP = p.cloneNode(true);
        var btnInClone = cloneP.querySelector('.ngat-copy-btn');
        if (btnInClone) btnInClone.remove();
        var txt = stripHtml(cloneP.textContent || '');
        if (txt.length >= 4) {
          if (existingCb) {
            existingCb.setAttribute('data-ngat-copy', txt);
          } else {
            var cb = doc.createElement('button');
            cb.type = 'button';
            cb.className = 'ngat-copy-btn';
            cb.textContent = L('复制', 'Copy');
            cb.setAttribute('data-ngat-copy', txt);
            p.appendChild(cb);
          }
        }
      }
    }
  }
  function decorateChoices(night, ns) {
    var btns = doc.querySelectorAll('.choices .choice');
    if (!btns.length) return;
    var visited = ns && ns.visited || {};
    var node = night && night.nodes && night.nodes[ns.node];
    var choicesData = node && node.choices || [];
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.getAttribute('data-ngat-dec') === '1') continue;
      b.setAttribute('data-ngat-dec', '1');
      var to = b.getAttribute('data-to') || '';
      var idx = parseInt(b.getAttribute('data-idx') || String(i), 10);
      var cObj = choicesData[idx] || {};
      if (get('choiceNumbers') && !b.classList.contains('locked') && i < 9) {
        var kc = doc.createElement('span');
        kc.className = 'ngat-keycap';
        kc.textContent = String(i + 1);
        b.insertBefore(kc, b.firstChild);
      }
      if (b.classList.contains('locked') && get('choicePreviewHint') && Array.isArray(cObj.require)) {
        var have = ns && ns.clues || [];
        var miss = cObj.require.filter(function (k) {
          return have.indexOf(k) < 0;
        }).length;
        if (miss > 0) {
          var mt = doc.createElement('span');
          mt.className = 'ngat-branch-tag is-seen';
          mt.textContent = L('缺 ' + miss + ' 线索', miss + ' clue' + (miss > 1 ? 's' : '') + ' left');
          b.appendChild(mt);
        }
      } else if (to) {
        var tgtNode = night && night.nodes && night.nodes[to];
        if (tgtNode && tgtNode.ending) {
          b.setAttribute('data-ngat-ending-choice', '1');
          if (get('endingProximity')) {
            var et = doc.createElement('span');
            et.className = 'ngat-branch-tag is-end';
            et.textContent = L('终章', 'Ending');
            b.appendChild(et);
          }
        } else if (visited[to] && get('choiceVisitedMark')) {
          var st = doc.createElement('span');
          st.className = 'ngat-branch-tag is-seen';
          st.textContent = L('已走过', 'Visited');
          b.appendChild(st);
        } else if (!visited[to] && get('choiceUnseenGlow')) {
          var nt = doc.createElement('span');
          nt.className = 'ngat-branch-tag is-new';
          nt.textContent = L('新路', 'Unseen');
          b.appendChild(nt);
        }
      }
    }
  }
  function enhanceEndingView() {
    if (get('endingChord')) playTone([261.63, 329.63, 392.0, 523.25], 1.4, 0.022);
    var host = doc.querySelector('.ending-screen') || doc.querySelector('.ending-card') || doc.querySelector('.ending');
    if (!host) return;
    if (get('constellationStamp') && !host.querySelector('.ngat-ending-stamp')) {
      var night = typeof global.currentNightCfg === 'function' ? global.currentNightCfg() : null;
      var ns = typeof global.currentNightState === 'function' ? global.currentNightState() : null;
      var node = night && ns && night.nodes && night.nodes[ns.node];
      var mem = node && node.ending && gCfg() && (gCfg().memories || []).find(function (m) {
        return m.id === node.ending;
      });
      var stamp = doc.createElement('div');
      stamp.className = 'ngat-ending-stamp';
      stamp.innerHTML = '<span>✦</span><span>' + esc(mem && mem.symbol || '☾') + ' ' + esc(mem && mem.name || L('终章', 'Finale')) + ' · ' + new Date().toISOString().slice(0, 10) + '</span>';
      host.appendChild(stamp);
    }
  }
  function showMilestone(text) {
    var old = doc.querySelector('.ngat-milestone');
    if (old && old.remove) old.remove();
    var d = doc.createElement('div');
    d.className = 'ngat-milestone';
    d.textContent = text;
    doc.body.appendChild(d);
    setTimeout(function () {
      if (d && d.remove) d.remove();
    }, 3400);
  }

  /* =========================================================
     9 · 实用工具：金句书签 PNG 导出 / Markdown 全手记导出 / 许愿灯 / JSON 备份
     ========================================================= */
  function exportQuoteCard(customText) {
    try {
      var line = customText;
      if (!line) {
        var qs = gS() && Array.isArray(gS().quotes) && gS().quotes || [];
        line = qs.length ? stripHtml(qs[qs.length - 1].text || qs[qs.length - 1]) : lastNodeFinalLine;
      }
      if (!line) line = L('有些爱只能记住。', 'Some love can only be remembered.');
      var title = gCfg() && gCfg().meta && gCfg().meta.title || L('夜莺', 'Nightingale');
      var c = doc.createElement('canvas');
      c.width = 960;
      c.height = 540;
      var g = c.getContext('2d');
      var grad = g.createLinearGradient(0, 0, 960, 540);
      grad.addColorStop(0, '#0c131d');
      grad.addColorStop(1, '#1a2330');
      g.fillStyle = grad;
      g.fillRect(0, 0, 960, 540);
      g.strokeStyle = 'rgba(232,201,154,.38)';
      g.lineWidth = 2;
      g.strokeRect(34, 34, 892, 472);
      g.fillStyle = '#e8c99a';
      g.font = '20px Georgia, serif';
      g.fillText('✦  NIGHTINGALE  ·  ' + title, 72, 92);
      g.fillStyle = '#f2ece1';
      g.font = '28px "Noto Serif SC", Georgia, serif';
      var words = line.split('');
      var y = 210,
        cur = '';
      for (var i = 0; i < words.length; i++) {
        if (g.measureText(cur + words[i]).width > 790) {
          g.fillText(cur, 72, y);
          cur = words[i];
          y += 48;
          if (y > 410) break;
        } else cur += words[i];
      }
      if (cur && y <= 420) g.fillText(cur, 72, y);
      g.fillStyle = 'rgba(180,194,210,.72)';
      g.font = '16px sans-serif';
      g.fillText(moonPhase().icon + '  ' + new Date().toISOString().slice(0, 10) + '  ·  Nocturne Atelier', 72, 470);
      var url = c.toDataURL('image/png');
      var a = doc.createElement('a');
      a.href = url;
      a.download = 'nightingale-bookmark.png';
      doc.body.appendChild(a);
      a.click();
      a.remove();
      toast(L('金句书签 PNG 已导出', 'Bookmark PNG exported'));
      return true;
    } catch (e) {
      return false;
    }
  }
  function exportMarkdown() {
    try {
      var out = ['# ' + L('夜莺 · 阅读手记', 'Nightingale · Reading Archive'), ''];
      out.push('- ' + L('导出日期：', 'Exported: ') + new Date().toISOString().slice(0, 10));
      out.push('- ' + L('相伴天数：', 'Days since first met: ') + daysSinceFirstMet());
      out.push('- ' + L('连续夜读：', 'Nightly streak: ') + computeStreak());
      out.push('');
      out.push('## ' + L('每夜随笔', 'Night Journals'));
      var noteKeys = Object.keys(store.notes || {});
      if (!noteKeys.length) out.push('_' + L('暂无随笔', 'No journal entries yet') + '_');
      noteKeys.forEach(function (k) {
        if (store.notes[k]) out.push('- **' + k + '**: ' + store.notes[k]);
      });
      out.push('', '## ' + L('许愿灯笺', 'Released Wish Lanterns'));
      (store.wishes || []).forEach(function (w) {
        out.push('- [' + (w.at || '').slice(0, 10) + '] ' + w.text);
      });
      out.push('', '## ' + L('摘句收藏', 'Captured Quotes'));
      (gS() && gS().quotes || []).forEach(function (q) {
        out.push('> ' + stripHtml(typeof q === 'string' ? q : q && q.text || ''));
      });
      var blob = new Blob([out.join('\n')], {
        type: 'text/markdown;charset=utf-8'
      });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = 'nightingale-archive.md';
      doc.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (e) {}
      }, 4000);
      toast(L('Markdown 手记已导出', 'Markdown archive exported'));
      return true;
    } catch (e) {
      return false;
    }
  }
  function releaseLantern(text) {
    var clean = stripHtml(text || '').slice(0, 48);
    if (!clean) clean = L('愿今夜温柔。', 'May tonight be gentle.');
    if (!Array.isArray(store.wishes)) store.wishes = [];
    store.wishes.unshift({
      text: clean,
      at: new Date().toISOString()
    });
    if (store.wishes.length > 40) store.wishes = store.wishes.slice(0, 40);
    saveStore();
    var el = doc.createElement('div');
    el.className = 'ngat-wish-lantern';
    el.style.left = (15 + Math.random() * 62).toFixed(1) + '%';
    el.textContent = clean;
    doc.body.appendChild(el);
    playTone([392, 523.25, 659.25], 0.9, 0.02);
    setTimeout(function () {
      if (el && el.remove) el.remove();
    }, 12500);
    toast(L('许愿灯已升空', 'Your wish lantern is rising'));
    return clean;
  }
  function exportSnapshot() {
    var payload = JSON.stringify({
      version: '14.0.0',
      prefs: prefs,
      store: store
    }, null, 2);
    try {
      var blob = new Blob([payload], {
        type: 'application/json;charset=utf-8'
      });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = 'nightingale-atelier-backup.json';
      doc.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (e) {}
      }, 4000);
      toast(L('工坊配置备份已导出', 'Atelier snapshot exported'));
    } catch (e) {}
    return payload;
  }
  function importSnapshot(jsonStr) {
    try {
      var parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') return false;
      if (parsed.prefs && typeof parsed.prefs === 'object') {
        prefs = parsed.prefs;
        writeJSON(PREF_KEY, prefs);
      }
      if (parsed.store && typeof parsed.store === 'object') {
        store = Object.assign(store, parsed.store);
        saveStore();
      }
      applyAll();
      toast(L('工坊配置已恢复', 'Atelier snapshot restored'));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* =========================================================
     10 · 全故事星图数据（自动扫 stories.list.js + 主故事）
     ========================================================= */
  var STORY_TAGS = {
    'nightingale.config.js': ['rain', 'quiet'],
    'memory/story1.js': ['quiet', 'city'],
    'memory/story2.js': ['rain', 'city'],
    'memory/story3.js': ['city', 'quiet'],
    'memory/story4.js': ['mystery', 'quiet'],
    'memory/story5.js': ['quiet', 'mystery'],
    'memory/story6.js': ['city', 'quiet'],
    'memory/story7.js': ['sea', 'quiet'],
    'memory/story8.js': ['city', 'mystery'],
    'memory/story9.js': ['snow', 'quiet'],
    'memory/story10.js': ['city', 'mystery'],
    'memory/story11.js': ['sea', 'rain'],
    'archive/stoy1.js': ['mystery', 'quiet'],
    'archive/stoy2.js': ['city', 'mystery'],
    'archive/stoy3.js': ['quiet', 'city'],
    'archive/stoy4.js': ['mystery', 'sea'],
    'archive/stoy5.js': ['quiet', 'rain'],
    'archive/stoy6.js': ['scifi', 'quiet'],
    'archive/stoy7.js': ['rain', 'quiet'],
    'archive/stoy8.js': ['mystery', 'city'],
    'archive/stoy9.js': ['rain', 'city']
  };
  function readSlotProgress(key) {
    try {
      var clean = String(key || '').replace(/^\.\//, '');
      var cfg = clean === 'nightingale.config.js' ? global.NIGHTINGALE_CONFIG : global.NIGHTINGALE_STORIES && (global.NIGHTINGALE_STORIES['./' + clean] || global.NIGHTINGALE_STORIES[clean]);
      var total = cfg && Array.isArray(cfg.memories) ? cfg.memories.length : 0;
      var slots = (typeof SAVE_SLOTS !== 'undefined' ? SAVE_SLOTS : []).concat(typeof STORY_SLOTS !== 'undefined' ? STORY_SLOTS : []);
      var slot = slots.find(function (s) {
        return String(s.storyFile || s.entryFile || '').replace(/^\.\//, '') === clean;
      });
      if (!slot) return {
        seen: false,
        endings: 0,
        total: total,
        slotId: ''
      };
      var raw = global.localStorage.getItem('nightingale.save.' + slot.id);
      if (!raw) return {
        seen: false,
        endings: 0,
        total: total,
        slotId: slot.id
      };
      var st = JSON.parse(raw);
      var endings = Array.isArray(st && st.seenMemories) ? st.seenMemories.length : 0;
      var nights = st && st.nights || {};
      var seen = endings > 0 || Object.keys(nights).some(function (k) {
        var n = nights[k];
        return n && (n.visited && Object.keys(n.visited).length > 1 || n.clues && n.clues.length > 0 || n.readCount > 0);
      });
      return {
        seen: seen,
        endings: endings,
        total: total,
        slotId: slot.id
      };
    } catch (e) {
      return {
        seen: false,
        endings: 0,
        total: 0,
        slotId: ''
      };
    }
  }
  function jumpToStory(file) {
    try {
      var clean = String(file || '').replace(/^\.\//, '');
      var slots = (typeof SAVE_SLOTS !== 'undefined' ? SAVE_SLOTS : []).concat(typeof STORY_SLOTS !== 'undefined' ? STORY_SLOTS : []);
      var slot = slots.find(function (s) {
        return String(s.storyFile || s.entryFile || '').replace(/^\.\//, '') === clean;
      });
      if (!slot || typeof global.switchSlot !== 'function') return false;
      closePanel();
      if (typeof global.closePanel === 'function' && gPanel()) {
        try {
          global.closePanel();
        } catch (e) {}
      }
      global.switchSlot(slot.id);
      toast(L('正在前往 · ', 'Opening · ') + (isEn() ? slot.nameEn || slot.name : slot.name));
      return true;
    } catch (e) {
      return false;
    }
  }
  function collectAtlas() {
    var list = [{
      key: 'nightingale.config.js',
      name: global.NIGHTINGALE_CONFIG && global.NIGHTINGALE_CONFIG.meta && global.NIGHTINGALE_CONFIG.meta.title || '夜莺',
      nameEn: 'Nightingale',
      group: 'main',
      tags: STORY_TAGS['nightingale.config.js']
    }];
    var nl = global.NIGHTINGALE_LIST && global.NIGHTINGALE_LIST.groups;
    if (nl) {
      ['memory', 'archive'].forEach(function (g) {
        (nl[g] && nl[g].files || []).forEach(function (f) {
          var k = g + '/' + f.file;
          list.push({
            key: k,
            name: f.name,
            nameEn: f.nameEn || f.name,
            group: g,
            tags: STORY_TAGS[k] || ['quiet']
          });
        });
      });
    }
    return list;
  }
  function pickRecommendation() {
    var atlas = collectAtlas();
    var h = new Date().getHours();
    var idx = (h + new Date().getDate()) % atlas.length;
    return atlas[idx] || atlas[0];
  }

  /* =========================================================
     11 · 夜莺工坊面板（6 页签：100 功能 / 120 动画 / 声景助眠 / 故事星图 / 手记许愿 / 备份）
     ========================================================= */
  var currentTab = 'atlas';
  var currentCat = 'narrative';
  var searchQuery = '';
  var atlasFilter = 'all';
  var atlasSort = 'default';
  var drawnWhisper = '';
  function renderFeaturesTab() {
    var q = (searchQuery || '').trim().toLowerCase();
    var list = FEATURES.filter(function (f) {
      if (currentCat !== 'all' && f[3] !== currentCat) return false;
      if (!q) return true;
      return (f[1] + ' ' + f[2] + ' ' + f[5] + ' ' + f[6] + ' ' + f[0]).toLowerCase().indexOf(q) >= 0;
    });
    var onTotal = FEATURES.filter(function (f) {
      return get(f[0]);
    }).length;
    var html = '<div class="ngat-toolbar">' + '<input class="ngat-search" id="ngatSearch" type="search" value="' + esc(searchQuery) + '" placeholder="' + L('按关键词筛选 100 项附加功能…', 'Filter 100 optional features…') + '">' + '<span class="ngat-sub">' + L('共 ' + FEATURES.length + ' 项可选增强 · 已开 ', FEATURES.length + ' optional features · ') + '<b>' + onTotal + '</b></span>' + '<button type="button" class="ngat-btn" data-ngat-bulk="reset">' + L('恢复纯净默认', 'Reset Pure Defaults') + '</button>' + '</div>';
    html += '<div class="ngat-cat-pills">' + CATS.map(function (c) {
      return '<button type="button" class="ngat-chip' + (currentCat === c[0] ? ' on' : '') + '" data-ngat-cat="' + c[0] + '">' + L(c[1], c[2]) + '</button>';
    }).join('') + '</div>';
    html += '<div class="ngat-grid">' + list.map(function (f) {
      var on = get(f[0]);
      return '<button type="button" class="ngat-card' + (on ? ' on' : '') + '" data-ngat-toggle="' + f[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + '<span><b class="ngat-card-title">' + esc(L(f[1], f[2])) + '</b>' + '<span class="ngat-card-desc">' + esc(L(f[5], f[6])) + '</span></span>' + '<em class="ngat-switch">' + (on ? L('开', 'On') : L('关', 'Off')) + '</em></button>';
    }).join('') + '</div>';
    return html;
  }
  function renderAnimsTab() {
    return '<div class="ngat-section-box">' + '<h4>' + L('120 项动效微光预览', '120 Motion Study Previews') + '</h4>' + '<p class="ngat-sub" style="margin:0 0 10px">' + L('全部 120 项基于合成层属性的轻盈动效均已完整保留，点击任意一项可在下方实时预览。', 'All 120 compositor-friendly animations preserved. Click any item to preview below.') + '</p>' + '<div id="ngatAnimStage" style="padding:16px;border:1px dashed var(--ngat-line);border-radius:8px;text-align:center;color:var(--ngat-accent);letter-spacing:.14em;margin-bottom:12px">' + L('✦ 点击下方任意动效预览效果', '✦ Click any animation below to preview') + '</div>' + '<div class="ngat-anim-grid">' + ANIMATIONS.map(function (a) {
      return '<button type="button" class="ngat-anim-item" data-ngat-preview="' + a[1] + '"><span>' + esc(L(a[2], a[3])) + '</span><code>#' + a[0] + '</code></button>';
    }).join('') + '</div></div>';
  }
  function renderAudioTab() {
    var beds = [['ambientRainBed', L('微雨白噪', 'Gentle Rain'), '🌧'], ['ambientWindBed', L('夜风低鸣', 'Midnight Wind'), '🌬'], ['ambientFireplace', L('炉火轻噼', 'Warm Hearth'), '🔥'], ['ambientOceanTide', L('远海潮声', 'Ocean Tide'), '🌊']];
    return '<div class="ngat-section-box"><h4>' + L('纯本地合成声景（可自由叠加）', 'Procedural Offline Soundscapes (Mixable)') + '</h4>' + '<div class="ngat-btn-row">' + beds.map(function (b) {
      var on = get(b[0]);
      return '<button type="button" class="ngat-btn" data-ngat-toggle="' + b[0] + '" style="' + (on ? 'border-color:var(--ngat-accent);background:rgba(232,201,154,.24)' : '') + '">' + b[2] + ' ' + b[1] + ' · ' + (on ? L('开', 'On') : L('关', 'Off')) + '</button>';
    }).join('') + '</div></div>' + '<div class="ngat-section-box"><h4>' + L('伴眠定时渐隐', 'Sleep Fade Timer') + '</h4>' + '<p class="ngat-sub" style="margin:0 0 8px">' + (sleepMinutes ? L('当前定时：' + sleepMinutes + ' 分钟', 'Active timer: ' + sleepMinutes + ' min') : L('未开启伴眠定时', 'Sleep timer inactive')) + '</p>' + '<div class="ngat-btn-row">' + '<button type="button" class="ngat-btn" data-ngat-sleep="15">15 min</button>' + '<button type="button" class="ngat-btn" data-ngat-sleep="30">30 min</button>' + '<button type="button" class="ngat-btn" data-ngat-sleep="45">45 min</button>' + '<button type="button" class="ngat-btn" data-ngat-sleep="0">' + L('取消定时', 'Cancel') + '</button>' + '</div></div>';
  }
  function renderAtlasTab() {
    var atlas = collectAtlas().map(function (s) {
      var p = readSlotProgress(s.key);
      s.seen = p.seen || !!(store.crumbs && store.crumbs[s.key] && store.crumbs[s.key].length);
      s.endings = p.endings;
      s.totalEndings = p.total;
      return s;
    });
    var rec = pickRecommendation();
    var tags = [['all', '全部', 'All'], ['quiet', '静谧', 'Quiet'], ['rain', '雨夜', 'Rain'], ['sea', '海潮', 'Sea'], ['snow', '雪夜', 'Snow'], ['city', '城市', 'City'], ['mystery', '悬疑', 'Mystery'], ['scifi', '科幻', 'Sci-Fi']];
    var filtered = atlas.filter(function (s) {
      return atlasFilter === 'all' || s.tags.indexOf(atlasFilter) >= 0;
    });
    if (get('endingGallerySort')) {
      if (atlasSort === 'unread') filtered.sort(function (a, b) {
        return (a.seen ? 1 : 0) - (b.seen ? 1 : 0);
      });else if (atlasSort === 'progress') filtered.sort(function (a, b) {
        return b.endings - a.endings;
      });
    }
    var enCount = atlas.filter(function (s) {
      return s.key === 'nightingale.config.js' || global.NG_LOCALE_STORIES && global.NG_LOCALE_STORIES['en-US'] && global.NG_LOCALE_STORIES['en-US'][s.key];
    }).length;
    var sumGot = atlas.reduce(function (n, s) {
      return n + (s.endings || 0);
    }, 0);
    var sumAll = atlas.reduce(function (n, s) {
      return n + (s.totalEndings || 0);
    }, 0) || 1;
    var pct = Math.min(100, Math.round(sumGot / sumAll * 100));
    var globalBar = get('endingProgressBar') ? '<div class="ngat-global-prog"><span class="ngat-sub">' + L('全库结局收集：', 'Global endings: ') + '<b>' + sumGot + ' / ' + sumAll + '</b> (' + pct + '%)' + '</span><div class="ngat-global-track"><div class="ngat-global-fill" style="width:' + pct + '%"></div></div></div>' : '';
    var sortBar = get('endingGallerySort') ? '<div class="ngat-cat-pills">' + [['default', '默认顺序', 'Default'], ['unread', '未读优先', 'Unread First'], ['progress', '按结局进度', 'By Progress']].map(function (o) {
      return '<button type="button" class="ngat-chip' + (atlasSort === o[0] ? ' on' : '') + '" data-ngat-sort="' + o[0] + '">' + L(o[1], o[2]) + '</button>';
    }).join('') + '</div>' : '';
    return '<div class="ngat-section-box"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' + '<div><h4 style="margin-bottom:4px">' + L('今夜推荐 · ', 'Tonight’s Pick · ') + esc(L(rec.name, rec.nameEn)) + '</h4>' + '<p class="ngat-sub" style="margin:0">' + esc(hourGreeting()) + ' · ' + L('全库 ', 'Library ') + atlas.length + L(' 篇（双语 ', ' stories (Bilingual ') + enCount + '/' + atlas.length + '）</p></div>' + '<button type="button" class="ngat-btn" data-ngat-jump="' + esc(rec.key) + '">' + L('直接进入 →', 'Open Now →') + '</button></div>' + globalBar + '</div>' + '<div class="ngat-cat-pills">' + tags.map(function (t) {
      return '<button type="button" class="ngat-chip' + (atlasFilter === t[0] ? ' on' : '') + '" data-ngat-atlas="' + t[0] + '">' + L(t[1], t[2]) + '</button>';
    }).join('') + '</div>' + sortBar + '<div class="ngat-atlas-grid">' + filtered.map(function (s) {
      return '<button type="button" class="ngat-atlas-card" data-ngat-jump="' + esc(s.key) + '" title="' + L('点击直接切换至此故事', 'Click to jump straight into this story') + '">' + '<strong>' + (!s.seen && get('unseenStoryDot') ? '✦ ' : '') + esc(L(s.name, s.nameEn)) + '</strong>' + '<small>' + esc(s.nameEn) + ' · ' + esc(s.group) + '</small>' + '<div class="ngat-atlas-meta"><span>' + s.tags.map(function (t) {
        return '#' + t;
      }).join(' ') + '</span>' + '<span>' + s.endings + '/' + (s.totalEndings || '?') + ' ' + L('结局', 'END') + '</span></div></button>';
    }).join('') + '</div>';
  }
  function renderJournalTab() {
    var skey = currentStoryKey();
    var note = store.notes && store.notes[skey] || '';
    var mp = moonPhase();
    return '<div class="ngat-section-box"><h4>' + mp.icon + ' ' + L('夜莺相伴档案', 'Nightingale Companion Profile') + '</h4>' + '<p class="ngat-sub" style="margin:0">' + L('初遇至今第 ', 'Night #') + daysSinceFirstMet() + L(' 天 · 连续夜读 ', ' since we met · Streak ') + computeStreak() + L(' 天 · 已阅片段 ', 'd · Moments read ') + (store.totalNodesRead || 0) + '</p></div>' + '<div class="ngat-section-box"><h4>' + L('每夜一句话手记 · ', 'Night Journal · ') + esc(skey) + '</h4>' + '<textarea class="ngat-textarea" id="ngatNoteInput" placeholder="' + L('写下这一夜留在心里的半句话…', 'Write half a sentence this night left with you…') + '">' + esc(note) + '</textarea>' + '<div class="ngat-btn-row">' + '<button type="button" class="ngat-btn" data-ngat-act="save-note">' + L('保存随笔', 'Save Note') + '</button>' + '<button type="button" class="ngat-btn" data-ngat-act="quote-card">' + L('导出金句书签 PNG', 'Export Bookmark PNG') + '</button>' + '<button type="button" class="ngat-btn" data-ngat-act="export-md">' + L('导出 Markdown 手记', 'Export Markdown') + '</button>' + '</div></div>' + '<div class="ngat-section-box"><h4>' + L('放一盏许愿灯', 'Release a Wish Lantern') + '</h4>' + '<div class="ngat-toolbar" style="margin:0"><input class="ngat-search" id="ngatWishInput" maxlength="48" placeholder="' + L('写一句愿望或告别（48字内）…', 'Write a short wish or farewell…') + '">' + '<button type="button" class="ngat-btn" data-ngat-act="release-wish">' + L('点亮放飞', 'Release') + '</button></div>' + (store.wishes && store.wishes.length ? '<p class="ngat-sub" style="margin:8px 0 0">' + L('最近放飞：', 'Recent: ') + esc(store.wishes.slice(0, 3).map(function (w) {
      return '「' + w.text + '」';
    }).join(' ')) + '</p>' : '') + '</div>' + '<div class="ngat-section-box"><h4>' + L('随机夜语签', 'Night Whisper Slip') + '</h4>' + '<p style="margin:0 0 8px;color:#efe5d0">' + esc(drawnWhisper || L('点下方按钮抽一句今夜的回声。', 'Draw a whispered line for tonight.')) + '</p>' + '<button type="button" class="ngat-btn" data-ngat-act="draw-whisper">' + L('抽一支夜语签', 'Draw Whisper') + '</button></div>';
  }
  function renderBackupTab() {
    return '<div class="ngat-section-box"><h4>' + L('工坊配置导入 / 导出', 'Atelier Snapshot Backup & Restore') + '</h4>' + '<p class="ngat-sub" style="margin:0 0 10px">' + L('仅备份/恢复夜莺工坊偏好、每夜随笔与许愿灯，不影响原游戏存档。', 'Backs up or restores your Atelier settings, journals, and wishes without touching core game saves.') + '</p>' + '<div class="ngat-btn-row">' + '<button type="button" class="ngat-btn" data-ngat-act="export-json">' + L('导出配置 JSON', 'Export JSON') + '</button>' + '<button type="button" class="ngat-btn" data-ngat-act="import-json">' + L('从下方文本恢复', 'Restore from Text') + '</button>' + '</div>' + '<textarea class="ngat-textarea" id="ngatJsonBox" style="margin-top:10px" placeholder="{ &quot;version&quot;: &quot;16.0.0&quot;, ... }"></textarea></div>';
  }
  function buildModalHTML() {
    var tabs = [['atlas', L('故事星图', 'Story Atlas')], ['audio', L('声景伴眠', 'Soundscapes')], ['journal', L('手记许愿', 'Journal & Wishes')], ['features', L('附加微调', 'Optional Tweaks')], ['anims', L('动效预览', 'Motion Study')], ['backup', L('备份恢复', 'Backup')]];
    var body = currentTab === 'anims' ? renderAnimsTab() : currentTab === 'audio' ? renderAudioTab() : currentTab === 'atlas' ? renderAtlasTab() : currentTab === 'journal' ? renderJournalTab() : currentTab === 'backup' ? renderBackupTab() : renderFeaturesTab();
    return '<div class="ngat-modal" role="dialog" aria-modal="true" aria-label="' + L('夜莺工坊', 'Nocturne Atelier') + '">' + '<div class="ngat-head">' + '<h3>❖ ' + L('夜 莺 工 坊', 'Nocturne Atelier') + '</h3>' + '<span class="ngat-sub">' + L('星图 · 声景 · 手记 · 按需自选，默认不打扰阅读', 'Atlas · Soundscapes · Journal · Quiet by default') + '</span>' + '<button type="button" class="ngat-close" data-ngat-close>' + L('关 闭 ✕', 'Close ✕') + '</button>' + '</div>' + '<div class="ngat-tabs">' + tabs.map(function (t) {
      return '<button type="button" class="ngat-tab' + (currentTab === t[0] ? ' on' : '') + '" data-ngat-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>' + '<div class="ngat-body">' + body + '</div></div>';
  }
  function openPanel(tab) {
    if (tab) currentTab = tab;
    var host = doc.getElementById('ngatHost') || function () {
      var d = doc.createElement('div');
      d.id = 'ngatHost';
      doc.body.appendChild(d);
      return d;
    }();
    host.innerHTML = buildModalHTML();
    host.classList.add('on');
    try {
      if (typeof global.sfx === 'function') global.sfx('panelOpen');
    } catch (e) {}
  }
  function closePanel() {
    var host = doc.getElementById('ngatHost');
    if (host && host.classList.contains('on')) {
      host.innerHTML = '';
      host.classList.remove('on');
      try {
        if (typeof global.sfx === 'function') global.sfx('panelClose');
      } catch (e) {}
    }
  }

  /* =========================================================
     12 · 交互事件：点击 / 快捷键 1-9 / 双击快进 / 长按摘句 / 烛光 / FPS 护航
     ========================================================= */
  function syncFloatingNav() {
    if (!get('backToTopPill') && !get('scrollToChoices')) return;
    var up = doc.querySelector('[data-ngat-float="up"]');
    var down = doc.querySelector('[data-ngat-float="down"]');
    if (!up || !down) return;
    var inGame = gView() === 'game';
    var tb = doc.querySelector('.text-box');
    var scrolled = tb ? tb.scrollTop > 160 : global.scrollY > 180;
    up.classList.toggle('show', inGame && get('backToTopPill') && scrolled);
    var ch = doc.querySelector('.choices');
    var belowFold = false;
    if (ch && inGame && get('scrollToChoices')) {
      var rect = ch.getBoundingClientRect();
      belowFold = rect.top > global.innerHeight - 40;
    }
    down.classList.toggle('show', belowFold);
  }
  function toggleBilingualBox() {
    var box = doc.querySelector('.text-box');
    if (!box) return;
    var existing = box.querySelector('.ngat-bilingual-box');
    if (existing) {
      existing.remove();
      bilingualOpen = false;
      return;
    }
    var data = getPairedNodeText();
    var div = doc.createElement('div');
    div.className = 'ngat-bilingual-box';
    if (!data) {
      div.innerHTML = '<div class="ngat-bilingual-head"><span>' + L('双语对照', 'Bilingual Peek') + '</span></div><p>' + L('本节点暂无对照译文。', 'No paired translation for this node.') + '</p>';
    } else {
      div.innerHTML = '<div class="ngat-bilingual-head"><span>✦ ' + esc(data.lang) + '</span><span>' + L('再点按钮收起', 'Click button again to hide') + '</span></div>' + data.lines.map(function (l) {
        return '<p>' + esc(l) + '</p>';
      }).join('');
    }
    var flow = box.querySelector('.text-flow');
    box.insertBefore(div, flow || box.firstChild);
    bilingualOpen = true;
  }
  function onClick(e) {
    var host = doc.getElementById('ngatHost');
    if (host && host.classList.contains('on') && e.target === host) {
      e.stopPropagation();
      closePanel();
      return;
    }
    var closeBtn = e.target.closest && e.target.closest('[data-ngat-close]');
    if (closeBtn) {
      e.preventDefault();
      e.stopPropagation();
      closePanel();
      return;
    }
    var openBtn = e.target.closest && e.target.closest('[data-act="ngat-open"]');
    if (openBtn) {
      e.preventDefault();
      e.stopPropagation();
      openPanel();
      return;
    }
    var tabBtn = e.target.closest && e.target.closest('[data-ngat-tab]');
    if (tabBtn) {
      e.stopPropagation();
      currentTab = tabBtn.getAttribute('data-ngat-tab');
      openPanel(currentTab);
      return;
    }
    var catBtn = e.target.closest && e.target.closest('[data-ngat-cat]');
    if (catBtn) {
      e.stopPropagation();
      currentCat = catBtn.getAttribute('data-ngat-cat');
      openPanel('features');
      return;
    }
    var atlasBtn = e.target.closest && e.target.closest('[data-ngat-atlas]');
    if (atlasBtn) {
      e.stopPropagation();
      atlasFilter = atlasBtn.getAttribute('data-ngat-atlas');
      openPanel('atlas');
      return;
    }
    var sortBtn = e.target.closest && e.target.closest('[data-ngat-sort]');
    if (sortBtn) {
      e.stopPropagation();
      atlasSort = sortBtn.getAttribute('data-ngat-sort');
      openPanel('atlas');
      return;
    }
    var jumpBtn = e.target.closest && e.target.closest('[data-ngat-jump]');
    if (jumpBtn && get('atlasQuickJump')) {
      e.preventDefault();
      e.stopPropagation();
      jumpToStory(jumpBtn.getAttribute('data-ngat-jump'));
      return;
    }
    var togBtn = e.target.closest && e.target.closest('[data-ngat-toggle]');
    if (togBtn) {
      e.stopPropagation();
      var id = togBtn.getAttribute('data-ngat-toggle');
      toggle(id);
      if (host && host.classList.contains('on')) openPanel(currentTab);
      return;
    }
    var bulkBtn = e.target.closest && e.target.closest('[data-ngat-bulk]');
    if (bulkBtn) {
      e.stopPropagation();
      prefs = {};
      writeJSON(PREF_KEY, prefs);
      applyAll();
      openPanel('features');
      toast(L('工坊偏好已恢复默认', 'Atelier defaults restored'));
      return;
    }
    var prevBtn = e.target.closest && e.target.closest('[data-ngat-preview]');
    if (prevBtn) {
      e.stopPropagation();
      var anim = prevBtn.getAttribute('data-ngat-preview');
      var stage = doc.getElementById('ngatAnimStage');
      if (stage) {
        stage.style.animation = 'none';
        void stage.offsetWidth;
        stage.textContent = '✦ ' + anim;
        stage.style.animation = anim + ' 1.1s var(--ngat-ease) both';
      }
      return;
    }
    var sleepBtn = e.target.closest && e.target.closest('[data-ngat-sleep]');
    if (sleepBtn) {
      e.stopPropagation();
      setSleepTimer(parseInt(sleepBtn.getAttribute('data-ngat-sleep'), 10) || 0);
      openPanel('audio');
      return;
    }
    function safeCopyText(t) {
      if (!t) return;
      try {
        if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
          var p = global.navigator.clipboard.writeText(t);
          if (p && typeof p.catch === 'function') p.catch(function () {});
          return;
        }
      } catch (err) {}
      try {
        var ta = doc.createElement('textarea');
        ta.value = t;
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px';
        doc.body.appendChild(ta);
        ta.select();
        doc.execCommand('copy');
        doc.body.removeChild(ta);
      } catch (err2) {}
    }
    var copyBtn = e.target.closest && e.target.closest('[data-ngat-copy]');
    if (copyBtn) {
      e.stopPropagation();
      e.preventDefault();
      var str = copyBtn.getAttribute('data-ngat-copy') || '';
      safeCopyText(str);
      toast(L('已复制这一句', 'Sentence copied'));
      return;
    }

    // 点高亮句快捷收进剪贴板/摘句
    var hlEl = e.target.closest && e.target.closest('.text-flow .hl');
    if (hlEl && get('quoteAutoCollectHl') && gView() === 'game') {
      var htxt = stripHtml(hlEl.textContent || '');
      if (htxt.length >= 2) {
        hlEl.classList.remove('ngat-hl-spark');
        void hlEl.offsetWidth;
        hlEl.classList.add('ngat-hl-spark');
        safeCopyText(htxt);
        try {
          if (global.NGQuotes && typeof global.NGQuotes.capture === 'function') global.NGQuotes.capture();
        } catch (err) {}
        toast(L('已收下高亮句', 'Highlighted line saved'));
      }
    }

    // 丝带书签浮签卡（查看 / 别住 / 直达）
    var ribAct = e.target.closest && e.target.closest('[data-ngat-rib]');
    if (ribAct) {
      e.stopPropagation();
      var ra = ribAct.getAttribute('data-ngat-rib');
      var pop = doc.getElementById('ngatRibPop');
      if (ra === 'pin') {
        var n0 = typeof global.currentNightCfg === 'function' ? global.currentNightCfg() : null;
        var s0 = typeof global.currentNightState === 'function' ? global.currentNightState() : null;
        if (n0 && s0) {
          store.bookmarks[currentStoryKey()] = currentStoryKey() + '|' + n0.id + '|' + s0.node;
          store.lastBookmarkStory = currentStoryKey();
          saveStore();
          var rb = doc.getElementById('ngatRibbon');
          if (rb) rb.classList.add('is-pinned');
          toast(L('丝带书签已别在当前段落', 'Silk bookmark pinned here'));
        }
      } else if (ra === 'jump' && store.lastBookmarkStory) {
        jumpToStory(store.lastBookmarkStory);
      } else if (ra === 'clear') {
        delete store.bookmarks[currentStoryKey()];
        saveStore();
        var rb2 = doc.getElementById('ngatRibbon');
        if (rb2) rb2.classList.remove('is-pinned');
        toast(L('已取下丝带书签', 'Silk bookmark cleared'));
      }
      if (pop && pop.remove) pop.remove();
      return;
    }
    var rib = e.target.closest && e.target.closest('#ngatRibbon');
    if (rib) {
      e.stopPropagation();
      var oldPop = doc.getElementById('ngatRibPop');
      if (oldPop) {
        oldPop.remove();
        return;
      }
      var sk = currentStoryKey();
      var curMark = store.bookmarks[sk] || '';
      var popEl = doc.createElement('div');
      popEl.id = 'ngatRibPop';
      popEl.className = 'ngat-ribbon-pop';
      popEl.innerHTML = '<h5>' + L('❖ 丝带书签', '❖ Silk Bookmark') + '</h5>' + '<p>' + (curMark ? esc(L('已别在：', 'Pinned: ') + curMark.split('|').slice(1).join(' · ')) : L('尚未在当前故事别住书签。', 'No bookmark pinned in this story yet.')) + '</p>' + '<div class="ngat-btn-row">' + (gView() === 'game' ? '<button type="button" class="ngat-btn" data-ngat-rib="pin">' + L('别在这里', 'Pin Here') + '</button>' : '') + (store.lastBookmarkStory && store.lastBookmarkStory !== sk ? '<button type="button" class="ngat-btn" data-ngat-rib="jump">' + L('回到上次书签', 'Go to Pinned') + '</button>' : '') + (curMark ? '<button type="button" class="ngat-btn" data-ngat-rib="clear">' + L('取下', 'Clear') + '</button>' : '') + '</div>';
      doc.body.appendChild(popEl);
      return;
    } else {
      var anyPop = doc.getElementById('ngatRibPop');
      if (anyPop && (!e.target.closest || !e.target.closest('#ngatRibPop'))) anyPop.remove();
    }
    var flBtn = e.target.closest && e.target.closest('[data-ngat-float]');
    if (flBtn) {
      e.stopPropagation();
      var dir = flBtn.getAttribute('data-ngat-float');
      var tb = doc.querySelector('.text-box');
      if (dir === 'up') {
        if (tb && tb.scrollTop > 0) tb.scrollTo({
          top: 0,
          behavior: 'smooth'
        });else global.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      } else {
        var ch = doc.querySelector('.choices');
        if (ch && ch.scrollIntoView) ch.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
      return;
    }
    var actBtn = e.target.closest && e.target.closest('[data-ngat-act]');
    if (actBtn) {
      e.stopPropagation();
      var act = actBtn.getAttribute('data-ngat-act');
      if (act === 'toggle-bar-extra') {
        var barEl = actBtn.closest('.ngat-hud-bar');
        if (barEl) {
          barEl.classList.toggle('is-expanded');
          actBtn.classList.toggle('on', barEl.classList.contains('is-expanded'));
        }
      } else if (act === 'bilingual') {
        toggleBilingualBox();
        actBtn.classList.toggle('on', bilingualOpen);
      } else if (act === 'clue-quick') {
        if (typeof global.togglePanel === 'function') global.togglePanel('clues');
      } else if (act === 'cycle-speed') {
        try {
          var order = ['instant', 'brisk', 'standard', 'immersive'];
          var cur = gS() && gS().settings && gS().settings.typingPreset || 'standard';
          var next = order[(order.indexOf(cur) + 1) % order.length];
          if (gS() && gS().settings) {
            gS().settings.typingPreset = next;
            if (typeof global.save === 'function') global.save();
          }
          toast(L('打字速度 · ', 'Typing · ') + next);
        } catch (err) {}
      } else if (act === 'cycle-theme') {
        try {
          if (gCfg() && gCfg().themes && typeof global.applyTheme === 'function') {
            var ids = Object.keys(gCfg().themes);
            var curT = gS() && gS().settings && gS().settings.themeId || ids[0];
            var nxt = ids[(ids.indexOf(curT) + 1) % ids.length];
            if (gS() && gS().settings) gS().settings.themeId = nxt;
            if (typeof global.save === 'function') global.save();
            global.applyTheme(gCfg().themes[nxt]);
            toast(L('主题 · ', 'Theme · ') + (gCfg().themes[nxt] && gCfg().themes[nxt].name || nxt));
          }
        } catch (err) {}
      } else if (act === 'fullscreen') {
        try {
          if (!doc.fullscreenElement && doc.documentElement.requestFullscreen) doc.documentElement.requestFullscreen();else if (doc.fullscreenElement && doc.exitFullscreen) doc.exitFullscreen();
        } catch (err) {}
      } else if (act === 'save-note') {
        var ta = doc.getElementById('ngatNoteInput');
        if (ta) {
          store.notes[currentStoryKey()] = ta.value.trim();
          saveStore();
          toast(L('每夜随笔已保存', 'Night journal saved'));
        }
      } else if (act === 'quote-card') {
        exportQuoteCard();
      } else if (act === 'export-md') {
        exportMarkdown();
      } else if (act === 'release-wish') {
        var wi = doc.getElementById('ngatWishInput');
        releaseLantern(wi ? wi.value : '');
        if (wi) wi.value = '';
        openPanel('journal');
      } else if (act === 'draw-whisper') {
        var pool = isEn() ? WHISPERS_EN : WHISPERS_ZH;
        drawnWhisper = pool[Math.floor(Math.random() * pool.length)];
        openPanel('journal');
      } else if (act === 'export-json') {
        var json = exportSnapshot();
        var jb = doc.getElementById('ngatJsonBox');
        if (jb) jb.value = json;
      } else if (act === 'import-json') {
        var jb2 = doc.getElementById('ngatJsonBox');
        if (jb2 && jb2.value.trim()) {
          if (!importSnapshot(jb2.value)) toast(L('JSON 格式无效', 'Invalid JSON snapshot'));
        }
      }
      return;
    }

    // 关键终局抉择防误触 + 选项微震动
    var choiceBtn = e.target.closest && e.target.closest('.choices .choice:not(.locked)');
    if (choiceBtn) {
      if (get('hapticPulseChoice') && global.navigator && typeof global.navigator.vibrate === 'function') {
        try {
          global.navigator.vibrate(12);
        } catch (err) {}
      }
      if (get('choiceConfirm') && choiceBtn.getAttribute('data-ngat-ending-choice') === '1' && armedConfirmChoice !== choiceBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (armedConfirmChoice) armedConfirmChoice.classList.remove('ngat-confirm-arm');
        armedConfirmChoice = choiceBtn;
        choiceBtn.classList.add('ngat-confirm-arm');
        toast(L('再点一次确认进入结局', 'Tap once more to enter this ending'));
        setTimeout(function () {
          if (armedConfirmChoice === choiceBtn) {
            choiceBtn.classList.remove('ngat-confirm-arm');
            armedConfirmChoice = null;
          }
        }, 3200);
        return;
      }
      armedConfirmChoice = null;
    }
  }
  function onInput(e) {
    if (e.target && e.target.id === 'ngatSearch') {
      searchQuery = e.target.value || '';
      var body = doc.querySelector('#ngatHost .ngat-body');
      if (body) {
        body.innerHTML = renderFeaturesTab();
        var inp = doc.getElementById('ngatSearch');
        if (inp) {
          inp.focus();
          try {
            inp.setSelectionRange(searchQuery.length, searchQuery.length);
          } catch (err) {}
        }
      }
    }
  }
  function onKeyDown(e) {
    if (global.NGOnboard && typeof global.NGOnboard.open === 'function' && global.NGOnboard.open()) return;
    var host = doc.getElementById('ngatHost');
    if (e.key === 'Escape' && host && host.classList.contains('on')) {
      e.preventDefault();
      e.stopPropagation();
      closePanel();
      return;
    }
    var ribPop = doc.getElementById('ngatRibPop');
    if (e.key === 'Escape' && ribPop) {
      ribPop.remove();
      return;
    }
    if (host && host.classList.contains('on')) return;
    var tag = e.target && e.target.tagName || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.target && e.target.isContentEditable) return;

    // 按键连点防误跳
    if (get('keyRepeatGuard') && e.repeat && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // B 键一键双语对照（正文视图且无面板时）
    if (get('bilingualShortcut') && get('bilingualPeek') && gView() === 'game' && !gPanel() && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      toggleBilingualBox();
      return;
    }

    // 选项数字快捷键 1–9（仅正文视图且无面板时生效）
    if (get('choiceNumbers') && gView() === 'game' && !gPanel() && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key || '')) {
      var idx = parseInt(e.key, 10) - 1;
      var list = doc.querySelectorAll('.choices .choice:not(.locked)');
      if (list[idx]) {
        e.preventDefault();
        list[idx].click();
      }
    }
  }

  /* 烛火跟随 + 羽光微迹（v15：rAF 节流 + 仅改 .ngat-candle 自身 GPU transform，避免根元素样式重算） */
  var lastTrailAt = 0;
  var candleRaf = 0,
    candleX = 0,
    candleY = 0,
    candleEl = null;
  function flushCandle() {
    candleRaf = 0;
    if (!candleEl || !candleEl.isConnected) candleEl = doc.querySelector('.ngat-candle');
    if (candleEl) {
      candleEl.style.transform = 'translate3d(' + candleX + 'px,' + candleY + 'px,0) translate(-50%,-50%)';
    }
  }
  function onPointerMove(e) {
    if (!get('candleGlow') && !get('featherCursorTrail')) return;
    if (e.pointerType === 'touch') return;
    var cl = doc.documentElement.classList;
    if (doc.hidden || cl.contains('ng-cover') || cl.contains('ng-stable') || cl.contains('ngat-fps-lite')) return;
    if (get('candleGlow')) {
      candleX = e.clientX;
      candleY = e.clientY;
      if (!candleRaf && global.requestAnimationFrame) {
        candleRaf = global.requestAnimationFrame(flushCandle);
      }
    }
    if (get('featherCursorTrail') && !cl.contains('no-motion')) {
      var now = Date.now();
      if (now - lastTrailAt > 110) {
        lastTrailAt = now;
        var dot = doc.createElement('i');
        dot.className = 'ngat-feather-dot';
        dot.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
        dot.style.left = '0';
        dot.style.top = '0';
        doc.body.appendChild(dot);
        setTimeout(function () {
          if (dot && dot.remove) dot.remove();
        }, 820);
      }
    }
  }

  /* 长按段落直接摘句 + 双击正文快进 */
  var holdTimer = null,
    holdX = 0,
    holdY = 0;
  function onPointerDown(e) {
    if (!get('longPressQuote')) return;
    var p = e.target.closest && e.target.closest('.text-flow p');
    if (!p) return;
    holdX = e.clientX || 0;
    holdY = e.clientY || 0;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(function () {
      var txt = stripHtml(p.textContent || '');
      if (txt.length >= 4 && global.NGQuotes && typeof global.NGQuotes.capture === 'function') {
        try {
          global.NGQuotes.capture();
        } catch (err) {}
      } else if (txt.length >= 4) {
        toast(L('已记下这一句', 'Quote noted'));
      }
    }, 520);
  }
  function onPointerMoveHold(e) {
    if (!holdTimer) return;
    if (Math.abs((e.clientX || 0) - holdX) > 10 || Math.abs((e.clientY || 0) - holdY) > 10) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  }
  function clearHold() {
    clearTimeout(holdTimer);
    holdTimer = null;
  }
  function onDblClick(e) {
    if (!get('doubleTapSkip')) return;
    if (!e.target.closest || !e.target.closest('.text-box')) return;
    if (gTyper() && gTyper().active) {
      gTyper().skip = true;
      try {
        if (typeof global.sfx === 'function') global.sfx('skip');
      } catch (err) {}
    }
  }

  /* 智能帧率护航（v16.1：每 15 秒仅采样 16 帧，彻底告别常驻 60fps 空转 rAF） */
  function startFpsGuard() {
    var lowStreak = 0,
      highStreak = 0,
      probing = false;
    function runProbe() {
      if (probing || doc.hidden || !global.requestAnimationFrame) return;
      var cl = doc.documentElement.classList;
      var stablePref = global.NGStable && global.NGStable.pref ? global.NGStable.pref() : 'auto';
      if (stablePref === 'off' || !get('perfGuardBanner')) {
        cl.remove('ngat-fps-lite');
        lowStreak = 0;
        highStreak = 0;
        return;
      }
      if (stablePref === 'on') {
        cl.add('ngat-fps-lite');
        return;
      }
      if (cl.contains('ng-cover') || cl.contains('ng-deck') || cl.contains('ng-stable')) return;
      probing = true;
      var frames = 0;
      var t0 = performance.now ? performance.now() : Date.now();
      function step(now) {
        if (doc.hidden || cl.contains('ng-cover') || cl.contains('ng-deck')) {
          probing = false;
          return;
        }
        frames++;
        if (frames < 16) {
          global.requestAnimationFrame(step);
          return;
        }
        probing = false;
        var dt = now - t0;
        if (dt <= 0) return;
        var fps = frames * 1000 / dt;
        if (fps < 28) {
          lowStreak++;
          highStreak = 0;
          if (lowStreak >= 2) cl.add('ngat-fps-lite');
        } else if (fps >= 48) {
          highStreak++;
          lowStreak = 0;
          if (highStreak >= 3) cl.remove('ngat-fps-lite');
        } else {
          lowStreak = 0;
          highStreak = 0;
        }
      }
      global.requestAnimationFrame(step);
    }
    setTimeout(runProbe, 4000);
    setInterval(runProbe, 15000);
  }

  /* 久别重逢轻问候（隔 > 6 小时归来轻声致意） */
  function checkGentleWake() {
    var now = Date.now();
    var prev = store.lastVisitAt || 0;
    store.lastVisitAt = now;
    saveStore();
    if (prev && get('gentleWakeToast') && now - prev > 6 * 3600000) {
      var hrs = Math.round((now - prev) / 3600000);
      setTimeout(function () {
        toast(L('灯替你留了 ' + hrs + ' 个小时，欢迎回来。', 'The lamp waited ' + hrs + ' hours for you. Welcome back.'));
      }, 2400);
    }
  }

  /* =========================================================
     13 · 挂载钩子与对外 API
     ========================================================= */
  function afterRender() {
    try {
      applyAll();
      if (gView() === 'title') enhanceTitleView();else if (gView() === 'game') enhanceGameView();else if (gView() === 'ending') enhanceEndingView();
    } catch (e) {}
  }
  function installHooks() {
    if (installHooks.done) return;
    installHooks.done = true;
    touchCalendar();
    checkGentleWake();
    try {
      var oldRender = global.render;
      if (typeof oldRender === 'function') {
        global.render = function () {
          var out = oldRender.apply(this, arguments);
          afterRender();
          return out;
        };
      }
    } catch (e) {}
    doc.addEventListener('click', onClick, true);
    doc.addEventListener('input', onInput, false);
    doc.addEventListener('keydown', onKeyDown, true);
    doc.addEventListener('pointermove', onPointerMove, {
      passive: true
    });
    doc.addEventListener('pointerdown', onPointerDown, {
      passive: true
    });
    doc.addEventListener('pointermove', onPointerMoveHold, {
      passive: true
    });
    doc.addEventListener('pointerup', clearHold, {
      passive: true
    });
    doc.addEventListener('pointercancel', clearHold, {
      passive: true
    });
    doc.addEventListener('dblclick', onDblClick, false);
    doc.addEventListener('mouseover', function (e) {
      if (!get('hoverHarmonic')) return;
      if (e.target.closest && e.target.closest('.choices .choice:not(.locked)')) playHoverHarmonic();
    }, {
      passive: true
    });
    global.addEventListener('scroll', syncFloatingNav, {
      passive: true
    });
    doc.addEventListener('visibilitychange', function () {
      if (get('muteOnBlur')) syncBeds();
    }, {
      passive: true
    });
    if (global.NGI18N && typeof global.NGI18N.onChange === 'function') {
      try {
        global.NGI18N.onChange(function () {
          enhanceTitleView();
          var host = doc.getElementById('ngatHost');
          if (host && host.classList.contains('on')) openPanel(currentTab);
        });
      } catch (e) {}
    }
    startFpsGuard();
  }
  global.NGAtelier = {
    version: '14.1.0',
    features: function features() {
      return FEATURES.map(function (f) {
        return {
          id: f[0],
          name: f[1],
          nameEn: f[2],
          cat: f[3],
          on: get(f[0]),
          desc: f[5],
          descEn: f[6]
        };
      });
    },
    animations: function animations() {
      return ANIMATIONS.map(function (a) {
        return {
          no: a[0],
          keyframe: a[1],
          name: a[2],
          nameEn: a[3]
        };
      });
    },
    count: function count() {
      return FEATURES.length;
    },
    animCount: function animCount() {
      return ANIMATIONS.length;
    },
    get: get,
    set: set,
    toggle: toggle,
    state: function state() {
      var o = {};
      FEATURES.forEach(function (f) {
        o[f[0]] = get(f[0]);
      });
      return o;
    },
    openPanel: openPanel,
    closePanel: closePanel,
    jumpToStory: jumpToStory,
    releaseLantern: releaseLantern,
    exportMarkdown: exportMarkdown,
    exportQuoteCard: exportQuoteCard,
    exportSnapshot: exportSnapshot,
    importSnapshot: importSnapshot,
    moonPhase: moonPhase,
    stats: function stats() {
      return {
        firstMet: store.firstMet,
        daysTogether: daysSinceFirstMet(),
        streak: computeStreak(),
        totalNodesRead: store.totalNodesRead || 0,
        wishes: (store.wishes || []).length
      };
    }
  };
  applyAll();
  installHooks();
  setTimeout(afterRender, 1000);
})(window);
