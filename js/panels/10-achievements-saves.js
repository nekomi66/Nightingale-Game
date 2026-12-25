/* =========================================================
   夜莺 · 10-achievements-saves.js
   成就页 · 夜晚 · 故事卡 · 存档码 · 存档列表
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 5749–6567 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.8 · 成就页（R2）
   ---------------------------------------------------------
   L1 进度环 + L2 筛选/排序 + L3 最近解锁 + L4 系列分组 + L5 卡片网格
   + 详情浮层。三条硬规则：
     1) 未解锁条目的 name / desc / symbol **绝不进 DOM**（防剧透）
     2) 筛选 / 排序只改 DOM（不整页重建、不丢滚动位置）
     3) 同屏错峰目标 ≤12（--i 一律 Math.min(i, 12)）
   ========================================================= */
const ACH_RARITY = { ending: 'rare', memoryAll: 'legend' };
const ACH_SERIES = { ending: '结局', memoryAll: '结局', cluesCount: '探索', allClues: '探索' };
const RARITY = {
  common: { pips: 1, name: '常 见', color: 'var(--ink-dim)' },
  rare:   { pips: 2, name: '稀 有', color: '#b898c8' },
  legend: { pips: 3, name: '传 说', color: 'var(--gold)' }
};
/* 面板实例级 UI 状态：不进存档（与 SET_FOLDS / sfxOpenEv 同规格） */
const ACH_VIEW = { filter: 'all', sort: 'default', openId: null };

/* 引擎侧统一写 --i：同屏 GSAP / CSS 错峰目标 ≤12 */
function vi(i){ return Math.min(Number(i) || 0, 12); }

function achViewOf(a){
  const u = (a && a.unlock) || {};
  return {
    rarity: (a && a.rarity) || ACH_RARITY[u.type] || 'common',
    series: (a && a.series) || ACH_SERIES[u.type] || '旅程',
    hidden: !!(a && a.hidden === true),
    hint:   (a && a.hint) || ''
  };
}

function memNameOf(id){
  const m = (CFG.memories || []).find(x => x.id === id);
  return m ? (m.name || id) : id;
}
function nightNameOf(id){
  const n = (CFG.nights || []).find(x => x.id === id);
  return n ? (n.name || id) : id;
}

/* 人话解锁条件（5 种 unlock.type + 4 种补充） */
function achHow(a){
  const u = (a && a.unlock) || {};
  switch (u.type){
    case 'flag':       return '在故事里做出某个选择';
    case 'ending':     return '抵达结局「' + memNameOf(u.id) + '」';
    case 'night':      return '解锁「' + nightNameOf(u.id) + '」并走进去';
    case 'cluesCount': return '在一次旅程中收集 ' + (u.count || 0) + ' 条线索';
    case 'allClues':   return '收齐本夜全部线索';
    case 'memoryMin':  return '记忆累积到 ' + (u.value || 0);
    case 'bondMin':    return '羁绊累积到 ' + (u.value || 0);
    case 'memoryAll':  return '点亮全部 ' + ((u.ids || []).length) + ' 个结局';
    case 'condition':  return '满足一组剧情条件';
    default:           return '继续读下去 · 它会在某个时刻亮起来';
  }
}

function achPips(rarity){
  const r = RARITY[rarity] || RARITY.common;
  let out = '';
  for (let i = 0; i < r.pips; i++) out += '<i></i>';
  return out;
}

