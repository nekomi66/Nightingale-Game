/* =========================================================
   夜莺 · 13-diag.js
   诊断中心（检查项 + 界面 + 入口）
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 8088–8903 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.8 · 诊断中心（R5）
   ---------------------------------------------------------
   三条入口：设置 › 诊断中心 / 进入前报告「查看全部」/ 灰色占位牌
   8 项自检 → 三级分层（block/warn/info）→ 人话 → 折叠技术细节 → 一键复制
   —— 全部只读：不改 S / CFG / 面板栈，重跑也不重建游戏状态。
   ========================================================= */
const DIAG_STATE = { last: null, lastMs: 0, issues: [] };

/* 人话映射（code → 标题 / 原因 / 建议） */
const HUMAN = {
  SCRIPT_MISSING:   { level: 'block', title: '音效层没加载',     why: 'js/sfx.js 不在包里。检查 js/ 是否齐全', todo: '检查 js/' },
  GSAP_MISSING:     { level: 'warn',  title: '动效库没加载',     why: '动画会退化为无动画，剧情照常',         todo: '检查 js/vendor/' },
  TITLE_MOTION_VACUUM: { level: 'warn', title: '开屏动画可能全部消失',
    why: '页面被标记为「有动画引擎」，但引擎实际不在 —— CSS 动画被关掉、时间线又没跑，首屏就什么动画都没有了',
    todo: '确认 js/vendor/gsap.min.js 与 js/motion.js 都在包里；再次进入标题页即可自愈' },
  LIST_ABSENT:      { level: 'info',  title: '没读到故事清单',   why: '不影响游玩，已改用序号探测',           todo: '跑 tools/scan.py' },
  LIST_INVALID:     { level: 'warn',  title: '故事清单格式不对', why: '已退回序号探测，请重新生成清单',       todo: '跑 tools/scan.py' },
  LIST_NAMING:      { level: 'warn',  title: '命名不合规范',     why: 'Story1.js 应为 story1.js，探测找不到它', todo: '改名' },
  LIST_PATH:        { level: 'warn',  title: '清单路径写法不对', why: '路径应为 ./ 开头且与文件名一致',       todo: '重跑 scan.py' },
  LIST_DUP:         { level: 'warn',  title: '清单里有重复条目', why: '同一条目出现多次，只保留第一条',       todo: '重跑 scan.py' },
  LIST_DIR_MISMATCH:{ level: 'info',  title: '文件不在约定目录', why: '按清单路径加载，不影响游玩',           todo: '整理目录' },
  LIST_VERSION:     { level: 'info',  title: '清单版本不一致',   why: '引擎只做提示，不影响加载',             todo: '重跑 scan.py' },
  STORY_MISSING:    { level: 'block', title: '故事没加载出来',   why: '文件不在该路径，或第 1 行注册名写错',   todo: '复制报告给开发者' },
  STORY_KEY_MISMATCH:{ level: 'block', title: '注册名写错了',    why: '第 1 行与实际路径不一致，按提示那行改', todo: '改第 1 行' },
  STORY_DUP_TITLE:  { level: 'warn',  title: '两个故事同名',     why: '卡片会重名，改其中一份的 meta.title',  todo: '改名' },
  STORY_UNLOADABLE: { level: 'block', title: '故事打不开',       why: '加载失败，已保留原存档不动',           todo: '复制报告' },
  SLOT_DUP_PATH:    { level: 'info',  title: '同一故事两个位置', why: '已采用目录版本，另一份忽略',           todo: '删掉多余文件' },
  PROBE_MISS:       { level: 'info',  title: '扫描跳过空序号',   why: '这些序号没有文件，属于正常情况',       todo: '无需处理' },
  SCAN_BUDGET:      { level: 'warn',  title: '扫描时间用完了',   why: '已命中的照常登记，建议改用清单',       todo: '跑 tools/scan.py' },
  SCAN_LIMIT_REACHED:{ level: 'info', title: '到了扫描上限',     why: '序号超过 99 后不再续探',               todo: '用清单声明' },
  MIGRATE_PARTIAL:  { level: 'warn',  title: '旧存档迁移没做完', why: '部分存档仍挂在旧名下，下次启动会再试', todo: '重启一次' },
  ORPHAN_SAVE:      { level: 'warn',  title: '有存档挂了空档',   why: '存档不对应任何故事（原来的故事文件被删或改名了）',     todo: '点下方「清 理 孤 儿 存 档」，会先备份再删' },
  BGM_MISSING:      { level: 'warn',  title: '没有背景音乐',     why: '引用的 mp3 读不出来，该场景静音（不影响剧情）', todo: '确认文件已一起拷贝，或换系统浏览器对照' },
  PIANO_SYNTH:      { level: 'info',  title: '钢琴用合成音',     why: '采样没加载成功，已自动退回合成钢琴（声音略薄，不影响剧情）', todo: '确认 music/piano/ 已一起拷贝' },
  AUDIO_SUSPENDED:  { level: 'info',  title: '音频等待第一次点击', why: '浏览器策略：点一下屏幕就会响',       todo: '点屏幕' },
  AUDIO_LOCKED:     { level: 'warn',  title: '浏览器把声音挡住了', why: 'iOS 需在设置里允许自动播放，或先点屏幕', todo: '点屏幕' },
  THEME_FALLBACK:   { level: 'info',  title: '主题少了个颜色',   why: '缺的字段已用默认主题补上',             todo: '补字段' },
  STORAGE_UNAVAILABLE:{ level: 'block', title: '进度存不下来',   why: 'localStorage 不可用（隐私模式 / 配额满）', todo: '换普通窗口' },

  /* —— v4.6 新增：这些都不会抛异常，只会「点了没反应」 —— */
  SWITCH_BROKEN:    { level: 'warn',  title: '切档链路有断点',   why: '牌位指向的故事没注册，或最近几次切档失败了', todo: '跑 scan.py · 把报告发开发者' },
  WHEEL_DEAD:       { level: 'block', title: '存档卡点不动',     why: '3D 轮盘里靠后的卡，命中位置与视觉位置错开',   todo: '把报告发开发者' },
  MANIFEST_DRIFT:   { level: 'warn',  title: '清单与文件对不上', why: '清单里有的文件缺失，或新文件没写进清单',       todo: '重跑 scan.py' },
  THEME_BROKEN:     { level: 'warn',  title: '故事主题对不上',   why: 'defaultTheme 与 themes 的键名不一致，会退回默认配色', todo: '改故事文件的键名' },
  I18N_GAP:         { level: 'warn',  title: '英文有缺口',       why: '这些故事没有英文覆盖，切英文时会留在中文',     todo: '重跑 build-stories.mjs' },
  RESOURCE_404:     { level: 'warn',  title: '有资源 404',       why: '对应的功能会整块消失，但页面照常打开',         todo: '确认文件在包里' },
  DOM_COVER:        { level: 'warn',  title: '界面被盖住了',     why: '浮层关掉时没把 pointer-events 还回来，点击被吞', todo: '把报告发开发者' },
  VERSION_DRIFT:    { level: 'info',  title: '版本对不上',       why: '包里混了新旧两批文件，症状千奇百怪',           todo: '整包重打' },
  RUNTIME_ERROR:    { level: 'warn',  title: '有未捕获异常',     why: 'JS 抛错后没被接住，相关功能会停在那儿',       todo: '把错误信息发开发者' }
};

/* 统一计数（顶部状态灯 / 复制报告 / 设置行状态灯 共用同一份口径）：
   问题条数以 issues 为基准（同一 code 只计一次），再把「检查项自身的 warn」补进来
   —— 原先只数 issues，于是出现「overall=warn 却写 0 条警告，不影响游玩」。 */
function diagCounts(rep){
  /* 异步项还没回来时挂 pending:true —— 不能算进「通过 / 总数」，
     否则首帧会写成 17/18，等探测完又跳成 18/18，玩家以为漏了什么。 */
  const checks = ((rep && rep.checks) || []).filter(c => c && !c.pending);
  const n = { block: 0, warn: 0, info: 0, ok: 0, pass: 0, total: checks.length };
  checks.forEach(c => { if (c && c.level === 'ok') n.ok++; });
  n.pass = n.ok;

  const seen = {};
  ((rep && rep.issues) || []).forEach(i => {
    const lv = (i && i.level) || '';
    if (!lv || lv === 'ok') return;
    const code = i.code || '';
    if (code && seen[code]) return;        // 同一 code 只计一次
    if (code) seen[code] = 1;
    n[lv] = (n[lv] || 0) + 1;
  });
  /* 检查项自己是 🟡 但没带 issue 的（如性能开关）：并进警告计数，不重复计同 code */
  checks.forEach(c => {
    if (!c || c.level !== 'warn') return;
    const code = (c.issue && c.issue.code) || '';
    if (code && seen[code]) return;
    n.warn++;
  });
  return n;
}

/* 设置行里那盏小状态灯（未自检时不要假装一切正常） */
function diagStateText(){
  const rep = DIAG_STATE.last;
  if (!rep) return '未 自 检';
  const cnt = diagCounts(rep);
  if (cnt.block) return cnt.block + ' 条 阻 断';
  if (cnt.warn) return cnt.warn + ' 条 警 告';
  return '一 切 正 常';
}

