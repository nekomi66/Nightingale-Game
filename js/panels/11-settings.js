/* =========================================================
   夜莺 · 11-settings.js
   设置面板 · 音效分区
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 6568–7377 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   设置面板 · 音效分区（v1.6）
   ---------------------------------------------------------
   两个「只影响面板长相、不进存档」的 UI 状态：
     sfxOpenEv   当前展开「音色选择器」的事件名（null = 全收起）
     sfxShowAll  逐项音效是否列出全部事件（默认只列 10 个常用的）
   ========================================================= */
let sfxOpenEv  = null;
let sfxShowAll = false;

/* 逐项音效里默认先露出来的事件（其余点「展开全部」再看） */
const SFX_MAIN_EVENTS = ['type','punct','comma','choice','clue','memory','bond','achievement','ending','error','toggle','tab'];

/* =========================================================
   设置面板 · v15 夜莺调音台分栏与检索状态
   —— 纯面板 UI 状态，不进存档；rebuildPanel / patchNode 后由
      applyFoldStates() 自动归位，零重建切换、零闪屏。
   ========================================================= */
let SET_TAB = 'quick';
let SET_QUERY = '';
const SET_FOLDS = {
  summary: false, screen: false, text: false, read: false,
  sfx: false, feel: false, exp: false, sys: false, save: false
};
const SET_FOLD_META = {
  summary: { icon:'sun-moon', name:'常 用 设 置' },
  screen:  { icon:'palette',   name:'画 面' },
  text:    { icon:'type',      name:'文 字' },
  read:    { icon:'gauge',     name:'阅 读' },
  sfx:     { icon:'volume-2',  name:'音 效' },
  feel:    { icon:'vibrate',   name:'触 感' },
  exp:     { icon:'sparkles',  name:'实 验 功 能' },
  sys:     { icon:'info',      name:'系 统' },
  save:    { icon:'bookmark',  name:'存 档' }
};

function setSettingsTab(id){
  const valid = ['quick','screen','text','read','sfx','feel','exp','sys'];
  if (!valid.includes(id)) id = 'quick';
  SET_TAB = id;
  SET_QUERY = '';
  const root = panelEl(); if (!root) return;
  const inp = root.querySelector('#ngsetSearch');
  if (inp && inp.value) inp.value = '';
  root.classList.remove('is-searching');
  const empty = root.querySelector('.ngset-search-empty');
  if (empty) empty.hidden = true;
  const bar = root.querySelector('.ngset-search-bar');
  if (bar) bar.classList.remove('has-query');
  root.querySelectorAll('.ngset-nav-btn').forEach(function (b) {
    const on = b.getAttribute('data-tab') === id;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on && b.scrollIntoView) {
      try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
  });
  root.querySelectorAll('.ngset-pane').forEach(function (p) {
    const on = p.getAttribute('data-pane') === id;
    p.classList.toggle('is-active', on);
    p.hidden = !on;
  });
  root.querySelectorAll('.ngset-pane .setting-row').forEach(function (r) {
    r.hidden = false;
  });
  const stage = root.querySelector('.ngset-stage');
  if (stage) stage.scrollTop = 0;
}

function filterSettingsCards(raw){
  const q = String(raw || '').trim().toLowerCase();
  SET_QUERY = q;
  const root = panelEl(); if (!root) return;
  const bar = root.querySelector('.ngset-search-bar');
  if (bar) bar.classList.toggle('has-query', !!q);
  if (!q) {
    setSettingsTab(SET_TAB);
    return;
  }
  root.classList.add('is-searching');
  let hits = 0;
  root.querySelectorAll('.ngset-pane').forEach(function (pane) {
    // 跳过快捷总览里的重复控件，避免搜出两份同项
    if (pane.getAttribute('data-pane') === 'quick') {
      pane.hidden = true;
      return;
    }
    let paneHits = 0;
    pane.querySelectorAll('.setting-row').forEach(function (row) {
      const txt = (row.textContent || '').toLowerCase();
      const match = txt.indexOf(q) !== -1;
      row.hidden = !match;
      if (match) { paneHits++; hits++; }
    });
    pane.hidden = paneHits === 0;
    pane.classList.toggle('is-active', paneHits > 0);
  });
  const empty = root.querySelector('.ngset-search-empty');
  if (empty) empty.hidden = hits > 0;
  const cnt = root.querySelector('.ngset-search-count');
  if (cnt) {
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    cnt.textContent = isEn ? (hits + ' found') : (hits + ' 项匹配');
  }
}

/* 实验功能折叠头的摘要：只说「开了几项 / 模型好没好」，
   不在这里重复一长串开关名（展开就看见了）。 */
function expSummary(){
  try {
    var ready = !!(window.NGLlm && NGLlm.mode && (NGLlm.mode() === 'semantic' || NGLlm.mode() === 'local-model'));
    if (ready) return '语 义 就 绪';
    /* v10.1 · 弃用主题还开着时，折叠头也点一句，别让人以为入口消失了 */
    if (currentThemeId === 'v10') return 'V10 弃 用 · 实 验 中';
    var n = 0;
    if (S && S.settings) {
      if (S.settings.llmOn) n++;
      if (S.settings.mindRead) n++;
      if (S.settings.paceAdapt !== false) n++;
      if (S.settings.endingEcho !== false) n++;
    }
    return n ? (n + ' 项 开') : '全 关';
  } catch (e) { return '—'; }
}

/* 摘要栏 / 折叠头摘要文字：滑杆即时通道（不重建面板）时手工同步这几处文本。
   rebuildPanel 路径由 HTML 重渲染自然覆盖，无需调用。 */
function syncSummaryBits(){
  const root = panelEl(); if (!root) return;
  const pk  = TYPING_PRESETS[typingPreset()];
  const raw = (S.settings.baseDelay !== undefined && S.settings.baseDelay !== null)
    ? Number(S.settings.baseDelay) : pk.baseDelay;
  const slider = Math.min(100, Math.max(15, Number.isFinite(raw) ? Math.round(raw) : 45));
  const speedPct = Math.round((1 - (slider - 15) / 85) * 100);
  const vol = Math.round(sfxVolume() * 100);
  const packName = (window.NGSfx && NGSfx.currentPack)
    ? ((sfxPacks().find(p => p.id === NGSfx.currentPack()) || {}).name || '内 置 默 认') : '内 置 默 认';
  const set = (sel, txt) => { const el = root.querySelector(sel); if (el) el.textContent = txt; };
  set('[data-sum="theme"]',  (resolveTheme(currentThemeId) || {}).name || currentThemeId);
  set('[data-sum="pack"]',   packName);
  set('[data-sum="volume"]', (S.settings.sfx === false) ? '已 关 闭' : vol + '%');
  set('[data-sum="speed"]',  pk.instant ? pk.name : speedPct + '%');
  set('[data-fold-val="sfx"]', ((S.settings.sfx === false) ? '已 关 闭' : vol + '%') + ' · ' + packName);
}

