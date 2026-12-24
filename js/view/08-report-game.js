/* =========================================================
   夜莺 · 08-report-game.js
   重读褪色 · 公告 · 检测报告 · 游戏页 / 结局页
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 4817–5371 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.9 · ② 句子会记住你（重读计数 → 记忆褪色）
   ---------------------------------------------------------
   readCount 只存「读过几遍」：'夜id/节点id' → 1..9。

   v4.2 修正（用户报的「记忆褪色会永远存在」+「没过完就退出也算一次」）：
     旧写法在 **render 时**（= 刚踏进节点、一个字都还没显示）就 +1 并落盘。
     后果有两个，都被玩家撞上了：
       ① 这一夜没读完就退出 → 下一次进来同一节点直接读成「第二遍」，立刻褪色；
       ② 「重新开始本夜」只重置了 S.nights[...]，没动 readCount → 褪色永远在。
     现在的语义：**进入节点只登记（markNodeSeen），真正把这一屏读完
     （打字结束 / 跳过补齐 / 空节点直接出选项）才提交一次（commitReadCount）**。
     读一半就退出 = 没读过，下次仍是首读。

   · 同一节点因改设置 / 切主题 / 开面板而重渲染，key 没变，不涨。
   · 正文按次数上档：2 → 字变重、标点淡；3 及以上 → 更重、标点消失、多一道下划线。
   · 开关 settings.rereadFx 关掉 → 一律按首读渲染（语义：作者可以完全关掉这层）。
   ========================================================= */
let lastCountKey = null;      // 上一次**结算过**的节点 key（模块级，跨渲染有效）
let pendingCountKey = null;   // 已经踏进来、但还没读完的节点 key

/* 踏进节点：只登记，不动计数 */
function markNodeSeen(key){
  if (!key) return;
  pendingCountKey = key;
}

/* 这一屏读完了：结算一次（同一次会话内同一节点只记一次） */
function commitReadCount(){
  const key = pendingCountKey;
  if (!key) return;
  if (key === lastCountKey) return;         // 本次会话已经记过这个节点
  pendingCountKey = null;
  lastCountKey = key;
  if (!S) return;
  if (!S.readCount || typeof S.readCount !== 'object' || Array.isArray(S.readCount)){
    S.readCount = {};
  }
  const n = Math.round(Number(S.readCount[key])) || 0;
  if (n >= 9) return;                       // 上限 9：读一百遍也还是第 3 档
  S.readCount[key] = n + 1;
  save();                                   // 读完一次才落盘：中途退出不会留下「读过」的痕迹
}

/* 重新开始本夜 / 重置存档：抹掉这一夜的全部阅读痕迹，让褪色真正归零。
   不改这里的话，玩家重置后第一句话就是褪色的 —— 正是用户报的那条。 */
function clearReadCountOfNight(nightId){
  if (!S || !nightId) return 0;
  if (!S.readCount || typeof S.readCount !== 'object') return 0;
  const pre = nightId + '/';
  let n = 0;
  Object.keys(S.readCount).forEach(function (k){
    if (k.indexOf(pre) === 0){ delete S.readCount[k]; n++; }
  });
  /* 会话级记忆一起清：否则重置后重读同一个起点，lastCountKey 会让它不计数 */
  lastCountKey = null;
  pendingCountKey = null;
  return n;
}


function rereadFxOn(){
  return !(S && S.settings && S.settings.rereadFx === false);
}

/* v1.9d · 平滑滚动：设置里那颗开关的读数（关掉 = 原生滚动）
   lenisReady() 只回答「Lenis 这个库在位吗」，用于在设置里如实标注
   「库缺省 · 原生」—— 库不在位时开关照常显示，但点了也不会有效果，
   让界面说实话而不是装作开了。 */
function smoothScrollOn(){
  return !(S && S.settings && S.settings.smoothScroll === false);
}
function lenisReady(){ return !!(NGLenis && NGLenis.has && NGLenis.has()); }

function readCountOf(key){
  const raw = (S && S.readCount) ? Number(S.readCount[key]) : 0;
  return (Number.isFinite(raw) && raw > 0) ? Math.min(9, Math.round(raw)) : 0;
}

/* 当前正文该用哪一档：0 首读（不写 data-reread）/ 2 第二遍 / 3 第三遍及以上 */
function rereadLevel(){
  if (!rereadFxOn()) return 0;
  const night = currentNightCfg();
  const ns    = currentNightState();
  if (!night || !ns || !ns.node) return 0;
  const n = readCountOf(night.id + '/' + ns.node);
  return n >= 3 ? 3 : (n === 2 ? 2 : 0);
}

/* 设置里切换开关后不重渲染也立刻生效（重渲染会重建 DOM，白白多渲染一次） */
function applyRereadFx(){
  const flow = app.querySelector('.text-flow');
  if (!flow) return;
  const lv = rereadLevel();
  if (lv >= 2) flow.setAttribute('data-reread', String(lv));
  else flow.removeAttribute('data-reread');
}


/* =========================================================
   公告 · 首次打开弹一次
   ========================================================= */
const NOTICE_HTML = `
  <div class="panel notice-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('info')}先 说 几 句</h2>
        <button class="icon-btn" data-act="close-notice">关 闭${ICON('x')}</button>
      </div>

      <p class="notice-poem"
         data-i18n-zh="吾 有 樱 落 梦|事 无 重 樱 日"
         data-i18n-en="Nothing blooms twice|the same tree, another spring">吾 有 樱 落 梦<br>事 无 重 樱 日</p>

      <div class="notice-body">
        <p class="notice-p">花开的时候我看见了，落的时候我也在，前后不过十来天。
        <br>可第二年再开的那一树，已经不是我看过的那一树了。</p>

        <p class="notice-p">人也是这样。今天过了，就没有第二个今天。
        想说的话、想见的人、想做的事，别都推给「以后」——以后那个地方很小，
        装不下今天答应下来的事。</p>

        <p class="notice-p">所以我没把它写成一个能重来的故事。
        你读到的每一段，都只发生一次，过了就真的过了。</p>

        <p class="notice-p">已经走掉的日子，追不回来。
        <span class="hl">还握在手里的，别松手。</span></p>
      </div>

      <div class="notice-actions">
        <button class="btn" data-act="close-notice">${ICON('circle-check')}知 道 了</button>
      </div>
    </div>
  </div>`;