/* 复制用：纯文本、稳定契约（§B6.4） */
function diagTimeText(t){
  const d = new Date(t || Date.now());
  const p = n => (n < 10 ? '0' : '') + n;
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
         p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

function diagLevelName(lv){
  return lv === 'block' ? '阻断' : lv === 'warn' ? '警告' : lv === 'info' ? '提示' : '通过';
}

function diagLamp(lv){
  return lv === 'block' ? 'diag-item--block'
       : lv === 'warn'  ? 'diag-item--warn'
       : lv === 'info'  ? 'diag-item--info'
       : 'diag-item--ok';
}

/* ---------------------------------------------------------
   8 项自检
   --------------------------------------------------------- */
function diagCheckScripts(){
  const need = [
    ['NIGHTINGALE_CONFIG', '故事配置', 'block'],
    ['NGMotion',  '动效层',   'warn'],
    ['NGSfx',     '音效层',   'block'],   // 音效层缺失 → 整块交互无声，属阻断
    ['NG_SFX_PACKS', '音效方案', 'info'],
    ['NGSaves',   '存档轮盘', 'warn'],
    ['gsap',      '动效库（GSAP）', 'warn'],
    ['Swiper',    '轮盘库（Swiper）', 'warn'],
    ['tsParticles','粒子库',  'info']
  ];
  const missing = need.filter(n => !window[n[0]]);
  const detail = need.map(n => (window[n[0]] ? '✓ ' : '✗ ') + n[1] + '（' + n[0] + '）');

  if (!missing.length){
    return { id:'scripts', name:'脚本加载', level:'ok', summary:'必需脚本 8/8 已加载', detail: detail };
  }
  const worst = missing.some(m => m[2] === 'block') ? 'block' : 'warn';
  const names = missing.map(m => m[1]).join('、');
  return {
    id:'scripts', name:'脚本加载', level: worst,
    summary: names + ' 没加载（' + missing.length + '/8 缺失）',
    detail: detail,
    issue: {
      code: (missing.some(m => m[0] === 'NGSfx') ? 'SCRIPT_MISSING' : 'GSAP_MISSING'),
      level: worst,
      title: names + ' 没加载',
      why: HUMAN[missing.some(m => m[0] === 'NGSfx') ? 'SCRIPT_MISSING' : 'GSAP_MISSING'].why,
      todo: '检查 js/ 与 js/vendor/ 是否被打进包',
      detail: detail.join('\n')
    }
  };
}

function diagCheckStories(){
  const memory  = SAVE_SLOTS.filter(s => s.source !== 'main');
  const archive = STORY_SLOTS;
  const all = SAVE_SLOTS.concat(STORY_SLOTS);
  const bad = all.filter(s => s.status !== 'ok');
  const listIssues = LIST_ISSUES.filter(i => /^(LIST_|STORY_|SLOT_|PROBE_|SCAN_)/.test(i.code));

  const detail = [
    '记忆 ' + memory.length + ' 个 · 故事 ' + archive.length + ' 个',
    '清单：' + (window.NIGHTINGALE_LIST ? ('v' + (window.NIGHTINGALE_LIST.version || '?') +
      ' · ' + (window.NIGHTINGALE_LIST.generator || 'manual') +
      ' · strict:' + (window.NIGHTINGALE_LIST.strict === true)) : '未读到'),
    '注册表 key：' + Object.keys(window.NIGHTINGALE_STORIES || {}).length + ' 条',
    '结构性问题：' + (listIssues.length ? listIssues.map(i => i.code).join('、') : '无')
  ];
  all.forEach(s => detail.push((s.status === 'ok' ? '✓ ' : '✗ ') + s.entryFile + ' → ' + s.storyFile));

  if (bad.length){
    return {
      id:'stories', name:'故事注册', level:'block',
      summary: bad.length + ' 个故事没加载出来（共 ' + (all.length - (SAVE_SLOTS.some(s=>s.source==='main')?1:0)) + ' 个）',
      detail: detail
    };
  }
  return {
    id:'stories', name:'故事注册', level:'ok',
    summary: (memory.length + archive.length) + ' 个故事全部注册（记忆 ' + memory.length + ' · 故事 ' + archive.length + '）',
    detail: detail
  };
}

function diagCheckSaves(){
  const detail = [];
  let broken = 0, total = 0;
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  } catch (e) {
    return { id:'saves', name:'存档兼容', level:'block', summary:'读不到 localStorage',
             detail: ['localStorage 访问被拒绝'], issue: { code:'STORAGE_UNAVAILABLE', level:'block',
             title:'进度存不下来', why: HUMAN.STORAGE_UNAVAILABLE.why, todo:'换普通窗口', detail:'' } };
  }

  keys.filter(k => k && k.indexOf(SAVE_PREFIX) === 0 && k.indexOf('.migrated.v17') < 0).forEach(k => {
    total++;
    const st = safeParseJSON(localStorage.getItem(k));
    const okFields = st && st.nights && st.settings && Array.isArray(st.achievements);
    if (!okFields){ broken++; detail.push('✗ ' + k.replace(SAVE_PREFIX, '') + '（字段不全）'); }
    else detail.push('✓ ' + k.replace(SAVE_PREFIX, '') + ' · ' + (Number(st._lastSave) ? formatTime(st._lastSave) : '无时间'));
  });

  const orphans = orphanSaves(SAVE_SLOTS.concat(STORY_SLOTS));
  let migrated = null;
  try { migrated = localStorage.getItem(MIGRATE_KEY); } catch (e) {}
  detail.push('迁移标记：' + (migrated ? (String(migrated).indexOf('partial:') === 0 ? '部分完成' : '已完成') : '未执行'));
  orphans.forEach(o => detail.push('孤儿：' + o.id + ' · ' + Math.round(o.size / 1024) + 'KB'));

  if (broken){
    return { id:'saves', name:'存档兼容', level:'warn',
             summary: broken + ' 个存档字段不全（可能属于别的故事）', detail: detail };
  }
  if (orphans.length){
    return { id:'saves', name:'存档兼容', level:'warn',
             summary: orphans.length + ' 个孤儿存档（不对应任何故事）',
             detail: detail,
             issue: { code:'ORPHAN_SAVE', level:'warn', title:'有 ' + orphans.length + ' 个孤儿存档',
                      why: HUMAN.ORPHAN_SAVE.why, todo: HUMAN.ORPHAN_SAVE.todo,
                      detail: orphans.map(o => o.id + '  size=' + o.size + '  _lastSave=' + o.lastSave).join('\n') } };
  }
  return { id:'saves', name:'存档兼容', level:'ok',
           summary: total + ' 个存档，字段完整，无孤儿' + (migrated ? '，迁移已完成' : ''), detail: detail };
}

function diagCheckAudio(){
  const api = window.NGSfx;
  if (!api || typeof api.diag !== 'function'){
    return { id:'audio', name:'音效链路', level:'warn', summary:'音效层接口不可用（旧版 sfx.js？）',
             detail: ['NGSfx.diag 不存在'] };
  }
  const d = api.diag();
  const detail = [
    'AudioContext：' + d.ctxState,
    '已解锁：' + (d.unlocked ? '是' : '否'),
    '方案：' + d.pack + ' · 事件 ' + d.events + ' 个 · 本故事定制 ' + d.customCount + ' 个',
    '音量：音效 ' + d.volume.toFixed(2) + ' × 配置 ' + d.cfgVolume.toFixed(2) + ' → 有效 ' + d.effectiveGain.toFixed(2),
    'BGM：' + (d.bgmConfigured ? (d.bgm.url || '（未起播）') : '（本故事未配置）'),
    'BGM 状态：readyState=' + d.bgm.readyState + ' · paused=' + d.bgm.paused + ' · loop=' + d.bgm.loop,
    '播放错误：' + (d.bgm.lastError ? (d.bgm.lastError.kind + ' ' + d.bgm.lastError.code + ' @ ' + d.bgm.url) : '无')
  ];
  try {
    if (window.NGSfxAmbient && NGSfxAmbient.info){
      const a = NGSfxAmbient.info();
      detail.push('环境音：' + (a.pref === 'off' ? '关' : a.pref + ' · ' + Math.round(a.volume * 100) + '%') +
                  ' · AudioContext ' + a.state);
    }
  } catch (e){}
  if (d.piano){
    detail.push('钢琴采样：' + d.piano.mode + ' · ' + d.piano.loaded + '/' + d.piano.total +
                (d.piano.source ? ' · ' + d.piano.source : '') + ' · 调 ' + d.piano.story +
                '（' + d.piano.hint + '）');
    detail.push('钢琴混音：' + (d.piano.mix || 'close') +
                ' · 空间 ' + (d.piano.space || d.space || 'stereo') +
                ' · 核心片 ' + (d.piano.took || 0) + 'ms' +
                ' · 缓存命中 ' + (d.piano.cached || 0) +
                ' · 全量 ' + (d.piano.full ? '已就绪' : '加载中'));
  }

  if (!d.unlocked){
    return { id:'audio', name:'音效链路', level:'info', summary:'音频等待第一次点击',
             detail: detail,
             issue: { code:'AUDIO_SUSPENDED', level:'info', title: HUMAN.AUDIO_SUSPENDED.title,
                      why: HUMAN.AUDIO_SUSPENDED.why, todo: HUMAN.AUDIO_SUSPENDED.todo, detail: detail.join('\n') } };
  }
  if (d.ctxState === 'suspended' && d.bgm.lastError && d.bgm.lastError.kind === 'reject'){
    return { id:'audio', name:'音效链路', level:'warn', summary:'浏览器把声音挡住了',
             detail: detail,
             issue: { code:'AUDIO_LOCKED', level:'warn', title: HUMAN.AUDIO_LOCKED.title,
                      why: HUMAN.AUDIO_LOCKED.why, todo: HUMAN.AUDIO_LOCKED.todo, detail: detail.join('\n') } };
  }
  if (d.piano && d.piano.mode === 'synth'){
    return { id:'audio', name:'音效链路', level:'info',
             summary:'已解锁（' + d.ctxState + '），钢琴回退合成（采样未加载）',
             detail: detail,
             issue: { code:'PIANO_SYNTH', level:'info', title: HUMAN.PIANO_SYNTH.title,
                      why: HUMAN.PIANO_SYNTH.why, todo: HUMAN.PIANO_SYNTH.todo, detail: detail.join('\n') } };
  }
  return { id:'audio', name:'音效链路', level:'ok',
           summary:'已解锁（' + d.ctxState + '），增益 ' + d.effectiveGain.toFixed(2) +
                   '，本故事定制 ' + d.customCount + ' 事件' +
                   (d.piano && d.piano.mode === 'sample' ? '，钢琴 ' + d.piano.loaded + '/' + d.piano.total : ''),
           detail: detail };
}

/* 素材（异步：probeBgm 每会话每 url 只真探一次） */
async function diagCheckAssets(){
  /* BGM 声明在「音效配置」里（music/storymusicN.js），不在故事配置里 ——
     统一从 NGSfx.diag().bgmUrls 取，避免两处口径不一致 */
  const sdiag = (window.NGSfx && typeof window.NGSfx.diag === 'function') ? window.NGSfx.diag() : null;
  const urls = (sdiag && Array.isArray(sdiag.bgmUrls)) ? sdiag.bgmUrls.map(x => x.url) : [];

  const detail = [];
  const musicReg = Object.keys(window.NIGHTINGALE_MUSIC || {});
  detail.push('音效配置注册表：' + musicReg.length + ' 份');
  musicReg.forEach(k => detail.push('✓ ' + k));

  let results = [];
  if (urls.length && window.NGSfx && typeof window.NGSfx.probeBgm === 'function'){
    try { results = await window.NGSfx.probeBgm(urls); } catch (e) { results = []; }
  }
  const okN = results.filter(r => r.ok).length;
  results.forEach(r => detail.push((r.ok ? '✓ ' : '✗ ') + r.url + (r.ok ? '' : '（code ' + r.code + '）')));

  const missing = results.filter(r => !r.ok);
  if (!urls.length){
    /* 主故事本来就没配 BGM（设计如此）→ 属正常，记「通过」并说明原因。
       PRD §6.3 每项只有通过 / 警告 / 失败三态，不为它新造第四态。 */
    detail.push('BGM 声明：无（本故事设计上不带背景音乐）');
    return { id:'assets', name:'素材缺失', level:'ok',
             summary:'当前故事无 BGM 配置（设计如此，不影响剧情）', detail: detail };
  }
  if (missing.length){
    /* v3.4 · 说清楚「读不到」和「不存在」是两回事
       ---------------------------------------------------------
       原来这里一律写「music/bgm/ 里没有这个文件」，可 code=4 的真身是
       MEDIA_ERR_SRC_NOT_SUPPORTED —— 文件在、但内核不接受这个来源。
       手机 file:// 下最常见的恰恰是这一种：文件明明拷过去了，
       AgentWeb / UC 这类定制内核就是不给 <audio> 读本地媒体。
       把 code 翻成人话，再给两条可执行的排查，玩家/作者才修得动。 */
    const MEDIA_CODE = {
      1: '读取被中止',
      2: '文件没找到（网络或路径错误）',
      3: '解码失败（文件可能损坏）',
      4: '内核不接受这个来源（file:// 下最常见，也可能文件没拷过去）'
    };
    const m0 = missing[0];
    const fname = m0.url.split('/').pop();
    return {
      id:'assets', name:'素材缺失', level:'warn',
      summary:'BGM ' + okN + '/' + urls.length + ' 可播（' + missing.length + ' 个缺失）',
      detail: detail,
      issue: {
        code:'BGM_MISSING', level:'warn',
        title:'《' + ((CFG.meta || {}).title || '当前故事') + '》没有背景音乐',
        why:'故事引用了 ' + fname + '，' + (MEDIA_CODE[m0.code] || '读不出来') + ' —— 不影响剧情。',
        todo:'① 确认 music/bgm/' + fname + ' 和 index.html 一起拷进了手机；' +
             '② 换系统浏览器（Chrome / 华为浏览器）打开同一页对照 —— 那边能响、这里不响，就是壳的 file:// 权限问题',
        detail: 'story=' + currentStoryFile + '\n' + missing.map(m => 'url=' + m.url + '  code=' + m.code).join('\n')
      }
    };
  }
  return { id:'assets', name:'素材缺失', level:'ok',
           summary:'BGM 引用 ' + urls.length + ' 个，全部可播（' + okN + '/' + urls.length + '）', detail: detail };
}