function achievementsHTML(){
  const all = (CFG.achievements || []);
  if (!all.length){
    return `
  <div class="panel ach-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('award')}成 就</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>
      <div class="ng-empty">
        <b>成 就 还 没 准 备 好</b>
        <span>检查 nightingale.config.js 的 achievements 段</span>
      </div>
    </div>
  </div>`;
  }

  const gotIds = S.achievements;
  const total  = all.length;
  const gotN   = all.filter(a => gotIds.includes(a.id)).length;
  const pct    = total ? Math.round(gotN / total * 100) : 0;
  const at     = S.achievementAt || {};
  const isNew  = Array.isArray(S.achievementNew) ? S.achievementNew : [];

  /* —— L1 总进度 —— */
  const hero = `
    <div class="ach-hero">
      <svg class="ach-ring" viewBox="0 0 84 84" aria-hidden="true">
        <circle class="ach-ring__bg" cx="42" cy="42" r="36"></circle>
        <circle class="ach-ring__fg" cx="42" cy="42" r="36" style="--p:${pct}"></circle>
      </svg>
      <div class="ach-hero__txt">
        <b class="ach-hero__num">${gotN} / ${total}</b>
        <span class="ach-hero__tip">${gotN >= total ? '全 部 收 齐' : '还 差 ' + (total - gotN) + ' 条 就 全 了'}</span>
      </div>
    </div>`;

  /* —— L2 筛选 + 排序 —— */
  const chip = (act, key, val, label) => {
    const on = (key === 'f' ? ACH_VIEW.filter : ACH_VIEW.sort) === val;
    return `<button type="button" class="chip ${on ? 'is-on' : ''}" data-act="${act}"
      data-${key === 'f' ? 'f' : 's'}="${val}" aria-pressed="${on ? 'true' : 'false'}">${label}</button>`;
  };
  const tools = `
    <div class="ach-tools">
      <div class="ach-chips" role="group" aria-label="筛选">
        ${chip('ach-filter', 'f', 'all', '全 部')}
        ${chip('ach-filter', 'f', 'got', '已 解 锁')}
        ${chip('ach-filter', 'f', 'locked', '未 解 锁')}
      </div>
      <div class="ach-chips ach-chips--sort" role="group" aria-label="排序">
        ${chip('ach-sort', 's', 'default', '默 认')}
        ${chip('ach-sort', 's', 'rarity', '稀 有 度')}
        ${chip('ach-sort', 's', 'recent', '最 近 解 锁')}
      </div>
    </div>`;

  /* —— L3 最近解锁（≤3 条，只列有时间戳的）—— */
  const recentIds = Object.keys(at)
    .filter(id => gotIds.includes(id) && all.some(a => a.id === id))
    .sort((x, y) => (at[y] || 0) - (at[x] || 0))
    .slice(0, 3);
  const recent = recentIds.length ? `
    <div class="ach-recent">
      ${recentIds.map(id => {
        const a = all.find(x => x.id === id) || { name: id, symbol: '✦' };
        return `<div class="ach-recent__item"><i></i><span class="sym">${a.symbol || '✦'}</span>
          <b>${a.name}</b><em>${formatTime(at[id])}</em></div>`;
      }).join('')}
    </div>` : '';

  /* —— L4/L5 系列分组 + 卡片 —— */
  const order = ['结局', '探索', '旅程'];
  const seriesOf = a => achViewOf(a).series;
  const seriesList = [];
  all.forEach(a => {
    const sName = seriesOf(a);
    if (seriesList.indexOf(sName) < 0) seriesList.push(sName);
  });
  seriesList.sort((x, y) => {
    const ix = order.indexOf(x), iy = order.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });

  const cardOf = (a, i) => {
    const got = gotIds.includes(a.id);
    const v   = achViewOf(a);
    const r   = RARITY[v.rarity] || RARITY.common;
    const symStyle = (got && a.color) ? ` style="color:${a.color};text-shadow:0 0 20px ${a.color}"` : '';

    if (!got){
      /* 未解锁：剪影 + ？？？；hidden 才给谜面，普通条目连 desc 都不输出 */
      const tip = v.hidden ? (v.hint || '它 藏 在 某 个 地 方') : '';
      return `<button type="button" class="ach-card lock" data-act="ach-open" data-id="${a.id}"
        data-r="${v.rarity}" data-at="0" style="--i:${vi(i)}" aria-label="未解锁的成就">
        <span class="ach-medal" aria-hidden="true"><i class="ach-medal__glow"></i>·</span>
        <span class="ach-card__name">？ ？ ？</span>
        <span class="ach-card__desc">${tip}</span>
        <span class="ach-card__pips" hidden></span>
      </button>`;
    }

    return `<button type="button" class="ach-card ${isNew.includes(a.id) ? 'is-new' : ''}"
      data-act="ach-open" data-id="${a.id}" data-r="${v.rarity}" data-at="${Number(at[a.id]) || 0}"
      style="--i:${vi(i)}">
      <span class="ach-medal" aria-hidden="true"${symStyle}>
        <i class="ach-medal__glow"></i><span class="ach-medal__sweep"></span>${a.symbol || '✦'}
      </span>
      <span class="ach-card__name">${a.name || a.id}</span>
      <span class="ach-card__desc">${a.desc || ''}</span>
      <span class="ach-card__pips" aria-label="稀有度 ${r.name}">${achPips(v.rarity)}</span>
      ${isNew.includes(a.id) ? '<span class="ach-card__new">新</span>' : ''}
    </button>`;
  };

  let idx = 0;
  const groups = seriesList.map(sName => {
    const items = all.filter(a => seriesOf(a) === sName);
    const gN = items.filter(a => gotIds.includes(a.id)).length;
    const cards = items.map(a => cardOf(a, idx++)).join('');
    return `<section class="ach-group" data-series="${sName}">
      <h3 class="ach-group__head"><span>${sName}</span><b>${gN} / ${items.length}</b></h3>
      <div class="ach-grid">${cards}</div>
    </section>`;
  }).join('');

  const allDone = gotN >= total ? '<p class="panel-tip ach-alltip">你 把 这 个 故 事 读 完 了</p>' : '';

  return `
  <div class="panel ach-panel" data-pct="${pct}">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('award')}成 就</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>
      ${hero}
      ${tools}
      ${recent}
      ${allDone}
      <div class="ach-groups" data-aa>${groups}</div>
      <p class="ach-none" hidden>这 个 筛 选 下 没 有 条 目 · 切 回「全 部」看 看</p>

      <div class="ach-detail" hidden>
        <div class="ach-detail__mask" data-act="ach-close"></div>
        <div class="ach-detail__card" role="dialog" aria-modal="true" aria-labelledby="achDtName">
          <span class="ach-medal ach-medal--lg"><i class="ach-medal__glow"></i><span class="ach-dt-sym"></span></span>
          <h3 id="achDtName"></h3>
          <p class="ach-detail__desc"></p>
          <dl class="ach-detail__meta">
            <div><dt>怎 么 解 锁</dt><dd class="ach-detail__how"></dd></div>
            <div><dt>稀 有 度</dt><dd class="ach-detail__rarity"></dd></div>
            <div><dt>系 列</dt><dd class="ach-detail__series"></dd></div>
            <div><dt>解 锁 时 间</dt><dd class="ach-detail__at"></dd></div>
          </dl>
          <button type="button" class="btn small" data-act="ach-close">关 闭</button>
        </div>
      </div>
    </div>
  </div>`;
}