/* 公告是否已读过（只弹一次） */
function noticeSeen(){
  try { return localStorage.getItem(NOTICE_SEEN_KEY) === '1'; } catch(e){ return false; }
}

function showNotice(){
  document.querySelector('.notice-panel')?.remove();
  document.body.insertAdjacentHTML('beforeend', NOTICE_HTML);
  const el = document.querySelector('.notice-panel');
  if (!el) return;
  el.addEventListener('click', e => {
    if (e.target.closest('[data-act="close-notice"]')) closeNotice();
  });
  /* v4.9 · Esc 也能关掉公告（原来只有「知道了 / 关闭」两条路，
     键盘玩家按 Esc 会跳到面板后面去） */
  const onKey = function (e){
    if (e.key === 'Escape'){ document.removeEventListener('keydown', onKey, true); closeNotice(); }
  };
  document.addEventListener('keydown', onKey, true);
  /* 公告：面板 + 诗句逐字 + 正文段落三级错峰 */
  MO.enterPanel(el, 'settings');
  /* 先按当前语言落字，再交给逐字动画拆 —— 否则英文下打开公告会看到中文诗句 */
  try { if (window.NGI18N) NGI18N.apply(el); } catch(e){}
  MO.splitReveal(el.querySelector('.notice-poem'), { delay: 0.2, duration: 0.9, stagger: 0.07, y: 18 });
  MO.enterList(el, '.notice-p');
}

function closeNotice(){
  const el = document.querySelector('.notice-panel');
  try { localStorage.setItem(NOTICE_SEEN_KEY, '1'); } catch(e){}
  if (!el) return;
  let gone = false;
  const finish = () => { if (gone) return; gone = true; el.remove(); };
  MO.leavePanel(el, finish);
  setTimeout(finish, 900);
}

/* =========================================================
   v16 · 内嵌开始画面的一次性版本更新提示（仅首次展示一次）
   ========================================================= */
const WHATSNEW_V16_KEY = 'nightingale.whatsnew.v16';

function whatsNewV16Seen(){
  try { return localStorage.getItem(WHATSNEW_V16_KEY) === '1'; } catch(e){ return false; }
}

function showWhatsNewV16(force){
  if (!force && whatsNewV16Seen()) return false;
  if (document.querySelector('.ngv16-whatsnew')) return true;
  const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const items = isEn ? [
    ['✦', 'Pure Literary Atmosphere Restored', 'Removed cluttered bars, badges, ribbons, and drop-caps from default reading and home screens — giving the quiet night back to the story.'],
    ['☾', 'Refined Home & Reading Room Capsule', 'Restored the balanced 7-icon home dock and shaped the Reading Room quote entry into a serene translucent capsule.'],
    ['◈', 'Clearer Settings Categories', 'Upgraded Settings with prominent category headers and an instant 4×2 category grid on mobile so every control is effortless to find.'],
    ['✧', 'Layout Fixes & Anti-Flicker Stability', 'Fixed clipped tabs, shifted mobile choices, and desktop framing while keeping low-end GPU anti-flicker protection active.']
  ] : [
    ['✦', '回归纯粹文字意境', '默认关闭正文与首页上的多余浮条、角标、书签丝带与大字首，把安静的书页韵味还给故事本身。'],
    ['☾', '主页焕新与阅读舱胶囊', '标题页恢复克制匀称的原生七枚图标坞，阅读舱「每日一句」重塑为温润胶囊形态，轻点直达摘句与专注阅读。'],
    ['◈', '设置分类更清晰醒目', '夜莺调音台强化分区导航与分类题头横幅，手机端改用 4×2 分类方阵，全部设置一眼定位、零裁切。'],
    ['✧', '全站排版修复与稳帧防闪', '修复面板挤压、手机端选项偏移与小屏显示不全，延续低性能设备防闪护航，阅读始终稳定顺滑。']
  ];

  const html = `
  <div class="ngv16-whatsnew" role="dialog" aria-modal="true" aria-label="${isEn ? 'Nightingale v16 Update Notes' : '夜莺 v16 更新说明'}">
    <div class="ngv16-card">
      <div class="ngv16-head">
        <div>
          <div class="ngv16-badge">${isEn ? 'RELEASE · V16' : '版 本 更 新 · V16'}</div>
          <h3>${isEn ? 'Nightingale · v16 Notes' : '夜 莺 · v16 更 新 说 明'}</h3>
          <p>${isEn ? 'Less clutter, more quiet — returning to the poetic night you opened the door for.' : '减去喧嚣，留住意境——把夜晚重新交还给文字与安静的阅读。'}</p>
        </div>
        <button type="button" class="ngv16-x" data-v16-close aria-label="${isEn ? 'Close' : '关闭'}">✕</button>
      </div>
      <div class="ngv16-body">
        ${items.map(it => `
          <div class="ngv16-item">
            <span class="ngv16-item-ico" aria-hidden="true">${it[0]}</span>
            <div><strong>${it[1]}</strong><span>${it[2]}</span></div>
          </div>`).join('')}
      </div>
      <div class="ngv16-foot">
        <span class="ngv16-once">${isEn ? 'Shown once on first launch · Re-read anytime in Settings' : '仅首次打开提示一次 · 之后可在「设置 › 系统存档」重看'}</span>
        <button type="button" class="ngv16-ok" data-v16-close>${isEn ? 'Got it · Enter the Night' : '知 道 了 · 推 门 入 夜'}</button>
      </div>
    </div>
  </div>`;

  document.body.insertAdjacentHTML('beforeend', html);
  const wrap = document.querySelector('.ngv16-whatsnew');
  if (!wrap) return false;

  const onKey = function (e){
    if (e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
      document.removeEventListener('keydown', onKey, true);
      closeWhatsNewV16();
    }
  };
  wrap._v16Key = onKey;
  document.addEventListener('keydown', onKey, true);
  wrap.addEventListener('click', function (e){
    if (e.target === wrap || e.target.closest('[data-v16-close]')) {
      e.preventDefault();
      e.stopPropagation();
      closeWhatsNewV16();
    }
  });
  return true;
}

