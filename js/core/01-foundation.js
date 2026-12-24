/* =========================================================
   夜莺 · 01-foundation.js
   常量 · 全局状态 · 工具 · 故事脚本加载 · 清单 · 槽位 · 迁移
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 1–1230 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */
/* =========================================================
   《夜莺》引擎 · 预制故事扫描版
   ========================================================= */

const SAVE_PREFIX      = 'nightingale.save.';
const CURRENT_SLOT_KEY = 'nightingale.currentSlot';
const NOTICE_SEEN_KEY  = 'nightingale.noticeSeen.v1';
const DEFAULT_STORY    = './nightingale.config.js';

/* =========================================================
   v4.6 · 运行时异常簿
   ---------------------------------------------------------
   诊断中心要能回答「刚才是不是有东西悄悄炸了」。
   这一段必须是全包最早执行的代码之一 —— 放晚一步，boot 阶段的
   异常就漏了（而那正是「进去以后就坏了」最常见的位置）。

   只留最近 40 条，字段固定，复制报告时按行拼出去。
   resource 类（脚本/图片 404）单独分型：它们的 e.message 是空的，
   不区分就会变成一屏「unknown」。
   ========================================================= */
window.NGErrors = window.NGErrors || [];
(function (){
  function push(rec){
    try {
      const a = window.NGErrors;
      a.push(rec);
      while (a.length > 40) a.shift();
    } catch (e){}
  }
  window.addEventListener('error', function (e){
    if (!e) return;
    const tgt = e.target;
    if (tgt && tgt !== window && tgt.tagName){
      push({
        type: 'resource', at: Date.now(),
        message: '资源没加载：' + String(tgt.tagName).toLowerCase() +
                 (tgt.src ? ' ' + String(tgt.src).split('/').pop()
                          : (tgt.href ? ' ' + String(tgt.href).split('/').pop() : '')),
        source: '', line: 0, col: 0, stack: ''
      });
      return;
    }
    push({
      type: 'error', at: Date.now(),
      message: String(e.message || (e.error && e.error.message) || 'unknown'),
      source: String(e.filename || '').split('/').pop(),
      line: e.lineno || 0, col: e.colno || 0,
      stack: String((e.error && e.error.stack) || '').slice(0, 400)
    });
  }, true);
  window.addEventListener('unhandledrejection', function (e){
    const r = e && e.reason;
    push({
      type: 'reject', at: Date.now(),
      message: String((r && (r.message || r)) || 'unknown'),
      source: '', line: 0, col: 0,
      stack: String((r && r.stack) || '').slice(0, 400)
    });
  });
})();

/* =========================================================
   v1.8 · 清单 / 扫描常量（唯一维护点，改这里即可）
   ========================================================= */
const LIST_VERSION = '1.9';                    // 清单版本（不等于此值时只记 info）
const LIST_FILE    = './stories.list.js';      // 清单位置：根目录，与入口同层
/* 目录约定：group = 面板分组，dir = 目录前缀，prefix = 文件名前缀（story1.js / stoy1.js） */
const SCAN_DIRS = [
  { group: 'memory',  dir: './memory/',  prefix: 'story', label: '记 忆' },
  { group: 'archive', dir: './archive/', prefix: 'stoy',  label: '故 事' }
];
/* 序号探测边界：M=2 断号容忍（story1/3/5 可达，story1/4 只出 story1） */
const SCAN_LIMIT = {
  start: 1,             // 起始序号
  max: 99,              // 硬上限
  missStop: 2,          // 连续未命中阈值
  probeTimeout: 1200,   // 单个探测超时（超时按未命中）
  budget: 3000          // 单次扫描总预算
};
const SCAN_LOAD_CONCURRENCY = 4;               // 逐条加载并发数
const MIGRATE_KEY = 'nightingale.migrate.v18'; // 槽位 id 迁移标记（只写一次）

let CFG = null;
let initialCFG = null;
let view = 'title';
let panel = null;
let panelBack = null;          // 面板返回层：从「菜单」点进「设置」后，关闭时退回菜单
let panelBackDeep = null;      // v7.7：从「设置」再进「信箱 / 导览」时，暂存设置自己的返回层
let S = null;
let currentThemeId = 'default';
let lastVibeCheck = '';        // 「震动自检」上次的结果：面板重建后不再被清掉

/* 进入游戏时的检测报告（见 showEntryReport）——
   引擎自己抓到的问题 + debug.js 时间线里的错误；点「开始 / 继续」时
   只要攒到了内容就先摆出来给玩家看，看完照常进游戏 */
let entryIssues   = [];
let entryReportAt = 0;         // debug.js 时间线游标：只报「上次之后」的新问题
let lastEntryReport = null;    // 最近一次收集到的报告：随时能从「设置」里再看一遍

/* 记一条「该让玩家看见」的问题（不依赖 debug.js，缺了也照样能报）
   v1.8：第三个参数 opts 可选 —— { code, level, hint }
     · 旧调用（1–2 个参数）行为完全不变
     · 同时写进诊断中心的 DIAG_STATE.issues（统一入口，见 §B6.6） */
function noteEntryIssue(reason, detail, opts){
  const text = String(reason || '未知问题');
  const det  = String(detail || '');
  entryIssues.push({ reason: text, detail: det });

  const o = opts || {};
  try {
    if (typeof DIAG_STATE !== 'undefined' && DIAG_STATE && Array.isArray(DIAG_STATE.issues)){
      DIAG_STATE.issues.push({
        code:   o.code || 'ENTRY_ISSUE',
        level:  o.level || 'warn',
        title:  text,
        why:    det,
        todo:   o.hint || '',
        detail: det,
        source: 'engine',
        at: Date.now()
      });
    }
  } catch (e){ /* 早于 DIAG_STATE 初始化（理论上不会发生）：只进 entryIssues */ }
}

let SAVE_SLOTS  = [];
let STORY_SLOTS = [];     // 「故事」分类的自动扫描槽位（配置 storyFiles → 每个存在的文件一张牌）
let currentSlotId = null;
let currentStoryFile = DEFAULT_STORY;
let archiveTab = 'memory';     // 「存档」面板分类：memory=记忆 / story=故事（预留）
/* v1.8 · B6 转场去重：上一屏的夜 id / 结局 key（重复渲染同一屏不重播 2s 转场） */
let lastNightId  = null;
let lastEndingKey = '';

/* =========================================================
   动效门面（js/motion.js）
   ---------------------------------------------------------
   引擎只通过 MO.* 调用动效，不直接碰 GSAP / tsParticles。
   动效层文件若整个缺失，下面这套空实现顶上 —— 剧情永远能跑完。
   （每个方法都是「缺席即无害」的，所以调用处不需要到处判空）
   ========================================================= */