/* 筛选 / 排序：只改 DOM，不重建、不丢滚动 */
function applyAchView(){
  const root = panelEl();
  if (!root) return;

  root.querySelectorAll('.ach-card').forEach(card => {
    const got  = !card.classList.contains('lock');
    const show = ACH_VIEW.filter === 'all' || (ACH_VIEW.filter === 'got') === got;
    card.classList.toggle('is-hide', !show);
  });

  root.querySelectorAll('.ach-group').forEach(g => {
    const allCards = Array.from(g.querySelectorAll('.ach-card'));
    const vis = allCards.filter(c => !c.classList.contains('is-hide'));
    g.hidden = vis.length === 0;
    const gotN = allCards.filter(c => !c.classList.contains('lock')).length;
    const b = g.querySelector('.ach-group__head b');
    if (b) b.textContent = gotN + ' / ' + allCards.length;
  });

  if (ACH_VIEW.sort !== 'default') reorderAchCards(root);

  const anyVis = !!root.querySelector('.ach-card:not(.is-hide)');
  const none = root.querySelector('.ach-none');
  if (none) none.hidden = anyVis;

  /* chip 选中态 */
  root.querySelectorAll('[data-act="ach-filter"]').forEach(b => {
    const on = b.dataset.f === ACH_VIEW.filter;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  root.querySelectorAll('[data-act="ach-sort"]').forEach(b => {
    const on = b.dataset.s === ACH_VIEW.sort;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

/* 排序：只移动节点（appendChild），滚动位置不变 */
function reorderAchCards(root){
  const RANK = { legend: 3, rare: 2, common: 1 };
  root.querySelectorAll('.ach-grid').forEach(grid => {
    const cards = Array.from(grid.querySelectorAll('.ach-card'));
    cards.sort((a, b) => {
      if (ACH_VIEW.sort === 'rarity'){
        const ra = RANK[a.dataset.r] || 0, rb = RANK[b.dataset.r] || 0;
        if (ra !== rb) return rb - ra;
        return 0;
      }
      /* recent：有时间在前（降序），无时间排最后 */
      const ta = Number(a.dataset.at) || 0, tb = Number(b.dataset.at) || 0;
      if (ta !== tb) return tb - ta;
      return 0;
    });
    cards.forEach(c => grid.appendChild(c));
  });
}

/* 详情浮层：内容全部现算；未解锁只给「怎么解锁」与谜面 */
function openAchDetail(id){
  const root = panelEl();
  if (!root) return;
  const a = (CFG.achievements || []).find(x => x.id === id);
  if (!a) return;

  const got = S.achievements.includes(id);
  const v   = achViewOf(a);
  const r   = RARITY[v.rarity] || RARITY.common;
  const box = root.querySelector('.ach-detail');
  if (!box) return;

  if (!got){
    /* 未解锁：不揭示 name / desc / symbol —— 只给谜面 + 解锁方式 */
    root.querySelector('.ach-dt-sym').textContent = '·';
    root.querySelector('#achDtName').textContent = '？ ？ ？';
    root.querySelector('.ach-detail__desc').textContent = v.hidden
      ? (v.hint || '它 藏 在 某 个 地 方') : '还 没 有 解 锁';
  } else {
    root.querySelector('.ach-dt-sym').textContent = a.symbol || '✦';
    root.querySelector('#achDtName').textContent = a.name || a.id;
    root.querySelector('.ach-detail__desc').textContent = a.desc || '';
  }
  root.querySelector('.ach-detail__how').textContent = achHow(a);
  root.querySelector('.ach-detail__rarity').textContent = r.name + '（' + '◆'.repeat(r.pips) + '）';
  root.querySelector('.ach-detail__series').textContent = v.series;
  const at = (S.achievementAt || {})[id];
  root.querySelector('.ach-detail__at').textContent = got ? (at ? formatTime(at) : '时 间 未 知') : '—';

  ACH_VIEW.openId = id;
  box.hidden = false;
  const card = box.querySelector('.ach-detail__card');
  MO.popIn(card, { y: 8, scale: 0.97, seconds: 0.32 });
  const medal = box.querySelector('.ach-medal--lg');
  if (medal) MO.achFlip(medal, { to: 180, seconds: 0.5 });

  sfx('panelOpen');
}

function closeAchDetail(done){
  const root = panelEl();
  const box = root ? root.querySelector('.ach-detail') : null;
  if (!box || box.hidden){ if (done) done(); return; }
  sfx('panelClose');
  ACH_VIEW.openId = null;
  const card = box.querySelector('.ach-detail__card');
  MO.popOut(card, { y: 8 }, () => { box.hidden = true; if (done) done(); });
}

/* 打开成就页时的动效：环形填充一次 + 「新」角标 800ms 后清空 */
function mountAchExtras(){
  if (panel !== 'achievements') return;
  const root = panelEl();
  if (!root) return;

  const ring = root.querySelector('.ach-ring__fg');
  if (ring){
    const pct = Number(root.dataset.pct) || 0;
    if (MO.gsap && !MO.reduce){
      try {
        ring.style.strokeDasharray = '226.19';
        ring.style.strokeDashoffset = '226.19';
      } catch(e){}
    }
    MO.ringFill(ring, pct, { seconds: 0.7 });
  }

  const newCards = Array.from(root.querySelectorAll('.ach-card.is-new'));
  if (newCards.length){
    setTimeout(() => {
      if (panel !== 'achievements') return;
      S.achievementNew = [];
      save();
      newCards.forEach(c => {
        c.classList.remove('is-new');
        const badge = c.querySelector('.ach-card__new');
        if (badge) badge.remove();
      });
    }, 800);
  }
}
function nightsHTML(){
  const gotN = CFG.nights.filter(n => S.unlockedNights.includes(n.id)).length;
  const items = CFG.nights.map((n, i) => {
    const unlocked = S.unlockedNights.includes(n.id);
    const desc = n.desc || '';
    return `<div class="night-item ng-card ng-list-item ${unlocked ? '' : 'lock'}"
      ${unlocked ? `data-act="pick-night" data-night="${n.id}"` : ''}
      style="--i:${vi(i)}">
      <span class="night-no">第${n.order}夜</span>
      <span class="night-meta">
        <span class="night-name">${unlocked ? n.name : '？ ？ ？'}</span>
        <span class="night-desc">${unlocked ? desc : '尚 未 解 锁'}</span>
      </span>
      <span class="night-flag">${unlocked ? ICON('chevron-right') : ICON('lock')}</span>
    </div>`;
  }).join('');
  return `
  <div class="panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('moon')}夜</h2>
        <button class="icon-btn" data-act="map">${ICON('grip-vertical')}走 过 的 路</button>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>
      <div class="panel-progress">
        <span>已 解 锁 <b>${gotN}</b> / ${CFG.nights.length}</span>
        <span class="bar"><i style="width:${CFG.nights.length ? Math.round(gotN / CFG.nights.length * 100) : 0}%"></i></span>
      </div>
      ${CFG.nights.length
        ? `<p class="panel-tip">点 一 夜 就 能 走 进 去 · 没 解 锁 的 会 在 某 个 结 局 之 后 亮 起 来</p>`
        : ''}
      ${items || `<div class="ng-empty"><b>还 没 有 夜</b><span>检 查 nightingale.config.js 的 nights 段</span></div>`}
    </div>
  </div>`;
}

/* 记忆牌：把所有已存在的故事存档 + 配置里手工编写的记忆卡，合成一叠 */
function archiveCards(){
  const cards = [];
  const manual = ((CFG.archives || {}).memory) || [];

  // 1) 自动：故事清单里每个存在的文件 → 一张记忆卡
  SAVE_SLOTS.forEach((slot, i) => {
    const state   = slotLoad(slot.id);
    const summary = slotSummary(state);
    const broken  = slot.status !== 'ok';        // v1.8：没加载出来的文件 → 灰色占位牌
    cards.push({
      kind: 'slot',
      slotId: slot.id,
      file: slot.storyFile,
      title: slot.name || slot.id,
      tagline: broken ? '' : (slot.desc || '').replace(/^📖\s*/, ''),
      symbol: (slot.name || '·').charAt(0),
      note: '',
      summary,
      active: slot.id === currentSlotId,
      missing: !state || broken,
      order: i,
      authored: false,
      broken: broken,
      issueCode: slot.issueCode || '',
      brokenReason: slot.brokenReason || ''
    });
  });

  // 2) 手工：配置 archives.memory 里写的卡（详见 docs/story-spec.md §19）
  manual.forEach((m, i) => {
    if (!m || !m.title) return;
    let target = null;
    if (m.slot || m.file){
      const key = normalizePath(m.slot || m.file);
      target = cards.find(c => normalizePath(c.file) === key);
    }
    if (target){
      // 绑定到已有存档：只覆盖卡面文案，不改进度
      target.title   = m.title;
      target.tagline = m.tagline !== undefined ? m.tagline : target.tagline;
      target.symbol  = m.symbol  || target.symbol;
      target.note    = m.note    || '';
      target.authored = true;
      if (m.order !== undefined) target.order = 1000 + Number(m.order);
    } else {
      // 纯文案卡：不绑定存档，仅作陈列（不可点击切换）
      cards.push({
        kind: 'flavor',
        slotId: null,
        file: m.file || null,
        title: m.title,
        tagline: m.tagline || '',
        symbol: m.symbol || m.title.charAt(0),
        note: m.note || '',
        summary: null,
        active: false,
        missing: true,
        order: 2000 + (m.order !== undefined ? Number(m.order) : i),
        authored: true
      });
    }
  });

  // 记忆的原点：当前存档永远排最前；其余按最近保存时间倒序，再按配置顺序
  cards.sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    const ta = (a.summary && a.summary.time) || 0;
    const tb = (b.summary && b.summary.time) || 0;
    if (ta !== tb) return tb - ta;
    return a.order - b.order;
  });
  return cards;
}

/* 故事牌：自动扫描配置 storyFiles 里每个存在的文件 + 手工 archives.story 卡
   （写法与「记忆」完全一致，牌可点击切换存档） */
function storyCards(){
  const cards = [];

  // 1) 自动：storyFiles 里每个存在的文件 → 一张故事牌
  STORY_SLOTS.forEach((slot, i) => {
    const state   = slotLoad(slot.id);
    const summary = slotSummary(state);
    const broken  = slot.status !== 'ok';
    cards.push({
      kind: 'slot',
      slotId: slot.id,
      file: slot.storyFile,
      title: slot.name || slot.id,
      tagline: broken ? '' : (slot.desc || '').replace(/^📖\s*/, ''),
      symbol: (slot.name || '·').charAt(0),
      note: '',
      summary,
      active: slot.id === currentSlotId,
      missing: !state || broken,
      order: i,
      authored: false,
      broken: broken,
      issueCode: slot.issueCode || '',
      brokenReason: slot.brokenReason || ''
    });
  });

  // 2) 手工：配置 archives.story 里写的卡（详见 docs/story-spec.md §19）
  const manual = ((CFG.archives || {}).story) || [];
  manual.forEach((m, i) => {
    if (!m || !m.title) return;
    let target = null;
    if (m.slot || m.file){
      const key = normalizePath(m.slot || m.file);
      target = cards.find(c => normalizePath(c.file) === key);
    }
    if (target){
      // 绑定到已有存档：只覆盖卡面文案，不改进度
      target.title   = m.title;
      target.tagline = m.tagline !== undefined ? m.tagline : target.tagline;
      target.symbol  = m.symbol  || target.symbol;
      target.note    = m.note    || '';
      target.authored = true;
      if (m.order !== undefined) target.order = 1000 + Number(m.order);
    } else {
      // 纯文案卡：不绑定存档，仅作陈列（不可点击切换）
      cards.push({
        kind: 'flavor',
        slotId: null,
        file: m.file || null,
        title: m.title,
        tagline: m.tagline || '',
        symbol: m.symbol || m.title.charAt(0),
        note: m.note || '',
        summary: null,
        active: false,
        missing: true,
        order: 2000 + (m.order !== undefined ? Number(m.order) : i),
        authored: true
      });
    }
  });

  // 当前存档永远排最前；其余按最近保存时间倒序，再按配置顺序
  cards.sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    const ta = (a.summary && a.summary.time) || 0;
    const tb = (b.summary && b.summary.time) || 0;
    if (ta !== tb) return tb - ta;
    return a.order - b.order;
  });
  return cards;
}



/* =========================================================
   v2.1 · 存档码（收 / 发）
   ---------------------------------------------------------
   玩法：把自己这一档压成一串 `NG1-…`，发给别人；对方粘进
   「存档 → 存 档 码 → 导入」。只发码，不生成链接（链接会把码带进地址栏）。
   实现全在 js/savecode.js（LZW + 校验 + base64url），这里只管界面。

   三个 UI 状态（不进存档，和 sfxOpenEv 同规格）：
     scCode     最近一次生成的码
     scPreview  校验通过的导入数据（{ data, summary }）
     scError    校验失败的原因
   ========================================================= */
let scCode    = '';
let scPreview = null;
let scError   = '';
let scArmAt   = 0;          // 「再点一次确认」的计时器
/* v6.5 · 全部存档码（NG2-）的 UI 状态 */
let scAllCode  = '';
let scAllMeta  = null;      // { count, size }
let scAllError = '';

function scSummaryOf(state){
  const nights = (state && state.nights) || {};
  let visited = 0, clues = 0;
  Object.keys(nights).forEach(id => {
    visited += Object.keys((nights[id] || {}).visited || {}).length;
    clues   += ((nights[id] || {}).clues || []).length;
  });
  return {
    visited,
    clues,
    memories:     ((state && state.seenMemories) || []).length,
    achievements: ((state && state.achievements) || []).length
  };
}

function scCopy(text){
  const done = () => { showToast('已 复 制', '✓'); sfx('click'); };
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, () => scCopyFallback(text, done));
  } else {
    scCopyFallback(text, done);
  }
}
function scCopyFallback(text, done){
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    done();
  } catch (e){ showToast('复 制 失 败 · 请 手 动 全 选', '✕'); }
}