function closeWhatsNewV16(){
  try { localStorage.setItem(WHATSNEW_V16_KEY, '1'); } catch(e){}
  const wrap = document.querySelector('.ngv16-whatsnew');
  if (!wrap) return;
  if (wrap._v16Key) document.removeEventListener('keydown', wrap._v16Key, true);
  wrap.remove();
}

window.NGWhatsNew = {
  key: WHATSNEW_V16_KEY,
  seen: whatsNewV16Seen,
  show: showWhatsNewV16,
  close: closeWhatsNewV16
};

/* =========================================================
   进入游戏时的检测报告
   ---------------------------------------------------------
   为什么要有它：打包成 APK 之后网址由外壳决定 —— 加不上 ?debug=1，
   也打不开控制台，出了问题只能靠猜。所以把「该知道的全摆到屏幕上」：
     · 原因在最前（一句话说清哪里不对）
     · 明细在后（完整时间线 + 加载失败原因 + 运行环境）
     · 只有一枚「已知晓」按钮，点掉才继续进游戏，绝不挡路
   一切正常时：什么都不弹，直接进游戏。
   ========================================================= */
function stamp(){
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/* debug.js 里的一条事件 → 一句给人看的原因 */
function traceReason(r){
  const ev = String(r.事件 || ''), d = r.数据 || {};
  if (ev === 'error')          return '运行出错 · ' + (d.src || '(inline)') + (d.line ? ' 第' + d.line + ' 行' : '') + (d.message ? ' —— ' + d.message : '');
  if (ev === 'resource/error') return '资源加载失败 · ' + (d.src || '');
  if (ev === 'rejection')      return '异步错误 · ' + (d.message || '');
  if (ev === 'report/missing') return '故事文件没能加载';
  return ev.replace(/^\[提示\]\s*/, '');
}

/* 排查问题时最想知道的那几行 */
function envLines(){
  let storage = '可用';
  try { localStorage.setItem('__ng_t', '1'); localStorage.removeItem('__ng_t'); }
  catch(e){ storage = '不可用（' + ((e && e.name) || 'error') + '）'; }

  const slot = findSlot(currentSlotId) || {};

  const lines = [
    '链接      ' + location.href,
    '故事      ' + (currentStoryFile || '(未记录)') + ' · ' + ((CFG && CFG.meta && CFG.meta.title) || ''),
    '当前牌位  ' + (slot.name || currentSlotId || '(无)'),
    '本地存储  ' + storage,
    '运行环境  webcat ' + (window.webcat ? '已注入' : '未注入')
      + ' · 动效 ' + ((window.NGMotion && window.NGMotion.gsap) ? 'GSAP' : 'CSS')
      + ' · 追踪 ' + (window.NGTrace ? 'debug.js' : '无'),
    '视口      ' + window.innerWidth + '×' + window.innerHeight + ' · DPR ' + (window.devicePixelRatio || 1),
    'UA        ' + navigator.userAgent
  ];
  /* v6.5 · 路径脱敏：报告面板与诊断中心共用这一份环境行，统一在这里遮蔽，
     避免把 file:// 链接、故事文件名、内部键名暴露给看到报告的人。 */
  return (typeof ngMaskText === 'function') ? lines.map(ngMaskText) : lines;
}

/* 此刻该展示的问题：没内容返回 null */
function collectEntryReport(){
  const reasons = [];
  const lines   = [];

  // 1) 引擎自己抓到的（不依赖 debug.js）
  entryIssues.forEach(it => {
    reasons.push(it.reason);
    lines.push('[' + stamp() + '] engine  ' + it.reason
      + (it.detail ? '\n              ' + it.detail.split('\n').join('\n              ') : ''));
  });
  entryIssues = [];

  // 2) debug.js 的时间线：只取上次之后新出现的错误 / 提示
  if (window.NGTrace && typeof NGTrace.digest === 'function'){
    let d = null;
    try { d = NGTrace.digest(entryReportAt); } catch(e){ d = null; }
    if (d){
      if (typeof d.next === 'number') entryReportAt = d.next;
      (d.rows || []).forEach(r => {
        const txt = traceReason(r);
        reasons.push(txt);
        lines.push('[' + r.时间 + '] ' + String(r.类型 || '').padEnd(6) + ' ' + txt
          + (r.数据 ? '\n              ' + JSON.stringify(r.数据) : ''));
      });
      Object.keys(d.reasons || {}).forEach(f => {
        reasons.push('文件加载失败：' + f + '（' + d.reasons[f] + '）');
        lines.push('[  --  ] load    ' + f + ' —— ' + d.reasons[f]);
      });
    }
  }

  // 3) 运行环境：APK 里看不到网址、控制台，这几行最能定位问题
  lines.push('—— 运行环境 ——\n' + envLines().join('\n'));

  if (!reasons.length) return null;      // 只有环境信息＝没问题，不打扰玩家
  lastEntryReport = { reasons, lines };  // 存一份：手滑点掉了也能从「设置」翻回来
  return lastEntryReport;
}

/* 「设置 › 检测报告」：把最近一次的问题原样摆回来（APK 里没有控制台，
   这是唯一的复看入口）；确实没问题时，给一份环境快照 */
function showReportAgain(){
  const rep = collectEntryReport() || lastEntryReport;
  if (rep) showEntryReportPanel(rep, null);
  else showEntryReportPanel({
    reasons: ['本次没有发现问题'],
    lines:   ['—— 运行环境 ——\n' + envLines().join('\n')]
  }, null);
}

function reportHTML(rep){
  /* v1.8：只说人话 —— 总状态 + 前 3 条（阻断优先），技术细节默认折叠 */
  const diag = diagRunSync();
  const blocks = diag.issues.filter(i => i.level === 'block');
  const top = (blocks.length ? blocks : diag.issues).slice(0, 3);

  const rows = top.map(it => `
    <div class="line">
      <b>${escHTMLText(it.title || it.code)}</b>
      <span>${escHTMLText(it.why || '')}</span>
    </div>`).join('');
  const more = (blocks.length + diag.issues.length) > 3
    ? `<div class="line dim">…另有 ${Math.max(0, (blocks.length ? blocks.length : diag.issues.length) - 3)} 条</div>` : '';

  return `
  <div class="panel report-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('circle-x')}进 入 前 的 检 测</h2>
        <span class="report-count">${blocks.length ? blocks.length + ' 条阻断' : '需注意'}</span>
      </div>

      <div class="report-reason">
        <span class="report-tag">原 因</span>
        ${rows || '<div class="line">有些东西没能正常加载</div>'}${more}
      </div>

      <details class="report-more">
        <summary>技 术 细 节</summary>
        <pre class="report-pre">${escHTMLText((rep.lines || []).join('\n\n'))}</pre>
      </details>

      <div class="report-foot">
        <button class="btn ghost" data-act="report-diag">${ICON('alert-circle')}查 看 全 部 自 检 项</button>
        <button class="btn" data-act="close-report">${ICON('circle-check')}已 知 晓</button>
      </div>
    </div>
  </div>`;
}

/* 有问题：先把报告摆出来，点「已知晓」后再执行 next() 照常进游戏；
   没问题：直接 next()，不多一次点击、不多一帧等待 */
function showEntryReport(next){
  const rep = collectEntryReport();
  /* v1.8（§B6.6）：进入前只承载 block 级问题；warn / info 不再弹（不打扰原则） */
  const diag = diagRunSync();
  const hasBlock = diag.issues.some(i => i.level === 'block');

  if (!hasBlock){
    if (typeof next === 'function') next();
    return;
  }
  showEntryReportPanel(rep || { reasons: [], lines: [] }, next);
}

function showEntryReportPanel(rep, next){
  document.querySelector('.report-panel')?.remove();  document.body.insertAdjacentHTML('beforeend', reportHTML(rep));

  const el = document.querySelector('.report-panel');
  if (!el){ if (typeof next === 'function') next(); return; }

  el.addEventListener('click', e => {
    /* v1.8：报告 → 诊断中心（先关报告再开面板，避免两层叠着） */
    if (e.target.closest('[data-act="report-diag"]')){
      if (el.dataset.closing) return;
      el.dataset.closing = '1';
      el.remove();
      if (typeof next === 'function') next();
      setTimeout(() => openDiag(''), 120);
      return;
    }
    if (!e.target.closest('[data-act="close-report"]')) return;   // 只认这一枚按钮
    if (el.dataset.closing) return;                               // 防手快连点
    el.dataset.closing = '1';

    let gone = false;
    const finish = () => {
      if (gone) return; gone = true;
      el.remove();
      if (typeof next === 'function') next();                     // 关掉报告 → 进游戏
    };
    MO.leavePanel(el, finish);
    setTimeout(finish, 900);
  });

  MO.enterPanel(el, 'settings');
  MO.enterList(el, '.report-reason .line');
}

/* 进游戏「过程中」才冒出来的问题（渲染报错、资源加载失败、节点失效…）：
   上面那次检测已经弹过了，这些新的一律补在游戏画面上，同样一枚「已知晓」 */
function reportLateIssues(){
  const rep = collectEntryReport();
  const diag = diagRunSync();
  const hasBlock = diag.issues.some(i => i.level === 'block');
  if (rep && hasBlock) showEntryReportPanel(rep, null);
}

/* v2.2 · 自动阅读的 HUD 指示（播放 / 暂停）
   —— 一个按钮三种状态，全部走 data-auto-state，样式见 css/ux.css：
        off     暗着的 play 图标（可发现、不抢注意力）
        playing pause 图标 + 金点（点一下 = 暂停）
        paused  play 图标 + 半亮金点（点一下 = 继续）
   只有图标与颜色变化，没有动画 —— 常驻零成本 */
function autoHudHTML(){
  const s = NGAuto.hudState();
  return `<button class="icon-btn auto-btn" data-act="auto" data-auto-state="${s}"
    aria-pressed="${s === 'off' ? 'false' : 'true'}" aria-label="自 动 阅 读"
    title="自 动 阅 读（A）"><span class="auto-play">${ICON('play')}</span><span class="auto-pause">${ICON('pause')}</span><i class="auto-dot"></i></button>`;
}

/* v11.6 · 表：氧气 / 电量 / 剩下的时间。故事写了 CFG.meter 才出现 */
function meterHTML(ns){
  const m = (CFG && CFG.meter) || null;
  if (!m || !ns) return '';
  const v   = (typeof ns.meter === 'number') ? ns.meter : (typeof m.start === 'number' ? m.start : 100);
  const min = (typeof m.min === 'number') ? m.min : 0;
  const max = (typeof m.max === 'number') ? m.max : Math.max((typeof m.start === 'number' ? m.start : 100), v);
  const pct = max > min ? Math.max(0, Math.min(100, (v - min) / (max - min) * 100)) : 0;
  const warn = (typeof m.warnAt === 'number') ? (v <= m.warnAt) : (pct <= 20);
  const unit = m.unit || '';
  const shown = (unit === '%' && Math.abs(v - Math.round(v)) > 0.05) ? v.toFixed(1) : String(Math.round(v));
  return `<div class="meter${warn ? ' low' : ''}">
    <span class="meter__name">${escHTML(m.name || '')}</span>
    <span class="meter__bar"><i style="width:${pct.toFixed(1)}%"></i></span>
    <b class="meter__v">${shown}${escHTML(unit)}</b>
  </div>`;
}

function gameHTML(node, paras, ctx){
  /* v11.0：每句可以带自己的动画 / 字体 / 颜色（见 03-fx-boot.js 的 ngStyle）。
     --i 是句序，CSS 用它错开入场，读起来才不像整块翻页。 */
  const textHTML = paras.map((p, i) => `<p class="${p.type}${p.cls ? ' ' + p.cls : ''}" style="--i:${i}${p.vars ? ';' + p.vars : ''}"></p>`).join('');
  const ns = ctx.S;
  /* v1.9 · ②：第二遍 → 2，第三遍及以上 → 3；首读不写（走默认样式） */
  const reread = rereadLevel();
  const rereadAttr = reread >= 2 ? ` data-reread="${reread}"` : '';
  const showStats = ((CFG.settings || {}).features || {}).statsBar && (ns.memory > 0 || ns.bond > 0);
  /* 选项底栏（默认）：固定在屏幕下沿，全部输出完才滑上来 */
  const dock = choicesDock();
  /* v4.9 · 阅读进度：本夜走过多少节点 / 一共多少节点。
     只是一条 2px 的线，但它回答「我还要读多久」——原来只能靠数线索猜。 */
  const nightCfg = currentNightCfg();
  const nodeTotal = nightCfg && nightCfg.nodes ? Object.keys(nightCfg.nodes).length : 0;
  /* 当前正在读的这一节也算「走过」—— 否则刚从标题进正文时进度条是 0%，
     看起来像坏了（visited 只在离开节点时才记）。 */
  const nodeDone  = Math.min(nodeTotal, Object.keys(ns.visited || {}).length + 1);
  const readPct   = nodeTotal > 0 ? Math.min(100, Math.round(nodeDone / nodeTotal * 100)) : 0;
  /* v8.0 · 侧栏进度：成就 / 结局，都取现成数据 */
  const nsAchOn   = ((CFG.settings || {}).features || {}).achievements;
  const nsAchAll  = CFG.achievements || [];
  const nsAchTotal= nsAchAll.length;
  const nsAchGot  = S.achievements.length;
  const nsAchPct  = nsAchTotal > 0 ? Math.min(100, Math.round(nsAchGot / nsAchTotal * 100)) : 0;
  const nsMemAll  = CFG.memories || [];
  const nsMemTotal= nsMemAll.length;
  const nsMemGot  = S.seenMemories.length;
  const nsMemPct  = nsMemTotal > 0 ? Math.min(100, Math.round(nsMemGot / nsMemTotal * 100)) : 0;

  /* v8.0 · 宽屏正文页侧栏：草图里正文页右侧框了「成就 / 经历」。
     包一层 .game-stage，窄屏 display:contents 保持原样；宽屏排三栏，
     左栏当前夜与线索、右栏成就与结局，都不碰 .text-box（打字机 / 滚动照旧）。 */
  const stageHTML = `
    <div class="game-stage">
      <aside class="game-side side-left" aria-hidden="true">
        <div class="side-brand">${CFG.meta.title || '夜 莺'}</div>
        <div class="side-night"><em>正 在 读</em><b>${escHTML((currentNightCfg() || {}).name || '')}</b></div>
        <div class="side-prog"><span style="width:${readPct}%"></span><label>本 夜 进 度 ${readPct}%</label></div>
        <div class="side-clues">${ICON('search')}线 索 <b>${ns.clues.length}</b></div>
      </aside>
      <div class="text-box viewport">
        <div class="text-flow"${rereadAttr}>${textHTML}</div>
      </div>
      <aside class="game-side side-right" aria-hidden="true">
        <div class="side-panel">
          <div class="side-panel__head">${ICON('award')}<span>成 就</span><b>${nsAchGot} / ${nsAchTotal}</b></div>
          <div class="side-bar"><span style="width:${nsAchPct}%"></span></div>
        </div>
        <div class="side-panel">
          <div class="side-panel__head">${ICON('moon-star')}<span>结 局</span><b>${nsMemGot} / ${nsMemTotal}</b></div>
          <div class="side-bar"><span style="width:${nsMemPct}%"></span></div>
        </div>
      </aside>
    </div>`;

  return `
  <section class="screen game-screen" data-cursor="${cursorStyle()}" data-tw="${twEffect()}"
    style="--read-scale:${readScale()};--read-line:${readLine()}">
    <div class="ng-read-progress" aria-hidden="true"><i style="width:${readPct}%"></i></div>
    <header class="hud">
      <div class="hud-left">
        <button class="icon-btn" data-act="clues">${ICON('search')}线 索 <em>${ns.clues.length}</em></button>
        <!-- v7.5 · 摘句：读完一句就能收下它，不必等到结局 -->
        <button class="icon-btn quote-btn" data-act="quote" title="摘 句 · 收下这一句（Q）" aria-label="摘 句">${ICON('bookmark')}</button>
        ${meterHTML(ns)}
        ${showStats ? `
          <div class="stats">
            <span class="stat" data-k="mem">${ICON('bookmark')}记 忆 <b>${ns.memory}</b></span>
            ${ns.bond > 0 ? `<span class="stat" data-k="bond">${ICON('link')}羁 绊 <b>${ns.bond}</b></span>` : ''}
          </div>` : ''}
      </div>
      <div class="hud-right">
        ${autoHudHTML()}
        <!-- v4.4 · 语言：与设置里的分段条同源，点一下切到另一种语言 -->
        <button class="icon-btn" data-act="lang" title="语言 / Language" aria-label="语言 / Language">${ICON('languages')}</button>
        <button class="icon-btn" data-act="immerse" title="沉浸阅读 · 提灯（H）" aria-label="沉浸阅读">${ICON('lamp')}</button>
        <button class="icon-btn" data-act="log" title="回看" aria-label="回看">${ICON('file-text')}</button>
        <button class="icon-btn" data-act="ngat-open" title="夜莺工坊 · 星图与声景" aria-label="夜莺工坊">${ICON('sparkles')}</button>
        <button class="icon-btn" data-act="settings" title="设 置" aria-label="设 置">${ICON('settings')}</button>
        <button class="icon-btn" data-act="menu" title="菜单" aria-label="菜单">${ICON('menu')}</button>
      </div>
    </header>
    ${stageHTML}
    <div class="choices${dock ? ' dock' : ''}" id="choices"></div>
  </section>`;
}

/* v11.7 · 这一夜的脚印：每个走过的节点一行，点开是那一段原文 */
function ngPlain(t){
  if (typeof t === 'string') return t;
  if (t && typeof t.content === 'string') return t.content;
  return '';
}
function ngStrip(s){
  return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
/* v18.0 · 这一夜的潮汐：根据真实驻留时长与抉择起伏，绘一缕极简情绪曲线，零打分 */
function tideHTML(ns){
  const night = (typeof currentNightCfg === 'function') ? currentNightCfg() : null;
  if (!night || !night.nodes || !ns) return '';
  const ids = Array.isArray(ns.trail) ? ns.trail : [];
  const uniq = [];
  const seen = {};
  ids.forEach(id => {
    if (!seen[id] && night.nodes[id]) { seen[id] = 1; uniq.push(id); }
  });
  if (uniq.length < 3) return '';
  const dwell = (ns.dwell && typeof ns.dwell === 'object') ? ns.dwell : {};
  const vals = uniq.map(id => {
    const n = night.nodes[id];
    const base = typeof dwell[id] === 'number' ? dwell[id] : 4;
    const bonus = (n.gainClue ? 3 : 0) + (Array.isArray(n.choices) && n.choices.length >= 2 ? 2 : 0);
    return Math.min(60, base + bonus);
  });
  const maxV = Math.max.apply(null, vals.concat([8]));
  const W = 320, H = 56, padX = 14, padY = 11;
  const stepX = (W - padX * 2) / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => ({
    x: +(padX + i * stepX).toFixed(1),
    y: +(H - padY - (v / maxV) * (H - padY * 2)).toFixed(1),
    id: uniq[i],
    v: v,
    sec: typeof dwell[uniq[i]] === 'number' ? dwell[uniq[i]] : 0
  }));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++){
    const prev = pts[i - 1], cur = pts[i];
    const cx = +((prev.x + cur.x) / 2).toFixed(1);
    d += ` C ${cx} ${prev.y}, ${cx} ${cur.y}, ${cur.x} ${cur.y}`;
  }
  const area = d + ` L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`;
  let peak = pts[0];
  pts.forEach(p => { if (p.v > peak.v) peak = p; });
  const peakNode = night.nodes[peak.id] || {};
  const peakLines = (peakNode.text || []).map(ngPlain).map(ngStrip).filter(Boolean);
  const snippet = peakLines[0] ? (peakLines[0].length > 16 ? peakLines[0].slice(0, 16) + '…' : peakLines[0]) : '';
  const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const note = snippet
    ? (isEn
        ? `Longest pause near “${snippet}”${peak.sec > 1 ? ` · ${peak.sec}s` : ''}`
        : `这一夜停留最久之处：「${snippet}」${peak.sec > 1 ? ` · ${peak.sec} 秒` : ''}`)
    : (isEn ? 'The quiet rhythm of tonight\'s reading' : '这一夜无声起伏的阅读脉搏');

  return `<div class="ending-tide" aria-label="${isEn ? 'Tide of Tonight' : '这一夜的潮汐'}">
    <div class="ending-tide__head"><span>${isEn ? 'T I D E &nbsp; O F &nbsp; T O N I G H T' : '这 一 夜 的 潮 汐'}</span></div>
    <svg class="ending-tide__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ngTideFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="currentColor" stop-opacity=".22"/>
          <stop offset="100%" stop-color="currentColor" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path class="ending-tide__area" d="${area}" fill="url(#ngTideFill)"/>
      <path class="ending-tide__line" d="${d}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      <circle class="ending-tide__halo" cx="${peak.x}" cy="${peak.y}" r="6" fill="currentColor" opacity=".18"/>
      <circle class="ending-tide__dot" cx="${peak.x}" cy="${peak.y}" r="2.4" fill="currentColor"/>
    </svg>
    <p class="ending-tide__note">${escHTML(note)}</p>
  </div>`;
}