/* rebuildPanel() 两条出口统一调用：兼容旧 SET_FOLDS 跳转（如外部点 open-exp），并恢复当前分页/搜索状态 */
function applyFoldStates(){
  const root = panelEl(); if (!root) return;
  if (SET_FOLDS.exp) { SET_TAB = 'exp'; SET_FOLDS.exp = false; }
  root.querySelectorAll('[data-fold-body]').forEach(function (body) {
    const id = body.getAttribute('data-fold-body');
    if (!(id in SET_FOLDS)) return;
    MO.foldReset(body, !!SET_FOLDS[id]);
  });
  if (SET_QUERY) {
    const inp = root.querySelector('#ngsetSearch');
    if (inp) inp.value = SET_QUERY;
    filterSettingsCards(SET_QUERY);
  } else {
    root.querySelectorAll('.ngset-nav-btn').forEach(function (b) {
      const on = b.getAttribute('data-tab') === SET_TAB;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    root.querySelectorAll('.ngset-pane').forEach(function (p) {
      const on = p.getAttribute('data-pane') === SET_TAB;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  }
  syncSummaryBits();
}

/* 音效层给的名单：音色（按家族分组）/ 事件目录 / 方案列表。
   —— js/sfx.js 没加载时返回空表：面板照常渲染，只是没有可选项。 */
function sfxCatalog(){
  try { if (window.NGSfx && NGSfx.catalog) return NGSfx.catalog(); } catch(e){}
  return { fams: [], events: [] };
}
function sfxPacks(){
  try { if (window.NGSfx && NGSfx.packs) return NGSfx.packs(); } catch(e){}
  return [];
}
function sfxToneLabel(id){
  const cat = sfxCatalog();
  for (let i = 0; i < cat.fams.length; i++){
    const hit = cat.fams[i].tones.find(t => t.id === id);
    if (hit) return hit.label;
  }
  return id || '—';
}

/* =========================================================
   v3.8 · 空间感（off / stereo / wide）
   —— 存 S.settings.space，音效层负责实际参数；
      面板只读状态、画三档 chip。
   ========================================================= */
const SPACE_LABEL = {
  off:    { n:'关',      d:'不做声场展开：所有音都在正中间，最省电。' },
  stereo: { n:'立 体 声', d:'低音偏左、高音偏右，有房间的早期反射；日常推荐。' },
  wide:   { n:'环 绕',    d:'反射更远、尾音在左右之间来回；像坐在音乐厅中排。' }
};

function spaceMode(){
  const v = (S && S.settings) ? S.settings.space : '';
  return (v === 'off' || v === 'wide') ? v : 'stereo';
}
function spaceName(){
  return (SPACE_LABEL[spaceMode()] || SPACE_LABEL.stereo).n;
}

/* 音效方案行：摘要栏「常用」与「音效」折叠体共用（data-act 同源、状态一致）
   v3.0：按 group 分两栏 —— 新版钢琴（默认）在上，旧版 9 套在下。
   编号只给旧版（1–9，和以前一样）；钢琴标 NEW，不占数字键。 */
function packRowHTML(){
  const packs   = sfxPacks();
  const curPack = (window.NGSfx && NGSfx.currentPack) ? NGSfx.currentPack() : '';
  const curPk   = packs.find(p => p.id === curPack) || null;
  const label = `
        <div class="setting-label">
          <span>${ICON('layers')}音 效 方 案</span>
          <b>${curPk ? curPk.name : '内 置 默 认'}</b>
        </div>`;
  if (!packs.length) return label + `
        <p class="setting-note">还没找到方案文件 js/sfx-presets.js；音效仍按内置默认播放。</p>`;

  const card = (p, key) => `
            <button type="button" class="pack-card ${p.id === curPack ? 'active' : ''} ${p.group === 'piano' ? 'pack-card--piano' : ''}"
              data-act="pick-pack" data-pack="${p.id}">
              <span class="pack-key">${key}</span>
              <span class="pack-name">${p.name}</span>
              <span class="pack-note">${p.note || ''}</span>
            </button>`;

  const piano  = packs.filter(p => p.group === 'piano');
  const legacy = packs.filter(p => p.group !== 'piano');

  return label + `
        ${piano.length ? `
        <div class="pack-group">
          <div class="pack-group__head"><span>新 版 · 钢 琴</span><em>默认</em></div>
          <div class="pack-grid ${piano.length > 1 ? 'pack-grid--duo' : 'pack-grid--one'}">
            ${piano.map(p => card(p, p.id === 'piano' ? 'A' : 'B')).join('')}
          </div>
          <p class="pack-group__note">17 个真实钢琴采样（Salamander Grand Piano，CC BY 3.0），
            分三片预加载，中音区先到先用。每个故事按标题选调：夜莺用自然小调、竹与风用五声、
            墨与纸用多利亚；逐字是高频区的碎步，句末落回主音，收获是上行琶音。<br>
            A / B 是同一架琴的两套混音：A 近距（干、颗粒清楚），B 厅堂（宽、尾音长）。</p>
        </div>` : ''}

        <div class="pack-group">
          <div class="pack-group__head"><span>旧 版 · 合 成 音 色</span><em>保留</em></div>
          <div class="pack-grid">
            ${legacy.map((p, i) => card(p, i + 1)).join('')}
          </div>
          <p class="pack-group__note">这 ${legacy.length} 套是 v2.0 的原样：全部由振荡器与噪声实时合成，
            没有一个音频文件。想听回以前的声音，点一下即可。</p>
        </div>

        <p class="setting-note">点一下整套换掉，并立刻试听四记（点击 → 线索 → 成就 → 幕布）。
          开着这个面板时，键盘按 1–${Math.min(9, legacy.length)} 切旧版，按 0 在两套钢琴之间切换。
          钢琴方案会接管故事自带的音效素材 —— 想让某个故事用它作者的原声，切回旧版方案。</p>`;
}

/* =========================================================
   v5.1 · 环境音景（雨 / 风 / 夜）
   —— 不是 BGM，是这一间屋子自己的底噪；合成，无素材。
   ========================================================= */
function ambientRowHTML(){
  if (!window.NGSfxAmbient || !NGSfxAmbient.LEVELS) return '';
  const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const cur  = NGSfxAmbient.pref();
  const vol  = Math.round(NGSfxAmbient.volume() * 100);
  return `
      <div class="setting-row ambient-row">
        <div class="setting-label">
          <span>${ICON('music-2')}环 境 音</span>
          <b>${NGSfxAmbient.label(cur, { en: isEn })}${cur === 'off' ? '' : ' · ' + vol + '%'}</b>
        </div>
        <div class="setting-chips ambient-chips">
          ${NGSfxAmbient.LEVELS.map(l => `<button type="button" class="chip ${l.id === cur ? 'active' : ''}"
            data-act="pick-ambient" data-ambient="${l.id}">${isEn ? l.en : l.name}</button>`).join('')}
        </div>
        ${cur === 'off' ? '' : `
        <input type="range" class="setting-slider" id="ambientRange"
          min="0" max="100" step="5" value="${vol}" style="margin-top:16px">`}
        <p class="setting-note">${isEn
          ? 'A continuous room tone under the piano — synthetic rain, wind, or a low night hum. No files, no loop seam. It stops when sound is turned off.'
          : '钢琴之下的一层房间底噪——合成的雨、风，或很低的夜声。不用音频文件，也没有循环接缝。关掉音效总开关时一起停。'}</p>
      </div>`;
}

/* 整个「音效」分区（总开关 / 方案 / 逐项 / 背景音乐 / 试听）——
   v1.7：开头的「音 效」小标题已去掉（折叠头即标题），整块塞进 sfx 折叠体 */
function sfxSectionHTML(){
  const on      = !(S.settings.sfx === false);
  const pct     = Math.round(sfxVolume() * 100);
  const bgv     = bgmVolume();
  const bgPct   = Math.round((bgv === null ? sfxVolume() : bgv) * 100);
  const bgmOn   = S.settings.bgmOn !== false;
  const cat     = sfxCatalog();
  const curPackId = (window.NGSfx && NGSfx.currentPack) ? NGSfx.currentPack() : '';
  const curPackObj = sfxPacks().find(p => p.id === curPackId) || null;
  const followTxt = (curPackObj && curPackObj.group === 'piano') ? '全 部 跟 随 钢 琴' : '全 部 跟 随 方 案';
  const evList  = sfxShowAll ? cat.events : cat.events.filter(e => SFX_MAIN_EVENTS.includes(e.id));
  const custom  = S.settings.sfxTone || {};
  const gMine   = S.settings.sfxGain || {};
  const changed = Object.keys(custom).length + Object.keys(gMine).length;

  const toneOf = id => { try { return (window.NGSfx && NGSfx.eventTone) ? NGSfx.eventTone(id) : ''; } catch(e){ return ''; } };
  const gainOf = id => { try { return (window.NGSfx && NGSfx.eventGain) ? NGSfx.eventGain(id) : .7; } catch(e){ return .7; } };

  /* 音色 id → 中文名：一次建表，后面 10~23 行事件共用（不必每行都遍历一遍名单） */
  const toneName = {};
  cat.fams.forEach(f => f.tones.forEach(t => { toneName[t.id] = t.label; }));


  let info = null;
  try { if (window.NGSfx && NGSfx.info) info = NGSfx.info(); } catch(e){ info = null; }
  const src = !info
    ? '音效层未加载（js/sfx.js 缺失）'
    : (info.loaded
        ? '本故事音效 · ' + (info.name || info.file) +
          '（定制 ' + info.custom.length + ' 个事件' + (info.bgm ? ' · 带背景音乐' : '') + '）'
        : '内置合成音色 · 本故事没有 music/ 配置也能响');

  /* —— 方案卡片：点一下就整套换，并立刻试听（与摘要栏共用 packRowHTML）—— */

  /* —— 逐项音效：一行一个事件（音色 + 单独音量 + 试听）—— */
  const evHTML = evList.map(ev => {
    const tone  = toneOf(ev.id);
    const name  = tone === 'off' ? '已 关 闭'
                : tone === 'file' ? '故事素材'
                : (toneName[tone] || sfxToneLabel(tone));
    const my    = custom[ev.id];
    const gPct  = Math.min(100, Math.max(0, Math.round(gainOf(ev.id) * 100)));
    const open  = sfxOpenEv === ev.id;

    /* 展开时列出全部音色：跟随方案 / 关闭 / 按家族分组的音色 */
    const pick = !open ? '' : `
          <div class="sfx-tone-pick">
            <button type="button" class="chip sfx-chip ${!my ? 'active' : ''}"
              data-act="pick-sfx-tone" data-event="${ev.id}" data-tone="">跟 随 方 案</button>
            <button type="button" class="chip sfx-chip ${my === 'off' ? 'active' : ''}"
              data-act="pick-sfx-tone" data-event="${ev.id}" data-tone="off">关 闭</button>
            ${cat.fams.map(f => `
              <div class="sfx-fam">${f.name}</div>
              ${f.tones.map(t => `<button type="button" class="chip sfx-chip ${my === t.id ? 'active' : ''}"
                data-act="pick-sfx-tone" data-event="${ev.id}" data-tone="${t.id}">${t.label}</button>`).join('')}
            `).join('')}
          </div>`;

    return `
          <div class="sfx-ev ${open ? 'open' : ''}">
            <div class="sfx-ev-head">
              <span class="sfx-ev-name">${ev.label}</span>
              <b class="sfx-ev-tone">${name}</b>
            </div>
            <div class="sfx-ev-bar">
              <input type="range" class="setting-slider" data-sfxgain="${ev.id}"
                min="0" max="100" step="5" value="${gPct}">
              <span class="sfx-ev-pct">${gPct}%</span>
            </div>
            <div class="sfx-ev-btns">
              <button type="button" class="sfx-mini" data-act="sfx-tone-open" data-event="${ev.id}">${open ? '收 起' : '换 音 色'}</button>
              <button type="button" class="sfx-mini" data-act="sfx-ev-play" data-event="${ev.id}">${ICON('play', { size: 11 })}试 听</button>
            </div>
            ${pick}
            <p class="sfx-ev-hint">${ev.hint || ''}</p>
          </div>`;
  }).join('');

  return `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON(on ? 'volume-2' : 'volume-x')}总 开 关 · 音 量</span>
          <b>${on ? pct + '%' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-sfx"
          style="width:100%;${on ? '' : 'opacity:.65'}">
          ${on ? '关 闭 音 效' : '开 启 音 效'}
        </button>
        ${on ? `
        <input type="range" class="setting-slider" id="sfxRange"
          min="0" max="100" step="5" value="${pct}" style="margin-top:16px">` : ''}
        <p class="setting-note">音效的总音量（不影响背景音乐）；拉到 0 = 静音。
          这一根乘在「方案 / 逐项」之上，所以先在这里定个总响度，再细调单项。</p>
        <p class="setting-note">${src}。</p>
      </div>

      <div class="setting-row">${packRowHTML()}</div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('volume-2')}空 间 感</span>
          <b>${spaceName()}</b>
        </div>
        <div class="setting-chips chips-3">
          ${['off','stereo','wide'].map(v => `
            <button type="button" class="chip ${spaceMode() === v ? 'active' : ''}"
              data-act="pick-space" data-space="${v}">${SPACE_LABEL[v].n}</button>`).join('')}
        </div>
        <p class="setting-note">${SPACE_LABEL[spaceMode()].d}</p>
        <p class="setting-note">「环绕」会把早期反射与尾音摊到两边，戴耳机最明显；
          手机外放受两个扬声器的间距限制，但仍有空间。关掉 = 全部挤在正中间（最省电）。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('grip-vertical')}逐 项 音 效</span>
          <b>${changed ? '已 单 改 ' + changed + ' 项' : followTxt}</b>
        </div>
        <div class="sfx-ev-list" data-aa>${evHTML}</div>
        <button class="btn small" data-act="toggle-sfx-all" style="width:100%;margin-top:14px;opacity:.85">
          ${sfxShowAll ? '只 看 常 用 的 ' + SFX_MAIN_EVENTS.length + ' 项' : '展 开 全 部 ' + cat.events.length + ' 项'}
        </button>
        <p class="setting-note">每个事件都能单独挑音色、单独调轻重：滑杆是这一项的音量百分比
          （100% = 这个音色本来的响度），点「换音色」列出全部内置音色（按家族分组）。
          「跟随方案」= 用当前方案排好的那个音色；改动立刻生效，不用重启。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('palette')}背 景 音 乐</span>
          <b>${bgmOn ? bgPct + '%' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-bgm"
          style="width:100%;${bgmOn ? '' : 'opacity:.65'}">
          ${bgmOn ? '关 闭 背 景 音 乐' : '开 启 背 景 音 乐'}
        </button>
        ${bgmOn ? `
        <input type="range" class="setting-slider" id="bgmRange"
          min="0" max="100" step="5" value="${bgPct}" style="margin-top:16px">` : ''}
        <p class="setting-note">背景音乐的音量与音效分开，拖动即时生效。
          曲目由故事的 music/storymusicN.js 的 bgm 决定（故事没写就没有 BGM）；
          音效总开关关掉时，背景音乐一起停。</p>
      </div>

      ${ambientRowHTML()}

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('play')}试 听 · 复 位</span>
          <b>组合</b>
        </div>
        <button class="btn small" data-act="sfx-check" style="width:100%;opacity:.9">试 听 一 下</button>
        <button class="btn small" data-act="reset-sfx" style="width:100%;margin-top:10px;opacity:.8">
          恢 复 音 效 默 认
        </button>
        <p class="setting-note">「试听」依次响点击 → 线索 → 成就 → 幕布；
          「恢复默认」把方案、逐项音色、逐项音量、背景音乐音量全部清回初始值
          （不会动总开关与总音量）。</p>
      </div>`;
}

function settingsHTML(){
  const presetId = typingPreset();
  const pk       = TYPING_PRESETS[presetId];
  const rawSpeed = (S.settings.baseDelay !== undefined && S.settings.baseDelay !== null)
    ? Number(S.settings.baseDelay) : pk.baseDelay;
  const slider   = Math.min(100, Math.max(15, Number.isFinite(rawSpeed) ? Math.round(rawSpeed) : 45));
  const speedPct = Math.round((1 - (slider - 15) / 85) * 100);
  const vibOn    = vibrateOn();
  const vibId    = vibratePreset();
  const vibPk    = VIB_PRESETS[vibId];
  const ttsEnabled = ttsOn();
  const ttsOk      = ttsSupported();
  const bgLayers   = bgLayerList();
  const bgPct      = Math.round(bgIntensity() * 100);
  /* 打字机 / 阅读（v1.4） */
  const engId      = typingEngine();
  const twId       = twEffect();
  const curId      = cursorStyle();
  const linesId    = pageLines();
  const pmId       = pageMode();
  const shatterOn_ = !!(S && S.settings && S.settings.shatterEffect === true);
  const followOn   = autoFollow();
  const faId       = followAt();
  const fsId       = followSpeed();
  const dockOn     = choicesDock();
  const rsId       = readScale();
  const rlId       = readLine();
  /* v1.7 摘要栏 / 折叠头共用：主题名与音效方案名（各算一次） */
  const themeName  = (resolveTheme(currentThemeId) || {}).name || currentThemeId;
  const curPackId  = (window.NGSfx && NGSfx.currentPack) ? NGSfx.currentPack() : '';
  const packName   = (sfxPacks().find(p => p.id === curPackId) || {}).name || '内 置 默 认';

  let swatchesHTML = '';
  /* v10.1 / v15 · 常规色板只列在用主题，卡片式展示色盘 + 主题名 */
  const themeIds = visibleThemeIds();
  if (CFG.themes && themeIds.length > 1){
    swatchesHTML = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('palette')}主题配色</span>
          <b data-sum="theme">${themeName}</b>
        </div>
        <div class="theme-swatches ngset-themes">
          ${themeIds.map(id => {
            const th = CFG.themes[id];
            const c = (th.colors || {});
            const bg  = c.bg     || '#04040a';
            const acc = c.accent || '#e8c99a';
            const active = id === currentThemeId ? 'active' : '';
            return `<button type="button" class="theme-swatch ngset-theme-card ${active}" data-act="pick-theme" data-theme="${id}"
              title="${th.name || id}" aria-pressed="${active ? 'true' : 'false'}">
              <i class="ngset-theme-orb" style="background:linear-gradient(135deg, ${bg} 0%, ${bg} 52%, ${acc} 52%, ${acc} 100%)"></i>
              <span>${th.name || id}</span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
  }

  /* 分区结构（v1.7 折叠分栏，B4.1）：
     顶部「常用设置」摘要栏 + 7 个分区折叠头（画 面 → 文 字 → 阅 读 → 音 效 → 触 感 → 系 统 → 存 档）。
     折叠头整行可点（data-act=settings-fold），内容进 .set-fold-body，默认全部收起；
     展开/收起动效走 js/motion.js §9 foldSection，CSS 绝不给 body 写 transition（规则 1）。
     各分区内容原样搬运，只删掉 .setting-sub 小标题（折叠头即标题）。 */
  const fold = (id, val, inner, valAttr) => `
    <button type="button" class="set-fold" data-act="settings-fold" data-fold="${id}"
      aria-expanded="${SET_FOLDS[id] ? 'true' : 'false'}">
      <span class="set-fold-ico">${ICON(SET_FOLD_META[id].icon)}</span>
      <span class="set-fold-name">${SET_FOLD_META[id].name}</span>
      <b class="set-fold-val"${valAttr ? ' data-fold-val="' + valAttr + '"' : ''}>${val}</b>
      <span class="set-fold-arrow">${ICON('chevron-right')}</span>
    </button>
    <div class="set-fold-body" data-fold-body="${id}" data-aa${SET_FOLDS[id] ? '' : ' hidden'}>${inner}</div>`;

  /* —— 摘要栏折叠体：常用四项的直接控件（复用同 data-act，状态同源）——
     两根滑杆用独立 id（sumSpeedRange / sumSfxRange）：DOM id 必须唯一，
     不能与 text / sfx 分区里的 speedRange / sfxRange 重复；
     input 监听里各加一个同源分支（B1.1-14）。 */
  const sumSpeedRow = pk.instant ? '' : `
      <div class="setting-row">
        <div class="setting-label">
          <span>文 字 速 度</span>
          <b>${speedPct}%</b>
        </div>
        <input type="range" class="setting-slider" id="sumSpeedRange"
          min="15" max="100" step="1" value="${slider}">
        <p class="setting-note">在所选方案的基础上，微调每个字的间隔。</p>
      </div>`;

  const sfxOn  = !(S.settings.sfx === false);
  const sfxPct = Math.round(sfxVolume() * 100);
  const sumSfxRow = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON(sfxOn ? 'volume-2' : 'volume-x')}音 效 总 开 关 · 音 量</span>
          <b>${sfxOn ? sfxPct + '%' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-sfx"
          style="width:100%;${sfxOn ? '' : 'opacity:.65'}">
          ${sfxOn ? '关 闭 音 效' : '开 启 音 效'}
        </button>
        ${sfxOn ? `
        <input type="range" class="setting-slider" id="sumSfxRange"
          min="0" max="100" step="5" value="${sfxPct}" style="margin-top:16px">` : ''}
        <p class="setting-note">音效的总音量（不影响背景音乐）；拉到 0 = 静音。</p>
      </div>`;

  /* v2.0 · 动效强度（四档，可覆盖系统「减少动态」） */
  const mPref  = (window.NGMotion && NGMotion.pref) || 'auto';
  const mSys   = !!(window.NGMotion && NGMotion.systemReduce);
  const MOTION_OPTS = [
    ['auto', '跟 随 系 统'],
    ['full', '完 整'],
    ['soft', '柔 和'],
    ['off',  '关 闭']
  ];
  const motionRow = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}动 效 强 度</span>
          <b>${(MOTION_OPTS.find(o => o[0] === mPref) || [0, '跟 随 系 统'])[1]}</b>
        </div>
        <div class="setting-chips">
          ${MOTION_OPTS.map(([id, name]) => `<button type="button" class="chip ${id === mPref ? 'active' : ''}"
            data-act="pick-motion" data-motion="${id}">${name}</button>`).join('')}
        </div>
        <p class="setting-note">${
          mSys && (mPref === 'auto' || mPref === 'soft' || mPref === 'off')
            ? '检测到系统开启了「减少动画」，游戏正在简化动效。选「完 整」可强制播放全部动画。'
            : '「柔 和」保留淡入淡出、停掉循环漂移；「关 闭」直落终态。'
        }</p>
      </div>`;

  /* v2.0 · 沉浸阅读 + 提灯 */
  const immOn  = !!(S.settings && S.settings.immersive);
  const lampOn = !(S.settings && S.settings.lamp === false);
  const immRow = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('lamp')}沉 浸 阅 读</span>
          <b>${immOn ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="immerse" style="width:100%;${immOn ? '' : 'opacity:.8'}">
          ${immOn ? '退 出 沉 浸' : '进 入 沉 浸'}
        </button>
        <div class="setting-chips" style="margin-top:12px">
          <button type="button" class="chip ${lampOn ? 'active' : ''}" data-act="toggle-lamp">提 灯</button>
        </div>
        <p class="setting-note">隐藏界面、只留正文，一盏暖光跟着指针照亮夜色；快捷键 H。${
          view !== 'title' ? '' : '（进入正文后生效）'}</p>
      </div>`;

  /* v2.2 · 护眼暖光（关 / 暖 / 深暖）
     —— 一层纯色合成层，只改 opacity；浓度写在 css/ux.css 里 */
  const warmId  = warmFilterId();
  const warmRow = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sun-moon')}护 眼 暖 光</span>
          <b>${WARM_LEVELS[warmId].name}</b>
        </div>
        <div class="setting-chips chips-3">
          ${WARM_ORDER.map(id => `<button type="button" class="chip ${id === warmId ? 'active' : ''}"
            data-act="pick-warm" data-warm="${id}">${WARM_LEVELS[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">给整屏叠一层暖色，压掉夜里发蓝的白光。只加一层合成层：不重排、不重建星空，
          低端机也不掉帧；主题切换自动跟随，沉浸 / 移动端同样可用。默认「关」= 与之前完全一致。</p>
      </div>`;

  /* v5.3 · 背景场景（48 套 · 每次进入随机）
     ---------------------------------------------------------
     一个控件管三件事：随机 / 按族随机 / 钉死某一套。
       · 上面一行 chip：随机 + 六个族；点族 = 每次进入在该族里抽
       · 下面一条横向场景带：49 张色卡（随机 + 48 套），点哪张钉哪张
     缩略图由 NGScene 用同一份色值直接出 inline 渐变，不请求图片。 */
  function atmosRowHTML(){
    if (!window.NGScene || !NGScene.LIST) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const pref = NGScene.pref();
    const cur  = NGScene.currentObj();
    const fam  = NGScene.FAMILIES.find(f => f.id === (cur && cur.fam));
    const head = pref === 'auto'
      ? (isEn ? 'Random' : '随 机') + ' · ' + NGScene.label(cur.id, { en: isEn })
      : NGScene.label(cur.id, { en: isEn });

    const famChips = NGScene.FAMILIES.map(f => {
      const on = pref === 'fam:' + f.id;
      return `<button type="button" class="chip ${on ? 'active' : ''}"
        data-act="pick-bg" data-bg="fam:${f.id}">${isEn ? f.en : f.name}</button>`;
    }).join('');

    const cards = NGScene.LIST.map(sc => {
      const on = pref === sc.id;
      return `<button type="button" class="bg-card ${on ? 'on' : ''}"
        data-act="pick-scene" data-scene="${sc.id}" title="${isEn ? sc.en : sc.n}">
        <i style="--thumb:${NGScene.thumb(sc)}"></i><b>${isEn ? sc.en : sc.n}</b></button>`;
    }).join('');

    return `
      <div class="setting-row bg-row">
        <div class="setting-label">
          <span>${ICON('moon-star')}背 景</span>
          <b>${head}${fam ? ` <i class="bg-meta">· ${isEn ? fam.en : fam.name}</i>` : ''}</b>
        </div>
        <div class="setting-chips bg-chips">
          <button type="button" class="chip ${pref === 'auto' ? 'active' : ''}"
            data-act="pick-bg" data-bg="auto">${isEn ? 'Random' : '随 机'}</button>
          ${famChips}
          <button type="button" class="bg-reroll" data-act="reroll-bg">${isEn ? 'Shuffle' : '换 一 套'}</button>
        </div>
        <div class="bg-strip">
          <button type="button" class="bg-card bg-random ${pref === 'auto' ? 'on' : ''}"
            data-act="pick-bg" data-bg="auto" title="${isEn ? 'A different night each time' : '每次进入换一套'}">
            <i></i><b>${isEn ? 'Random' : '随 机'}</b></button>
          ${cards}
        </div>
        <p class="setting-note">${isEn
          ? '48 backdrops, drawn by the same shader. Random picks a new one every time you open the game (half of them follow the mood of the story you are in). Pick a family to stay in that weather, or a single card to pin it.'
          : '四十八套背景，同一套着色器画出来。选「随机」每次打开游戏换一套（其中一半会跟着当前故事的气质走）；点族名只在该族里抽，点色卡则钉死这一套。'}</p>
      </div>`;
  }

  /* v4.8 · 流光三档。氛围定颜色，流光定「动不动」——
     两件事分开，低端机可以只关流光、保留喜欢的配色。 */
  function flowRowHTML(){
    if (!window.NGAtmos || !NGAtmos.FLOWS) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const cur  = NGAtmos.flowPref();
    return `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}流 光</span>
          <b>${NGAtmos.flowLabel(cur, { en: isEn })}</b>
        </div>
        <div class="setting-chips flow-chips">
          ${NGAtmos.FLOWS.map(f => `<button type="button" class="chip ${f.id === cur ? 'active' : ''}"
            data-act="pick-flow" data-flow-id="${f.id}">${isEn ? f.en : f.name}</button>`).join('')}
        </div>
        <p class="setting-note">${isEn
          ? 'Slowly drifting light behind the title — three soft blooms and one sweeping band. Turn it off on older phones; the colours stay.'
          : '标题屏上缓慢漂移的光——三团柔光加一条扫过的光带。老机型卡就关掉，配色仍然保留。'}</p>
      </div>`;
  }

  /* v4.9.4 · 渲染路线（手机版 / 电脑版）
     ---------------------------------------------------------
     不是「性能开关」，是「两套画法」：
       手机版  同一套动效（雾漂/极光游/辉光呼吸/流光各自周期/逐字/星空），
               但去掉 blur、收面积、换等价混合模式、玻璃换静态 vibrancy
       电脑版  完整分层：blur + mix-blend-mode + backdrop-filter 全开
     两边的动效清单完全一致，差别只在 GPU 怎么合成。 */
  function renderRowHTML(){
    if (!window.NGRender || !NGRender.MODES) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const cur  = NGRender.pref();
    const eff  = NGRender.current();
    const autoName = eff === 'mobile' ? (isEn ? 'Phone' : '手机版') : (isEn ? 'Desktop' : '电脑版');

    /* v4.9.5 · 从「一行三个 chip」改成「两块方案卡」
       ---------------------------------------------------------
       原来的问题：三个 chip 并排，玩家看不出两档到底差在哪，
       更不知道「我这台手机能不能开电脑版」。现在把两条路线的
       内容各自列出来，性能好的手机直接点右边那张卡。

       左边的清单是**全量**：手机版一条动效都没少，列的正是它
       完整保留的东西；右边列的是电脑版多出来的三项硬渲染。 */
    const phoneItems = isEn
      ? ['Every animation, all of it', 'Blur-free soft edges', 'Static vibrancy glass']
      : ['动效全开，一条不少', '渐变自柔边，不含 blur', '静态霜面玻璃'];
    const deskItems = isEn
      ? ['Same animations, plus', 'Gaussian blur 34~46px', 'screen / overlay blending', 'backdrop-filter glass']
      : ['同样的动效，另加', '高斯模糊 34~46px', 'screen / overlay 混合', 'backdrop-filter 磨砂'];

    function card(id, title, sub, items, badge){
      const on = cur === id;
      return `
        <button type="button" class="render-card ${on ? 'on' : ''}"
                data-act="pick-render" data-mode="${id}">
          <span class="rc-head">
            <b>${title}</b>
            ${badge ? `<em>${badge}</em>` : ''}
          </span>
          <span class="rc-sub">${sub}</span>
          <span class="rc-list">
            ${items.map(t => `<i>${t}</i>`).join('')}
          </span>
          <span class="rc-pick">${on ? (isEn ? 'IN USE' : '使 用 中')
            : (eff === id ? (isEn ? 'ACTIVE NOW' : '当 前 生 效') : (isEn ? 'USE' : '用 这 个'))}</span>
        </button>`;
    }

    return `
      <div class="setting-row render-row">
        <div class="setting-label">
          <span>${ICON('gauge')}渲 染 方 案</span>
          <b>${cur === 'auto'
              ? (isEn ? 'Auto · ' + autoName : '自动 · ' + autoName)
              : (cur === 'mobile' ? (isEn ? 'Phone' : '手机版') : (isEn ? 'Desktop' : '电脑版'))}</b>
        </div>
        <div class="render-cards">
          ${card('mobile', isEn ? 'Phone' : '手 机 版',
                 isEn ? 'Same picture, cheaper drawing' : '同一幅画，换一种画法',
                 phoneItems,
                 eff === 'mobile' ? (isEn ? 'ACTIVE' : '生效中') : '')}
          ${card('cinema', isEn ? 'Desktop' : '电 脑 版',
                 isEn ? 'Full render, if your GPU can take it' : '完整渲染，GPU 吃得住就开',
                 deskItems,
                 eff === 'cinema' ? (isEn ? 'ACTIVE' : '生效中') : '')}
        </div>
        <div class="render-auto">
          <button type="button" class="chip ${cur === 'auto' ? 'active' : ''}"
                  data-act="pick-render" data-mode="auto">${isEn ? 'Auto' : '自 动'}</button>
          <span>${isEn
            ? 'Auto picks by device. Both cards above play every animation — the only difference is how the GPU composites them.'
            : '「自动」按设备挑。两张卡的动效完全一样，差别只在 GPU 怎么合成。'}</span>
        </div>
      </div>`;
  }

  /* v4.7 · 磨砂玻璃三档。只影响卡片类的 backdrop-filter，
     存档轮盘故意不含（3D 滑动时每帧重算会掉帧）。 */
  function glassRowHTML(){
    if (!window.NGGlass || !NGGlass.LEVELS) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const cur  = NGGlass.pref();
    const lv   = NGGlass.LEVELS.filter(l => l.id === cur)[0] || NGGlass.LEVELS[1];
    return `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}玻 璃</span>
          <b>${NGGlass.label(cur, { en: isEn })}</b>
        </div>
        <div class="setting-chips glass-chips">
          ${NGGlass.LEVELS.map(l => `<button type="button" class="chip ${l.id === cur ? 'active' : ''}"
            data-act="pick-glass" data-level="${l.id}">${isEn ? l.en : l.name}</button>`).join('')}
        </div>
        <p class="setting-note">${isEn
          ? 'Blurred glass behind cards and choices — ' + (lv.descEn || lv.desc) + '. Turn it off on older phones to save GPU time.'
          : '卡片与选项背后的背景模糊——' + lv.desc + '。老机型掉帧就关掉，关掉后不建合成层。'}</p>
      </div>`;
  }

  /* v4.7 · 八套预制字体。
     一张卡 = 样张（用它自己的字形画「夜莺 Aa」）+ 方案名 + 构成说明。
     样张的 font-family 由 css/fonts.css 里的 [data-font] 规则接管，
     这里只负责把 data-font 写在样张上。 */
  function fontPackRow(){
    if (!window.NGFonts || !NGFonts.PACKS) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const cur  = NGFonts.pref();
    const curP = NGFonts.PACKS.filter(p => p.id === cur)[0] || NGFonts.PACKS[0];
    const cards = NGFonts.PACKS.map(p => `
        <button type="button" class="font-card${p.id === cur ? ' active' : ''}"
          data-act="pick-font" data-font="${p.id}" aria-pressed="${p.id === cur ? 'true' : 'false'}">
          <span class="font-card__sample" data-font="${p.id}">夜莺 Aa</span>
          <span class="font-card__meta">
            <b>${isEn ? p.en : p.name}</b>
            <em>${isEn ? (p.toneEn + ' · ' + p.zhEn) : (p.tone + ' · ' + p.zh)}</em>
          </span>
        </button>`).join('');
    return `
      <div class="setting-row font-row">
        <div class="setting-label">
          <span>${ICON('type')}字 体</span>
          <b>${NGFonts.label(cur, { en: isEn })}</b>
        </div>
        <div class="font-grid">${cards}</div>
        <p class="setting-note">${isEn
          ? 'Eight built-in pairings of a Chinese face with a matching Latin one. Switching is instant and saved per slot — ' + (curP.descEn || '') + '.'
          : '八套内置方案，每套是一款中文 + 一款配对的西文，换上去立刻生效，按存档分别记住。当前这套：' + curP.desc + '。'}</p>
      </div>`;

  }

  /* —— 各折叠体内容（原样搬运）—— */
  /* v4.9 · 背景亮度（暗 / 标准 / 亮）—— 直接回答「为什么我的背景这么黑」：
     与其替玩家决定一个值，不如把三档摆出来，选完立刻生效。 */
  const liftId = (S.settings && S.settings.bgLift) || 'std';
  const liftRow = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sun-moon')}背 景 亮 度</span>
          <b>${({dim:'暗',std:'标 准',bright:'亮'})[liftId] || '标 准'}</b>
        </div>
        <div class="setting-chips setting-chips--3">
          ${[['dim','暗'],['std','标 准'],['bright','亮']].map(([id, nm]) =>
            `<button type="button" class="chip ${id === liftId ? 'active' : ''}"
              data-act="pick-lift" data-lift="${id}">${nm}</button>`).join('')}
        </div>
        <p class="setting-note">只调底色与面板的明度，不改文字颜色。嫌黑就选「亮」，嫌灰就选「暗」。</p>
      </div>`;

  /* v5.1 · 背景引擎（自动 / WebGL / 兼容）
     ---------------------------------------------------------
     这是「高版本内核一个方案、低版本内核一个方案」的手动入口：
       自动  —— WebGL2 可用且不是软件渲染 → WebGL；否则 CSS
       WebGL —— 强制尝试（失败自动回到 CSS，不会白屏）
       兼容  —— 强制原来的六层 CSS 氛围（老机器 / 排查用）
     两条路线的配色、动效构图完全一致，差别只在「谁来画」。 */
  function engineRowHTML(){
    if (!window.NGGL) return '';
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const cur  = NGGL.pref();
    const info = NGGL.info();
    const on   = !!info.active;
    const name = cur === 'off' ? (isEn ? 'Compatible' : '兼 容')
               : cur === 'on'  ? 'WebGL'
               : (isEn ? 'Auto · ' + (on ? 'WebGL' : 'Compatible') : '自动 · ' + (on ? 'WebGL' : '兼 容'));
    const reasonMap = {
      'no-webgl2': isEn ? 'no WebGL2' : '无 WebGL2',
      'kernel-low': isEn ? 'older engine' : '内核版本较低',
      'software': isEn ? 'software renderer' : '软件渲染',
      'low-cores': isEn ? 'few CPU cores' : 'CPU 核心较少',
      'shader': isEn ? 'shader failed' : '着色器失败',
      'context-lost': isEn ? 'context lost' : '上下文丢失',
      'slow': isEn ? 'too slow' : '性能不足',
      'init': isEn ? 'not ready' : '未初始化',
      'pref': isEn ? 'turned off' : '已手动关闭',
      'route': isEn ? 'desktop route' : '电脑路线',
      'mono': isEn ? 'mono mode' : '排查档'
    };
    const why = on ? '' : (reasonMap[info.reason] || '');
    return `
      <div class="setting-row engine-row">
        <div class="setting-label">
          <span>${ICON('layers')}背 景 引 擎</span>
          <b>${name}${why ? ' · ' + why : ''}</b>
        </div>
        <div class="setting-chips chips-3">
          ${[['auto', isEn ? 'Auto' : '自 动'], ['on', 'WebGL'], ['off', isEn ? 'Compat' : '兼 容']].map(([id, label]) =>
            `<button type="button" class="chip ${cur === id ? 'active' : ''}"
              data-act="pick-bg-engine" data-engine="${id}">${label}</button>`).join('')}
        </div>
        <p class="setting-note">${(window.NGRender && NGRender.current() === 'cinema')
          ? (isEn
            ? 'The desktop route keeps the full layered renderer. Switch to Phone in Render pipeline to let WebGL take over.'
            : '电脑路线固定完整分层渲染；在「渲染方案」切到手机版后，WebGL 背景才会接管。')
          : (isEn
            ? 'High-version engines draw the whole backdrop in one WebGL2 canvas — fewer layers, steadier frames, no flicker. Older engines keep the CSS layers. Both look the same; this only changes who draws them.'
            : '高版本内核用一张 WebGL2 画布画完整背景（层数更少、帧率更稳、不闪）；低版本内核继续用 CSS 氛围层。两边的配色与动效构图完全一致，只是「谁来画」不同。')}</p>
      </div>`;
  }

  /* v15 · 防闪稳帧护航设置卡（彻底解决低性能设备闪屏与掉帧抖动） */
  function stableRowHTML(){
    const isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    const stPref = (window.NGStable && NGStable.pref) ? NGStable.pref() : 'auto';
    const stOn   = (window.NGStable && NGStable.active) ? NGStable.active() : false;
    const lowHw  = (window.NGStable && NGStable.isLowSpec) ? NGStable.isLowSpec() : false;
    const opts = [
      ['auto', isEn ? 'Auto Guard'    : '自动护航'],
      ['on',   isEn ? 'Max Stability' : '强力防闪'],
      ['off',  isEn ? 'Full Visuals'  : '完整画质']
    ];
    const badge = stPref === 'on'
      ? (isEn ? 'Active · Max Stability' : '生效中 · 强力防闪')
      : stPref === 'off'
        ? (isEn ? 'Full Visuals' : '完整画质')
        : (stOn ? (isEn ? 'Auto · Guard Active' : '自动 · 已开启防闪') : (isEn ? 'Auto · Smooth' : '自动 · 流畅'));
    return `
      <div class="setting-row ngset-stable-row">
        <div class="setting-label">
          <span>${ICON('gauge')}${isEn ? 'Anti-Flicker & Stability' : '防闪稳帧护航'}</span>
          <b>${badge}</b>
        </div>
        <div class="setting-chips setting-chips--3">
          ${opts.map(([id, label]) => `<button type="button" class="chip ${stPref === id ? 'active' : ''}"
            data-act="pick-stable" data-stable="${id}">${label}</button>`).join('')}
        </div>
        <p class="setting-note">${isEn
          ? 'Stops screen flashes and frame drops on older phones, WebViews, and integrated GPUs by removing full-screen blur/mix-blend readbacks, capping background canvas to 25fps (DPR 1x), and latching low-FPS protection without oscillation.' + (lowHw ? ' (Low-spec / WebView detected)' : '')
          : '针对低性能手机、老旧电脑与 WebView 专项优化：移除全屏高斯模糊与混合模式读回、星空限频 25fps 与 1× 自适应分辨率、面板覆盖时暂停背后图层，并用滞回防抖锁定保护，避免低帧反复闪屏。' + (lowHw ? '（已检测到轻量/WebView 设备）' : '')}</p>
      </div>`;
  }

  const screenInner = stableRowHTML() + renderRowHTML() + engineRowHTML() + motionRow + glassRowHTML() + liftRow + warmRow + flowRowHTML() + atmosRowHTML() + immRow + swatchesHTML + (bgLayers.length ? `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}光 影 层</span>
          <b>${bgPct}%</b>
        </div>
        <div class="setting-chips">
          ${bgLayers.map(l => `<button type="button" class="chip ${l.on ? 'active' : ''}"
            data-act="toggle-bg" data-layer="${l.id}">${l.name}</button>`).join('')}
        </div>
        <input type="range" class="setting-slider" id="bgRange"
          min="30" max="140" step="5" value="${Math.min(140, Math.max(30, bgPct))}" style="margin-top:16px">
        <p class="setting-note">逐层开关背景光效；滑块调整体浓淡。每层默认值来自当前主题。</p>
        <button class="btn small" data-act="reset-bg" style="width:100%;margin-top:12px;opacity:.85">
          恢 复 主 题 默 认
        </button>
      </div>` : '');

  /* v4.8 · 文字区的英文分支。选项样式九套各自带 en / descEn，
     不再让英文界面读到中文说明。 */
  const isEnText = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const textInner = `
      ${fontPackRow()}
      <div class="setting-row">
        <div class="setting-label">
          <span>打 字 方 案</span>
          <b>${pk.name}</b>
        </div>
        <div class="setting-chips">
          ${TYPING_ORDER.map(id => `<button type="button" class="chip ${id === presetId ? 'active' : ''}"
            data-act="pick-typing" data-preset="${id}">${TYPING_PRESETS[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${pk.desc}</p>
      </div>
      ${pk.instant ? '' : `
      <div class="setting-row">
        <div class="setting-label">
          <span>文 字 速 度</span>
          <b>${speedPct}%</b>
        </div>
        <input type="range" class="setting-slider" id="speedRange"
          min="15" max="100" step="1" value="${slider}">
        <p class="setting-note">在所选方案的基础上，微调每个字的间隔。</p>
      </div>`}

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('feather')}输 出 引 擎</span>
          <b>${ENGINE_TABLE[engId].name}</b>
        </div>
        <div class="setting-chips">
          ${ENGINE_ORDER.map(id => `<button type="button" class="chip ${id === engId ? 'active' : ''}"
            data-act="pick-engine" data-engine="${id}">${ENGINE_TABLE[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${ENGINE_TABLE[engId].desc}${
          (engId === 'typeit' && !typeitReady())
            ? '（ 没 找 到 js/vendor/typeit.umd.js ， 已 自 动 退 回 原 生 ）' : ''}</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}逐 字 动 效</span>
          <b>${TW_EFFECTS[twId].name}</b>
        </div>
        <div class="setting-chips">
          ${TW_ORDER.map(id => `<button type="button" class="chip ${id === twId ? 'active' : ''}"
            data-act="pick-tw" data-tw="${id}">${TW_EFFECTS[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${TW_EFFECTS[twId].desc}</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('layers')}选 项 样 式</span>
          <b>${isEnText ? CHOICE_STYLES[choiceStyle()].en : CHOICE_STYLES[choiceStyle()].name}</b>
        </div>
        <div class="setting-chips choice-chips">
          ${CHOICE_ORDER.map(id => `<button type="button" class="chip ${id === choiceStyle() ? 'active' : ''}"
            data-act="pick-choice" data-choice="${id}">${isEnText ? CHOICE_STYLES[id].en : CHOICE_STYLES[id].name}</button>`).join('')}
        </div>
        <div class="choice-demo">
          <span class="choice-demo-label">预 览 · 会 变 成 这 样</span>
          <button type="button" class="choice" data-cn="一" data-n="1">在 窗 边 再 站 一 会 儿</button>
          <button type="button" class="choice" data-cn="二" data-n="2">把 灯 关 掉</button>
        </div>
        <p class="setting-note">${isEnText ? CHOICE_STYLES[choiceStyle()].descEn : CHOICE_STYLES[choiceStyle()].desc}</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('text-cursor')}光 标</span>
          <b>${CURSOR_STYLES[curId].name}</b>
        </div>
        <div class="setting-chips">
          ${CURSOR_ORDER.map(id => `<button type="button" class="chip ${id === curId ? 'active' : ''}"
            data-act="pick-cursor" data-cursor="${id}">${CURSOR_STYLES[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${CURSOR_STYLES[curId].desc}</p>
      </div>`;

  const readInner = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('grip-vertical')}每 屏 行 数</span>
          <b>${linesId > 0 ? linesId + ' 行' : '不 限'}</b>
        </div>
        <input type="range" class="setting-slider" id="linesRange"
          min="0" max="14" step="1" value="${linesId}">
        <p class="setting-note">一屏最多显示几行。到达行数后正文自动向下滚动：
          输出一句 → 往下滚 → 再输出一句。拉到 0 = 不限行数，只做跟随。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('repeat')}翻 页 方 式</span>
          <b>${PAGE_MODES[pmId].name}</b>
        </div>
        <div class="setting-chips">
          ${PAGE_ORDER.map(id => `<button type="button" class="chip ${id === pmId ? 'active' : ''}"
            data-act="pick-pagemode" data-mode="${id}">${PAGE_MODES[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${PAGE_MODES[pmId].desc}</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}碎 字 消 散</span>
          <b>${shatterOn_ ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${shatterOn_ ? '' : 'active'}"
            data-act="toggle-shatter" data-shatter="off">关</button>
          <button type="button" class="chip ${shatterOn_ ? 'active' : ''}"
            data-act="toggle-shatter" data-shatter="on">开</button>
        </div>
        <p class="setting-note">高阶特效，需手动开启：行字滚出视窗时会碎成粒子飞散消失，而不是单纯淡出。仅在这一个设置里提供，不会出现在新手引导中；设备吃力或开启了「减少动态」时会自动退回淡出。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('text-cursor')}自 动 跟 随</span>
          <b>${followOn ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${followOn ? 'active' : ''}"
            data-act="toggle-follow" data-follow="on">开</button>
          <button type="button" class="chip ${followOn ? '' : 'active'}"
            data-act="toggle-follow" data-follow="off">关</button>
        </div>
        <div class="setting-range-pair">
          <div class="pair"><span>位 置 ${Math.round(faId * 100)}%</span>
            <input type="range" class="setting-slider" id="followAtRange"
              min="25" max="85" step="1" value="${Math.round(faId * 100)}"></div>
          <div class="pair"><span>速 度 ${fsId.toFixed(2)}s</span>
            <input type="range" class="setting-slider" id="followSpeedRange"
              min="10" max="100" step="5" value="${Math.round(fsId * 100)}"></div>
        </div>
        <p class="setting-note">位置 = 正在写的那一行停在窗口的哪里（越小越靠上，能提前看到下文）；
          速度 = 每次滚动用多久。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('layers')}选 项 栏</span>
          <b>${dockOn ? '固 定 底 栏' : '文 中 流'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${dockOn ? 'active' : ''}"
            data-act="pick-dock" data-dock="dock">固 定 底 栏</button>
          <button type="button" class="chip ${dockOn ? '' : 'active'}"
            data-act="pick-dock" data-dock="inline">文 中 流</button>
        </div>
        <p class="setting-note">固定底栏：选项贴在屏幕下沿，<b style="color:var(--gold);font-weight:400">全部文字输出完之后</b>才滑上来。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('type')}阅 读 字 号</span>
          <b>${Math.round(rsId * 100)}%</b>
        </div>
        <input type="range" class="setting-slider" id="readScaleRange"
          min="85" max="135" step="5" value="${Math.round(rsId * 100)}">
        <p class="setting-note">在主题排版的基础上整体缩放正文字号。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('grip-vertical')}阅 读 行 距</span>
          <b>${rlId.toFixed(2)}</b>
        </div>
        <input type="range" class="setting-slider" id="readLineRange"
          min="160" max="260" step="5" value="${Math.round(rlId * 100)}">
        <p class="setting-note">行与行之间的距离；越大越松，夜里读得慢一些。</p>
      </div>

      <!-- v2.2 · 自动阅读：三档停留速度 + HUD 指示 + A 键 -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON(autoAdvanceOn() ? 'pause' : 'play')}自 动 阅 读</span>
          <b>${autoAdvanceOn() ? ('已 开 启 · ' + AUTO_SPEED[autoSpeedId()].name + ' 速') : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-auto"
          style="width:100%;${autoAdvanceOn() ? '' : 'opacity:.65'}">
          ${autoAdvanceOn() ? '关 闭 自 动 阅 读' : '开 启 自 动 阅 读'}
        </button>
        <div class="setting-chips chips-3" style="margin-top:12px">
          ${AUTO_ORDER.map(id => `<button type="button" class="chip has-hint ${id === autoSpeedId() ? 'active' : ''}"
            data-act="pick-auto-speed" data-speed="${id}">${AUTO_SPEED[id].name}<em>${AUTO_SPEED[id].hint}</em></button>`).join('')}
        </div>
        <p class="setting-note">只在「当前只有一个去处」时自动往前走：字打完之后才开始计时，
          时长按本段字数温和加权。<b style="color:var(--gold);font-weight:400">多选 / 结局 / 面板 / 回看 / 沉浸都会自动停下</b>，
          回到正文按剩余时间续上。快捷键 A；HUD 右侧也有同一枚按钮（播放 / 暂停）。</p>
      </div>

      <!-- v1.9 · ②：记忆褪色（重读同一段 → 字变重、标点先消失；关掉 = 永远首读样式） -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('repeat')}记 忆 褪 色</span>
          <b>${rereadFxOn() ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-reread"
          style="width:100%;${rereadFxOn() ? '' : 'opacity:.65'}">
          ${rereadFxOn() ? '关 闭 记 忆 褪 色' : '开 启 记 忆 褪 色'}
        </button>
        <p class="setting-note">同一段重新读到第 2 遍：字会变重，标点先淡下去；
          第 3 遍：标点不见，整段多一道很淡的下划线。关掉就是「永远是第一次读的样子」。</p>
      </div>

      <!-- v1.9d · 平滑滚动（Lenis，本地 js/vendor/lenis.min.js）
           关掉 = 立刻回到系统原生滚动；触摸设备与「减少动态」下本来就不接管 -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('grip-vertical')}平 滑 滚 动</span>
          <b>${smoothScrollOn() ? (lenisReady() ? '已 开 启' : '库 缺 省 · 原 生') : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-smooth"
          style="width:100%;${smoothScrollOn() ? '' : 'opacity:.65'}">
          ${smoothScrollOn() ? '关 闭 平 滑 滚 动' : '开 启 平 滑 滚 动'}
        </button>
        <p class="setting-note">给正文阅读区加一层惯性：滚轮停下后还会自己滑一小段，读长句时不容易一顿一顿。
          打字与自动跟随期间它会让位，不会和跟着字走的滚动打架；关掉就是系统自己的滚动。</p>
      </div>`;

  /* —— 音效分区：sfxSectionHTML() 整体塞进来（v1.6 起小标题已由折叠头取代）—— */
  const sfxInner = sfxSectionHTML();

  const feelInner = `
      <div class="setting-row">
        <div class="setting-label">
          <span>打 字 震 动</span>
          <b>${vibOn ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <button class="btn small" data-act="toggle-vibrate"
          style="width:100%;${vibOn ? '' : 'opacity:.65'}">
          ${vibOn ? '关 闭 震 动' : '开 启 震 动'}
        </button>
      </div>
      ${vibOn ? `
      <div class="setting-row">
        <div class="setting-label">
          <span>震 动 方 式</span>
          <b>${vibPk.name}</b>
        </div>
        <div class="setting-chips">
          ${VIB_ORDER.map(id => `<button type="button" class="chip ${id === vibId ? 'active' : ''}"
            data-act="pick-vib" data-vib="${id}">${VIB_PRESETS[id].name}</button>`).join('')}
        </div>
        <p class="setting-note">${vibPk.desc}</p>
      </div>` : ''}
  `;

  /* v10.1 · 已弃用的雨夜主题：只在这里留一个入口（常规色板已移除）。
     老存档选过它仍然生效；关掉就回到故事的默认主题。 */
  const v10On = currentThemeId === 'v10' && !!(CFG.themes && CFG.themes.v10);
  const v10OffId = defaultVisibleThemeId();
  const v10OffName = (resolveTheme(v10OffId) || {}).name || v10OffId;

  /* =========================================================
     v7.4 · 实 验 功 能（独立一区）
     ---------------------------------------------------------
     这些开关以前散在「触感」里，模型下载按钮还藏在信箱面板内部 ——
     玩家找不到、也不知道自己在下载什么。现在统一收到这里：
     一个区、一句人话、进度条在按钮上面。
     v10.1 · 雨夜焕新主题从常规色板移到这里，并标注「已弃用」。
     ========================================================= */
  const expInner = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}语 义 理 解 · 中 文 模 型</span>
          <b data-llm-state>${(window.NGLlm ? NGLlm.label() : '离线引擎')}</b>
        </div>
        ${typeof llmModelHTML === 'function' ? llmModelHTML() : ''}
        <p class="setting-note">约 24MB，只下一次，之后缓存在本机。它不写故事、不联网，只做一件事：把你的那句话放进语义空间，判断它更像「累」「委屈」还是「只是随口一说」。模型按当前故事的口吻回信——你在《末班车》里，它就说站台上的话。加载时看不到进度是最难受的，所以这里把每一段都写出来。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}夜 莺 的 耳 朵</span>
          <b>${S.settings.llmOn ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${S.settings.llmOn ? 'active' : ''}"
            data-act="toggle-llm" data-llm="on">开</button>
          <button type="button" class="chip ${S.settings.llmOn ? '' : 'active'}"
            data-act="toggle-llm" data-llm="off">关</button>
          ${S.settings.llmOn ? `<button type="button" class="chip" data-act="letter">信 箱</button>` : ''}
        </div>
        <p class="setting-note">默认关闭。开启后，这一区会多出一枚「信箱」（你写一句，它回一句）。结局页末尾的注脚是留给自己的话，始终能写；这个开关只决定夜莺回不回、以及回得多准。没有模型时用关键词回应，装上上面的模型才真的按意思回。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}读 心 模 式</span>
          <b>${S.settings.mindRead ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${S.settings.mindRead ? 'active' : ''}"
            data-act="toggle-mindread" data-mindread="on">开</button>
          <button type="button" class="chip ${S.settings.mindRead ? '' : 'active'}"
            data-act="toggle-mindread" data-mindread="off">关</button>
        </div>
        <p class="setting-note">实验功能，默认关闭。开启后只读你的鼠标/触摸操作节奏（快慢、抖动、连点、来回滚动），不读文字、不联网、什么都不会上传。它会在你急躁时悄悄加快打字、在选择犹豫时轻亮选项、离开时自动存档；正文阅读时完全不介入。桌面端效果最好。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}阅 读 节 奏</span>
          <b>${S.settings.paceAdapt !== false ? '自 适 应' : '固 定'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${S.settings.paceAdapt !== false ? 'active' : ''}"
            data-act="toggle-pace" data-pace="on">自适应</button>
          <button type="button" class="chip ${S.settings.paceAdapt === false ? 'active' : ''}"
            data-act="toggle-pace" data-pace="off">固定</button>
        </div>
        <p class="setting-note">默认关闭。开了之后，它会看你读字的节奏：总点掉逐字动画就悄悄提速、总往回翻就放慢一点；只在正文打字时生效，范围很温和，不会改动故事。想完全按自己设的速度读，选「固定」。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}结 局 回 声</span>
          <b>${S.settings.endingEcho !== false ? '已 开 启' : '已 关 闭'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${S.settings.endingEcho !== false ? 'active' : ''}"
            data-act="toggle-echo" data-echo="on">开</button>
          <button type="button" class="chip ${S.settings.endingEcho === false ? 'active' : ''}"
            data-act="toggle-echo" data-echo="off">关</button>
        </div>
        <p class="setting-note">默认关闭。开了之后，走完一条线、抵达结局时，夜莺会按你这一趟的真实足迹（走过多少节点、拾起几条线索、羁绊、是否第一次到这里）写一段话，放在结局页里。完全离线生成，零下载、不联网。</p>
      </div>

      <!-- v10.1 · 雨夜焕新：已弃用的实验主题，常规主题色板里不再出现 -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('moon-star')}雨 夜 焕 新 <em class="set-deprecated">已 弃 用</em></span>
          <b>${v10On ? '实 验 中' : '未 启 用'}</b>
        </div>
        <div class="setting-chips">
          <button type="button" class="chip ${v10On ? 'active' : ''}"
            data-act="pick-theme" data-theme="v10">启 用</button>
          <button type="button" class="chip ${v10On ? '' : 'active'}"
            data-act="pick-theme" data-theme="${v10OffId}">关 闭 · 回 ${v10OffName}</button>
        </div>
        <p class="setting-note">实验主题，已弃用：一套带雨窗首页的双色雨夜布局，曾作为独立主题发布。它不再更新，也不在「画面 › 主题」里出现，只给当初选过它的存档留一个入口。关掉后回到「${v10OffName}」，剧情、存档与成就都不受影响。</p>
      </div>`;

  const sysInner = `
      <!-- v4.4 · 语言：放在「系统」第一行 —— 换语言会整屏重绘，
           这一行本身也会跟着换成新语言，不会有半截中文半截英文 -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('languages')}界 面 语 言</span>
          <b>${(window.NGI18N ? NGI18N.name : '中文')}</b>
        </div>
        <div class="lang-seg">
          <button type="button" class="btn small ${(!window.NGI18N || NGI18N.locale === 'zh-CN') ? 'on' : ''}"
            data-act="lang-set" data-lang="zh-CN" aria-pressed="${(!window.NGI18N || NGI18N.locale === 'zh-CN') ? 'true' : 'false'}">中 文</button>
          <button type="button" class="btn small ${(window.NGI18N && NGI18N.locale === 'en-US') ? 'on' : ''}"
            data-act="lang-set" data-lang="en-US" aria-pressed="${(window.NGI18N && NGI18N.locale === 'en-US') ? 'true' : 'false'}">English</button>
        </div>
        <p class="setting-note">界面与故事文本的语言。切换会立刻重绘，进度与设置都保留。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>朗 读</span>
          <b>${ttsOk ? (ttsEnabled ? '已 开 启' : '已 关 闭') : '不 支 持'}</b>
        </div>
        <button class="btn small" data-act="toggle-tts"
          style="width:100%;${ttsEnabled ? '' : 'opacity:.65'}">
          ${ttsEnabled ? '关 闭 朗 读' : '开 启 朗 读'}
        </button>

        <!-- v1.8 · N4：语速 3 档 + 朗读时静音打字音 -->
        <div class="set-chips" style="display:flex;gap:8px;margin-top:12px">
          ${TTS_RATES.map(r => `<button type="button" class="chip ${Math.abs(ttsRate() - r) < 0.01 ? 'is-on' : ''}"
            data-act="pick-tts-rate" data-rate="${r}">${r.toFixed(1)}×</button>`).join('')}
        </div>
        <button class="btn small ${(S.settings.ttsMuteType !== false) ? '' : 'ghost'}" data-act="toggle-tts-mute"
          style="width:100%;margin-top:10px;${(S.settings.ttsMuteType !== false) ? '' : 'opacity:.7'}">
          ${(S.settings.ttsMuteType !== false) ? '朗 读 时 静 音 打 字 音 · 已 开' : '朗 读 时 静 音 打 字 音 · 已 关'}
        </button>
        <p style="font-size:10px;line-height:1.9;color:var(--ink-dim);opacity:.62;margin-top:12px;letter-spacing:.08em">
          ${ttsOk
            ? ' 语 速 偏 慢 、 声 线 偏 低 。 一 段 字 浮 现 后 念 一 段 ， 点 屏 幕 可 打 断 。'
            : '这 台 设 备 没 有 可 用 的 语 音 引 擎 。'}
        </p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>震 动 自 检</span>
          <b>排查用</b>
        </div>
        <button class="btn small" data-act="vibe-check" style="width:100%;opacity:.8">试 一 下</button>
        <pre id="vibeCheckOut" style="font-family:inherit;font-size:10px;line-height:1.9;color:var(--ink-dim);opacity:.75;margin-top:12px;white-space:pre-wrap;letter-spacing:.04em">${lastVibeCheck || '点上面的按钮，结果会显示在这里。'}</pre>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>检 测 报 告</span>
          <b>排查用</b>
        </div>
        <button class="btn small" data-act="report-check" style="width:100%;opacity:.8">看 一 下</button>
        <p class="setting-note">进游戏时若有报错会自动弹一次；这里可以把最近一次的结果再翻出来看（含链接、故事文件、运行环境）。</p>
      </div>

      <!-- v3.5 · 性能监测：面板（帧率 / 主线程 / 内存 / 分场景 / 档位）+ 悬浮窗 -->
      <div class="setting-row">
        <div class="setting-label">
          <span data-diag-tap>性 能 监 测</span>
          <b>卡顿排查</b>
        </div>
        <button class="btn small" data-act="perf-center" style="width:100%;opacity:.9">打 开 性 能 中 心</button>
        <button class="btn small ghost" data-act="perf-hud" style="width:100%;margin-top:8px;opacity:.72">只 显 浮 窗</button>
        <p class="setting-note">性能中心：屏幕实测刷新率（启动即持续测量，可手动重测）、帧率档位（60 / 90 / 120）、帧时间曲线、p95 / p99、掉帧密度、主线程延迟、内存与 DOM、分场景排行、面板打开耗时。档位是「请求」而不是「保证」：选高于实测的值不会报错，实际帧率由系统与屏幕决定。浮窗只把最关键的三行挂在右下角。</p>
      </div>

      <!-- v6.5 · 诊断中心入口已隐藏：唯一入口是连点上方「性能监测」标题 10 下 → 口令框 -->

      <!-- v2.2 · 快捷键总览入口（键盘按 ? 也能直接打开） -->
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('keyboard')}快 捷 键</span>
          <b>? 键 也 能 开</b>
        </div>
        <button class="btn small" data-act="keys" style="width:100%;opacity:.9">
          查 看 全 部 快 捷 键
        </button>
        <p class="setting-note">翻页 / 跳过、沉浸、自动阅读、回看、关闭面板……一屏看完，以当前版本实际绑定的键为准。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('route')}作 品 导 览</span>
          <b>${(function(){
            try {
              const g = window.NIGHTINGALE_LIST && window.NIGHTINGALE_LIST.groups;
              const n = 1 + ((g && g.memory && g.memory.files) ? g.memory.files.length : 0)
                          + ((g && g.archive && g.archive.files) ? g.archive.files.length : 0);
              return n + ' 篇 · 一 条 线';
            } catch (e) { return '21 篇 · 一 条 线'; }
          })()}</b>
        </div>
        <button class="btn small" data-act="gallery" style="width:100%;opacity:.9">
          看 全 部 故 事
        </button>
        <p class="setting-note">主故事、记忆、档案按时间排成一条线，每篇标着它的主题色和那一句副题。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('info')}版 本 更 新 说 明</span>
          <b>v16</b>
        </div>
        <button class="btn small" data-act="whatsnew-v16" style="width:100%;opacity:.9">
          查 看 v16 更 新 介 绍
        </button>
        <p class="setting-note">首次打开时在开始画面展示一次；之后随时可在这里重新翻阅。</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}新 手 激 活 引 导</span>
          <b>v17</b>
        </div>
        <button class="btn small" data-act="open-onboard" style="width:100%;opacity:.9">
          重 新 体 验 新 手 引 导
        </button>
        <p class="setting-note">重新打开手机激活式 11 步新手引导，逐步调校语言、画质防闪、夜色、字迹、音效、夜莺工坊更新与实验功能。</p>
      </div>`;

  const isEnAbout = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const cloudUserNow = (window.NGCloud && NGCloud.user) ? NGCloud.user() : null;
  const saveInner = `
      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('moon')}当 前 夜</span>
          <b>${currentNightCfg().name}</b>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('sparkles')}${isEnAbout ? 'Cloud Account & Sync' : '云 存 档 与 账 号'}</span>
          <b>${cloudUserNow ? ('@' + cloudUserNow.displayName) : (isEnAbout ? 'Not signed in' : '未 登 录')}</b>
        </div>
        <button class="btn small" data-act="open-cloud" style="width:100%;opacity:.92">
          ${cloudUserNow ? (isEnAbout ? 'Manage Cloud Save & Sync' : '打 开 云 存 档 同 步') : (isEnAbout ? 'Sign In / Register Cloud Save' : '登 录 / 注 册 云 存 档')}
        </button>
        <p class="setting-note">${isEnAbout
          ? 'Sync all story slots, bookmarks, quotes, and notes across devices via Cloudflare D1. Offline play works without an account.'
          : '通过 Cloudflare 数据库同步全部故事存档、书签、摘句与注脚；不登录也能完整离线游玩。'}</p>
      </div>

      <div class="setting-row">
        <div class="setting-label">
          <span>${ICON('layers')}存 档 码</span>
          <b>收 / 发 进 度</b>
        </div>
        <button class="btn small" data-act="open-savecode" style="width:100%;opacity:.9">
          生 成 / 导 入 存 档 码
        </button>
        <p class="setting-note">把这一档压成一串码交给别人，或粘入别人的码同步进度。</p>
      </div>

      <div class="setting-row ng-about-card">
        <div class="setting-label">
          <span>${ICON('info')}${isEnAbout ? 'About Nightingale' : '关 于 夜 莺'}</span>
          <b>GPL-3.0</b>
        </div>
        <div class="ng-about-meta">
          <div class="ng-about-line"><span>${isEnAbout ? 'Creator' : '创 作 者'}</span><b>Nekomi (nekomi66)</b></div>
          <div class="ng-about-line"><span>${isEnAbout ? 'Repository' : '开 源 仓 库'}</span><a class="ng-about-link" href="https://github.com/nekomi66/Nightingale-Game" target="_blank" rel="noopener noreferrer">github.com/nekomi66/Nightingale-Game ↗</a></div>
          <div class="ng-about-line"><span>${isEnAbout ? 'License' : '开 源 协 议'}</span><b>GNU General Public License v3.0</b></div>
        </div>
        <p class="setting-note ng-about-notice">${isEnAbout
          ? 'Repository Notice: Nightingale is released as free software under GPL-3.0. Any modified or redistributed version must retain original author attribution (Nekomi), include the GPL-3.0 license, and open-source its derivatives. This public repository contains only the latest public release snapshot and no personal private data.'
          : '仓库声明：《夜莺》（Nightingale）由 Nekomi 原创并基于 GNU GPL-3.0 协议开源。任何转载、二次修改或再分发须保留原作者署名与本协议声明，并以相同协议开源衍生代码。本公开仓库仅保留最新发布版本快照，不包含任何个人隐私数据。'}</p>
      </div>

      <div class="setting-row ngset-danger-row">
        <div class="setting-label">
          <span>${ICON('x')}重 置 当 前 存 档</span>
          <b>谨慎操作</b>
        </div>
        <button class="btn small ngset-danger-btn" data-act="hard-reset" style="width:100%">
          删 除 当 前 存 档
        </button>
      </div>`;

  /* v16 · 快捷总览区（一键流畅预设 + 高频 4 项 + 静谧扩展入口） */
  const isEnUI = !!(window.NGI18N && NGI18N.locale === 'en-US');
  const stPrefNow = (window.NGStable && NGStable.pref) ? NGStable.pref() : 'auto';
  const stActiveNow = (window.NGStable && NGStable.active) ? NGStable.active() : false;
  const renNow = (window.NGRender && NGRender.current) ? NGRender.current() : 'cinema';
  const glassNow = (window.NGGlass && NGGlass.pref) ? NGGlass.pref() : 'soft';
  const presetMatch = (stPrefNow === 'on' && renNow === 'mobile' && glassNow === 'off') ? 'smooth'
                    : (stPrefNow === 'off' && renNow === 'cinema' && glassNow === 'heavy') ? 'cinema'
                    : 'balanced';

  const presetsHTML = `
      <div class="setting-row ngset-presets-card">
        <div class="setting-label">
          <span>${ICON('sparkles')}${isEnUI ? 'Atmosphere & Performance Presets' : '一键场景方案'}</span>
          <b>${presetMatch === 'smooth' ? (isEnUI ? 'Ultra Smooth' : '极致流畅') : presetMatch === 'cinema' ? (isEnUI ? 'Cinema' : '电影全效') : (isEnUI ? 'Balanced' : '夜读均衡')}</b>
        </div>
        <div class="ngset-preset-grid">
          <button type="button" class="ngset-preset ${presetMatch === 'smooth' ? 'is-on' : ''}" data-act="set-preset" data-preset="smooth">
            <span class="ngset-preset-top">
              <span class="ngset-preset-ico" aria-hidden="true">◈</span>
              ${presetMatch === 'smooth' ? `<span class="ngset-preset-tag">${isEnUI ? 'ACTIVE' : '当前'}</span>` : ''}
            </span>
            <strong>${isEnUI ? 'Anti-Flicker' : '极致流畅 · 防闪'}</strong>
            <em>${isEnUI ? 'Zero blur, 25fps DPR-1 sky, best for older phones & low-end GPUs' : '去重模糊、低负载稳帧防闪，老机型与弱 GPU 首选'}</em>
          </button>
          <button type="button" class="ngset-preset ${presetMatch === 'balanced' ? 'is-on' : ''}" data-act="set-preset" data-preset="balanced">
            <span class="ngset-preset-top">
              <span class="ngset-preset-ico" aria-hidden="true">☾</span>
              ${presetMatch === 'balanced' ? `<span class="ngset-preset-tag">${isEnUI ? 'ACTIVE' : '当前'}</span>` : ''}
            </span>
            <strong>${isEnUI ? 'Balanced Night' : '夜读均衡'}</strong>
            <em>${isEnUI ? 'Auto guard + soft glass + gentle flow for daily reading' : '自动护航 + 柔霜质感，兼顾夜色氛围与流畅'}</em>
          </button>
          <button type="button" class="ngset-preset ${presetMatch === 'cinema' ? 'is-on' : ''}" data-act="set-preset" data-preset="cinema">
            <span class="ngset-preset-top">
              <span class="ngset-preset-ico" aria-hidden="true">✦</span>
              ${presetMatch === 'cinema' ? `<span class="ngset-preset-tag">${isEnUI ? 'ACTIVE' : '当前'}</span>` : ''}
            </span>
            <strong>${isEnUI ? 'Cinema Rich' : '电影全效'}</strong>
            <em>${isEnUI ? 'Full desktop blur, heavy glass & all ambient layers' : '完整桌面分层、重磨砂与全部光影氛围'}</em>
          </button>
        </div>
      </div>`;

  const quickShortcutsHTML = `
      <div class="setting-row ngset-shortcuts-row">
        <div class="setting-label">
          <span>${ICON('layers')}${isEnUI ? 'Companion Studios & Tools' : '伴读工坊与进阶功能'}</span>
          <b>${isEnUI ? 'All Preserved' : '完整保留 · 按需开启'}</b>
        </div>
        <div class="ngset-studio-grid">
          <button type="button" class="ngset-studio-card ngset-studio-card--room" data-act="v12-open">
            <span class="ngset-studio-ico" aria-hidden="true">☾</span>
            <span class="ngset-studio-copy">
              <strong>${isEnUI ? 'Reading Room' : '夜莺阅读舱'}<em>50</em></strong>
              <span>${isEnUI ? 'Quotes journal, focus mode, reading timeline & ending postcards' : '摘句手账 · 专注模式 · 阅读周报 · 结局明信片'}</span>
            </span>
            <i class="ngset-studio-go" aria-hidden="true">›</i>
          </button>
          <button type="button" class="ngset-studio-card ngset-studio-card--atelier" data-act="ngat-open">
            <span class="ngset-studio-ico" aria-hidden="true">❖</span>
            <span class="ngset-studio-copy">
              <strong>${isEnUI ? 'Nocturne Atelier' : '夜莺工坊'}<em>100+</em></strong>
              <span>${isEnUI ? '21 bilingual stories atlas, offline soundscapes, wishes, 100 features & 120 motions' : '21 篇双语星图 · 离线声景 · 许愿灯 · 100 项增强与 120 动效'}</span>
            </span>
            <i class="ngset-studio-go" aria-hidden="true">›</i>
          </button>
        </div>
        <div class="ngset-util-row">
          <button type="button" class="ngset-util-pill" data-act="nglx-open">
            <span aria-hidden="true">✦</span><b>${isEnUI ? 'Lantern Tweaks (90)' : '灯影微调 · 90 项'}</b>
          </button>
          <button type="button" class="ngset-util-pill" data-act="lang-set" data-lang="${isEnUI ? 'zh-CN' : 'en-US'}">
            <span aria-hidden="true">文</span><b>${isEnUI ? '切换简体中文' : 'English / 双语'}</b>
          </button>
          <button type="button" class="ngset-util-pill" data-act="perf-center">
            <span aria-hidden="true">◈</span><b>${isEnUI ? 'Perf Center' : '性能监测中心'}</b>
          </button>
        </div>
      </div>`;

  const quickInner = presetsHTML + `
      <div class="ngset-kpi-strip">
        <div class="ngset-kpi"><span>${isEnUI ? 'Theme' : '当前主题'}</span><b data-sum="theme">${themeName}</b></div>
        <div class="ngset-kpi"><span>${isEnUI ? 'Sound' : '音效方案'}</span><b data-sum="pack">${packName}</b></div>
        <div class="ngset-kpi"><span>${isEnUI ? 'Volume' : '总音量'}</span><b data-sum="volume">${S.settings.sfx === false ? (isEnUI ? 'Off' : '已关闭') : sfxPct + '%'}</b></div>
        <div class="ngset-kpi"><span>${isEnUI ? 'Speed' : '打字语速'}</span><b data-sum="speed">${pk.instant ? pk.name : speedPct + '%'}</b></div>
      </div>`
    + swatchesHTML + sumSfxRow + sumSpeedRow + quickShortcutsHTML;

  const navTabs = [
    { id: 'quick',  no: 'Ⅰ', ico: 'sun-moon', name: isEnUI ? 'Overview'   : '快捷总览', short: isEnUI ? 'Overview' : '总览', val: stActiveNow ? (isEnUI ? 'Stable' : '防闪中') : themeName },
    { id: 'screen', no: 'Ⅱ', ico: 'palette',  name: isEnUI ? 'Display'    : '画面流畅', short: isEnUI ? 'Display'  : '画面', val: (renNow === 'mobile' ? (isEnUI ? 'Phone' : '轻量') : (isEnUI ? 'Desktop' : '完整')) + ' · ' + bgPct + '%' },
    { id: 'text',   no: 'Ⅲ', ico: 'type',     name: isEnUI ? 'Typography' : '文字排版', short: isEnUI ? 'Type'     : '文字', val: pk.name },
    { id: 'read',   no: 'Ⅳ', ico: 'gauge',    name: isEnUI ? 'Reading'    : '阅读节奏', short: isEnUI ? 'Read'     : '阅读', val: Math.round(rsId * 100) + '%' },
    { id: 'sfx',    no: 'Ⅴ', ico: 'volume-2', name: isEnUI ? 'Audio'      : '音效环境', short: isEnUI ? 'Audio'    : '音效', val: S.settings.sfx === false ? (isEnUI ? 'Off' : '静音') : sfxPct + '%', valAttr: 'sfx' },
    { id: 'feel',   no: 'Ⅵ', ico: 'vibrate',  name: isEnUI ? 'Haptics'    : '触感震动', short: isEnUI ? 'Feel'     : '触感', val: vibOn ? vibPk.name : (isEnUI ? 'Off' : '关闭') },
    { id: 'exp',    no: 'Ⅶ', ico: 'sparkles', name: isEnUI ? 'Labs'       : '实验功能', short: isEnUI ? 'Labs'     : '实验', val: expSummary(), valAttr: 'exp' },
    { id: 'sys',    no: 'Ⅷ', ico: 'bookmark', name: isEnUI ? 'System'     : '系统存档', short: isEnUI ? 'System'   : '系统', val: currentNightCfg().name }
  ];

  const pane = (id, no, ico, title, sub, body) => `
    <section class="ngset-pane${SET_TAB === id ? ' is-active' : ''}" data-pane="${id}" data-cat="${id}"${SET_TAB === id ? '' : ' hidden'}>
      <header class="ngset-pane-head">
        <span class="ngset-pane-watermark" aria-hidden="true">${no}</span>
        <span class="ngset-pane-ico">${ICON(ico)}</span>
        <div class="ngset-pane-copy">
          <div class="ngset-pane-kicker"><span>${no}</span><i>·</i><em>${isEnUI ? 'CHAPTER' : '调音分区'}</em></div>
          <h3>${title}</h3>
          <p>${sub}</p>
        </div>
      </header>
      <div class="ngset-cards">${body}</div>
    </section>`;

  const statusPill = stActiveNow
    ? (isEnUI ? 'Anti-Flicker Active' : '防闪护航运行中')
    : (renNow === 'mobile' ? (isEnUI ? 'Lightweight Pipeline' : '轻量渲染路线') : (isEnUI ? 'Full Pipeline' : '完整渲染路线'));

  return `
  <div class="panel ngset-panel">
    <div class="panel-inner ngset-inner">
      <div class="ngset-top-rule" aria-hidden="true"></div>
      <div class="panel-head ngset-masthead">
        <div class="ngset-title-wrap">
          <div class="ngset-brand-col">
            <span class="ngset-kicker">NIGHTINGALE · CONSOLE</span>
            <h2>${ICON('settings')}${isEnUI ? 'Settings' : '夜 莺 调 音 台'}</h2>
          </div>
          <span class="ngset-status-pill">${statusPill}</span>
        </div>
        <button class="icon-btn ngset-close-btn" data-act="close-panel">${panelBack ? ICON('chevron-left') + (isEnUI ? 'Back' : '返回') : (isEnUI ? 'Close' : '关闭') + ICON('x')}</button>
      </div>

      <div class="ngset-search-bar">
        <span class="ngset-search-ico">${ICON('search')}</span>
        <input type="search" id="ngsetSearch" class="ngset-search-input" autocomplete="off" spellcheck="false"
          placeholder="${isEnUI ? 'Search settings (e.g. font, blur, sound, anti-flicker)...' : '搜索设置项（如：防闪、字体、音量、暖光、自动阅读…）'}"
          value="${SET_QUERY.replace(/"/g, '&quot;')}">
        <span class="ngset-search-count"></span>
        <button type="button" class="ngset-search-clear" data-act="settings-search-clear" aria-label="Clear">✕</button>
      </div>

      <div class="ngset-shell">
        <aside class="ngset-nav-wrap">
          <div class="ngset-nav-label">${isEnUI ? 'CATEGORIES' : '分 区 导 航'}</div>
          <nav class="ngset-nav" role="tablist" aria-label="${isEnUI ? 'Settings sections' : '设置分区'}">
            ${navTabs.map(t => `
              <button type="button" role="tab" class="ngset-nav-btn${SET_TAB === t.id ? ' is-active' : ''}"
                data-act="settings-tab" data-tab="${t.id}" data-cat="${t.id}" aria-selected="${SET_TAB === t.id ? 'true' : 'false'}">
                <span class="ngset-nav-ico">${ICON(t.ico)}</span>
                <span class="ngset-nav-txt">
                  <strong><i class="ngset-nav-no">${t.no}</i><b class="ngset-nav-full">${t.name}</b><b class="ngset-nav-short">${t.short}</b></strong>
                  <em${t.valAttr ? ' data-fold-val="' + t.valAttr + '"' : ''}>${t.val}</em>
                </span>
              </button>`).join('')}
          </nav>
        </aside>

        <div class="ngset-stage">
          ${pane('quick',  'Ⅰ', 'sun-moon', isEnUI ? 'Quick Overview'      : '快捷总览',   isEnUI ? 'Presets, theme, volume & companion studios at a glance' : '一键场景预设、高频微调与伴读工坊入口', quickInner)}
          ${pane('screen', 'Ⅱ', 'palette',  isEnUI ? 'Display & Stability' : '画面与流畅', isEnUI ? 'Anti-flicker shield, render route, lighting & 48 backdrops' : '防闪稳帧护航、渲染路线、光影与四十八套夜色背景', screenInner)}
          ${pane('text',   'Ⅲ', 'type',     isEnUI ? 'Typography & Choices': '文字与排版', isEnUI ? 'Font pairings, typewriter engine, effects & choice styles' : '八套中西文字体、打字方案与九套选项样式预览', textInner)}
          ${pane('read',   'Ⅳ', 'gauge',    isEnUI ? 'Reading Flow'        : '阅读与节奏', isEnUI ? 'Pagination, auto-follow, scale, line-height & auto-read' : '每屏行数、自动跟随、字号行距与自动阅读', readInner)}
          ${pane('sfx',    'Ⅴ', 'volume-2', isEnUI ? 'Audio & Ambience'    : '音效与环境', isEnUI ? 'Salamander piano, 9 synth packs, spatial audio & room tone' : '钢琴采样、九套复古音色、空间声场与房间白噪', sfxInner)}
          ${pane('feel',   'Ⅵ', 'vibrate',  isEnUI ? 'Haptics'             : '触感与震动', isEnUI ? 'Tactile feedback rhythms while typing' : '逐字微震与触感模式', feelInner)}
          ${pane('exp',    'Ⅶ', 'sparkles', isEnUI ? 'Experimental Labs'   : '实验功能',   isEnUI ? 'Offline semantic model, adaptive pace & ending echo' : '离线语义模型、读心节奏与结局回声', expInner)}
          ${pane('sys',    'Ⅷ', 'bookmark', isEnUI ? 'System, Cloud & About': '系统·云档·关于', isEnUI ? 'Language, cloud sync, save codes, diagnostics & open-source notice' : '双语切换、云存档账号、性能监测、关于夜莺与开源声明', sysInner + saveInner)}

          <div class="ngset-search-empty" hidden>
            <strong>${isEnUI ? 'No matching settings' : '没有找到匹配的设置项'}</strong>
            <span>${isEnUI ? 'Try searching "font", "sound", "theme", or "stability".' : '试试搜索「防闪」「字体」「音量」「暖光」或清空关键词。'}</span>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}