function saveCodeHTML(){
  const mine = scSummaryOf(S);
  const nightName = (currentNightCfg() || {}).name || '';

  const outBlock = scCode ? `
      <textarea class="sc-text" id="scOut" readonly rows="4">${escHTML(scCode)}</textarea>
      <div class="sc-row">
        <button type="button" class="btn small" data-act="sc-copy">复 制 存 档 码</button>
      </div>
      <p class="sc-note">存档码 ${scCode.length} 位。直接把这段字符发给对方，
        让对方粘到「导入」里即可。码里不含设置与阅读统计，只带进度。</p>` : `
      <p class="sc-note">生成后会出现一串以 <b>NG1-</b> 开头的码；发微信 / 纸条都行。
        同一份进度重复生成，码会不一样（多了时间戳），但导入后完全一致。</p>`;

  /* v6.5 · 一键导出所有存档（NG2- 整包码） */
  const allBlock = scAllCode ? `
      <textarea class="sc-text" id="scAllOut" readonly rows="4">${escHTML(scAllCode)}</textarea>
      <div class="sc-row">
        <button type="button" class="btn small" data-act="sc-copy-all">复 制 全 部 存 档 码</button>
      </div>
      <p class="sc-note">已打包 <b>${scAllMeta ? scAllMeta.count : 0}</b> 份存档，共 ${scAllCode.length} 位。
        发给对方粘到「导入全部存档」即可一次还原所有档。码里只带进度，不带设置。</p>` : (scAllError ? `
      <p class="sc-err">${escHTML(scAllError)}</p>` : `
      <p class="sc-note">把本机<b>所有存档槽位</b>里已保存的进度压成一串 <b>NG2-</b> 开头的码，
        换设备时一次带走，不必逐档生成。</p>`);

  const pv = scPreview;
  const pvSingle = !pv ? '' : (pv.all ? `
      <div class="sc-pv">
        <div class="sc-pv-row"><span>份 数</span><b>${pv.list.length} 份 存 档</b></div>
        ${pv.list.map(function (x){ return `
        <div class="sc-pv-row"><span>${escHTML(x.name)}</span><b>${x.visited} 处 · 线索 ${x.clues} · 记忆 ${x.memories}</b></div>`; }).join('')}
      </div>
      <button type="button" class="btn small sc-apply" data-act="sc-apply">载 入 全 部 存 档</button>
      <p class="sc-note sc-warn">载入会覆盖本机对应槽位的进度（按故事匹配），
        找不到的档会跳过。想留后路，先「导出全部存档码」。</p>` : `
      <div class="sc-pv">
        <div class="sc-pv-row"><span>来 自</span><b>${escHTML(pv.summary.title)}</b></div>
        <div class="sc-pv-row"><span>节 点</span><b>${pv.summary.visited} 处 · 线 索 ${pv.summary.clues}</b></div>
        <div class="sc-pv-row"><span>收 获</span><b>记 忆 ${pv.summary.memories} · 成 就 ${pv.summary.achievements}</b></div>
        <div class="sc-pv-row"><span>时 间</span><b>${escHTML(pv.summary.at || '未 知')}</b></div>
      </div>
      <button type="button" class="btn small sc-apply" data-act="sc-apply">载 入 这 份 进 度</button>
      <p class="sc-note sc-warn">载入会覆盖「${escHTML(nightName)}」这一档的当前进度。
        想留个后路，先在上面生成一份自己的码。</p>`);
  const pvBlock = !pv ? (scError ? `
      <p class="sc-err">${escHTML(scError)}</p>` : `
      <p class="sc-note">把别人给你的码粘在上面，先「校 验」，确认无误再载入。</p>`) : pvSingle;

  return `
  <div class="panel savecode-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('layers')}存 档 码</h2>
        <button class="icon-btn" data-act="close-panel">${panelBack ? ICON('chevron-left') + '返 回' : '关 闭' + ICON('x')}</button>
      </div>

      <p class="panel-tip">把 一 段 进 度 交 给 别 人 · 或 者 接 住 别 人 的</p>

      <div class="sc-sec">
        <div class="sc-sec-title"><i>①</i>我 的 存 档</div>
        <div class="sc-meta">
          <span>${escHTML(nightName)}</span><span class="sep"></span>
          <span>到 过 <b>${mine.visited}</b> 处</span><span class="sep"></span>
          <span>线 索 <b>${mine.clues}</b></span><span class="sep"></span>
          <span>记 忆 <b>${mine.memories}</b></span>
        </div>
        <button type="button" class="btn small" data-act="sc-gen">生 成 存 档 码</button>
        ${outBlock}
      </div>

      <div class="sc-sec">
        <div class="sc-sec-title"><i>②</i>导 入 别 人 的 存 档</div>
        <textarea class="sc-text sc-in" id="scIn" rows="4"
          placeholder="把 NG1- 开头的那串码粘到这里">${escHTML(scPreview ? '' : '')}</textarea>
        <div class="sc-row">
          <button type="button" class="btn small ghost" data-act="sc-check">校 验</button>
          <button type="button" class="btn small ghost" data-act="sc-clear">清 空</button>
        </div>
        ${pvBlock}
      </div>

      <div class="sc-sec">
        <div class="sc-sec-title"><i>③</i>一 键 导 出 所 有 存 档</div>
        <button type="button" class="btn small" data-act="sc-gen-all">导 出 全 部 存 档 码</button>
        ${allBlock}
      </div>
    </div>
  </div>`;
}