function trailHTML(ns){
  const night = (typeof currentNightCfg === 'function') ? currentNightCfg() : null;
  if (!night || !night.nodes) return '';
  const ids = Array.isArray(ns && ns.trail) ? ns.trail : [];
  if (ids.length < 3) return '';
  const canRewind = !!(S && Array.isArray(S.seenMemories) && S.seenMemories.length >= 1 && ns && ns.snaps);
  const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const seen = {};
  const rows = [];
  ids.forEach((id, i) => {
    if (seen[id]) return;
    seen[id] = 1;
    const n = night.nodes[id];
    if (!n) return;
    const lines = (n.text || []).map(ngPlain).map(ngStrip).filter(Boolean);
    if (!lines.length) return;
    const head = lines[0].length > 26 ? lines[0].slice(0, 26) + '…' : lines[0];
    const hasSnap = canRewind && !!ns.snaps[id];
    const badge = hasSnap ? `<em class="trail__fork">${isEn ? 'branch' : '分岔'}</em>` : '';
    const rew = hasSnap
      ? `<div class="trail__act"><button type="button" class="trail__rewind" data-act="rewind-node" data-node="${escHTML(id)}">↺ ${isEn ? 'Rewind here' : '回到此处重选'}</button></div>`
      : '';
    rows.push('<details class="trail__i"><summary><span class="trail__n">' +
      String(i + 1).padStart(2, '0') + '</span><span class="trail__txt">' + escHTML(head) + '</span>' + badge +
      '</summary><p>' + escHTML(lines.join(' ')) + '</p>' + rew + '</details>');
  });
  if (rows.length < 3) return '';
  return '<div class="trail"><div class="trail__head">这 一 夜 的 脚 印 · ' + rows.length + ' 步</div>' +
         rows.join('') + '</div>';
}