function diagCheckTheme(){
  const th = resolveTheme(currentThemeId) || {};
  const c = th.colors || {};
  const need = ['bg', 'ink', 'inkDim', 'accent', 'accentDeep', 'line'];
  const miss = need.filter(k => !c[k]);
  const detail = [
    '当前主题：' + (th.name || currentThemeId),
    '颜色：' + need.map(k => (c[k] ? '✓' : '✗') + k).join(' '),
    '排版：' + ((th.typography && th.typography.fontFamily) ? '✓ fontFamily' : '✗ fontFamily'),
    '背景层：' + Object.keys(th.background || {}).join('、')
  ];
  if (miss.length){
    return { id:'theme', name:'主题完整性', level:'info',
             summary:'主题缺 ' + miss.length + ' 个字段（已回退到默认主题）',
             detail: detail,
             issue: { code:'THEME_FALLBACK', level:'info', title:'主题成少了个颜色',
                      why:'『' + (th.name || currentThemeId) + '』缺 colors.' + miss[0] + '，已用默认主题补上',
                      todo:'补字段', detail: detail.join('\n') } };
  }
  return { id:'theme', name:'主题完整性', level:'ok',
           summary:'主题『' + (th.name || currentThemeId) + '』字段齐全（6 色 + 排版 + 背景）', detail: detail };
}

/* tsParticles 实际粒子数（引擎内部计数）。
   PRD §5.3 的「粒子 ≤44」只针对 tsParticles；Canvas 星点 / 尘 / 萤火 是自有绘制，不计入。
   未挂载 / 关层 / 减弱动态 → 0（此时也不该报警）。 */
function ngTspParticleCount(){
  let n = 0;
  try {
    const tp = window.tsParticles;
    if (!tp) return 0;
    const list = (typeof tp.dom === 'function' && tp.dom()) || tp._domArray || [];
    for (let i = 0; i < list.length; i++){
      const ps = list[i] && list[i].particles;
      if (!ps) continue;
      if (typeof ps.count === 'number') n += ps.count;                              // v2：Particles.count
      else if (ps._array && typeof ps._array.length === 'number') n += ps._array.length;
    }
  } catch (e) { return 0; }
  return Math.max(0, Math.round(n));
}

function diagCheckPerf(){
  const bg = themeBackground();
  const stars = (bg.stars && bg.stars.count) || 0;
  const dust  = (bg.dust && bg.dust.count) || 0;
  const cfgParts = (bg.particles && bg.particles.enabled !== false) ? (bg.particles.count || 0) : 0;
  const dbg = window.__ngStarDebug ? window.__ngStarDebug() : null;
  const flies = dbg ? dbg.flies : 0;
  const tsp = ngTspParticleCount();
  const off = (S && S.settings && Array.isArray(S.settings.bgOff)) ? S.settings.bgOff : [];
  const detail = [
    'DPR：' + window.devicePixelRatio + '（Canvas 封顶 1.5）',
    'reduced-motion：' + (MO.reduce ? '是' : '否'),
    '关闭的层：' + (off.length ? off.join('、') : '无'),
    '光影浓淡：' + bgIntensity().toFixed(2),
    'tsParticles 粒子：' + tsp + ' 个（阈值 ≤44，主题配置 ' + cfgParts + '）',
    'Canvas 星 ' + stars + ' + 尘 ' + dust + ' + 萤火 ' + flies + ' 个（自有绘制，不计入粒子阈值）',
    'Canvas：' + document.querySelectorAll('canvas').length + ' 个'
  ];
  /* v5.1 · 背景引擎：GL 开没开、为什么没开、用的哪条渲染器 */
  let glInfo = null;
  try { if (window.NGGL && NGGL.info) glInfo = NGGL.info(); } catch (e) {}
  if (glInfo){
    detail.push('背景引擎：' + (glInfo.active ? 'WebGL2' : 'CSS 兼容层') +
      '（' + glInfo.reason + '）· DPR ' + (glInfo.dpr || '—'));
    if (glInfo.renderer) detail.push('GPU：' + glInfo.renderer);
  }
  if (tsp > 44){
    return { id:'perf', name:'性能开关', level:'warn',
             summary:'tsParticles 粒子 ' + tsp + ' 个（超过 44），低端机可能掉帧',
             detail: detail };
  }
  return { id:'perf', name:'性能开关', level:'ok',
           summary:'DPR ' + window.devicePixelRatio + '（Canvas 封顶 1.5），tsParticles 粒子 ' + tsp +
                   ' 个，动效' + (MO.reduce ? '已减弱' : '全开'), detail: detail };
}

function diagCheckStorage(){
  const detail = [];
  let usable = false;
  try {
    localStorage.setItem('nightingale.probe.v18', '1');
    localStorage.removeItem('nightingale.probe.v18');
    usable = true;
  } catch (e) { usable = false; }

  let bytes = 0, keys = 0;
  try {
    for (let i = 0; i < localStorage.length; i++){
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || '';
      bytes += (k.length + v.length) * 2;
      keys++;
    }
  } catch (e) {}

  detail.push('可用：' + (usable ? '是' : '否'));
  detail.push('键数量：' + keys);
  detail.push('占用：' + Math.round(bytes / 1024) + ' KB');

  if (!usable){
    return { id:'storage', name:'存储', level:'block', summary:'localStorage 不可用',
             detail: detail,
             issue: { code:'STORAGE_UNAVAILABLE', level:'block', title: HUMAN.STORAGE_UNAVAILABLE.title,
                      why: HUMAN.STORAGE_UNAVAILABLE.why, todo: HUMAN.STORAGE_UNAVAILABLE.todo,
                      detail: detail.join('\n') } };
  }
  return { id:'storage', name:'存储', level:'ok',
           summary:'可用，占用 ' + Math.round(bytes / 1024) + ' KB，' + keys + ' 个键', detail: detail };
}

/* ---------------------------------------------------------
   v1.9b · 第 9 项：标题入场自检
   （手机「开屏第一个界面过完，动画没了」的取证入口：
     报告动画引擎走 GSAP 还是 CSS 降级、系统减弱动态开关、
     has-gsap 标记与引擎是否一致 —— 不一致即「动画真空档」）
   --------------------------------------------------------- */
function diagCheckTitle(){
  const M  = window.NGMotion || null;
  const md = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  /* v2.0 · BUG-MOT-03：这里要报的是「有效档位」而不是「系统偏好」。
     旧写法是 (M.reduce || md.matches)：系统开着减少动态、玩家却选了「完整」时，
     诊断会一口咬定「系统要求减弱动态」—— 与实际播放的全部动画自相矛盾。
     动效层在位就以 API.reduce 为权威（与 motionReduced() 同一口径）。 */
  const reduce = M ? !!M.reduce : !!(md && md.matches);
  const hasGsapClass = document.documentElement.classList.contains('has-gsap');
  const gsapOn = !!(M && M.gsap && window.gsap);
  const engine = gsapOn ? 'GSAP 时间线' : 'CSS 降级（keyframes 兜底）';
  let fonts = 'FontFaceSet 不支持（视为就绪）';
  try { if (document.fonts && document.fonts.status) fonts = 'document.fonts: ' + document.fonts.status; } catch (e) {}
  let lastMs = '尚无记录';
  try {
    if (M && typeof M.diag === 'function' && M.diag().lastTitleEnterMs != null) lastMs = M.diag().lastTitleEnterMs + 'ms';
  } catch (e) {}

  const detail = [
    '动画引擎：' + engine + (M ? '（motion v' + (M.version || '?') + '）' : '（动效层缺失）'),
    '系统减弱动态：' + (reduce ? '开（入场直落终态，属正常行为）' : '关'),
    'has-gsap 标记：' + (hasGsapClass ? '在' : '不在'),
    'GSAP 库：' + (window.gsap ? '在' : '不在'),
    '字体：' + fonts,
    '上次标题入场时间线构建耗时：' + lastMs
  ];

  /* 唯一会「动画全没」的故障态：CSS 被杀（has-gsap 在）而引擎不在 */
  if (hasGsapClass && !gsapOn){
    return { id:'title', name:'标题入场', level:'warn',
             summary:'动画被标记关闭，但引擎不在（真空档）',
             detail: detail,
             issue: { code:'TITLE_MOTION_VACUUM', level:'warn',
                      title:'开屏动画可能全部消失',
                      why: HUMAN.TITLE_MOTION_VACUUM.why,
                      todo: HUMAN.TITLE_MOTION_VACUUM.todo,
                      detail: detail.join('\n') } };
  }
  if (!gsapOn || reduce){
    return { id:'title', name:'标题入场', level:'info',
             summary: (reduce ? '系统要求减弱动态 · ' : '') + '走 ' + (gsapOn ? 'GSAP' : 'CSS') + ' 路线',
             detail: detail };
  }
  return { id:'title', name:'标题入场', level:'ok',
           summary:'GSAP 时间线正常（月 → 饰线 → 逐字 → 门缝）', detail: detail };
}

/* ---------------------------------------------------------
   v4.6 · 从「能不能启动」扩到「能不能玩下去」
   ---------------------------------------------------------
   老九项回答的是「文件在不在、注册没注册」。玩家真正卡住的是
   另一类问题：点了没反应、新故事切不过去、主题回退、英文缺段。
   这些都不抛异常，控制台也干净 —— 必须主动去查。
   --------------------------------------------------------- */