/* ---- v6.5 · 导出全部存档（NG2-） ---- */
function makeAllSaveCode(){
  if (!window.NGSaveCode || !NGSaveCode.makeAll){ showToast('存 档 码 模 块 未 加 载', '✕'); return; }
  try {
    save();                                  // 先把当前档的最新进度落盘
    const slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
    const entries = [];
    slots.forEach(function (s){
      if (!s || !s.id) return;
      const st = slotLoad(s.id);              // 没存过的槽位跳过
      if (!st) return;
      entries.push({
        id: s.id,
        name: s.name || s.id,
        storyFile: s.storyFile || '',
        state: st
      });
    });
    if (!entries.length){ scAllError = '还 没 有 任 何 存 档 可 导 出'; scAllCode = ''; rebuildPanel(); return; }
    const r = NGSaveCode.makeAll(entries, { title: (CFG && CFG.meta && CFG.meta.title) || '' });
    scAllCode = r.code;
    scAllMeta = { count: r.count, size: r.size };
    scAllError = '';
    rebuildPanel();
    const out = document.getElementById('scAllOut');
    if (out){ out.focus(); out.setSelectionRange(0, 0); }
    sfx('save');
    showToast('已 导 出 ' + r.count + ' 份 存 档 · ' + r.size + ' 位', '⌘');
  } catch (e){
    scAllError = '导 出 失 败 · ' + (e && e.message || '未知错误');
    scAllCode = '';
    rebuildPanel();
  }
}