function endingHTML(node, paras){
  const e = (CFG.memories || []).find(x => x.id === node.ending) || {};
  const storyHTML = paras.map((p, i) => `<p class="${p.type}${p.cls ? ' ' + p.cls : ''}" style="--i:${i}${p.vars ? ';' + p.vars : ''}"></p>`).join('');
  /* 本夜小结：走过多少节点 / 拿了多少线索 / 这次有什么新东西 */
  const ns        = currentNightState();
  const clueTotal = Object.keys(CFG.clues || {}).length;
  const walked    = Object.keys(ns.visited || {}).length;
  const run       = (lastEndingInfo && lastEndingInfo.id === node.ending) ? lastEndingInfo : null;

  return `
  <section class="screen game-screen ending-screen" data-cursor="${cursorStyle()}" data-tw="${twEffect()}"
    style="--ec:${e.color || 'var(--gold)'}">
    <header class="hud">
      <div class="hud-left">
        <button class="icon-btn" data-act="clues">${ICON('search')}线 索 <em>${currentNightState().clues.length}</em></button>
      </div>
      <div class="hud-right">
        ${autoHudHTML()}
        <!-- v4.4 · 语言：与设置里的分段条同源，点一下切到另一种语言 -->
        <button class="icon-btn" data-act="lang" title="语言 / Language" aria-label="语言 / Language">${ICON('languages')}</button>
        <button class="icon-btn" data-act="immerse" title="沉浸阅读 · 提灯（H）">${ICON('lamp')}</button>
        <button class="icon-btn" data-act="log" title="回看">${ICON('file-text')}</button>
        <button class="icon-btn" data-act="menu" title="菜单">${ICON('menu')}</button>
      </div>
    </header>

    <div class="ending-wrap">
      <div class="ending-symbol">${e.symbol || '✦'}</div>
      <div class="ending-end-tag">E N D &nbsp; ${e.no || ''}</div>
      <h2 class="ending-name">${e.name || ''}</h2>
      <div class="ending-rule"></div>

      <div class="ending-story">${storyHTML}</div>

      ${e.epilogue ? `<div class="ending-epilogue${/^[「“"]/.test(e.epilogue) ? ' has-quote' : ''}">${e.epilogue}</div>` : ''}

      <!-- v7.2 · 结局回声：走完一条线后，夜莺基于这一趟真实足迹写的一段话。
           由 18-echo.js 在渲染后异步填充；设置里可关，关掉就移除这块。 -->
      <div class="ending-echo" aria-live="polite"></div>

      ${tideHTML(ns)}
      ${trailHTML(ns)}
      ${(ns.asked || ns.unasked) ? `<div class="ending-ask">问 出 口 <b>${ns.asked || 0}</b> 次 · 没 问 <b>${ns.unasked || 0}</b> 次</div>` : ''}
      <div class="ending-stats">
        <span>线 索 <b>${ns.clues.length}</b>/${clueTotal}</span>
        <span>节 点 <b>${walked}</b></span>
        <span>记 忆 <b>${ns.memory}</b></span>
        ${ns.bond > 0 ? `<span>羁 绊 <b>${ns.bond}</b></span>` : ''}
      </div>
      ${run && (run.fresh || run.newAch > 0) ? `
      <div class="ending-new">
        ${run.fresh ? '<span>新 结 局</span>' : ''}
        ${run.newAch > 0 ? `<span>新 成 就 · ${run.newAch}</span>` : ''}
      </div>` : ''}

      <div class="ending-progress">已 点 亮 <b>${S.seenMemories.length}</b> / ${(CFG.memories || []).length} 个 结 局</div>

      <!-- v7.3 · 结局注脚：读完这一夜后，你可以留下自己的一句话。
           由 19-note.js 在渲染后接管；写过就显示你上次留下的那句。 -->
      <div class="ending-note"></div>

      <div class="ending-actions">
        <button class="btn" data-act="restart-night">${ICON('rotate-ccw')}再 来 一 夜</button>
        <button class="btn ghost" data-act="v12-postcard">${ICON('image')}明 信 片</button>
        <button class="btn ghost" data-act="memories">${ICON('moon-star')}回 忆</button>
        <button class="btn ghost" data-act="title">${ICON('house')}回 到 标 题</button>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   游戏内「菜单」—— 右上角 ≡ 打开
   ========================================================= */