const MO = window.NGMotion || {
  gsap: false, reduce: false, busy: false,
  enterApp(){}, enterScreen(){}, enterTitle(){}, enterGame(){}, enterEnding(){},
  enterPanel(){}, leavePanel(_el, done){ if (done) done(); },
  enterChoices(){}, enterList(){}, enterDeck(){}, setScene(){},
  setBackground(){}, refreshBackground(){}, morphVars(){},
  /* v1.8（T3/T2/T5）：动效层缺席时同样「缺席即无害」 */
  pointer(){ return { x: 0, y: 0 }; },
  crossFadeFog(){ return null; }, sceneShift(){}, ringFill(el, pct){ if (el){ const C=226.19; el.style.strokeDasharray=String(C); el.style.strokeDashoffset=String(C - C * Math.max(0, Math.min(100, Number(pct)||0)) / 100); } },
  achFlip(){}, popIn(el){ if (el) el.style.opacity = '1'; }, popOut(el, a, b){ const done = (typeof a === 'function') ? a : b; if (el) el.style.opacity = '0'; if (done) done(); },
  mapPulse(){},
  bump(){}, clockPulse(){}, clockShake(){}, killOf(){}, splitReveal(){},
  toastIn(el){ if (el) el.style.opacity = '1'; },
  toastOut(el, done){ if (el) el.style.opacity = '0'; if (done) done(); },
  hotspotLive(el){ if (el) el.style.opacity = '.45'; },
  hotspotUse(el){ if (el){ el.style.opacity = '.16'; el.style.pointerEvents = 'none'; } },
  bubbleIn(box){ if (box) box.classList.add('show'); },
  bubbleOut(box, done){
    if (!box){ if (done) done(); return; }
    box.classList.remove('show');
    setTimeout(() => { if (done) done(); }, 700);
  },
  veil(fn){ if (typeof fn === 'function') fn(); },
  release(){},
  /* v1.7 设置折叠分栏：动效层整体缺失时的直落终态等价实现 */
  foldSection(body, open, done){
    if (body){
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
    }
    if (done) done();
  },
  foldReset(body, open){
    if (!body) return;
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
  },
  ticker(fn){
    let dead = false;
    const loop = t => { if (dead) return; fn(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    return () => { dead = true; };
  }
};

/* 过场幕布期间：忽略重复点击（幕布 ~0.9s，挡住手快的人连点两次「开始」） */
function motionBusy(){
  return !!(window.NGMotion && window.NGMotion.busy);
}

/* =========================================================
   标题自适应（v4.1）
   ---------------------------------------------------------
   标题页与开屏的标题字号都是写死的 clamp() —— 那是按两个字的
   《夜莺》调的。标题一旦变长（换故事 / 改标题，三个字以上），
   文字就会顶出屏幕两侧；而且那块溢出的渐变字层在手机上会被
   反复重新栅格化，看起来就是「一直在闪」。

   做法：渲染完量一次「一行」的自然宽度，超宽就按比例缩字号；
   缩到下限仍放不下，交给 CSS 的 flex-wrap 折成两行 ——
   任何长度的标题都不会再出屏。

   调用点：
     · js/view/07-render-title.js 标题页渲染之后
     · js/splash.js 开屏挂载之后
     · 窗口尺寸 / 方向变化、字体就绪之后再量一次
   ========================================================= */
function fitTitle(el, opt){
  if (!el) return;
  const o = opt || {};
  const floor = Number(o.min) > 0 ? Number(o.min) : 34;

  /* 可用宽度取「页面栏」的内容宽（.screen / .spl-veil），不是标题自己的盒子：
     标题一旦折行，它的父节点会被内容撑开 / 收窄，拿它当基准会越量越小。 */
  let avail = 0;
  let box = null;
  try {
    box = (el.closest && el.closest(o.host || '.screen, .spl-veil')) || el.parentNode;
  } catch (e) { box = el.parentNode; }
  if (box){
    const bs = window.getComputedStyle ? window.getComputedStyle(box) : null;
    const pad = bs ? (parseFloat(bs.paddingLeft) || 0) + (parseFloat(bs.paddingRight) || 0) : 0;
    avail = (box.clientWidth || 0) - pad;
  }
  if (!(avail > 80)) avail = (el.parentNode && el.parentNode.clientWidth) || window.innerWidth;
  /* 留 2px 余量：字距的尾缝会让「刚好等于容器宽」的那一行折到下一行去 */
  avail = Math.max(80, avail - (Number(o.gutter) || 0) - 2);

  /* 先回到样式表给的基准字号；标题页那种 .34em 的大字距，字数一多就先收紧
     （四字 .26em / 五字 .20em / 六字以上 .14em）—— 排版上更规矩，
     字号也不至于被逼到很小。开屏标题本来没有字距，这一步自动跳过。 */
  el.style.fontSize = '';
  el.style.letterSpacing = '';
  el.style.textIndent = '';
  const kids = el.children;
  const n = kids.length;
  if (n > 3){
    const cs0 = window.getComputedStyle ? window.getComputedStyle(el) : null;
    const ls  = cs0 ? parseFloat(cs0.letterSpacing) : 0;
    if (ls > 1){
      const em = n >= 6 ? .14 : (n === 5 ? .20 : .26);
      el.style.letterSpacing = em + 'em';
      el.style.textIndent    = em + 'em';
    }
  }

  /* 在「不折行 + 不压缩」的状态下量自然宽度。
     ⚠ 只设 flex-wrap:nowrap 不够：flex 子项默认 flex-shrink:1，会被压回去，
     量到的 scrollWidth 永远等于容器宽 —— 必须同时把子项的 flex 钉成 none。 */
  const saved = [];
  for (let i = 0; i < kids.length; i++){
    saved.push([kids[i], kids[i].style.flex]);
    kids[i].style.flex = '0 0 auto';
  }
  el.style.flexWrap = 'nowrap';

  const cs   = window.getComputedStyle ? window.getComputedStyle(el) : null;
  const base = cs ? parseFloat(cs.fontSize) : 0;

  if (base > 0){
    const raw = el.scrollWidth;
    if (raw > avail + 0.5){
      let size = Math.max(floor, base * avail / raw);
      el.style.fontSize = size.toFixed(2) + 'px';
      /* 字距 / 取整会带来几像素误差，再收两三次 */
      for (let i = 0; i < 3 && size > floor; i++){
        const w = el.scrollWidth;
        if (w <= avail + 0.5) break;
        size = Math.max(floor, size * avail / w * 0.995);
        el.style.fontSize = size.toFixed(2) + 'px';
      }
    }
  }

  /* 恢复：子项弹性交回 CSS，折行也交回 CSS（下限都放不下时才会真的折行） */
  for (let i = 0; i < saved.length; i++) saved[i][0].style.flex = saved[i][1];
  el.style.flexWrap = '';
}

/* 窗口 / 方向变化后重新量一次（防抖：转屏会连发好几次 resize） */
let titleFitTimer = 0;
function fitTitlesSoon(){
  clearTimeout(titleFitTimer);
  titleFitTimer = setTimeout(function(){
    try {
      const t = document.querySelector('.title');
      if (t) fitTitle(t, { min: 32 });
      const s = document.querySelector('.spl-title');
      if (s) fitTitle(s, { min: 40 });
    } catch (e){}
  }, 140);
}
try {
  window.addEventListener('resize', fitTitlesSoon);
  window.addEventListener('orientationchange', fitTitlesSoon);
  /* 字体就绪后再量一次：等宽 / 衬线回退字的宽度可能不一样 */
  if (document.fonts && document.fonts.ready && document.fonts.ready.then){
    document.fonts.ready.then(fitTitlesSoon, function(){});
  }
} catch (e){}

/* =========================================================
   音效门面（js/sfx.js）
   ---------------------------------------------------------
   引擎只在「事件发生的那一刻」喊一嗓子，音色与音量全在音效层。
   音效层缺失 / 抛错 / 设备不支持 → 静默，剧情照常。
   事件名见 docs/story-spec.md §20。
   ========================================================= */
/* v4.3 · 面板盖着时为 true（由面板层置位）。
   只拦「打字链路」的声音：逐字 / 标点 / 段落 / 选项浮现 —— 这些在面板
   背后还会继续输出，玩家在设置里调音量时听得一清二楚。
   面板自己的 UI 音（toggle / tab / 开合）与试听不在此列，照常发声。 */
let PANEL_HOLD = false;
const PANEL_MUTE_EVENTS = { type:1, punct:1, comma:1, para:1, choice:1, choices:1 };

function sfx(name, opts){
  try {
    if (PANEL_HOLD && PANEL_MUTE_EVENTS[name]) return;
    if (window.NGSfx && typeof window.NGSfx.play === 'function') window.NGSfx.play(name, opts);
  } catch(e){}
}

/* 玩家设置（存档 settings.sfx / sfxVolume / sfxPack / sfxTone / sfxGain / bgm*）同步给音效层
   —— 音效层对「写坏了的值」一律兜底，所以这里不用校验，原样递过去即可 */
function sfxVolume(){
  const raw = (S && S.settings) ? S.settings.sfxVolume : undefined;
  const v = Number(raw);
  if (!Number.isFinite(v)) return 0.8;
  return Math.min(1, Math.max(0, v));       // 0 是合法值 = 静音
}
function bgmVolume(){
  const raw = (S && S.settings) ? S.settings.bgmVolume : undefined;
  if (raw === undefined || raw === null) return null;   // null = 跟随音效音量（老存档）
  const v = Number(raw);
  if (!Number.isFinite(v)) return null;
  return Math.min(1, Math.max(0, v));
}
function syncSfx(){
  try {
    if (!window.NGSfx || typeof window.NGSfx.setUser !== 'function') return;
    const st = (S && S.settings) || {};
    window.NGSfx.setUser({
      on: !(st.sfx === false),
      volume: sfxVolume(),
      /* v1.6：音效方案 + 逐项音色 / 逐项音量 + BGM 独立音量 */
      pack: st.sfxPack || '',
      space: st.space || 'stereo',
      tones: st.sfxTone || {},
      gains: st.sfxGain || {},
      bgmVolume: (st.bgmOn === false) ? 0 : bgmVolume()
    });
  } catch(e){}
  /* v5.1 · 环境音景：跟着存档 / 总开关一起收放（幂等，滑杆拖动时每帧调用也安全） */
  try { if (window.NGSfxAmbient && NGSfxAmbient.apply) NGSfxAmbient.apply(); } catch(e){}
}

/* 背景音乐场景：'title' / 'game' / 'ending' / null（停）。
   故事没写 bgm 就什么也不会发生（见 music/README.md） */
function storyBgm(scene){
  try {
    if (window.NGSfx && typeof window.NGSfx.bgm === 'function') window.NGSfx.bgm(scene);
  } catch(e){}
}

/* 逐字音：跟震动同一个节奏点，但开关/音量互相独立 */
function tickSfx(ch){
  /* v1.8 · N4：朗读时静音打字音（设置里可关） */
  if (ttsSpeaking && ttsMuteType()) return;
  const c = ch || '';
  if (c && '。！？'.includes(c))      sfx('punct');
  else if (c && '—…，、；：'.includes(c)) sfx('comma');
  else                                sfx('type');
}

/* 面板 → 入场动效的档位（决定内容用什么错峰方式铺开） */
function panelMotionKind(name){
  if (name === 'saves')    return 'saves';
  if (name === 'settings') return 'settings';
  if (name === 'menu')     return 'menu';
  return 'list';
}

/* =========================================================
   工具
   ========================================================= */
function normalizePath(p){
  if (!p) return '';
  try {
    if (/^https?:\/\//i.test(p)){
      const u = new URL(p);
      p = u.pathname;
    }
    p = p.replace(/[?#].*$/, '');
    p = p.replace(/^\.\//, '');
    p = p.replace(/^\//, '');
    return p;
  } catch(e){ return p; }
}

function hashString(s){
  let h = 0;
  for (let i = 0; i < s.length; i++){
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

/* ---------------------------------------------------------
   v1.8 · 槽位 id 稳定化
   ---------------------------------------------------------
   id 只取「文件名」，与所在目录无关：
     ./memory/story1.js 与 ./story1.js  →  同一个 id（story_xxxx）
   这样文件从根目录搬进 memory/ 之后，旧存档仍然挂得回去。
   （旧存档的 id 由 migrateSlotIds() 一次性迁移，见 §B2.6）
   --------------------------------------------------------- */
function basenameOf(p){
  return String(p == null ? '' : p).replace(/[?#].*$/, '').replace(/^.*\//, '');
}

function slotIdOf(file){
  return 'story_' + hashString(basenameOf(file));
}

/* 是否 file:// 协议（决定要不要给 <script> 拼 ?t=） */
function isFileProtocol(){
  try { return String(location.protocol || '').toLowerCase() === 'file:'; }
  catch(e){ return false; }
}

/* =========================================================
   沙箱加载故事文件
   ========================================================= */
/* 故事配置缓存：避免每次切槽都重新加载 */
const STORY_CACHE = {};

/* 故事文件也支持注册式写法：
   (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story1.js'] = { ... } */
function storyFromRegistry(file){
  const reg = window.NIGHTINGALE_STORIES;
  if (!reg) return null;
  const key = Object.keys(reg).find(k => normalizePath(k) === normalizePath(file));
  const cfg = key ? reg[key] : null;
  return (cfg && cfg.meta && cfg.nights) ? cfg : null;
}

/* =========================================================
   v1.8 §加载层 · 清单 / 序号探测 / 槽位（design-v1.8 §B2）
   ---------------------------------------------------------
   加载顺序（命中即止）：
     ① stories.list.js 清单 → ② 逐条加载 → ③ 单序号补探
     → ④ 目录序号续探 → ⑤ config 补充 → ⑥ 根目录直探
   任何一步失败都**不弹 toast、不 console.error**：问题只进 LIST_ISSUES，
   由「存档 › 灰色占位牌」和「设置 › 诊断中心」呈现（PRD §2.4）。
   ========================================================= */

/* 清单结构性问题（诊断中心数据源） */
const LIST_ISSUES = [];
/* normalizePath(file) → { reason, keyMismatch, actualKey, at }：最近一次加载的失败归因 */
const LOAD_INFO = {};

/* 加载屏文案（进度用；元素可能已被移除） */
function setLoadingText(text){
  const el = document.getElementById('loadingText');
  if (el) el.textContent = text;
}

/* =========================================================
   v3.1 · 加载页的「低语」轮播
   ---------------------------------------------------------
   读取故事可能只有 0.6 秒，也可能（换了慢速存储）要两三秒。
   这段时间不该只转一个圈 —— 给几句和正文同气质的话，
   一句一句淡进来、淡出去，像有人在门外念。
   · 纯 opacity/transform，一次性定时器，加载页一摘就自己停
   · 与正文不共享任何文案，避免剧透
   ========================================================= */
const LOADING_LINES = [
  '灯 还 没 点 亮',
  '有 人 在 很 深 的 地 方 唱 歌',
  '第 七 夜 的 雨 还 没 停',
  '所 有 人 都 睡 着 了',
  '羽 毛 落 在 地 上 ， 是 红 的',
  '这 首 歌 没 有 结 尾',
  '你 听 ——',
  '天 亮 之 前 ， 别 回 头'
];
let loadingQuoteTimer = 0;

function startLoadingWhispers(){
  const host = document.getElementById('loading');
  const el   = document.getElementById('loadingQuote');
  if (!host || !el || loadingQuoteTimer) return;

  let i = 0;
  const step = function (){
    if (!document.body.contains(host)){ clearTimeout(loadingQuoteTimer); loadingQuoteTimer = 0; return; }
    el.classList.add('out');
    loadingQuoteTimer = setTimeout(function (){
      if (!document.body.contains(host)){ loadingQuoteTimer = 0; return; }
      i = (i + 1) % LOADING_LINES.length;
      el.textContent = LOADING_LINES[i];
      el.classList.remove('out');
      loadingQuoteTimer = setTimeout(step, 2100);
    }, 520);
  };
  loadingQuoteTimer = setTimeout(step, 2100);
}
function stopLoadingWhispers(){
  if (loadingQuoteTimer){ clearTimeout(loadingQuoteTimer); loadingQuoteTimer = 0; }
}

function safeParseJSON(raw){
  if (!raw) return null;
  try { return JSON.parse(raw); } catch(e){ return null; }
}

/* 把 [4,5,7] 折成「4、5、7」，[4,5,6,9] 折成「4–6、9」 */
function fmtOrders(list){
  const arr = (list || []).slice().sort((a, b) => a - b);
  const out = [];
  let start = null, prev = null;
  arr.forEach(n => {
    if (start === null){ start = prev = n; return; }
    if (n === prev + 1){ prev = n; return; }
    out.push(start === prev ? String(start) : (start + '–' + prev));
    start = prev = n;
  });
  if (start !== null) out.push(start === prev ? String(start) : (start + '–' + prev));
  return out.join('、');
}

/* 记一条结构性问题：同 code + 同标题只记一次（刷新不重复堆叠） */
function noteListIssue(code, level, title, detail, extra){
  const key = String(code) + '|' + String(title || '');
  const hit = LIST_ISSUES.find(it => it.key === key);
  if (hit){
    hit.count++;
    if (detail) hit.detail = detail;
    return hit;
  }
  const item = {
    key,
    code: String(code || 'UNKNOWN'),
    level: level || 'info',
    title: String(title || ''),
    detail: String(detail || ''),
    hint: (extra && extra.hint) || '',
    fix: (extra && extra.fix) || '',
    path: (extra && extra.path) || '',
    at: Date.now(),
    count: 1
  };
  LIST_ISSUES.push(item);
  return item;
}

/* 失败原因 → 人话 */
function reasonText(reason){
  switch (reason){
    case 'onerror':       return '请求不到文件';
    case 'timeout':       return '加载超时';
    case 'bad-content':   return '文件在，但没有读出 meta / nights';
    case 'key-mismatch':  return '第 1 行注册名与文件名不一致';
    case 'file-protocol': return 'file:// 下无法用 fetch 读取';
    default:              return '未知原因';
  }
}

/* =========================================================
   底层：往 head 里插一个 <script>
   ---------------------------------------------------------
   opts.optional → 打 data-optional="1"，debug.js 只记流水，
   不进「进入时的检测报告」（清单 / 探测用到的全部走这条）。
   ========================================================= */
function loadScriptTag(src, opts){
  opts = opts || {};
  const timeout = Number.isFinite(Number(opts.timeout)) ? Number(opts.timeout) : 4000;
  return new Promise(resolve => {
    let settled = false;
    const s = document.createElement('script');
    s.src = src;
    if (opts.optional) s.setAttribute('data-optional', '1');

    const finish = (ok, reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      s.onload = null;
      s.onerror = null;
      resolve({ ok: ok, reason: reason, el: s });
    };
    const timer = setTimeout(() => finish(false, 'timeout'), timeout);

    s.onload  = () => finish(true, 'script');
    s.onerror = () => finish(false, 'onerror');
    document.head.appendChild(s);
  });
}

/* 用 <script> 预加载故事文件（兼容 file:// 与服务器环境）
   opts.noQuery  → 不拼 ?t=（file:// 下带查询串会直接 onerror）
   opts.timeout  → 超时兜底（默认 4000ms，原来是无限等）
   opts.optional → <script> 打 data-optional="1"
   返回 { ok, cfg, reason:'script'|'onerror'|'timeout', keyMismatch } */
async function loadStoryScript(file, opts){
  opts = opts || {};
  const noQuery = opts.noQuery === true;
  const src = noQuery
    ? file
    : file + (file.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now();

  // 注册表快照（用于事后判断「这次执行新写了什么」）
  const regBefore = Object.assign({}, window.NIGHTINGALE_STORIES || {});
  const res = await loadScriptTag(src, { optional: opts.optional !== false, timeout: opts.timeout });

  if (!res.ok){
    window.NIGHTINGALE_CONFIG = initialCFG;
    if (opts.optional === false && window.NGTrace){
      NGTrace.fail(file, res.reason === 'timeout' ? '动态 script 加载超时' : '动态 script 加载失败');
    }
    return { ok: false, cfg: null, reason: res.reason, keyMismatch: null };
  }

  const regNow = window.NIGHTINGALE_STORIES || {};

  // ① 注册 key 与文件名一致
  let cfg = null;
  const ownKey = Object.keys(regNow).find(k => normalizePath(k) === normalizePath(file));
  if (ownKey && regNow[ownKey] !== regBefore[ownKey]) cfg = regNow[ownKey];

  // ② 容错：注册 key 与文件名不符 → v1.8 起按「结构化失败」上报
  //    （灰色占位牌 + 诊断 block + 可直接抄的修正行，见 §B2.5）
  if (!cfg){
    const changed = Object.keys(regNow).filter(k => regNow[k] !== regBefore[k]);
    if (changed.length === 1){
      const k = changed[0];
      if (regBefore[k]) regNow[k] = regBefore[k];   // 还原被误覆盖的故事
      else delete regNow[k];                        // 删除错误的键
      console.warn('[夜莺] 故事注册 key 与文件名不符：' + file + ' → ' + k);
      return { ok: false, cfg: null, reason: 'key-mismatch', keyMismatch: { expected: file, actual: k } };
    }
  }

  // ③ 兼容式写法：直接写 window.NIGHTINGALE_CONFIG
  const inline = (window.NIGHTINGALE_CONFIG && window.NIGHTINGALE_CONFIG !== initialCFG)
    ? window.NIGHTINGALE_CONFIG : null;
  window.NIGHTINGALE_CONFIG = initialCFG;

  if (cfg && cfg.meta && cfg.nights){
    cfg.__file = file;
    return { ok: true, cfg: cfg, reason: 'script', keyMismatch: null };
  }
  if (inline && inline.meta && inline.nights){
    inline.__file = file;
    return { ok: true, cfg: inline, reason: 'script', keyMismatch: null };
  }
  return { ok: true, cfg: null, reason: 'script', keyMismatch: null };
}

/* 取一个故事配置（注册表 → <script> → fetch），全程静默失败
   协议分派：file:// = 注册表 + 无 query script；http(s) 再加带 ?t= 与 fetch */
async function fetchStoryConfig(file, opts){
  opts = opts || {};
  const key = normalizePath(file);

  if (STORY_CACHE[key]){
    STORY_CACHE[key].__file = file;
    return STORY_CACHE[key];
  }

  const registered = storyFromRegistry(file);
  if (registered){
    registered.__file = file;
    STORY_CACHE[key] = registered;
    LOAD_INFO[key] = { reason: 'registry', keyMismatch: null, at: Date.now() };
    return registered;
  }

  const fileProto = isFileProtocol();
  const timeout   = Number.isFinite(Number(opts.timeout)) ? Number(opts.timeout) : 4000;
  const optional  = opts.optional !== false;   // 加载层内部一律 optional
  let reason = 'onerror';
  let mismatch = null;

  // ① 无 query（file:// 的唯一通道）
  let r = await loadStoryScript(file, { noQuery: true, timeout: timeout, optional: optional });
  if (r.ok && r.cfg){
    r.cfg.__file = file;
    STORY_CACHE[key] = r.cfg;
    LOAD_INFO[key] = { reason: 'script', keyMismatch: r.keyMismatch || null, at: Date.now() };
    return r.cfg;
  }
  if (r.keyMismatch) mismatch = r.keyMismatch;
  reason = r.ok ? 'bad-content' : (r.reason || reason);
  let hardMiss = (!r.ok && r.reason === 'onerror');   // 明确「服务器没这个文件」

  /* 注册名写错：换通道再试一次也是一样的结果，直接落失败 */
  if (mismatch){
    LOAD_INFO[key] = { reason: 'key-mismatch', keyMismatch: mismatch, at: Date.now() };
    return null;
  }

  /* opts.single：只走「无 query 一次」。探测（probeOne）用它 ——
     同一个不存在的文件没必要再带 ?t= 和 fetch 各撞一次墙 */
  if (opts.single){
    LOAD_INFO[key] = { reason: reason, keyMismatch: mismatch, at: Date.now() };
    return null;
  }

  // ② 带 ?t=（仅 http(s)）
  if (!fileProto){
    const r2 = await loadStoryScript(file, { noQuery: false, timeout: timeout, optional: optional });
    if (r2.ok && r2.cfg){
      r2.cfg.__file = file;
      STORY_CACHE[key] = r2.cfg;
      LOAD_INFO[key] = { reason: 'script', keyMismatch: r2.keyMismatch || null, at: Date.now() };
      return r2.cfg;
    }
    if (r2.keyMismatch && !mismatch) mismatch = r2.keyMismatch;
    if (r2.ok) reason = 'bad-content';
    if (!r2.ok && r2.reason === 'onerror') hardMiss = true;

    /* ③ fetch 沙箱执行（file:// 下必然失败，直接跳过）
       ①② 都明确「没有这个文件」时跳过 ③：省一次 404 噪音，结论不会变 */
    for (const url of (hardMiss ? [] : [file + '?t=' + Date.now(), file])){
      try {
        const resp = await fetch(url, { cache: 'no-store' });
        if (!resp.ok) continue;
        const text = await resp.text();

        const sandbox = { NIGHTINGALE_CONFIG: null };
        const fn = new Function(
          'window', 'self', 'globalThis',
          text + '\n;var __reg = window.NIGHTINGALE_STORIES || {};' +
                 'var __hit = null; for (var __k in __reg) { if (__reg[__k]) { __hit = __reg[__k]; break; } }' +
                 'return window.NIGHTINGALE_CONFIG || __hit;'
        );
        const cfg = fn(sandbox, sandbox, sandbox);
        if (cfg && cfg.meta && cfg.nights){
          cfg.__file = file;
          STORY_CACHE[key] = cfg;
          LOAD_INFO[key] = { reason: 'fetch', keyMismatch: null, at: Date.now() };
          return cfg;
        }
        reason = 'bad-content';
      } catch(e){
        reason = 'onerror';
      }
    }
  } else if (reason === 'onerror'){
    reason = 'onerror';
  }

  LOAD_INFO[key] = { reason: reason, keyMismatch: mismatch, at: Date.now() };
  return null;
}

/* =========================================================
   ① 清单
   ========================================================= */
function manifestShapeOk(raw){
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const g = raw.groups || raw.dirs;
  return !!g && typeof g === 'object' && !Array.isArray(g);
}

/* 校验并规整清单（6 条规则，只记 info/warn，绝不抛错） */
function normalizeManifest(raw){
  if (!manifestShapeOk(raw)) return null;

  const out = {
    version: String(raw.version == null ? '' : raw.version),
    generatedAt: String(raw.generatedAt == null ? '' : raw.generatedAt),
    generator: String(raw.generator == null ? 'manual' : raw.generator),
    strict: raw.strict === true,
    groups: {},
    source: raw.__source || 'static'
  };

  if (out.version !== LIST_VERSION){
    noteListIssue('LIST_VERSION', 'info', '清单版本不是 ' + LIST_VERSION,
      '清单写的是 ' + (out.version || '（空）') + '；引擎只做提示，不影响加载。');
  }

  const src = raw.groups || raw.dirs || {};

  SCAN_DIRS.forEach(def => {
    const g = src[def.group] || null;
    const list = (g && Array.isArray(g.files)) ? g.files : [];
    let prefix = (g && typeof g.prefix === 'string' && g.prefix) ? g.prefix : def.prefix;

    if (prefix !== def.prefix){
      noteListIssue('LIST_PREFIX', 'warn', '清单里的前缀与目录约定不一致',
        '[' + def.group + '] 写的是 ' + prefix + '，约定是 ' + def.prefix + '；以约定为准（' + def.prefix + '）。');
      prefix = def.prefix;
    }

    const files = [];
    const seenFile = new Set();
    const seenPath = new Set();
    const namingRe = new RegExp('^' + prefix + '\\d+\\.js$');

    list.forEach((e, i) => {
      if (!e || typeof e !== 'object') return;

      const file = basenameOf(e.file || e.path || '');
      if (!file) return;

      if (!namingRe.test(file)){
        noteListIssue('LIST_NAMING', 'warn', '《' + (e.name || file) + '》命名不合规范',
          def.group + '/' + file + ' 不符合 ' + prefix + 'N.js；探测永远找不到它（清单里写了才能加载）。',
          { path: def.group + '/' + file });
      }

      let path = String(e.path || (def.dir + file));
      if (path.charAt(0) !== '.' || path.indexOf('./') !== 0){
        noteListIssue('LIST_PATH', 'warn', '清单里的路径写法不对',
          '「' + path + '」应为 ./ 开头；已按 ' + def.dir + file + ' 加载。', { path: path });
        path = def.dir + file;
      }
      if (basenameOf(path) !== file){
        noteListIssue('LIST_PATH', 'warn', '清单里的路径与文件名对不上',
          '「' + path + '」的基名不是 ' + file + '；已按 ' + def.dir + file + ' 加载。', { path: path });
        path = def.dir + file;
      }

      const np = normalizePath(path);
      if (seenFile.has(file) || seenPath.has(np)){
        noteListIssue('LIST_DUP', 'warn', '清单里有重复条目',
          '《' + (e.name || file) + '》出现了不止一次，后面那条已忽略。', { path: path });
        return;
      }
      seenFile.add(file);
      seenPath.add(np);

      if (np.indexOf(normalizePath(def.dir)) !== 0){
        noteListIssue('LIST_DIR_MISMATCH', 'warn', '清单里的文件不在约定目录',
          file + ' 写在了 ' + path + '（约定目录是 ' + def.dir + '）；按清单路径加载。', { path: path });
      }

      files.push({
        name: String(e.name == null ? '' : e.name).trim() || file.replace(/\.js$/i, ''),
        nameEn: String(e.nameEn == null ? '' : e.nameEn).trim(),
        file: file,
        path: path,
        order: Number.isFinite(Number(e.order)) ? Number(e.order) : (i + 1),
        theme: String(e.theme == null ? '' : e.theme),
        bgm: String(e.bgm == null ? '' : e.bgm)
      });
    });

    out.groups[def.group] = { prefix: prefix, files: files };
  });

  return out;
}

/* 读清单：静态 <script> 已注入 → 直接读；否则动态补一次 */
async function loadManifest(){
  let raw = window.NIGHTINGALE_LIST || null;
  let source = raw ? 'static' : 'none';

  if (!raw){
    const url = LIST_FILE + (isFileProtocol() ? '' : '?t=' + Date.now());
    await loadScriptTag(url, { optional: true, timeout: 2500 });
    raw = window.NIGHTINGALE_LIST || null;
    if (raw) source = 'dynamic';
  }

  if (!raw){
    noteListIssue('LIST_ABSENT', 'info', '没读到故事清单',
      '不影响游玩，引擎改用序号探测。建议运行 python3 tools/scan.py 生成清单。',
      { hint: '清单缺失是正常情况（旧包 / 首次使用）' });
    return null;
  }

  if (raw && typeof raw === 'object') raw.__source = source;
  const man = normalizeManifest(raw);
  if (!man){
    noteListIssue('LIST_INVALID', 'warn', '故事清单格式不对',
      '清单没有被识别，已退回序号探测。请用 python3 tools/scan.py 重新生成。');
    return null;
  }
  return man;
}

/* =========================================================
   ② 探测
   ========================================================= */
/* 并发池：最多 n 个任务同时在飞（加载用 4，探测串行） */
async function loadPool(items, concurrency, worker){
  const list = items || [];
  const results = new Array(list.length).fill(null);
  const n = Math.max(1, Math.min(Number(concurrency) || 4, 8));
  let cursor = 0;

  async function run(){
    while (cursor < list.length){
      const i = cursor++;
      try { results[i] = await worker(list[i], i); }
      catch(e){ results[i] = null; }
    }
  }

  const runners = [];
  for (let k = 0; k < Math.min(n, list.length); k++) runners.push(run());
  await Promise.all(runners);
  return results;
}

/* 单序号探测（一个序号一条路径）→ cfg | null */
/* 单序号探测（一个序号一条路径）→ cfg | null
   ---------------------------------------------------------
   http(s) 下先用 fetch 探「文件在不在」：404 不会在控制台留下
   「Failed to load resource」噪音（PRD §2.4 的 404 静默要求）。
   file:// 下 fetch 必然被 CORS 挡掉，只能直接挂 <script>。 */
async function probeOne(path, def){
  if (!isFileProtocol()){
    let exists = false;
    try {
      const resp = await fetch(path + (path.indexOf('?') === -1 ? '?probe=' : '&probe=') + Date.now(),
        { method: 'GET', cache: 'no-store' });
      exists = !!resp && resp.ok;
    } catch(e){
      exists = false;
    }
    if (!exists) return null;
  }
  const cfg = await fetchStoryConfig(path, {
    timeout: SCAN_LIMIT.probeTimeout,
    optional: true,
    single: true
  });
  return cfg || null;
}

/* 目录序号探测（串行，带预算与断号容忍） */
async function probeDir(def, opts){
  opts = opts || {};
  const from = Math.max(SCAN_LIMIT.start, Number(opts.from) || SCAN_LIMIT.start);
  const budget = Number.isFinite(Number(opts.budget)) ? Number(opts.budget) : SCAN_LIMIT.budget;
  const started = Date.now();
  const hits = [];
  const misses = [];
  let streak = 0;
  let stopReason = '';

  for (let n = from; n <= SCAN_LIMIT.max; n++){
    if (Date.now() - started > budget){ stopReason = 'budget'; break; }

    const file = (def.dir || './') + (def.prefix || 'story') + n + '.js';
    const cfg = await probeOne(file, def);
    if (cfg){
      hits.push({ file: file, cfg: cfg, order: n });
      streak = 0;
    } else {
      misses.push(n);
      streak++;
      if (streak >= SCAN_LIMIT.missStop) break;
    }
  }

  if (stopReason === 'budget'){
    noteListIssue('SCAN_BUDGET', 'warn', '扫描用完了时间预算',
      '已命中的照常登记；建议运行 python3 tools/scan.py 生成清单，避免每次启动扫描。');
  }
  if (misses.length){
    const bucket = (def.group === 'archive') ? PROBE_MISS.archive : PROBE_MISS.memory;
    bucket.push.apply(bucket, misses);
  }
  return hits;
}

/* 探测未命中的聚合（整个会话只记 1 条 info，PRD §2.4） */
const PROBE_MISS = { memory: [], archive: [] };
function flushProbeMiss(){
  const parts = [];
  if (PROBE_MISS.memory.length) parts.push('记忆 ' + fmtOrders(PROBE_MISS.memory));
  if (PROBE_MISS.archive.length) parts.push('故事 ' + fmtOrders(PROBE_MISS.archive));
  if (!parts.length) return;
  noteListIssue('PROBE_MISS', 'info', '扫描时跳过了几个空序号',
    '这些序号没有对应文件：' + parts.join('；') + '。属于正常情况，不影响游玩。');
}

/* =========================================================
   ③ 槽位
   ========================================================= */
function makeOkSlot(d, cfg, def){
  const file = d.path || ((def.dir || './') + d.file);
  const meta = (cfg && cfg.meta) || {};
  return {
    id: slotIdOf(file),
    name: meta.title || d.name || basenameOf(file).replace(/\.js$/i, ''),
    nameEn: d.nameEn || '',
    desc: meta.tagline || '',
    storyFile: file,
    entryFile: basenameOf(file),
    group: def.group,
    label: def.label || '',
    source: d.source || 'probe',
    order: Number.isFinite(Number(d.order)) ? Number(d.order) : 0,
    theme: d.theme || '',
    bgm: d.bgm || '',
    status: 'ok',
    issueCode: '',
    brokenReason: ''
  };
}

function makeBrokenSlot(d, def, info){
  const file = d.path || ((def.dir || './') + d.file);
  const name = d.name || basenameOf(file).replace(/\.js$/i, '');
  const reason = (info && info.reason) || 'onerror';
  const mismatch = info && info.keyMismatch;

  let code = 'STORY_MISSING';
  let detail = '';
  let fix = '';

  if (mismatch){
    code = 'STORY_KEY_MISMATCH';
    detail = '第 1 行写成了 ' + mismatch.actual + '，实际路径是 ' + file;
    fix = "(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['" + file + "'] = {";
    noteListIssue(code, 'block', '《' + name + '》的注册名写错了', detail,
      { hint: '改第 1 行即可，下面这行可以直接抄', fix: fix, path: file });
  } else {
    detail = '文件不在 ' + file + '（' + reasonText(reason) + '），或第 1 行注册名与路径不一致';
    noteListIssue(code, 'block', '《' + name + '》没加载出来', detail,
      { hint: '点『诊断中心』可以看完整原因与建议', path: file });
  }

  return {
    id: slotIdOf(file),
    name: name,
    desc: '',
    storyFile: file,
    entryFile: basenameOf(file),
    group: def.group,
    label: def.label || '',
    source: d.source || 'probe',
    order: Number.isFinite(Number(d.order)) ? Number(d.order) : 0,
    theme: d.theme || '',
    bgm: d.bgm || '',
    status: 'missing',
    issueCode: code,
    brokenReason: detail
  };
}

/* 槽位去重：source 优先级 manifest > config > probe > root；同级时「带目录的路径」胜出 */
function slotSourceRank(src){
  switch (src){
    case 'main':     return 5;
    case 'manifest': return 4;
    case 'config':   return 3;
    case 'probe':    return 2;
    case 'root':     return 1;
    default:         return 0;
  }
}

function dedupeSlots(slots){
  const byId = new Map();
  (slots || []).forEach(slot => {
    const prev = byId.get(slot.id);
    if (!prev){ byId.set(slot.id, slot); return; }

    const okA = slot.status === 'ok';
    const okB = prev.status === 'ok';
    let winner = prev, loser = slot;

    if (okA && !okB){
      winner = slot; loser = prev;                       // 成功的永远压过失败的
    } else if (okA === okB){
      const ra = slotSourceRank(slot.source);
      const rb = slotSourceRank(prev.source);
      if (ra > rb){ winner = slot; loser = prev; }
      else if (ra === rb){
        const da = normalizePath(slot.storyFile).indexOf('/') >= 0 ? 1 : 0;
        const db = normalizePath(prev.storyFile).indexOf('/') >= 0 ? 1 : 0;
        if (da > db){ winner = slot; loser = prev; }
      }
    }

    byId.set(slot.id, winner);

    if (normalizePath(loser.storyFile) !== normalizePath(winner.storyFile)){
      noteListIssue('SLOT_DUP_PATH', 'info', '同一个故事出现在两个位置',
        loser.storyFile + ' 与 ' + winner.storyFile + ' 同时存在，已采用 ' + winner.storyFile + '。',
        { path: winner.storyFile });
    }
  });
  return Array.from(byId.values());
}

/* 从文件名取出序号（story6.js → 6），不符合规范返回 0 */
function orderNumberOf(file){
  const m = /^(?:story|stoy)(\d+)\.js$/i.exec(basenameOf(file));
  return m ? Number(m[1]) : 0;
}

/* =========================================================
   ④ 总入口：清单 + 声明项 + 探测 → { memory, archive, all }
   ========================================================= */
async function resolveStorySlots(){
  const t0 = Date.now();
  const manifest = await loadManifest();
  const collected = [];

  /* 主故事恒为首项（PRD §2.1：nightingale.config.js 不进清单也永远在） */
  if (initialCFG){
    collected.push({
      id: slotIdOf(DEFAULT_STORY),
      name: initialCFG.meta.title || DEFAULT_STORY,
      nameEn: (function (){
        try {
          var pk = window.NG_LOCALE_STORIES && window.NG_LOCALE_STORIES['en-US'] &&
                   window.NG_LOCALE_STORIES['en-US']['nightingale.config.js'];
          if (!pk) return '';
          for (var i = 0; i < pk.paths.length; i++){
            var a = pk.paths[i][0];
            if (a && a[0] === 'meta' && a[1] === 'title') return pk.paths[i][1];
          }
        } catch (e){}
        return '';
      })(),
      desc: initialCFG.meta.tagline || '',
      storyFile: DEFAULT_STORY,
      entryFile: basenameOf(DEFAULT_STORY),
      group: 'memory',
      label: '记忆',
      source: 'main',
      order: -1000,
      theme: '',
      bgm: '',
      status: 'ok',
      issueCode: '',
      brokenReason: ''
    });
  }

  for (const def of SCAN_DIRS){
    const manGroup = (manifest && manifest.groups) ? (manifest.groups[def.group] || null) : null;
    const manFiles = (manGroup && manGroup.files) ? manGroup.files.slice() : [];
    const cfgList = (def.group === 'memory')
      ? (((CFG && CFG.stories) || [DEFAULT_STORY]).slice())
      : (((CFG && CFG.storyFiles) || []).slice());

    /* ① 声明项：清单优先；清单覆盖该目录时，config 只补「目录之外」的路径 */
    const declared = [];
    manFiles.forEach(e => {
      declared.push({ path: e.path, file: e.file, name: e.name, nameEn: e.nameEn, order: e.order, source: 'manifest', theme: e.theme, bgm: e.bgm });
    });

    cfgList.forEach((p, i) => {
      if (!p) return;
      const np = normalizePath(p);
      if (np === normalizePath(DEFAULT_STORY)) return;          // 主故事已单独处理
      const inDir = np.indexOf(normalizePath(def.dir)) === 0;
      if (manFiles.length && inDir) return;                     // 清单已覆盖这个目录
      if (declared.some(d => normalizePath(d.path) === np)) return;
      declared.push({ path: p, file: basenameOf(p), name: '', nameEn: '', order: 1000 + i, source: 'config', theme: '', bgm: '' });
    });

    /* ② 并发 4 逐条加载（loading 文案带进度） */
    let done = 0;
    const results = await loadPool(declared, SCAN_LOAD_CONCURRENCY, async (d) => {
      const cfg = await fetchStoryConfig(d.path, { optional: true, timeout: 4000 });
      done++;
      setLoadingText('正 在 加 载 ' + def.label + ' ' + done + ' / ' + declared.length);
      return cfg;
    });

    /* ③ 落槽位；失败的条目做一次单序号补探 */
    for (let i = 0; i < declared.length; i++){
      const d = declared[i];
      const cfg = results[i];
      if (cfg){
        collected.push(makeOkSlot(d, cfg, def));
        continue;
      }
      const single = await probeOne(d.path, def);
      if (single){
        collected.push(makeOkSlot(d, single, def));
        continue;
      }
      collected.push(makeBrokenSlot(d, def, LOAD_INFO[normalizePath(d.path)]));
    }

    /* ④ 续探：strict:true 跳过；有清单从 maxDeclared+1 起；无清单从 1 起 */
    if (manifest && manifest.strict) continue;

    const declaredMax = declared.reduce((mx, d) => Math.max(mx, orderNumberOf(d.file || d.path)), 0);
    const from = manifest ? (declaredMax + 1) : SCAN_LIMIT.start;
    if (from > SCAN_LIMIT.max){
      noteListIssue('SCAN_LIMIT_REACHED', 'info', '序号已到扫描上限',
        '已声明的最大序号是 ' + declaredMax + '，超过上限 ' + SCAN_LIMIT.max + ' 后不再续探。');
      continue;
    }

    const remaining = Math.max(600, SCAN_LIMIT.budget - (Date.now() - t0));
    const hits = await probeDir(def, { from: from, budget: remaining });
    hits.forEach(h => {
      const id = slotIdOf(h.file);
      if (collected.some(s => s.id === id)) return;             // 已声明的不重复出牌
      collected.push(makeOkSlot(
        { path: h.file, file: basenameOf(h.file), name: '', order: 100000 + h.order, source: 'probe' },
        h.cfg, def
      ));
    });
  }

  /* ⑤ 全空兜底：根目录直探（纯旧包，config 也没写清单） */
  if (!collected.some(s => s.status === 'ok')){
    for (const def of SCAN_DIRS){
      const rootDef = { group: def.group, dir: './', prefix: def.prefix, label: def.label };
      const hits = await probeDir(rootDef, { from: SCAN_LIMIT.start });
      hits.forEach(h => {
        const id = slotIdOf(h.file);
        if (collected.some(s => s.id === id)) return;
        collected.push(makeOkSlot(
          { path: h.file, file: basenameOf(h.file), name: '', order: 100000 + h.order, source: 'root' },
          h.cfg, def
        ));
      });
    }
  }

  flushProbeMiss();

  /* ⑥ 去重 / 分组 / 排序 */
  const all = dedupeSlots(collected);

  // 同名故事（两个不同文件 meta.title 相同）→ warn，两张牌都保留
  const byName = new Map();
  all.forEach(s => {
    if (s.status !== 'ok') return;
    const k = s.name || '';
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k).push(s);
  });
  byName.forEach((list, name) => {
    if (list.length < 2) return;
    noteListIssue('STORY_DUP_TITLE', 'warn', '两个故事同名',
      '《' + name + '》出现了 ' + list.length + ' 次（' + list.map(s => s.entryFile).join('、') + '），卡片会重名；请改其中一份的 meta.title。');
  });

  const sortFn = (a, b) => {
    if (a.source === 'main' && b.source !== 'main') return -1;
    if (b.source === 'main' && a.source !== 'main') return 1;
    if (a.order !== b.order) return a.order - b.order;
    return String(a.name).localeCompare(String(b.name), 'zh-Hans-CN');
  };

  const memory  = all.filter(s => s.group === 'memory').sort(sortFn);
  const archive = all.filter(s => s.group === 'archive').sort(sortFn);
  return { memory: memory, archive: archive, all: all, manifest: manifest, ms: Date.now() - t0 };
}

/* =========================================================
   v1.8 §槽位 id 迁移（design-v1.8 §B2.6）
   ---------------------------------------------------------
   老规则：id = 'story_' + hashString(完整路径)；文件搬到 memory/ archive/
   之后完整路径变了 → 玩家会觉得「故事都在，进度全空了」。
   新规则：id = 'story_' + hashString(basename)，与目录无关。

   迁移要求（PRD §2.6）：
     · 幂等：nightingale.migrate.v18 只写一次，之后直接跳过
     · 部分失败可重跑：失败不落标记，下次启动重试（上限 3 次）
     · 不删旧键：旧存档复制到新键，原键保留（可回滚）
   ========================================================= */

/* 旧 id 候选：旧规则可能是 4 种路径写法里的任一种 */
function legacyIdsOf(slot){
  const base = basenameOf(slot.storyFile || '');
  const out = new Set();
  ['./' + base, './memory/' + base, './archive/' + base, base].forEach(p => {
    const id = 'story_' + hashString(p);
    if (id !== slot.id) out.add(id);
  });
  return out;
}

/* 迁移后把「当前档位」指针改到新 id（只改值，不改键名） */
function remapCurrentSlot(plan){
  try {
    const cur = localStorage.getItem(CURRENT_SLOT_KEY);
    if (!cur) return null;
    const hit = plan.find(p => p.from === SAVE_PREFIX + cur);
    if (hit) localStorage.setItem(CURRENT_SLOT_KEY, hit.slotId);
    return hit ? hit.slotId : null;
  } catch(e){ return null; }
}

async function migrateSlotIds(slots){
  let done = null;
  try { done = localStorage.getItem(MIGRATE_KEY); }
  catch(e){ return { ok: false, reason: 'storage' }; }

  if (done) return { ok: true, skipped: true, at: Number(String(done).replace(/^partial:/, '')) || 0 };

  /* 1) 枚举一次 localStorage（只读，O(n)） */
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  } catch(e){ return { ok: false, reason: 'storage' }; }

  const saves = keys.filter(k => k && k.indexOf(SAVE_PREFIX) === 0
                              && k.indexOf('.migrated.v17') < 0
                              && k.indexOf('migrate.v18') < 0);

  /* 2) 建映射：旧键 → 新键 */
  const plan = [];
  (slots || []).forEach(slot => {
    legacyIdsOf(slot).forEach(oldId => {
      const from = SAVE_PREFIX + oldId;
      if (saves.indexOf(from) >= 0) plan.push({ from: from, to: SAVE_PREFIX + slot.id, slotId: slot.id });
    });
  });

  /* 3) 逐条迁移：先备份（复制，不删原键）→ 再写新键 */
  const failed = [];
  const mapped = [];

  plan.forEach(item => {
    const from = item.from, to = item.to;
    try {
      const rawFrom = localStorage.getItem(from);
      if (!rawFrom) return;

      /* 备份：旧存档留一份快照，便于回滚（键名固定，只写一次） */
      const backup = from + '.migrated.v17';
      if (!localStorage.getItem(backup)) localStorage.setItem(backup, rawFrom);

      const a = safeParseJSON(rawFrom) || {};
      const b = safeParseJSON(localStorage.getItem(to)) || null;
      /* 两个键都在 → 取 _lastSave 更新的那份，另一份已经备份 */
      const keep = (b && (Number(b._lastSave) || 0) > (Number(a._lastSave) || 0)) ? b : a;

      localStorage.setItem(to, JSON.stringify(keep || a || {}));
      mapped.push({ from: from, to: to });
      /* 关键：不 removeItem(from) —— 保留一版便于回滚 */
    } catch(e){
      failed.push(from);
    }
  });

  /* 4) 当前档位指针改指新 id */
  remapCurrentSlot(plan);

  /* 5) 成功才落标记；失败保持原样，下次启动重试（上限 3 次） */
  if (!failed.length){
    try { localStorage.setItem(MIGRATE_KEY, String(Date.now())); } catch(e){}
    return { ok: true, mapped: mapped.length, failed: [] };
  }

  let tries = 1;
  try { tries = Number(localStorage.getItem(MIGRATE_KEY + '.tries') || 0) + 1; } catch(e){}
  try { localStorage.setItem(MIGRATE_KEY + '.tries', String(tries)); } catch(e){}
  if (tries >= 3){
    try { localStorage.setItem(MIGRATE_KEY, 'partial:' + Date.now()); } catch(e){}
  }
  return { ok: false, mapped: mapped.length, failed: failed, tries: tries };
}

/* 孤儿存档：键存在，但 id 对不上任何槽位（诊断中心第 3 项用） */
function orphanSaves(allSlots){
  const out = [];
  const slots = allSlots || SAVE_SLOTS.concat(STORY_SLOTS);
  try {
    for (let i = 0; i < localStorage.length; i++){
      const k = localStorage.key(i);
      if (!k || k.indexOf(SAVE_PREFIX) !== 0) continue;
      if (k.indexOf('.migrated.v17') >= 0) continue;
      const id = k.slice(SAVE_PREFIX.length);
      if (slots.some(s => s.id === id)) continue;
      const raw = localStorage.getItem(k) || '';
      const st = safeParseJSON(raw);
      out.push({
        key: k,
        id: id,
        size: raw.length,
        lastSave: (st && Number(st._lastSave)) || 0
      });
    }
  } catch(e){ return out; }
  return out;
}

/* =========================================================
   孤儿存档：清理（诊断中心用）
   ---------------------------------------------------------
   孤儿 = localStorage 里存着一个 story_xxx，但当前故事清单里
   已经没有这个 id（故事文件被删 / 改名 / 换了一台机器导入的旧档）。

   它们不会影响游玩，但会一直占着本地存储，也会在「存档」里留空位。
   这里提供一次清理：**先整份备份**，再删除；备份键只有一份，
   下一次清理会覆盖它 —— 不堆垃圾。
   ========================================================= */
const ORPHAN_BAK_KEY = 'ng.orphans.bak';

function purgeOrphanSaves(){
  const list = orphanSaves(SAVE_SLOTS.concat(STORY_SLOTS));
  if (!list.length) return { count: 0, failed: 0 };

  /* 备份：把原文整份塞进一个键，带时间戳，便于以后手工恢复 */
  try {
    const dump = {};
    list.forEach(o => { dump[o.key] = localStorage.getItem(o.key); });
    localStorage.setItem(ORPHAN_BAK_KEY, JSON.stringify({ at: Date.now(), saves: dump }));
  } catch (e) {
    /* 备份失败就不删 —— 宁可留着，也不能让玩家的进度凭空消失 */
    return { count: 0, failed: list.length, noBackup: true };
  }

  let failed = 0;
  list.forEach(o => {
    try { localStorage.removeItem(o.key); } catch (e) { failed++; }
  });
  return { count: list.length - failed, failed: failed };
}