/* ---- 生成 ---- */
function makeSaveCode(){
  if (!window.NGSaveCode){ showToast('存 档 码 模 块 未 加 载', '✕'); return; }
  if (!S || !currentSlotId){ showToast('还 没 有 可 导 出 的 存 档', '✕'); return; }
  try {
    save();                                  // 先把内存里的最新进度落盘
    const r = NGSaveCode.make(S, { title: CFG.meta.title, storyFile: currentStoryFile });
    scCode = r.code;
    scError = '';
    rebuildPanel();
    const out = document.getElementById('scOut');
    if (out){ out.focus(); out.setSelectionRange(0, 0); }
    sfx('save');
    showToast('存 档 码 已 生 成 · ' + scCode.length + ' 位', '⌘');
  } catch (e){
    showToast('生 成 失 败 · ' + (e && e.message || '未知错误'), '✕');
  }
}

/* ---- 校验 ---- */
function checkSaveCode(){
  const ta = document.getElementById('scIn');
  const raw = ta ? ta.value : '';
  if (!window.NGSaveCode) return;
  if (!raw.trim()){ scError = '还 没 有 粘 入 存 档 码'; scPreview = null; rebuildPanel(); return; }
  /* v6.5：NG2- 全部存档码走 readAll；NG1- 单档码走 read */
  const rawClean = String(raw).replace(/\s+/g, '');
  if (rawClean.indexOf(NGSaveCode.PREFIX_ALL) === 0){
    const ra = NGSaveCode.readAll(raw);
    if (!ra.ok){ scError = ra.error; scPreview = null; sfx('error'); rebuildPanel(); return; }
    scError = '';
    scPreview = { all: true, data: ra.data, list: ra.summary };
    sfx('memory');
    rebuildPanel();
    showToast('校 验 通 过 · ' + ra.summary.length + ' 份 存 档', '✓');
    return;
  }
  const r = NGSaveCode.read(raw);
  if (!r.ok){ scError = r.error; scPreview = null; sfx('error'); rebuildPanel(); return; }
  scError = '';
  scPreview = { data: r.data, summary: r.summary };
  sfx('memory');
  rebuildPanel();
  showToast('校 验 通 过', '✓');
}