function gameMenuHTML(){
  const night = currentNightCfg();
  const ns    = currentNightState();
  const slot  = findSlot(currentSlotId) || {};
  const meta  = [night ? night.name : '', slot.name || ''].filter(Boolean).join(' · ');

  const clueTotal = Object.keys(CFG.clues || {}).length;
  const memTotal  = (CFG.memories || []).length;
  const achTotal  = (CFG.achievements || []).length;
  const achOn     = ((CFG.settings || {}).features || {}).achievements;
  const nightGot  = S.unlockedNights.length;

  /* 双列磁贴：点一下直达对应面板（从菜单进子面板时，关闭会退回菜单一层） */
  const tile = (act, icon, label, note) => `
    <button class="menu-tile ng-card" data-act="${act}">
      <span class="mt-label">${ICON(icon)}${label}</span>
      ${note ? `<em>${note}</em>` : ''}
    </button>`;

  return `
  <div class="panel menu-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('menu')}菜 单</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>

      <div class="panel-menu">
        <button class="btn" data-act="close-panel">${ICON('play')}继 续 阅 读</button>
        <button class="btn ghost" data-act="log">${ICON('file-text')}回 看 读 过 的</button>
      </div>

      <hr class="ng-divider">
      <div class="menu-group">
        <div class="menu-group-title">收 集</div>
        <div class="menu-grid">
          ${tile('clues', 'search', '线 索', `${ns.clues.length} / ${clueTotal}`)}
          ${tile('memories', 'moon-star', '回 忆', `${S.seenMemories.length} / ${memTotal}`)}
          ${tile('v12-open', 'sparkles', '阅 读 舱', '手账 · 摘句 · 专注')}
          ${tile('ngat-open', 'sparkles', '夜 莺 工 坊', '氛围 · 声景 · 星图')}
          ${achOn ? tile('achievements', 'award', '成 就', `${S.achievements.length} / ${achTotal}`) : ''}
          ${CFG.nights.length > 1 ? tile('nights', 'moon', '夜', `${nightGot} / ${CFG.nights.length}`) : ''}
        </div>
      </div>

      <hr class="ng-divider">
      <div class="menu-group">
        <div class="menu-group-title">设 置</div>
        <div class="menu-grid">
          ${tile('saves', 'layers', '切 换 故 事', slot.name || '')}
          ${tile('settings', 'settings', '设 置', '打字 · 光影 · 朗读')}
        </div>
      </div>

      <hr class="ng-divider">
      <div class="menu-group">
        <div class="menu-group-title">离 开</div>
        <div class="panel-menu">
          <button class="btn ghost" data-act="restart-night-ask">${ICON('rotate-ccw')}从 头 开 始 本 夜</button>
          <button class="btn ghost" data-act="title">${ICON('house')}返 回 主 界 面</button>
        </div>
      </div>

      <p class="panel-note">当 前 · ${meta}</p>
    </div>
  </div>`;
}