/* ① 切档链路：每张牌到底能不能切过去 */
function diagCheckSwitch(){
  const detail = [];
  const problems = [];
  const all = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  const reg = window.NIGHTINGALE_STORIES || {};
  const regKeys = Object.keys(reg).map(normalizePath);

  const seen = {};
  all.forEach(s => {
    if (!s) return;
    if (s.id && seen[s.id]) problems.push('槽位 id 重复：' + s.id);
    if (s.id) seen[s.id] = 1;

    const f = s.storyFile || DEFAULT_STORY;
    const np = normalizePath(f);
    /* 主故事走 NIGHTINGALE_CONFIG，本来就不进 NIGHTINGALE_STORIES ——
       它不是漏注册，别在这里报假警（老版本诊断最招人烦的就是这个）。 */
    const isMain = s.source === 'main' || np === normalizePath(DEFAULT_STORY);
    const inReg = regKeys.indexOf(np) >= 0;
    const bad = s.status !== 'ok';
    detail.push((bad ? '✗ ' : (isMain || inReg) ? '✓ ' : '⚠ ') + (s.name || s.id) + '  ' + f +
                (isMain ? '  [主配置]' : (inReg ? '' : '  [不在注册表]')) +
                (bad ? '  [status=' + s.status + ']' : ''));
    if (!bad && !inReg && !isMain) problems.push((s.name || s.id) + ' 没进注册表：' + f);
    if (bad) problems.push((s.name || s.id) + ' 加载状态 ' + s.status);
  });

  const cur = findSlot(currentSlotId);
  detail.push('');
  detail.push('当前指针：' + currentSlotId + ' → ' + (cur ? (cur.name || cur.id) : '（找不到这个槽位）'));
  if (!cur) problems.push('当前指针指向不存在的槽位：' + currentSlotId);

  const logAll = window.NGSwitchLog || [];
  const log = logAll.slice(-10);
  detail.push('');
  detail.push('最近切档 ' + log.length + ' 条（共 ' + logAll.length + '）:');
  if (!log.length) detail.push('（本次会话还没切过档）');
  log.forEach(r => {
    const t = new Date(r.at || Date.now());
    const p2 = n => ('0' + n).slice(-2);
    detail.push((r.ok ? '✓ ' : '✗ ') + p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()) +
                '  ' + String(r.slotId).replace('story_', '') + '  ' + (r.ms || 0) + 'ms' +
                (r.err ? '  ' + r.err : ''));
  });
  const fails = logAll.filter(r => !r.ok);
  if (fails.length) problems.push('最近有 ' + fails.length + ' 次切档失败');

  if (problems.length){
    return {
      id: 'switch', name: '切档链路', level: 'warn',
      summary: problems.length + ' 处异常' + (fails.length ? '（失败 ' + fails.length + ' 次）' : ''),
      detail: detail,
      issue: {
        code: 'SWITCH_BROKEN', level: 'warn',
        title: '有存档切不过去',
        why: problems.slice(0, 3).join('；'),
        todo: '把报告发给开发者。若是新加的故事，先跑 tools/scan.py，再确认它出现在 stories.list.js 里',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'switch', name: '切档链路', level: 'ok',
    summary: all.length + ' 张牌全部可解析' + (logAll.length ? '，最近切档全部成功' : ''),
    detail: detail
  };
}

/* ② 轮盘可点：看得见 ≠ 点得到 */
function diagCheckWheel(){
  const detail = [];
  const live = Array.prototype.slice.call(document.querySelectorAll('.save-card'));
  const cache = window.NGWheelHealth || null;

  /* 面板关着时没有 DOM 可测 —— 用轮盘上次停稳时留下的那份结果。
     这正是玩家反馈「切不了档」最有力的证据：他那一侧的轮盘，
     当时到底有几张卡是点不中的。 */
  if (!live.length){
    if (!cache){
      return {
        id: 'wheel', name: '轮盘可点', level: 'info',
        summary: '还没打开过存档面板',
        detail: [
          '把「存档」面板打开、停在「记忆」或「故事」页，再回来点「重新自检」。',
          '这一项专抓「卡片看得见、点上去没反应」：3D 轮盘 + overflow 裁剪下，',
          '靠后几张卡的合成层命中位置会和视觉位置错开 —— 画面、控制台全都正常。'
        ]
      };
    }
    const t = new Date(cache.at || Date.now());
    const p2 = n => ('0' + n).slice(-2);
    detail.push('取自上次打开轮盘：' + p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()));
    detail.push('居中卡 ' + cache.total + ' 张 · 可点 ' + cache.ok + ' · 点不动 ' + (cache.dead || []).length +
                (cache.side ? ' · 侧边 ' + cache.side + ' 张（不参与判定）' : '') +
                (cache.flat ? ' · 压扁 ' + cache.flat : ''));
    (cache.dead || []).forEach(s => detail.push('✗ ' + s));
    if ((cache.dead || []).length){
      return {
        id: 'wheel', name: '轮盘可点', level: 'block',
        summary: '上次打开轮盘时，' + cache.dead.length + ' 张居中的卡点不动',
        detail: detail,
        issue: {
          code: 'WHEEL_DEAD', level: 'block',
          title: '有 ' + cache.dead.length + ' 张存档卡，点上去没反应',
          why: '卡片的合成层命中位置与视觉位置错开了（3D 轮盘 + overflow 裁剪的已知坑）',
          todo: '先左右滑一格再滑回来，或按上下键换一张；仍点不动就用「存档码」导入',
          detail: detail.join('\n')
        }
      };
    }
    return { id:'wheel', name:'轮盘可点', level:'ok',
             summary:'上次打开轮盘：居中的卡都点得中', detail: detail };
  }

  const cards = live;

  const dead = [], flat = [];
  cards.forEach(c => {
    const slot = c.getAttribute('data-slot') || '?';
    const r = c.getBoundingClientRect();
    if (r.width < 2 || r.height < 2){ flat.push(slot); return; }

    const cx = Math.round(r.x + r.width / 2), cy = Math.round(r.y + r.height / 2);
    let hit = null;
    try {
      const stack = document.elementsFromPoint(cx, cy);
      for (let i = 0; i < stack.length; i++){
        const k = stack[i] && stack[i].closest ? stack[i].closest('.save-card') : null;
        if (k){ hit = k; break; }
      }
    } catch (e) {}

    const slide = c.closest ? c.closest('.swiper-slide') : null;
    const active = !!(slide && slide.classList.contains('swiper-slide-active'));
    const mine = (hit === c);
    detail.push((mine ? '✓ ' : '✗ ') + slot + '  ' + (active ? '居中' : '侧边') +
                '  ' + Math.round(r.width) + '×' + Math.round(r.height) +
                (mine ? '' : '  中心点命中：' + (hit ? (hit.getAttribute('data-slot') || '别的卡') : '空')));
    if (active && !mine) dead.push(slot);
  });

  if (dead.length){
    return {
      id: 'wheel', name: '轮盘可点', level: 'block',
      summary: dead.length + ' 张居中的卡点不动',
      detail: detail,
      issue: {
        code: 'WHEEL_DEAD', level: 'block',
        title: '有 ' + dead.length + ' 张存档卡，点上去没反应',
        why: '卡片的合成层命中位置与视觉位置错开了（3D 轮盘 + overflow 裁剪的已知坑）',
        todo: '先左右滑一格再滑回来，或按上下键换一张；仍点不动就用「存档码」导入',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'wheel', name: '轮盘可点', level: 'ok',
    summary: '居中的卡都点得中（共 ' + cards.length + ' 张，侧边 ' + flat.length + ' 张压扁忽略）',
    detail: detail
  };
}

/* ③ 清单 / 注册表 / 牌位 三方对齐 */
function diagCheckManifest(){
  const man = window.NIGHTINGALE_LIST;
  const detail = [];
  const problems = [];

  if (!man || !man.groups){
    return {
      id: 'manifest', name: '清单一致', level: 'info',
      summary: '没有清单，靠序号探测',
      detail: ['stories.list.js 没读到。跑 tools/scan.py 生成一份，加载更快也更稳。']
    };
  }

  const reg = window.NIGHTINGALE_STORIES || {};
  const regKeys = Object.keys(reg).map(normalizePath);
  const allSlots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  const decl = [];

  ['memory', 'archive'].forEach(g => {
    const grp = man.groups[g];
    if (!grp || !Array.isArray(grp.files)){ problems.push('清单缺少 groups.' + g); return; }
    detail.push(g + '：清单 ' + grp.files.length + ' 条 · 牌位 ' +
                allSlots.filter(s => s.group === g).length + ' 张');
    grp.files.forEach(f => decl.push({ g: g, path: f.path, name: f.name }));
  });

  decl.forEach(d => {
    const np = normalizePath(d.path);
    const inReg = regKeys.indexOf(np) >= 0;
    const hasSlot = allSlots.some(s => normalizePath(s.storyFile || '') === np);
    detail.push((inReg && hasSlot ? '✓ ' : '✗ ') + (d.name || d.path) + '  ' + d.path +
                (inReg ? '' : '  [注册表没有]') + (hasSlot ? '' : '  [牌位没有]'));
    if (!inReg) problems.push('清单有、注册表没有：' + d.path);
    if (!hasSlot) problems.push('清单有、牌位没有：' + d.path);
  });

  Object.keys(reg).forEach(k => {
    const np = normalizePath(k);
    if (np === normalizePath(DEFAULT_STORY)) return;
    if (!/(memory|archive)\//.test(np)) return;
    if (decl.some(d => normalizePath(d.path) === np)) return;
    detail.push('· 注册表多出（清单没写）：' + np);
  });

  if (man.version && man.version !== LIST_VERSION){
    problems.push('清单 v' + man.version + ' ≠ 引擎期望 v' + LIST_VERSION);
    detail.push('');
    detail.push('清单版本：v' + man.version + '，引擎期望 v' + LIST_VERSION +
                '（generatedAt ' + (man.generatedAt || '—') + '）');
  } else {
    detail.push('清单版本：v' + (man.version || '?') + '（与引擎一致）');
  }
  detail.push('生成器：' + (man.generator || '手写') + ' · strict=' + (man.strict === true));

  if (problems.length){
    return {
      id: 'manifest', name: '清单一致', level: 'warn',
      summary: problems.length + ' 处对不上',
      detail: detail,
      issue: {
        code: 'MANIFEST_DRIFT', level: 'warn',
        title: '清单和实际文件对不上',
        why: problems.slice(0, 3).join('；'),
        todo: '跑一次 python3 tools/scan.py，然后把新的 stories.list.js 一起打进包',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'manifest', name: '清单一致', level: 'ok',
    summary: '清单 ' + decl.length + ' 条 · 注册表 ' + regKeys.length + ' 条 · 牌位 ' + allSlots.length + ' 张，三方对齐',
    detail: detail
  };
}

/* ④ 主题注册：新故事最容易漏的地方 */
function diagCheckThemes(){
  const detail = [];
  const problems = [];
  const need = ['bg', 'ink', 'inkDim', 'accent', 'accentDeep', 'line'];
  const files = Object.keys(typeof STORY_CACHE !== 'undefined' ? STORY_CACHE : {});

  if (!files.length){
    return { id:'themes', name:'主题注册', level:'info', summary:'故事还没加载，无法检查', detail:['等标题页出来再自检'] };
  }

  files.forEach(k => {
    const c = STORY_CACHE[k];
    if (!c || !c.themes) return;
    const title = (c.meta && c.meta.title) || k;
    const dt = c.defaultTheme;
    const ids = Object.keys(c.themes);
    const th = dt ? c.themes[dt] : null;
    const miss = th ? need.filter(n => !(th.colors && th.colors[n])) : [];

    detail.push((th && !miss.length ? '✓ ' : '✗ ') + title +
                '  default=' + (dt || '（未写）') + '  themes=' + ids.length +
                (th ? '' : '  [defaultTheme 不存在]') +
                (miss.length ? '  缺 ' + miss.join(',') : ''));

    if (!dt) problems.push(title + ' 没写 defaultTheme');
    else if (!th) problems.push(title + ' 的 defaultTheme「' + dt + '」不在它自己的 themes 里');
    else if (miss.length) problems.push(title + ' 的「' + dt + '」缺色 ' + miss.join(','));
  });

  const cur = (function (){ try { return resolveTheme(currentThemeId) || {}; } catch (e){ return {}; } })();
  detail.push('');
  detail.push('当前主题：' + (cur.name || currentThemeId) + '（' + currentThemeId + '）');

  if (problems.length){
    return {
      id:'themes', name:'主题注册', level:'warn',
      summary: problems.length + ' 个故事的主题有问题',
      detail: detail,
      issue: {
        code:'THEME_BROKEN', level:'warn',
        title:'有故事的主题对不上',
        why: problems.slice(0, 3).join('；') + '（会退回默认配色，不影响读字）',
        todo:'打开那个故事文件，确认 defaultTheme 与 themes 里的键名完全一致（大小写、下划线都算）',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id:'themes', name:'主题注册', level:'ok',
    summary: files.length + ' 份配置的主题全部自洽',
    detail: detail
  };
}

/* ⑤ 语言包：英文缺段不会报错，只会让人看到中文 */
function diagCheckI18n(){
  const detail = [];
  const problems = [];
  const api = window.NGI18N;
  const loc = (api && api.locale) || 'zh-CN';
  const htmlLang = document.documentElement.getAttribute('lang') || '—';

  detail.push('当前语言：' + loc + ' · html[lang]=' + htmlLang);
  if (!api){
    detail.push('语言引擎：未加载（纯中文构建）');
    return { id:'i18n', name:'语言包', level:'info', summary:'未装入多语言层', detail: detail };
  }

  let stats = null;
  try { stats = api.stats ? api.stats() : null; } catch (e){ stats = null; }
  if (!stats){
    detail.push('语言引擎：在，但没有 stats()（旧版 i18n.js）');
    return { id:'i18n', name:'语言包', level:'info', summary:'多语言层可用，缺统计接口', detail: detail };
  }

  detail.push('可用语言：' + (stats.locales || []).join(' / '));
  detail.push('当前词典：' + (stats.dict ? stats.dict + ' 条' : '0 条（中文模式不需要词典）') +
              ' · 规则 ' + stats.rules + ' 条');

  Object.keys(stats.packs).forEach(l => {
    const p = stats.packs[l];
    detail.push(l + '：故事覆盖 ' + p.stories + ' 篇 / ' + p.entries + ' 条');
    (p.keys || []).forEach(k => detail.push('   · ' + k));
  });

  const en = stats.packs['en-US'];
  if (!en){
    problems.push('没有 en-US 语言包');
  } else {
    const covered = {};
    (en.keys || []).forEach(k => { covered[normalizePath(k)] = 1; });
    Object.keys(window.NIGHTINGALE_STORIES || {}).forEach(k => {
      const np = normalizePath(k);
      if (np === normalizePath(DEFAULT_STORY)) return;
      if (!covered[np]){
        problems.push('没有英文覆盖：' + np);
        detail.push('✗ 缺覆盖 ' + np);
      }
    });
  }

  if (loc.indexOf('en') === 0 && stats.dict < 50){
    problems.push('英文模式下词典只有 ' + stats.dict + ' 条');
  }

  if (problems.length){
    return {
      id:'i18n', name:'语言包', level:'warn',
      summary: problems.length + ' 处缺口',
      detail: detail,
      issue: {
        code:'I18N_GAP', level:'warn',
        title:'英文缺了 ' + problems.length + ' 处',
        why: problems.slice(0, 3).join('；') + '（切英文时这些地方会留在中文）',
        todo:'跑 tools/i18n/build-stories.mjs 重新生成；新故事要先补 tools/i18n/en/ 下的分片',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id:'i18n', name:'语言包', level:'ok',
    summary: (stats.dict ? '词典 ' + stats.dict + ' 条' : '中文模式') +
             ' · ' + (en ? '英文覆盖 ' + en.stories + ' 篇 / ' + en.entries + ' 条' : '无英文包'),
    detail: detail
  };
}

/* ⑥ 资源加载：404 的 js / css 会让功能整块消失，但页面照样开 */
function diagCheckResources(){
  const detail = [];
  const problems = [];
  let entries = [];
  try {
    entries = performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
  } catch (e){ entries = []; }

  const byType = {};
  entries.forEach(e => {
    const t = e.initiatorType || 'other';
    byType[t] = (byType[t] || 0) + 1;
  });
  const parts = Object.keys(byType).map(k => k + ' ' + byType[k]);
  detail.push('已加载资源：' + entries.length + ' 个（' + (parts.join(' · ') || '无') + '）');

  /* 资源错误来自全局异常簿（type=resource）—— 404 不会进 console 的 error 里，
     只会静默缺一块功能，所以这里是唯一的观测点 */
  const bad = (window.NGErrors || []).filter(e => e.type === 'resource');
  bad.forEach(e => {
    detail.push('✗ ' + e.message);
    problems.push(e.message);
  });

  /* 关键文件自检：这几样缺一个，对应的功能就是整块没有 */
  const keyFiles = [
    ['js/i18n/i18n.js', 'NGI18N', '多语言'],
    ['js/saves.js', 'NGSaves', '存档轮盘'],
    ['js/sfx.js', 'NGSfx', '音效'],
    ['js/motion.js', 'NGMotion', '动效'],
    ['js/vendor/gsap.min.js', 'gsap', '动画库'],
    ['js/vendor/Swiper', 'Swiper', '轮盘库']
  ];
  keyFiles.forEach(k => {
    const has = k[0].indexOf('Swiper') >= 0 ? !!window.Swiper : !!window[k[1]];
    /* 懒加载的模块（存档轮盘 / 调试层）启动时本来就不在，
       标 ✗ 会吓人；这里只陈述状态，不当作故障 */
    detail.push((has ? '✓ ' : '· ') + k[2] + '  ' + k[0] + (has ? '' : '（未加载）'));
  });

  if (problems.length){
    return {
      id:'resources', name:'资源加载', level:'warn',
      summary: problems.length + ' 个资源没加载上',
      detail: detail,
      issue: {
        code:'RESOURCE_404', level:'warn',
        title: problems.length + ' 个资源加载失败',
        why: problems.slice(0, 3).join('；'),
        todo:'确认这些文件真的在包里（大小写、路径、中文名都算），重新拷一次',
        detail: detail.join('\n')
      }
    };
  }
  /* file:// 下部分内核不把 <script>/<link> 记进 resource timing ——
     这时「0 个资源」不等于「都没问题」，要如实说。 */
  if (!entries.length && location.protocol === 'file:'){
    detail.push('note：file:// 下浏览器没有暴露资源清单，这一项只能靠上面的错误记录判断');
    return { id:'resources', name:'资源加载', level:'info',
             summary:'file:// 下拿不到资源清单，仅按错误记录判断', detail: detail };
  }
  return {
    id:'resources', name:'资源加载', level:'ok',
    summary: entries.length + ' 个资源，无加载失败',
    detail: detail
  };
}

/* ⑦ 界面遮挡：什么东西盖在上面，点就点不到 */
function diagCheckDom(){
  const detail = [];
  const problems = [];

  const app = document.getElementById('app');
  if (!app){
    problems.push('#app 不存在');
  } else {
    const r = app.getBoundingClientRect();
    detail.push('#app ' + Math.round(r.width) + '×' + Math.round(r.height) +
                ' · 子节点 ' + app.children.length + ' · view=' + (typeof view !== 'undefined' ? view : '—'));
    if (r.width < 10 || r.height < 10) problems.push('#app 尺寸是 0');
  }

  const html = document.documentElement;
  if (html.scrollWidth > window.innerWidth + 2){
    detail.push('! 横向溢出：scrollWidth ' + html.scrollWidth + ' > 视口 ' + window.innerWidth);
    problems.push('页面横向溢出 ' + (html.scrollWidth - window.innerWidth) + 'px');
  } else {
    detail.push('✓ 无横向溢出');
  }

  const sp = document.getElementById('splash');
  if (sp){
    const cs = getComputedStyle(sp);
    const alive = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.02;
    detail.push((alive ? '! ' : '✓ ') + '开屏层：' + (alive
      ? '仍在（display=' + cs.display + ' · opacity=' + cs.opacity + ' · pointer-events=' + cs.pointerEvents + '）'
      : '已移除或已隐藏'));
    if (alive && cs.pointerEvents !== 'none' && typeof view !== 'undefined' && view === 'title'){
      problems.push('开屏层还在最上层，会吃掉点击');
    }
  } else {
    detail.push('✓ 开屏层已移除');
  }

  /* 全屏浮层：只认「盖住 90% 视口、还能吃点击、且不属于游戏界面」的元素。
     上一版逐个探 .title / .dock 的中心点，误报率极高 ——
     标题屏正中本来就压着按钮，面板正中本来就可能是空的。
     真正会让人点不动的只有一类：一层没退场的全屏遮罩。 */
  const vw = window.innerWidth, vh = window.innerHeight;
  const cx = Math.round(vw / 2), cy = Math.round(vh / 2);
  let stack = [];
  try { stack = document.elementsFromPoint(cx, cy) || []; } catch (e){ stack = []; }

  const covers = [];
  stack.forEach(el => {
    if (!el || el === document.body || el === document.documentElement) return;
    if (el.closest && el.closest('#app')) return;          // 游戏自己的界面不算遮挡
    const cs = getComputedStyle(el);
    if (cs.pointerEvents === 'none') return;
    if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
    const r = el.getBoundingClientRect();
    if (r.width >= vw * 0.9 && r.height >= vh * 0.9) covers.push(el);
  });

  if (covers.length){
    const names = covers.map(e => (e.id || (e.className || '').toString().split(' ')[0] || e.tagName));
    detail.push('! 视口中心上方有 ' + covers.length + ' 层全屏元素：' + names.join(' / '));
    problems.push('全屏浮层压在最上层：' + names.join(' / '));
  } else {
    detail.push('✓ 没有全屏浮层压着');
  }

  /* 面板开着的时候，面板内部能不能滚动（被锁死会导致「下面的内容永远看不到」） */
  const pn = document.querySelector('.panel-inner');
  if (pn){
    const pr = pn.getBoundingClientRect();
    detail.push('面板：' + Math.round(pr.width) + '×' + Math.round(pr.height) +
                ' · scrollHeight ' + pn.scrollHeight + ' · overflowY ' + getComputedStyle(pn).overflowY);
    if (pn.scrollHeight > pr.height + 4 && getComputedStyle(pn).overflowY === 'hidden'){
      problems.push('面板内容超出但滚动被关掉了');
    }
  }

  if (problems.length){
    return {
      id:'dom', name:'界面遮挡', level:'warn',
      summary: problems.length + ' 处',
      detail: detail,
      issue: {
        code:'DOM_COVER', level:'warn',
        title:'有东西盖在界面上',
        why: problems.slice(0, 3).join('；'),
        todo:'把报告发给开发者。多数是浮层（开屏 / 公告 / 面板）关掉时没把 pointer-events 还回来',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id:'dom', name:'界面遮挡', level:'ok',
    summary:'没有全屏浮层压着',
    detail: detail
  };
}

/* ⑧ 版本一致性：包里混了新旧文件时，症状千奇百怪 */
function diagCheckVersion(){
  const detail = [];
  const problems = [];

  const man = window.NG_MANIFEST || {};
  const list = window.NIGHTINGALE_LIST || {};
  const eng = window.NG_ENGINE_BUILD || '';

  detail.push('模块清单：' + (man.version || '缺失') + '（' + (man.groups ? Object.keys(man.groups).join('/') : '—') + '）');
  detail.push('故事清单：' + (list.version || '缺失') + '（引擎期望 ' + LIST_VERSION + '）');
  detail.push('清单生成：' + (list.generatedAt || '—'));
  detail.push('引擎构建：' + (eng || '未标记'));

  if (list.version && list.version !== LIST_VERSION){
    problems.push('故事清单 v' + list.version + ' ≠ 引擎 v' + LIST_VERSION);
  }

  /* 同一目录里新旧两份 stories.list.js 是打包事故的高发点 */
  const slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  const dup = {};
  slots.forEach(s => {
    const k = s.entryFile || '';
    if (k) dup[k] = (dup[k] || 0) + 1;
  });
  Object.keys(dup).forEach(k => { if (dup[k] > 1) problems.push('同名文件出现 ' + dup[k] + ' 次：' + k); });

  if (problems.length){
    return {
      id:'version', name:'版本一致', level:'info',
      summary: problems.length + ' 处不一致',
      detail: detail,
      issue: {
        code:'VERSION_DRIFT', level:'info',
        title:'包里的版本对不上',
        why: problems.join('；'),
        todo:'重跑 scan.py 与 build-legacy，按整包重新打一次，别只替换单个文件',
        detail: detail.join('\n')
      }
    };
  }
  return { id:'version', name:'版本一致', level:'ok', summary:'清单 / 引擎 / 模块三方一致', detail: detail };
}

/* ⑨ 运行时异常：控制台里发生过的，玩家不会说，但会截图 */
function diagCheckRuntime(){
  const errs = (window.NGErrors || []).slice();
  const detail = [];

  if (!errs.length){
    return {
      id:'runtime', name:'运行时异常', level:'ok',
      summary:'本次会话没有未捕获异常',
      detail:['不是「没问题」，是「没炸到全局」。切档失败、点击无响应这类不会进这里 —— 见「切档链路」与「轮盘可点」。']
    };
  }

  const byType = { error: 0, reject: 0, resource: 0 };
  errs.forEach(e => { if (byType[e.type] !== undefined) byType[e.type]++; });
  detail.push('未捕获异常 ' + byType.error + ' · Promise 拒绝 ' + byType.reject +
              ' · 资源失败 ' + byType.resource + '（共 ' + errs.length + ' 条）');

  errs.slice(-12).forEach(e => {
    const t = new Date(e.at || Date.now());
    const p2 = n => ('0' + n).slice(-2);
    detail.push(p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()) +
                ' [' + e.type + '] ' + e.message +
                (e.source ? '  @' + e.source + ':' + e.line : ''));
    if (e.stack) detail.push('    ' + String(e.stack).split('\n').slice(0, 3).join('\n    '));
  });

  const hard = errs.filter(e => e.type === 'error' || e.type === 'reject');
  return {
    id:'runtime', name:'运行时异常', level: hard.length ? 'warn' : 'info',
    summary: hard.length ? hard.length + ' 条未捕获异常' : '只有资源失败',
    detail: detail,
    issue: hard.length ? {
      code:'RUNTIME_ERROR', level:'warn',
      title: hard.length + ' 条未捕获异常',
      why: hard[hard.length - 1].message,
      todo:'复制这条给开发者：错误信息 + 出现时间就够定位',
      detail: detail.join('\n')
    } : undefined
  };
}

/* v4.7 · 字体加载
   检查三件事：字体层在不在、html[data-font] 与存档一致不一致、
   选中的那套 woff2 到底有没有下下来。
   注意 document.fonts.check 在「没加载」时会顺手触发加载并返回 false，
   所以这里不调 check，直接看 FontFaceSet 里那条记录的 status。 */
function diagCheckFonts(){
  if (!window.NGFonts || !NGFonts.PACKS){
    return { id:'fonts', name:'字体加载', level:'info',
      summary:'未装入字体层（用的是系统字体）',
      detail:['js/core/07-fonts.js 没有加载，或加载失败。',
              '表现：正文仍是系统宋体/黑体，设置里看不到字体选择。'] };
  }
  const cur  = NGFonts.current();
  const pack = NGFonts.PACKS.filter(p => p.id === cur)[0] || NGFonts.PACKS[0];
  const attr = document.documentElement.getAttribute('data-font');
  const used = (getComputedStyle(document.body).fontFamily || '');
  const detail = [
    '当前方案：' + pack.name + '（' + pack.zh + ' + ' + pack.latin + '）',
    'data-font：' + attr + '　存档偏好：' + NGFonts.pref(),
    'body 实际字体栈：' + used.slice(0, 140)
  ];

  let status = '';
  try {
    document.fonts.forEach(f => {
      const fam = String(f.family || '').replace(/["']/g, '');
      if (fam === 'NG ' + pack.id) status = f.status;
    });
  } catch (e){ status = 'unknown'; }
  detail.push('中文字体状态：' + (status || '（未在 FontFaceSet 中找到）'));

  if (attr !== cur){
    return { id:'fonts', name:'字体加载', level:'warn',
      summary:'DOM 上的字体与存档不一致（' + attr + ' ≠ ' + cur + '）',
      detail: detail,
      issue: { code:'FONT_MISMATCH', level:'warn', title:'字体没落到 DOM 上',
               why:'data-font=' + attr + '，期望 ' + cur,
               todo:'切一次存档或重启；仍复现请把这份报告发给开发者',
               detail: detail.join('\n') } };
  }
  if (used.indexOf('NG ' + pack.id) < 0){
    return { id:'fonts', name:'字体加载', level:'warn',
      summary:'CSS 变量没生效，正在用系统字体',
      detail: detail,
      issue: { code:'FONT_CSS', level:'warn', title:'字体变量未生效',
               why:'body 的 font-family 里没有 NG ' + pack.id,
               todo:'确认 css/fonts.css 已加载；这是样式层问题，不是字体文件问题',
               detail: detail.join('\n') } };
  }
  if (status === 'error'){
    return { id:'fonts', name:'字体加载', level:'warn',
      summary:'选中的字体文件加载失败',
      detail: detail,
      issue: { code:'FONT_MISSING', level:'warn', title:'woff2 加载失败',
               why:'NG ' + pack.id + ' 状态为 error',
               todo:'检查包内 fonts/' + pack.id + '-zh.woff2 是否存在',
               detail: detail.join('\n') } };
  }
  if (status === 'loading' || !status){
    return { id:'fonts', name:'字体加载', level:'info',
      summary:'字体正在加载（当前先显示系统字体）',
      detail: detail };
  }
  return { id:'fonts', name:'字体加载', level:'ok',
    summary:'当前字体已就绪 · ' + pack.name, detail: detail };
}

/* ---------------------------------------------------------
   v4.7 · 19 项检查表
   ---------------------------------------------------------
   原来是一个写死的 9 元数组，新增一项要同时改 diagRunSync /
   diagRun / 文案「八项自检」/ 复制报告的措辞，四处容易漏。
   现在只在下面这张表里加一行。
   每一项都单独兜底：某一项自己抛错，只把它自己标成警告，
   不许把整页自检带倒（否则玩家一点「重新自检」就白屏）。
   --------------------------------------------------------- */
const DIAG_CHECKS = [
  ['scripts',   '脚本加载',   diagCheckScripts],
  ['stories',   '故事注册',   diagCheckStories],
  ['saves',     '存档兼容',   diagCheckSaves],
  ['audio',     '音效链路',   diagCheckAudio],
  ['assets',    '素材缺失',   null],                 // 异步：网络探测 BGM
  ['theme',     '主题完整',   diagCheckTheme],
  ['perf',      '性能',       diagCheckPerf],
  ['storage',   '存储',       diagCheckStorage],
  ['title',     '标题入场',   diagCheckTitle],
  ['switch',    '切档链路',   diagCheckSwitch],
  ['wheel',     '轮盘可点',   diagCheckWheel],
  ['manifest',  '清单一致',   diagCheckManifest],
  ['themes',    '主题注册',   diagCheckThemes],
  ['i18n',      '语言包',     diagCheckI18n],
  ['fonts',     '字体加载',   diagCheckFonts],
  ['resources', '资源加载',   diagCheckResources],
  ['dom',       '界面遮挡',   diagCheckDom],
  ['version',   '版本一致',   diagCheckVersion],
  ['runtime',   '运行时异常', diagCheckRuntime]
];

function diagRunCheck(id, name, fn){
  try {
    const r = fn();
    return r || { id: id, name: name, level: 'info', summary: '这一项没有返回结果', detail: [] };
  } catch (e){
    return {
      id: id, name: name, level: 'warn',
      summary: '这一项自检自己出错了',
      detail: ['自检异常：' + String((e && e.message) || e),
               String((e && e.stack) || '').split('\n').slice(0, 4).join('\n')]
    };
  }
}

function diagRunSync(){
  const checks = DIAG_CHECKS.map(c => {
    if (!c[2]) return { id: c[0], name: c[1], level: 'info', pending: true,
                         summary: '正在探测…', detail: ['探测中'] };
    return diagRunCheck(c[0], c[1], c[2]);
  });
  return diagCompose(checks);
}

async function diagRun(){
  const t0 = performance.now();
  const checks = DIAG_CHECKS.map(c => c[2] ? diagRunCheck(c[0], c[1], c[2]) : null);
  const ai = DIAG_CHECKS.findIndex(c => !c[2]);
  try {
    checks[ai] = await diagCheckAssets();
  } catch (e){
    checks[ai] = { id: DIAG_CHECKS[ai][0], name: DIAG_CHECKS[ai][1], level: 'warn',
                   summary: '探测失败', detail: [String((e && e.message) || e)] };
  }

  const rep = diagCompose(checks);
  rep.ms = Math.round(performance.now() - t0);
  return rep;
}

/* 合成：总状态由同一份数据算出（绝不允许「总状态绿但某项红」） */
function diagCompose(checks){
  const issues = [];

  /* 清单 / 注册层面的结构化问题 */
  LIST_ISSUES.forEach(it => {
    const h = HUMAN[it.code] || { level: it.level || 'info' };
    issues.push({
      code: it.code,
      level: it.level || h.level || 'info',
      title: it.title || h.title || it.code,
      why: it.detail || h.why || '',
      todo: it.hint || it.fix || h.todo || '',
      detail: [it.path ? 'path=' + it.path : '', it.fix ? 'fix=' + it.fix : '',
               'level=' + it.level, 'code=' + it.code].filter(Boolean).join('\n'),
      source: 'list',
      at: it.at
    });
  });

  /* 检查项自己带的问题 */
  checks.forEach(c => { if (c && c.issue) issues.push(Object.assign({ source:'diag', at: Date.now() }, c.issue)); });

  /* 引擎在启动时抓到的（noteEntryIssue） */
  DIAG_STATE.issues.forEach(it => issues.push(Object.assign({ source:'engine', at: Date.now() }, it)));

  const rank = { block: 3, warn: 2, info: 1, ok: 0 };
  issues.sort((a, b) => (rank[b.level] || 0) - (rank[a.level] || 0) || (a.at || 0) - (b.at || 0));

  let overall = 'ok';
  if (issues.some(i => i.level === 'block')) overall = 'block';
  else if (issues.some(i => i.level === 'warn')) overall = 'warn';
  else if (checks.some(c => c && c.level === 'block')) overall = 'block';
  else if (checks.some(c => c && c.level === 'warn')) overall = 'warn';

  /* v6.5 · 路径脱敏：在数据出口统一遮蔽一次，面板渲染与复制导出因此都干净。
     只改文本字段，不动 level / id / code 这些诊断逻辑依赖的结构。 */
  const okChecks = checks.filter(Boolean);
  okChecks.forEach(c => {
    if (c.summary) c.summary = ngMaskText(c.summary);
    if (c.detail)  c.detail  = Array.isArray(c.detail) ? c.detail.map(ngMaskText) : ngMaskText(c.detail);
  });
  issues.forEach(it => {
    if (it.title)  it.title  = ngMaskText(it.title);
    if (it.why)    it.why    = ngMaskText(it.why);
    if (it.todo)   it.todo   = ngMaskText(it.todo);
    if (it.detail) it.detail = ngMaskText(it.detail);
  });

  return { at: Date.now(), overall: overall, checks: okChecks, issues: issues };
}

/* ---------------------------------------------------------
   渲染
   --------------------------------------------------------- */
function diagHeroHTML(rep){
  const cnt = diagCounts(rep);
  const total = cnt.total;
  const pass  = cnt.pass;

  /* v4.6：数字与句子拆成不同的文本节点。
     词典是按「整段去空白」匹配的，一整句带数字的句子永远查不到；
     拆开以后「条警告，不影响游玩」「自检于」「通过」都能对上英文。 */
  const headNum = rep.overall === 'block' ? cnt.block : rep.overall === 'warn' ? cnt.warn : 0;
  const headTail = rep.overall === 'block' ? '条阻断，先修好再玩'
                 : rep.overall === 'warn'  ? '条警告，不影响游玩'
                 : '一切正常';

  return `
  <div class="diag-hero diag-hero--${rep.overall}">
    <span class="diag-lamp"></span>
    <div class="diag-hero__txt">
      <b>${headNum ? '<span>' + headNum + '</span> ' : ''}<span>${headTail}</span></b>
      <span class="ng-meta" data-diag-at><span>自检于</span> <span>${diagTimeText(rep.at)}</span>
        <span>·</span> <span>${pass}/${total}</span> <span>通过</span>${
        rep.ms !== undefined ? ' <span>·</span> <span>' + rep.ms + 'ms</span>' : ''}</span>
    </div>
    <button type="button" class="chip" data-act="diag-rerun">重 新 自 检</button>
  </div>`;
}

/* 直达：把「问题 code」折回到它所属的检查项 id
   （灰牌 / 问题卡的「直达诊断中心」传进来的是 issue code，不是项 id） */
const DIAG_CODE_GROUP = {
  SCRIPT:'scripts', GSAP:'scripts', STORY:'stories', LIST:'stories', SLOT:'stories',
  PROBE:'stories', SCAN:'stories', MIGRATE:'saves', ORPHAN:'saves', BGM:'assets',
  AUDIO:'audio', THEME:'theme', STORAGE:'storage', PARTICLE:'perf', PERF:'perf',
  SWITCH:'switch', WHEEL:'wheel', MANIFEST:'manifest', I18N:'i18n',
  RESOURCE:'resources', DOM:'dom', VERSION:'version', RUNTIME:'runtime',
  THEME_BROKEN:'themes'
};

function diagCheckIdOf(code){
  const key = String(code || '');
  if (!key) return '';
  const checks = (DIAG_STATE.last && DIAG_STATE.last.checks) || [];
  if (checks.some(c => c && c.id === key)) return key;                 // 本身就是项 id
  const own = checks.find(c => c && c.issue && c.issue.code === key);   // 本次自检带着这个 code
  if (own) return own.id;
  return DIAG_CODE_GROUP[key] || DIAG_CODE_GROUP[key.split('_')[0]] || '';
}

function diagListHTML(rep){
  const items = rep.checks.map((c, i) => `
    <details class="diag-item ${diagLamp(c.level)}" data-check="${c.id}" data-code="${c.id}"${c.level !== 'ok' || i === 0 ? ' open' : ''}>
      <summary>
        <span class="diag-lamp"></span>
        <b>${c.name}</b>
        <em>${escHTMLText(c.summary)}</em>
      </summary>
      <pre class="diag-detail">${escHTMLText((c.detail || []).join('\n'))}</pre>
    </details>`).join('');
  /* 直达锚点：issue code → 所属检查项（隐藏，只给 openDiag 定位用；
     渲染层与查找层同用 data-code，不再出现「查 data-code 却渲染 data-check」） */
  const anchors = Object.keys(HUMAN).map(code => {
    const id = diagCheckIdOf(code);
    return (id && id !== code) ? `<i class="diag-item" data-check="${id}" data-code="${code}" hidden></i>` : '';
  }).join('');
  return items + anchors;
}

function diagIssuesHTML(rep){
  if (!rep.issues.length){
    return `<p class="diag-none"><span>没 有 发 现 问 题</span> <span>·</span> <span>${rep.checks.length}</span> <span>项 自 检 的 细 节</span></p>`;
  }
  return rep.issues.map(it => `
    <article class="diag-issue diag-issue--${it.level}" data-code="${it.code}">
      <h4>${escHTMLText(it.title || it.code)}</h4>
      <p>${escHTMLText(it.why || '')}</p>
      ${it.todo ? `<p class="diag-todo">建 议：${escHTMLText(it.todo)}</p>` : ''}
      <details><summary>技 术 细 节</summary><pre>${escHTMLText(it.detail || '—')}</pre></details>
      <div class="diag-acts">
        <button type="button" class="chip" data-act="diag-copy-one" data-code="${it.code}">复 制 这 条</button>
        ${it.code === 'ORPHAN_SAVE'
          ? `<button type="button" class="chip chip-warn" data-act="diag-purge-orphans">清 理 孤 儿 存 档</button>`
          : ''}
      </div>
    </article>`).join('');
}

function diagHTML(){
  if (!DIAG_STATE.last) DIAG_STATE.last = diagRunSync();
  const rep = DIAG_STATE.last;
  return `
  <div class="panel diag-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('alert-circle')}诊 断 中 心</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>

      <div data-diag-hero>${diagHeroHTML(rep)}</div>

      <h3 class="diag-sec">自 检 项 目<span class="diag-cnt">${rep.checks.length}</span></h3>
      <div class="diag-list" data-diag-list>${diagListHTML(rep)}</div>

      <h3 class="diag-sec">问 题</h3>
      <div class="diag-issues" data-diag-issues>${diagIssuesHTML(rep)}</div>

      <div class="diag-foot">
        <button type="button" class="btn small" data-act="diag-copy-all">复 制 全 部 报 告</button>
        <button type="button" class="btn small ghost" data-act="diag-more">查 看 运 行 环 境</button>
      </div>
      <div class="diag-env" data-diag-env hidden><pre>${escHTMLText(ngMaskText(envLines()))}</pre></div>
    </div>
  </div>`;
}

/* 打开面板后补一次异步自检（素材探测），只换列表与总状态 */
async function mountDiag(){
  if (panel !== 'diag') return;
  const root = panelEl();
  if (!root) return;
  const next = await diagRun();
  DIAG_STATE.last = next;
  if (panel !== 'diag') return;
  const host = root.querySelector('[data-diag-list]');
  const issues = root.querySelector('[data-diag-issues]');
  const hero = root.querySelector('[data-diag-hero]');
  if (host) host.innerHTML = diagListHTML(next);
  if (issues) issues.innerHTML = diagIssuesHTML(next);
  if (hero) hero.innerHTML = diagHeroHTML(next);
}

/* 重新自检：不刷新、不重建状态，只换数据与三块 DOM */
async function rerunDiagnostics(){
  const t0 = performance.now();
  const next = await diagRun();
  DIAG_STATE.last = next;
  DIAG_STATE.lastMs = Math.round(performance.now() - t0);
  const root = panelEl();
  if (!root) return;
  const host = root.querySelector('[data-diag-list]');
  const issues = root.querySelector('[data-diag-issues]');
  const hero = root.querySelector('[data-diag-hero]');
  if (host) host.innerHTML = diagListHTML(next);
  if (issues) issues.innerHTML = diagIssuesHTML(next);
  if (hero) hero.innerHTML = diagHeroHTML(next);
}

/* ---------------------------------------------------------
   复制（纯文本契约；无 clipboard 时退回只读 textarea）
   --------------------------------------------------------- */
function diagReportText(rep){
  rep = rep || DIAG_STATE.last || diagRunSync();
  const lines = [];
  const cnt = diagCounts(rep);
  const pass = cnt.pass;
  const nb = cnt.block, nw = cnt.warn, ni = cnt.info;
  const memory = SAVE_SLOTS.filter(s => s.source !== 'main').length;

  lines.push('【夜莺 · 诊断报告】');
  lines.push('时间 ' + diagTimeText(rep.at) + '   协议 ' + location.protocol + '   UA ' + (navigator.userAgent || '—'));
  lines.push('总状态 ' + diagLevelName(rep.overall) + '（' + pass + '/' + cnt.total +
             ' 通过，' + nw + ' 警告，' + ni + ' 提示' + (nb ? '，' + nb + ' 阻断' : '') + '）');
  lines.push('检查项 ' + cnt.total + ' 项 · 耗时 ' + (rep.ms !== undefined ? rep.ms + 'ms' : '—'));
  lines.push('故事 ' + (memory + STORY_SLOTS.length) + ' 个（记忆 ' + memory + ' · 故事 ' + STORY_SLOTS.length + '）'
             + ' · 清单 ' + (window.NIGHTINGALE_LIST ? ('v' + (window.NIGHTINGALE_LIST.version || '?')) : '缺失'));
  lines.push('');

  rep.checks.forEach(c => {
    lines.push('[' + (c.level === 'ok' ? '通过' : c.level === 'warn' ? '警告' : c.level === 'block' ? '阻断' : '提示') + '] '
               + c.name + ' —— ' + c.summary);
    const issue = rep.issues.find(i => i.code && c.issue && i.code === c.issue.code);
    if (issue){
      lines.push('  原因：' + issue.why);
      if (issue.detail) lines.push('  细节：' + String(issue.detail).split('\n').join('  '));
    }
    /* v4.6：切档 / 轮盘 / 运行时这三项的明细就是「证据本身」，
       必须进报告 —— 玩家贴给开发者时，往往只有这一段有用。 */
    if (c.id === 'switch' || c.id === 'wheel' || c.id === 'runtime'){
      (c.detail || []).slice(-14).forEach(d => lines.push('    ' + d));
    }
  });

  const extra = rep.issues.filter(i => !rep.checks.some(c => c.issue && c.issue.code === i.code));
  if (extra.length){
    lines.push('');
    lines.push('—— 其它问题 ——');
    extra.slice(0, 12).forEach(i => {
      lines.push('[' + diagLevelName(i.level) + '] ' + i.code + ' · ' + i.title);
      if (i.why) lines.push('  原因：' + i.why);
    });
    if (extra.length > 12) lines.push('…另有 ' + (extra.length - 12) + ' 条');
  }

  lines.push('');
  lines.push('—— 运行环境 ——');
  lines.push('链接      ' + location.href);
  lines.push('故事      ' + currentStoryFile + ' · ' + ((CFG && CFG.meta && CFG.meta.title) || '—'));
  lines.push('当前牌位  ' + ((findSlot(currentSlotId) || {}).name || '—'));
  let storageOk = true;
  try { localStorage.setItem('__ng_probe__', '1'); localStorage.removeItem('__ng_probe__'); }
  catch (e){ storageOk = false; }
  lines.push('本地存储  ' + (storageOk ? '可用' : '不可用（隐私模式 / 配额满）'));
  lines.push('运行环境  ' + (window.webcat ? 'webcat 已注入' : 'webcat 未注入') +
             ' · 动效 ' + (MO.gsap ? 'GSAP' : '无') + ' · 追踪 ' + (window.NGTrace ? 'debug.js' : '无'));
  lines.push('视口      ' + window.innerWidth + '×' + window.innerHeight + ' · DPR ' + window.devicePixelRatio);
  lines.push('UA        ' + (navigator.userAgent || '—'));

  /* v6.5 · 全文出口再兜一层脱敏：这里直接拼了 location.href / currentStoryFile，
     不经过 diagCompose，必须单独遮蔽，否则复制出去仍会泄露项目构造。 */
  return ngMask(lines.slice(0, 200).join('\n'));
}

function diagCopyText(text, done){
  const finish = ok => { if (done) done(ok); };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(() => finish(true), () => diagCopyFallback(text, finish));
      return;
    }
  } catch (e) {}
  diagCopyFallback(text, finish);
}

/* 无 clipboard（file:// 常见）→ 只读 textarea + 自动全选，绝不静默失败 */
function diagCopyFallback(text, done){
  try {
    const box = document.createElement('div');
    box.className = 'diag-copybox';
    box.innerHTML = `<div class="diag-copybox__in">
        <p>长 按 下 面 的 文 字 复 制（ 已 全 选 ）</p>
        <textarea readonly></textarea>
        <button type="button" class="btn small">关 闭</button>
      </div>`;
    const ta = box.querySelector('textarea');
    ta.value = text;
    box.querySelector('button').addEventListener('click', () => box.remove());
    document.body.appendChild(box);
    ta.focus();
    ta.select();
    if (done) done(false);
  } catch (e){ if (done) done(false); }
}

function copyDiagAll(){
  const text = diagReportText(DIAG_STATE.last);
  diagCopyText(text, ok => showToast(ok ? '报告已复制' : '已全选 · 长按复制', ok ? '✓' : '✎'));
}

function copyDiagOne(code){
  const rep = DIAG_STATE.last || diagRunSync();
  const it = rep.issues.find(i => i.code === code);
  if (!it) return;
  const text = ['【夜莺 · 诊断条目】', diagTimeText(it.at || Date.now()),
    '[' + diagLevelName(it.level) + '] ' + it.code + ' · ' + it.title,
    '原因 ' + (it.why || '—'), '建议 ' + (it.todo || '—'),
    '细节\n' + (it.detail || '—')].join('\n');
  diagCopyText(text, ok => showToast(ok ? '这一条已复制' : '已全选 · 长按复制', ok ? '✓' : '✎'));
}

/* =========================================================
   v6.5 · 路径脱敏
   ---------------------------------------------------------
   诊断中心 / 检测报告里凡是能看出项目构造的路径一律换成中性词：
   目录结构、脚本文件名、localStorage 键、页面地址都藏起来；
   只保留「有没有、几个、成没成」这些真正有用的诊断信息。
   ========================================================= */
function ngMask(s){
  s = String(s == null ? '' : s);
  s = s.replace(/(?:file|https?):\/\/[^\s'"）)，,]+/gi, '‹地址已隐藏›');
  s = s.replace(/nightingale\.[a-zA-Z0-9_.]+/g, '‹本地键›');
  /* 先吞「目录/」与「目录/文件」：js/ · js/vendor/ · music/piano/ · tools/scan.py */
  s = s.replace(/(?:\.\/)?(?:js|css|memory|archive|music|tools|fonts|icons|docs|vendor|stories|panels|view|core|text|app|boot|legacy)\/(?:[a-zA-Z0-9_\-./]*)/gi, '‹内部文件›');
  /* 再吞裸文件名（含 .mjs / .py / .json 等构建脚本） */
  s = s.replace(/[a-zA-Z0-9_\-]+\.(?:js|mjs|json|css|py|md|html|htm|png|jpe?g|webp|mp3|ogg|wav)\b/gi, '‹内部文件›');
  /* 单个磁盘键名 __ng_xxx / _ng_xxx */
  s = s.replace(/_{1,2}ng_[a-zA-Z0-9_]+/gi, '‹本地键›');
  return s;
}
function ngMaskText(x){ return ngMask(Array.isArray(x) ? x.join('\n') : x); }

/* =========================================================
   v6.5 · 诊断中心入口（隐藏式）
   ---------------------------------------------------------
   设置里的「诊断中心」按钮已移除；唯一入口是设置 › 系统里连点
   「性能监测」小标题 10 下（全程静默、无任何提示）→ 口令框。
   口令正确才真正进入；关闭后面板消失，入口随之隐藏。

   code 非空 = 从某条问题跳进来，打开后滚到对应条目。
   所有旧入口（灰牌 / 报告「查看全部」）统一走同一道口令门。
   ========================================================= */
const DIAG_PASSWORD = '诊断中心';
let diagTapCount = 0, diagTapAt = 0, diagFocusCode = '';

/* 连点检测：2.5 秒内的连击才累计，满 10 次弹口令框；全程不响、不提示 */
function diagTapTick(){
  const now = Date.now();
  if (now - diagTapAt > 2500) diagTapCount = 0;
  diagTapAt = now;
  diagTapCount++;
  if (diagTapCount >= 10){
    diagTapCount = 0;
    diagAskPassword('');
  }
}

/* 口令框：键盘（回车 / Esc）与触摸都能用 */
function diagAskPassword(code){
  if (document.querySelector('.ng-diag-gate')) return;
  const box = document.createElement('div');
  box.className = 'ng-diag-gate';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <div class="ng-diag-gate__in">
      <div class="ng-diag-gate__mark">✦</div>
      <h3>验 证 口 令</h3>
      <p>请输入访问口令以继续</p>
      <input type="password" class="ng-diag-gate__pw" autocomplete="off"
        spellcheck="false" placeholder="口 令" aria-label="访问口令" />
      <div class="ng-diag-gate__err" role="alert"></div>
      <div class="ng-diag-gate__acts">
        <button type="button" class="btn small ghost" data-g="cancel">取 消</button>
        <button type="button" class="btn small" data-g="ok">确 认</button>
      </div>
    </div>`;
  document.body.appendChild(box);
  const input = box.querySelector('.ng-diag-gate__pw');
  const err   = box.querySelector('.ng-diag-gate__err');
  const close = () => { try { box.remove(); } catch(e){} };
  const ok = () => {
    const v = String(input.value || '').trim();
    if (v === DIAG_PASSWORD){
      close();
      try { sfx('memory'); } catch(e){}
      openDiagUnlocked(code || '');
    } else {
      err.textContent = '口 令 不 正 确';
      input.value = '';
      try { input.focus(); } catch(e){}
      box.classList.remove('is-shake');
      void box.offsetWidth;
      box.classList.add('is-shake');
      sfx('error');
    }
  };
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('[data-g="cancel"]')){ close(); return; }
    if (e.target.closest('[data-g="ok"]')) ok();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter'){ e.preventDefault(); ok(); }
    else if (e.key === 'Escape'){ e.preventDefault(); close(); }
  });
  try { MO.enterPanel(box, 'settings'); } catch(e){}
  setTimeout(() => { try { input.focus(); } catch(e){} }, 80);
}

/* 门禁：任何入口想进诊断中心，先过口令 */
function openDiag(code){
  diagAskPassword(String(code || ''));
}

/* 真正打开（只由口令框在验证成功后调用） */
function openDiagUnlocked(code){
  diagFocusCode = String(code || '');
  if (!PANEL_BUILDERS || typeof PANEL_BUILDERS.diag !== 'function'){
    showToast('诊断中心暂不可用', '✕');
    return;
  }
  if (panel !== 'diag'){
    panel = 'diag';
    panelBack = menuBack();
    sfx('panelOpen');
    rebuildPanel({ animate: true });
  } else {
    rebuildPanel({ animate: false });
  }
  if (diagFocusCode){
    setTimeout(() => {
      const id = diagCheckIdOf(diagFocusCode);
      /* 先按 data-check 定位真正那一项；找不到再退回 data-code（含直达锚点） */
      const hit = (id && document.querySelector('details.diag-item[data-check="' + id + '"]')) ||
                  document.querySelector('.diag-item[data-code="' + diagFocusCode + '"]');
      if (!hit) return;                       // 无匹配：静默，不报错
      hit.open = true;
      try { hit.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
      hit.classList.add('diag-item--hit');    // 1.2s 高亮淡出（CSS 动画，结束即无色）
      setTimeout(() => { hit.classList.remove('diag-item--hit'); }, 1400);
    }, 260);
  }
}

/* 子面板的返回层：只有从「菜单」点进去时才记一层，其它入口（HUD / 标题屏）行为不变 */
function menuBack(){
  return panel === 'menu' ? 'menu' : null;
}

/* ---------------------------------------------------------
   v2.2 · 快捷键总览（?）：可以叠在任何界面上打开
   —— 只有一层记忆：从设置里按 ? 进来，关掉就退回设置（连同它自己的返回层）
   --------------------------------------------------------- */
let keysReturn = null;        // { panel, back }
function openKeys(){
  if (panel === 'keys'){ closePanel(); return; }
  keysReturn = { panel: panel || null, back: panelBack || null };
  panel = 'keys';
  panelBack = keysReturn.panel;
  stopSpeak();                // 与其它面板一致：面板盖上来时先收声
  sfx('panelOpen');
  rebuildPanel({ animate: true });
  syncPanelHold();            // v4.3：同上
}

/* v4.3 · 面板一盖上来，声音与震动都要停
   ---------------------------------------------------------
   旧版只调 stopSpeak()（停朗读），BGM 与正文的逐字音照旧输出，
   震动也还在一下一下地敲 —— 玩家在设置里调音量时背后一直有声。

   这里把三件事一起收住（都做成幂等，重复调用无副作用）：
     · js/sfx.js 的 hold()  —— BGM 暂停并记住位置，合成音挂起
     · PANEL_HOLD           —— 逐字音 / 标点 / 段落 / 选项浮现不再发声
     · stopVibrate()        —— 掐掉正在震的那一记，之后也不再震
   面板自己的试听与 UI 音不经过这三条，照常发声。 */
let panelHoldState = false;
function syncPanelHold(){
  const on = !!panel;
  if (on === panelHoldState) return;
  panelHoldState = on;

  try { PANEL_HOLD = on; } catch(e){}
  try { if (window.NGSfx && typeof NGSfx.hold === 'function') NGSfx.hold(on); } catch(e){}
  if (on){ try { if (typeof stopVibrate === 'function') stopVibrate(); } catch(e){} }
}

function togglePanel(name, back = null){
  if (panel === name){           // 再点一次 = 关闭（与右上角「关闭」同一条路径）
    closePanel();
    return;
  }
  panel = name;
  panelBack = back;
  stopSpeak();                 // 面板盖上来时先收声
  sfx('panelOpen');
  rebuildPanel({ animate: true });
  syncPanelHold();             // v4.3：BGM / 逐字音 / 震动一起停
}