/* ---- v6.5 · 一次载入全部存档码 ---- */
async function applyAllSaveCodes(){
  const now = Date.now();
  if (now - scArmAt > 5000){
    scArmAt = now;
    const btn = document.querySelector('[data-act="sc-apply"]');
    if (btn){
      btn.dataset.armed = '1';
      btn.textContent = '再 点 一 次 · 覆 盖 对 应 存 档';
      btn.classList.add('is-armed');
    }
    sfx('toggle');
    showToast('再 点 一 次 确 认 · 5 秒 内 有 效', '!');
    return;
  }
  scArmAt = 0;

  const entries = NGSaveCode.toAllStates(scPreview.data);
  const slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  let applied = 0, skipped = 0;
  const keepSettings = S.settings;

  /* 当前档若在包里，切过去再套进度，保证屏幕上立刻看到 */
  let currentHit = null;
  entries.forEach(function (e){
    const byStory = slots.find(s => s && s.storyFile && normalizePath(s.storyFile) === normalizePath(e.storyFile));
    const byId = slots.find(s => s && s.id === e.id);
    if (byStory || byId){
      const slot = byStory || byId;
      /* v7.7：ensureState 会按「当前这个故事」裁剪 nights / 回忆 / 成就。
         跨故事整包导入时这么裁一遍，别的故事的进度就被删空了。
         只给当前故事的档做校验，其它故事原样落盘，等切过去时再验。 */
      const sameStory = !e.storyFile || !currentStoryFile ||
        normalizePath(e.storyFile) === normalizePath(currentStoryFile);
      const next = sameStory ? ensureState(e.state) : e.state;
      next.settings = keepSettings;
      next._lastSave = Date.now();
      const nf = sameStory ? (CFG.nights || []).find(n => n.id === next.currentNight) : null;
      next._sum = {
        mem: (next.seenMemories || []).length,
        totalMem: sameStory ? (CFG.memories || []).length : (next._sum && next._sum.totalMem) || 0,
        ach: (next.achievements || []).length,
        nightName: nf ? nf.name : ((next._sum && next._sum.nightName) || '未知')
      };
      slotSave(slot.id, next);
      applied++;
      if (slot.id === currentSlotId) currentHit = next;
    } else {
      skipped++;
    }
  });

  if (currentHit){
    S = currentHit;
    resetClock();
  }
  scPreview = null;
  panel = null;
  render();
  sfx('memory');
  showToast('已 还 原 ' + applied + ' 份 存 档' + (skipped ? ' · 跳过 ' + skipped : ''), '✓');
}