function startGameTyping(paras){
  const els = [...app.querySelectorAll('.text-flow p')];
  if (!els.length){ appendChoices(); return; }   // 空文本节点也直接出选项，避免卡死

  /* 先把阅读视窗摆好（行高 → 高度 → 底栏占位），再开打字：
     否则第一屏的「每屏行数」会晚一帧才生效 */
  resetFollow();
  layoutTextBox();

  const myId = ++typer.runId;
  /* 整屏入场动画会短暂改变几何，动画结束后再校正一次（不重建 DOM，快切节点则跳过） */
  setTimeout(() => { if (typer.runId === myId) { layoutTextBox(); followTick(null); } }, 700);
  typer.active = true; typer.skip = false;
  const o = typingOpts();

  /* v1.9d：打字期间 Lenis 让位 —— 这段时间滚动由「自动跟随」程序写 scrollTop，
     两套一起写会互相拽。打完字（onDone）才把惯性滚动还回来。 */
  NGLenis.suspend();

  runTypingBackend(els, paras.map(p => p.html), myId, {
    baseDelay:  o.baseDelay,
    punctDelay: o.punctDelay,
    commaDelay: o.commaDelay,
    paraDelay:  o.paraDelay,
    jitter:     o.jitter,
    instant:    o.instant,
    resolve: () => typingOpts(),          // 设置里换方案，下一段立刻生效
    onChar:     (el) => followTick(el),   // 跟随滚动：每两个字量一次几何
    /* v11.1：这一句打完了 —— 放行它的「强调」动画（抖 / 闪 / 心跳 / 故障）。
       入场动画不受影响，它们从挂上 DOM 就开始跑了。 */
    onParaDone: (el, pi) => {
      if (el && el.classList) el.classList.add('ng-go');
      followTick(el);
      if (pi < els.length - 1) markOutLines();
    },
    onPara: (text) => speakAndWait(text, myId),
    /* 全部输出完：把最后一句停稳 → 选项底栏才滑上来
       v1.9d：这一刻才把平滑滚动还回来（打字期间它是停的） */
    onDone: () => {
      /* 跳过 / 秒读时 onParaDone 不一定逐句来 —— 收尾补一次，别让哪句卡在 paused */
      els.forEach(el => { if (el && el.classList) el.classList.add('ng-go'); });
      scrollToEnd(); appendChoices(); NGLenis.resume();
    }
  });
}
function startEndingTyping(paras){
  const els = [...app.querySelectorAll('.ending-story p')];
  /* v4.2：结局是一屏到底、不会调 appendChoices，读完的结算点得自己挂一个。
     没有任何段落时也算当场读完（否则这一屏永远不计，重读一次还是首读）。 */
  if (!els.length){ commitReadCount(); return; }
  const myId = ++typer.runId;
  typer.active = true; typer.skip = false;
  const o  = typingOpts();
  const tw = (CFG.settings && CFG.settings.typewriter) || {};

  // 结局页整体比正文慢一档：包一层，让 resolve 也带上同样的偏移
  const pace = q => ({
    baseDelay:  q.instant ? 0 : q.baseDelay + 4,
    punctDelay: q.punctDelay + 20,
    commaDelay: q.commaDelay + 20,
    paraDelay:  q.paraDelay + 60,
    jitter:     q.jitter,
    instant:    q.instant
  });

  runTypingBackend(els, paras.map(p => p.html), myId, Object.assign(pace(o), {
    startDelay: tw.endStartDelay,
    resolve: () => pace(typingOpts()),
    onPara: (text) => speakAndWait(text, myId, TTS_VOICE_END),
    onParaDone: (el) => { if (el && el.classList) el.classList.add('ng-go'); },
    onDone: () => {
      els.forEach(el => { if (el && el.classList) el.classList.add('ng-go'); });
      commitReadCount(); revealEndingActions();
    }   // v4.2：读完结局才记一次
  }));
}