/* ---- 载入（二次确认，防手滑覆盖） ---- */
async function applySaveCode(){
  if (!scPreview) return;
  if (scPreview.all){ await applyAllSaveCodes(); return; }
  const now = Date.now();
  if (now - scArmAt > 5000){
    scArmAt = now;
    const btn = document.querySelector('[data-act="sc-apply"]');
    if (btn){
      btn.dataset.armed = '1';
      btn.textContent = '再 点 一 次 · 覆 盖 当 前 进 度';
      btn.classList.add('is-armed');
    }
    sfx('toggle');
    showToast('再 点 一 次 确 认 · 5 秒 内 有 效', '!');
    return;
  }
  scArmAt = 0;

  const data = scPreview.data;
  const targetStory = data.s || DEFAULT_STORY;

  /* 存档属于另一个故事：先切到那个故事的槽位，再套进度 */
  if (normalizePath(targetStory) !== normalizePath(currentStoryFile)){
    const slot = SAVE_SLOTS.concat(STORY_SLOTS)
      .find(x => x && x.storyFile && normalizePath(x.storyFile) === normalizePath(targetStory));
    if (!slot){
      showToast('这 份 存 档 来 自 另 一 个 故 事 · 本 机 没 有 它', '✕');
      return;
    }
    await switchSlot(slot.id, { silent: true });
  }

  const keepSettings = S.settings;            // 声音 / 主题 / 速度留在这台设备上
  try {
    const next = NGSaveCode.toState(data);
    S = ensureState(next);
    S.settings = keepSettings;
    S._lastSave = Date.now();
    S._sum = summarizeSelf();
    save();
    resetClock();
    scPreview = null;
    panel = null;
    render();
    sfx('memory');
    showToast('存 档 已 同 步 · ' + ((currentNightCfg() || {}).name || ''), '✓');
  } catch (e){
    showToast('载 入 失 败 · ' + (e && e.message || '未知错误'), '✕');
  }
}

/* 轮盘 HTML 由外置模块产出（js/saves.js）；模块缺席时面板照样能开，只是没有轮盘 */
function savesWheelHTML(cards, tab){
  /* v3.0：轮盘（Swiper + saves.js）是懒加载的。
     正常路径下空闲预取早就装好了；万一没装好就先把面板画出来，
     等文件到了再原地重画一次 —— 玩家看到的仍然是有轮盘的存档页。 */
  if (!window.NGSaves && window.NGLoader && NGLoader.ensure){
    NGLoader.ensure('saves-wheel', function (){
      try { if (panel === 'saves' && typeof rebuildPanel === 'function') rebuildPanel({ animate: false }); } catch (e){}
    });
  }
  return window.NGSaves ? window.NGSaves.html(cards, tab) : '';
}

function savesHTML(){
  const memoryCards = archiveCards();
  const storyList   = storyCards();
  const tab = (archiveTab === 'story') ? 'story' : 'memory';

  const tabs = `
  <div class="archive-tabs">
    <button type="button" class="archive-tab ${tab === 'memory' ? 'active' : ''}"
      data-act="archive-tab" data-tab="memory">记 忆<span class="cnt">${memoryCards.length}</span></button>
    <button type="button" class="archive-tab ${tab === 'story' ? 'active' : ''}"
      data-act="archive-tab" data-tab="story">故 事<span class="cnt">${storyList.length}</span></button>
  </div>`;

  let body;
  if (tab === 'memory'){
    body = memoryCards.length
      ? `<div class="deck-origin">记 忆 的 原 点</div>${savesWheelHTML(memoryCards, 'memory')}`
      : `<div class="archive-empty"><span class="big">${ICON('moon-star', { size: 38 })}</span>
          暂 无 记 忆 存 档<br>
          <span class="ng-meta" style="margin-top:8px">把 文 件 放 进 memory/ 或 archive/ 即 可 · 或 运 行 python3 tools/scan.py</span>
        </div>`;
  } else {
    body = storyList.length
      ? `<div class="deck-origin">故 事 的 原 点</div>${savesWheelHTML(storyList, 'story')}`
      : `<div class="archive-empty"><span class="big">${ICON('file-text', { size: 38 })}</span>
          故 事 存 档 暂 时 为 空<br>
          <span class="ng-meta" style="margin-top:8px">把 文 件 放 进 memory/ 或 archive/ 即 可 · 或 运 行 python3 tools/scan.py</span>
        </div>`;
  }

  return `
  <div class="panel saves-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('layers')}存 档</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>
      ${tabs}
      <button type="button" class="sc-entry sc-entry--cloud" data-act="open-cloud">
        <span class="sc-entry-ico">${ICON('sparkles')}</span>
        <span class="sc-entry-main">
          <b>云 存 档 与 账 号</b>
          <em>${(window.NGCloud && NGCloud.user && NGCloud.user()) ? ('已登录 @' + NGCloud.user().displayName + ' · 点击管理云端同步') : '登录或注册账号 · 通过 Cloudflare 同步全部存档与书签'}</em>
        </span>
        <span class="sc-entry-arrow">${ICON('chevron-right')}</span>
      </button>
            <button type="button" class="sc-entry" data-act="open-savecode">
        <span class="sc-entry-ico">${ICON('layers')}</span>
        <span class="sc-entry-main">
          <b>存 档 码</b>
          <em>把这段进度发给别人 · 或用别人的码接住进度</em>
        </span>
        <span class="sc-entry-arrow">${ICON('chevron-right')}</span>
      </button>
<div class="archive-body" data-aa>${body}</div>
      <div class="save-footer">
        <p>上 下 滑 动 / 滚 轮 / 上 下 键 转 动 轮 盘 ， 点 击 居 中 的 卡 片 载 入 存 档 。</p>
        <p class="ng-meta">灰 色 牌 = 该 文 件 没 加 载 成 功 · 点 它 看 原 因</p>
      </div>
    </div>
  </div>`;
}