/* =========================================================
   v4.9 · 结局屏：读完最后一拍，镜头往下让一屏
   ---------------------------------------------------------
   问题：结局屏的小结与三个出口（再来一夜 / 回忆 / 回到标题）在 390×844 上
   落在 1066px 处 —— 首屏之外，而这一屏看起来「已经结束了」，玩家不会想到
   还要往下滚。结果就是读完了结局却停在半屏空白上。

   处理：读完、留一拍，把出口滚进视野。三个约束：
     · 只在「一屏装不下」时动 —— 装得下就什么都不做；
     · 只在玩家还没自己滚过时动（scrollTop > 12 视为他已经在看了）；
     · 尊重动效档位：off 档直接跳，不播平滑滚动。
   ========================================================= */
function revealEndingActions(){
  if (view !== 'ending') return;
  const act = app.querySelector('.ending-screen .ending-actions');
  if (!act) return;

  /* 本项目的滚动容器是 body（html,body{height:100%} 让 body 成为 scrollport），
     而不是 documentElement —— 所以不能只认 document.scrollingElement。 */
  const h = document.documentElement, b = document.body;
  const sc = (b.scrollHeight - b.clientHeight > 4) ? b
           : (h.scrollHeight - h.clientHeight > 4) ? h : null;
  if (!sc) return;                                   // 一屏装得下
  const max = Math.round(sc.scrollHeight - sc.clientHeight);
  if (max <= 8) return;

  setTimeout(() => {
    if (view !== 'ending' || !act.isConnected) return;
    if (sc.scrollTop > 12) return;                   // 玩家自己已经在往下看
    const rect = act.getBoundingClientRect();
    const over = Math.round(rect.bottom - window.innerHeight + 20);
    if (over <= 8) return;                           // 出口本来就在屏内
    const top = Math.min(max, Math.max(0, Math.round(sc.scrollTop + over)));
    const smooth = !(window.NGMotion && window.NGMotion.reduce);
    try {
      sc.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    } catch (e){
      sc.scrollTop = top;                            // 老内核不认 options
    }
  }, 1150);
}
