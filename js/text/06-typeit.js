/* =========================================================
   夜莺 · 06-typeit.js
   TypeIt 后端 · 震动反馈 · 朗读
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 3611–4175 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   TypeIt 后端（js/vendor/typeit.umd.js）
   ---------------------------------------------------------
   它替我们干的活：把片段 HTML 解析成节点、文本展开成单字、
   按队列逐字写进 DOM；元素先空着插入、再把字填进去，
   所以 <span class="hl"> 这类标签的嵌套天然被保住，高亮不会被打散。
   我们挂在 afterStep 上补齐自己的东西：逐字震动 + 跟随滚动。
   （afterStep 在每个「带停顿的队列项」后回调一次，与字序一一对应）
   库缺失 / 抛错 / 超时 → 立刻退回原生实现补齐文字，剧情永不卡死。
   ========================================================= */
function escHTMLText(s){
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* 把段落切成「逐字片段」。
   v2.0 · BUG-TI-01：同一层开标签下的连续文字合成一个 run —— 开标签只挂在
   run 第一个字的 HTML 上，闭合标签只补在最后一个字后面。这样 plan 拼接出来
   的树与原生后端（makeTyper 直接建树）逐节点同形：.hl 全程只有一个容器，
   而不是每字重开一个（每字重开在加边框 / 背景 / 下划线这类结构性样式时，
   两个后端会画出不一样的东西）。
   代价：run 中段 / 末字的片段不再是自平衡 HTML，TypeIt 逐片段独立解析会把
   它们的 .tw 落在 live 根部 —— 由 repairRunWraps 在每字写完后（尚未绘制）
   收进容器，见 runTyperTypeIt 的 afterStep。 */
function planTypeIt(html){
  const tokens = tokenize(html);
  const stack  = [];
  const plan   = [];
  const nameOf = tk => {
    const m = /^<\s*([a-zA-Z][a-zA-Z0-9-]*)/.exec(tk);
    return m ? m[1] : '';
  };
  const closeTags = stk => stk.slice().reverse().map(t => {
    const nm = nameOf(t);
    return nm ? '</' + nm + '>' : '';
  }).join('');

  /* run：开标签栈不变的一段连续文字。
     runStack = 这段文字的栈快照；runLast = 这段最后一个字的 plan item
     （闭合标签补在它后面）；item.nest = 这个字在某个开标签里面。 */
  let runStack = null, runLast = null;
  const closeRun = () => {
    if (runLast) runLast.html += closeTags(runStack);
    runStack = null; runLast = null;
  };

  for (let i = 0; i < tokens.length; i++){
    const tk = tokens[i];

    if (isTagToken(tk)){
      if (tk.charCodeAt(1) === 47){                       // 闭合标签：先收 run 再出栈
        if (stack.length){ closeRun(); stack.pop(); }
        continue;
      }
      if (tk.charCodeAt(1) === 33) continue;              // 注释 / 声明：不动栈，不断 run
      const nm = nameOf(tk);
      if (nm && !VOID_TAGS[nm.toLowerCase()]){ closeRun(); stack.push(tk); }
      continue;
    }

    const first = (runLast === null);                     // 新 run 的第一字：带上整段开标签
    if (first) runStack = stack.slice();
    const open = first ? runStack.join('') : '';

    /* 关键：这里必须带上 on —— .tw 的初始态是 opacity:0，
       而 TypeIt 会把「这一片」里的元素与文字放在同一帧插入，
       所以带上 on 就等于"落字的那一帧开始淡入"，逐字动效不会丢。
       （只写 class="tw" 的话字会被写进 DOM 却一直透明 —— 那就是"文字不见了"）
       v1.9 · ②：中文标点加 punct，与原生后端（makeTyper）保持一致 ——
       两个后端的 DOM 结构必须同形，否则「记忆褪色」只在一边生效。 */
    const item = {
      ch: tk,
      html: open + '<span class="tw on' + (isCnPunct(tk) ? ' punct' : '') + '">'
            + escHTMLText(tk) + '</span>',
      nest: runStack.length > 0
    };
    plan.push(item);
    runLast = item;
  }
  closeRun();
  return plan;
}

/* v2.0 · BUG-TI-01：把落在 live 根部的 .tw 收进它前面的开标签容器。
   TypeIt 把每个片段独立解析（临时文档 → originalParent），顶层节点一律落在
   live 根部；run 中段 / 末字的片段不再自带闭合标签，.tw 就成了容器的兄弟
   节点。这里在 afterStep 里（该字已写入 DOM、尚未绘制）把它挪回容器，
   live 的树与原生后端逐节点同形，且没有任何可见的中间态。
   定位「刚写进来的那个 .tw」：库即使 cursor:false 也会在容器里挂一个隐藏
   光标，片段一律插在它前面 —— 所以先看末位，末位不是 .tw 就看它前一个。
   只动这一个节点，每字 O(1)，不读布局（不触发同步重排）。
   no-op 情形：root 为空 / 末位与其前位都不是 .tw（run 第一字：容器自己在
   末位，它的 .tw 已经嵌套在容器里）/ 前面没有容器（裸文字，本就该在根部）。 */
function repairRunWraps(root){
  if (!root) return false;
  let tw = root.lastElementChild;
  if (tw && !tw.classList.contains('tw')) tw = tw.previousElementSibling;
  if (!tw || !tw.classList.contains('tw')) return false;
  let wrap = tw.previousElementSibling;
  while (wrap && wrap.classList.contains('tw')) wrap = wrap.previousElementSibling;
  if (!wrap) return false;
  wrap.appendChild(tw);
  return true;
}

/* 立刻铺满一段（跳过 / 兜底 / 即显都用它）—— 与原生实现共用同一套标签处理 */
function fillInstantly(el, html){
  try {
    el.textContent = '';
    el.classList.remove('typing');
    const next = makeTyper(el, html);
    let c; while ((c = next())) c.classList.add('on');
    const cur = el.querySelector('.ti-cursor');
    if (cur) cur.remove();
  } catch(e){}
}

/* v2.0 · BUG-TI-03：量一次本机帧间隔（rAF 采样 4 帧取中位数）
   hardCap 要用它算「每个字至少一帧」的开销 —— 低帧率设备（QA 软件渲染 ≈6fps）
   上 100 字段落光停顿就要 7.6s，再加 100 帧 ≈17s，旧公式 max(15000, total*2+12000)
   在 ≈6fps 下算出来比实际耗时还短，于是把正常打字误杀成「字突然全跳出来」。
   量不到 / 量出离谱值 → 退回 32ms（60fps 假设，公式另有 4 帧余量）。 */
let FRAME_MS = 0;
function frameMs(){
  if (FRAME_MS > 0) return Promise.resolve(FRAME_MS);
  return new Promise(resolve => {
    if (typeof requestAnimationFrame !== 'function'){ FRAME_MS = 32; return resolve(32); }
    const t = []; let n = 0;
    const step = now => {
      t.push(now);
      if (++n >= 4){
        const d = [];
        for (let i = 1; i < t.length; i++) d.push(t[i] - t[i - 1]);
        d.sort((a, b) => a - b);
        const med = d[d.length >> 1];
        FRAME_MS = (Number.isFinite(med) && med >= 4 && med <= 1000) ? med : 32;
        return resolve(FRAME_MS);
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
/* 模块加载时就开测（不等打字）：标题屏那几秒足够量完 4 帧，
   真到了打字时刻还没量到，就走上面那段「保守值 + 只放大」的路径。 */
frameMs();

async function runTyperTypeIt(els, htmls, myId, opts){
  opts = opts || {};
  const resolve = typeof opts.resolve === 'function' ? opts.resolve : null;

  let base       = num(opts.baseDelay, 42);
  let punctDelay = num(opts.punctDelay, 340);
  let commaDelay = num(opts.commaDelay, 180);
  let paraDelay  = num(opts.paraDelay, 240);
  let jitter     = Math.max(0, num(opts.jitter, 0));
  let instant    = !!opts.instant;
  const startDelay = num(opts.startDelay, 0);

  /* 一个字的停顿：与原生实现同一套规则，两个后端的节奏完全一致 */
  const paceOf = ch => {
    let d = base;
    if (ch.length === 1 && ch.charCodeAt(0) > 127){
      if ('。！？'.includes(ch))              d = punctDelay;
      else if ('，、；：'.includes(ch))       d = commaDelay;
      else if ('「」『』'.includes(ch))        d = 110;
      else if ('—…'.includes(ch))            d = 200;
    }
    if (jitter > 0 && d > 0) d = Math.round(d * (1 - jitter / 2 + Math.random() * jitter));
    return d;
  };

  if (startDelay) await sleep(startDelay);
  if (typer.runId !== myId) return;

  try {
    for (let pi = 0; pi < els.length; pi++){
      if (typer.runId !== myId) return;

      if (resolve){
        const o = resolve() || {};
        if (o.baseDelay  !== undefined) base       = num(o.baseDelay, base);
        if (o.punctDelay !== undefined) punctDelay = num(o.punctDelay, punctDelay);
        if (o.commaDelay !== undefined) commaDelay = num(o.commaDelay, commaDelay);
        if (o.paraDelay  !== undefined) paraDelay  = num(o.paraDelay, paraDelay);
        if (o.jitter     !== undefined) jitter     = Math.max(0, num(o.jitter, jitter));
        if (o.instant    !== undefined) instant    = !!o.instant;
      }

      const el   = els[pi];
      const html = htmls[pi] || '';

      /* 即显 / 玩家已经跳过（点屏、空格）：后面的段落直接铺满，不再走 TypeIt ——
         跳过时一个段落只多花一帧，不会"打到一半卡住" */
      if (instant || typer.skip){
        fillInstantly(el, html);
        sfx('para');
        if (opts.onParaDone) opts.onParaDone(el, pi);
        if (!typer.skip && opts.onPara) await opts.onPara(el.textContent, pi);
        if (!typer.skip && pi < els.length - 1 && paraDelay > 0) await sleep(paraDelay);
        continue;
      }

      const plan = planTypeIt(html);
      let inst = null, killed = false, idx = 0, ticks = 0, done = false, release = null;
      let live = null;                                   // TypeIt 的专用写入容器（见下）
      const finished = new Promise(r => { release = r; });
      const finish = () => { if (done) return; done = true; if (release) release(); };

      /* 跳过 / 超时 / 抛错：冻结队列（TypeIt 会在下一步前停住，不再写 DOM），
         我们自己把整段补齐 —— 只多一帧，正文不留半截 */
      function killNow(){
        if (killed) return;
        killed = true;
        try { if (inst) inst.freeze(); } catch(e){}
        /* v2.0 · BUG-TI-02：只 freeze() 拦不住在途字符。
           TypeIt 的批量路径（连续零延迟项）绕过了 frozen 检查，已经排进
           rAF 的那一步仍会把字写进 DOM —— 于是段尾多出一个「在途字符」。
           这里补一发 destroy() 清掉未决定时器，再靠 fillInstantly 把整个
           段落连 live 容器一起替换掉：在途字符落进已摘除的节点，不可见。 */
        try { if (inst && typeof inst.destroy === 'function') inst.destroy(); } catch(e){}
        fillInstantly(el, html);          // el.textContent='' 会把 live 一并摘掉
        finish();
      }

      /* 正常打完：把 live 里的字搬回正文节点，容器本身不留痕
         （killNow 路径下 live 已被 fillInstantly 摘除，这里是 no-op） */
      function flushLive(){
        if (!live) return;
        if (live.parentNode === el){
          while (live.firstChild) el.appendChild(live.firstChild);
          live.remove();
        }
        live = null;
      }

      let total = 0;
      for (let i = 0; i < plan.length; i++) total += paceOf(plan[i].ch);

      el.textContent = '';
      el.classList.add('typing');

      /* TypeIt 不直接写 el，而是写这个专用子容器：段落级标签（<span class="hl">）
         由 el → live 两层承载，观感与结构都与原生后端同形（display:contents
         让容器本身不生成盒子，文字排布跟直接写在 el 里一模一样）。 */
      live = document.createElement('span');
      live.className = 'ti-live';
      el.appendChild(live);

      /* v2.0 · 看门狗改成「空闲超时」
         ---------------------------------------------------------
         旧写法是 setTimeout(total + 4000)，total 只算了「每字停顿」，
         没算 TypeIt 每步至少一帧的开销（一个字两步 ≈ +32ms）。
         60 字以上的段落，实际耗时就超过 total+4s —— 于是被误判为卡死，
         killNow() 把整段直接铺出来。玩家看到的就是「读到一半，字突然全跳出来」。
         现在：每吐一个字就重置一次 3.2s 的空闲计时器；
         只要还在出字，就永远不会误杀；真的卡住也照样能兜底。 */
      let idleTimer = 0;
      function armIdle(){
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(function(){
          if (done) return;
          console.warn('[夜莺] TypeIt 停顿超过 3.2s，已直接补齐该段文字');
          killNow();
        }, 3200);
      }

      const paraStart = performance.now();

      try {
        inst = new window.TypeIt(live, {
          html: true, cursor: false, speed: 0, lifeLike: false,
          startDelay: 0, strings: [],
          afterStep: function(){
            if (killed || typer.runId !== myId || typer.skip) return killNow();
            armIdle();
            const item = plan[idx++];
            if (!item) return;
            /* BUG-TI-01：这个字在开标签里、却又落在了 live 根部（run 中段 / 末字
               的片段不带闭合标签，TypeIt 逐片段独立解析只能落在根部）
               → 趁还没绘制收进容器，两个后端的 DOM 结构保持同形。
               run 第一字是 no-op：那时末位是容器自己，它的 .tw 已经嵌套好了。 */
            if (item.nest) repairRunWraps(live);
            if (idx % 10 === 0) stretchCap();                 // BUG-TI-03：每 10 字对一次表
            tickVibrate(item.ch);
            tickSfx(item.ch);
            if ((++ticks & 1) === 0 && opts.onChar) opts.onChar(el);   // 每两个字量一次几何
          }
        });

        for (let i = 0; i < plan.length; i++){
          inst.type(plan[i].html);                                   // 这个字（含它的 .tw）
          inst.pause(Math.max(1, Math.round(paceOf(plan[i].ch))));    // 这个字的停顿
        }
        inst.exec(finish);
        inst.go();
      } catch(err){
        console.warn('[夜莺] TypeIt 段落失败，改用原生实现补齐：', err);
        try { if (inst) inst.freeze(); } catch(e){}
        fillInstantly(el, html);
        finish();
      }

      /* 双保险：
         ① idleTimer —— 3.2s 没有任何一步输出才判死（armIdle 每步重置）
         ② hardCap   —— 绝对上限，防止 TypeIt 用极慢速度「假活」把剧情吊住

         v2.0 · BUG-TI-03：上限公式改成「停顿总和 + 每字 4 帧开销 + 12s 余量」。
         旧公式 Math.max(15000, total*2+12000) 完全没算帧开销：TypeIt 每步至少
         一个 rAF，低帧率机器上 100 字段落光停顿就 7.6s，再加 100 帧 ≈17s，而旧上限
         只有 27.2s —— 正常打字被误杀，玩家看到的就是「读到一半，字突然全跳出来」。

         实测本机（≈4.6fps）：帧间隔 217ms、100 字段落实际 45.5s、旧上限 27.2s
         → 正是 QA 抓到的误杀点；新上限 106.4s，余量 2.3 倍。

         注意「不阻塞」：帧间隔没量到就先按 200ms/帧 的保守值把兜底挂上，
         量到真实值后再按需放大（只放大、不缩小 —— 缩小就会误杀正常打字）。 */
      const capKill = function(){
        if (done) return;
        console.warn('[夜莺] TypeIt 超过硬上限，已直接补齐该段文字');
        killNow();
      };
      let capMs  = Math.max(15000, total + plan.length * (FRAME_MS || 200) * 4 + 12000);
      let hardCap = setTimeout(capKill, capMs);
      if (!FRAME_MS){
        frameMs().then(function(fm){
          if (done || killed) return;
          const want = Math.max(15000, total + plan.length * fm * 4 + 12000);
          if (want > capMs){                     // 只放大：宁松勿误杀
            clearTimeout(hardCap);
            capMs = want;
            hardCap = setTimeout(capKill, capMs);
          }
        });
      }

      /* v2.0 · BUG-TI-03 补强：上限跟着实际进度走。
         ---------------------------------------------------------
         帧间隔是在「模块加载时」量的 —— 那个采样点落在重动画开始之前，
         实测只有打字时的 1/7 ~ 1/14（QA 软件渲染：加载时 17ms、打字时
         220ms）。按它算出来的上限比实际耗时还短，正常打字照样被误杀
         （S5-30：上限 26.3s vs 实际 40s，纯文本对照同样踩中，与 .hl 无关）。
         现在每 10 个字对一次表：进度落后于「上限的等比份额」就按当前
         节奏重算上限（只放大、不缩小）。健康设备上永远不会触发，
         低帧率机器上上限自动让位；真正卡死仍由 3.2s 空闲看门狗兜底。 */
      function stretchCap(){
        if (done || killed) return;
        const share = idx / plan.length;
        if (!(share > 0)) return;
        const elapsed = performance.now() - paraStart;
        if (elapsed <= capMs * share * 0.7) return;        // 进度健康，不动
        const want = elapsed / share + 15000;              // 按当前节奏推到收尾 + 15s 余量
        if (want > capMs){                                 // 只放大：宁松勿误杀
          clearTimeout(hardCap);
          capMs = want;
          hardCap = setTimeout(capKill, capMs);
        }
      }
      armIdle();

      await finished;
      clearTimeout(idleTimer);
      clearTimeout(hardCap);
      flushLive();                       // 打完收尸：字搬回 el，容器不留痕
      if (typer.runId !== myId) return;

      el.classList.remove('typing');
      sfx('para');
      if (opts.onParaDone) opts.onParaDone(el, pi);
      if (!typer.skip && opts.onPara) await opts.onPara(el.textContent, pi);
      if (typer.runId !== myId) return;
      if (!typer.skip && pi < els.length - 1 && paraDelay > 0) await sleep(paraDelay);
    }
  } catch(err){
    console.warn('[夜莺] TypeIt 打字异常，已直接显示文本：', err);
    els.forEach(el => { el.querySelectorAll('.tw').forEach(c => c.classList.add('on')); });
  }

  if (typer.runId !== myId) return;
  typer.active = false;
  if (opts.onDone) opts.onDone();
}

/* 后端分发：TypeIt 缺席 / 即显 / 库没加载好 → 原生（观感一致） */
function runTypingBackend(els, htmls, myId, opts){
  if (!els.length) return;
  const useTypeIt = (typingEngine() === 'typeit') && typeitReady() && !(opts && opts.instant);
  if (useTypeIt) runTyperTypeIt(els, htmls, myId, opts);
  else runTyper(els, htmls, myId, opts);
}


/* =========================================================
   打字震动（触感反馈）
   —— 桥接口只收时长，所以"强度"= 脉冲毫秒
   —— 提供几种长短不同的方案，可在「设置」里切换
   ========================================================= */
const VIB_PRESETS = {
  light:  { name:'极 轻', desc:'一记极短的轻触，几乎听不见，最省电。', tick:6,  strong:20 },
  tap:    { name:'轻 触', desc:'短促的一记，像指尖敲在桌面上。',       tick:12, strong:34 },
  steady: { name:'标 准', desc:'不快不重的默认手感。',                 tick:22, strong:52 },
  heavy:  { name:'低 沉', desc:'更长的一记闷响，存在感很强。',         tick:40, strong:84 },
  double: { name:'双 响', desc:'两记相连；标点处会补上一记尾音。',     tick:14, strong:[16,64,16] }
};
const VIB_ORDER  = ['light', 'tap', 'steady', 'heavy', 'double'];
const VIB_MIN_MS = 4, VIB_MAX_MS = 240;

let lastVibAt    = 0;
let vibBusyUntil = 0;

function vibrateOn(){
  return !(S && S.settings && S.settings.vibrate === false);
}

function vibratePreset(){
  const id = (S && S.settings && S.settings.vibrateStyle) || 'tap';
  return VIB_PRESETS[id] ? id : 'tap';
}

function vibrate(ms){
  /* v4.3.1 · 这里不再判 PANEL_HOLD。
     底层只管「发」；「该不该发」是策略层的事：
       · 打字链路 → tickVibrate() 拦
       · 面板 UI（强度试听 / 存档轮盘）→ playPulse(..., true) 放行
     上一版把判断压到这里，结果设置里点五个强度方案一个都不震。 */
  ms = Math.max(1, Math.round(ms));
  try {
    const wc = window.webcat;
    if (wc && wc.ui && typeof wc.ui.vibrate === 'function'){
      const r = wc.ui.vibrate(ms);
      // 桥明确拒绝（如打包未勾选「震动」）时不吞掉，继续走网页振动兜底
      if (r === undefined || r.ok !== false) return;
    }
  } catch(e){}
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch(e){}
}

/* 立刻掐掉正在震的那一记（面板盖上来时用）。
   只在「确实还有震动没走完」时才发取消信号 —— 空发 vibrate(0) 在
   部分 WebView / 桥实现上会留下一次挂起的取消，把下一记也吃掉。 */
function stopVibrate(){
  if (Date.now() >= vibBusyUntil) return;   // 没有在震，不必取消
  vibBusyUntil = 0;
  try {
    const wc = window.webcat;
    if (wc && wc.ui && typeof wc.ui.vibrate === 'function') wc.ui.vibrate(0);
  } catch(e){}
  try { if (navigator.vibrate) navigator.vibrate(0); } catch(e){}
}

/* 播一串脉冲：偶数位是震动毫秒，奇数位是间隔毫秒
   force=true 时无视面板暂停 —— 给「面板自己发起的反馈」用
   （震动强度试听、存档轮盘划过）。打字链路不传，照旧被拦。 */
function playPulse(pattern, force){
  if (!force && PANEL_HOLD) return;
  const seq = Array.isArray(pattern) ? pattern : [pattern];
  if (!seq.length) return;

  let total = 0;
  for (const v of seq) total += Math.max(0, num(v, 0));

  const now = Date.now();
  if (now < vibBusyUntil) return;      // 上一记还没走完，别叠上来
  vibBusyUntil = now + total + 16;

  let delay = 0;
  for (let i = 0; i < seq.length; i++){
    const ms = Math.min(VIB_MAX_MS, Math.max(VIB_MIN_MS, Math.round(num(seq[i], 0))));
    if (i % 2 === 0){
      const at = delay;
      /* 排程后、真正发声前再判一次：多脉冲（双响）排好队之后面板才盖上，
         这些 setTimeout 不该继续敲。 */
      setTimeout(() => { if (!force && PANEL_HOLD) return; vibrate(ms); }, at);
    }
    else delay += ms;
  }
}

/* 每字一记轻触；同一时刻过密就丢掉，别把打字节奏拖住 */
function tickVibrate(ch){
  if (PANEL_HOLD) return;          // 面板盖着：这一记不出手
  if (!vibrateOn()) return;
  const now = Date.now();
  if (now - lastVibAt < 38) return;
  lastVibAt = now;

  const p = VIB_PRESETS[vibratePreset()];
  const c = ch || '';
  let pattern = p.tick;
  if (c && '。！？'.includes(c))            pattern = p.strong;
  else if (c && '—…'.includes(c))           pattern = Math.round(p.tick * 1.6);
  else if (c && '，、；：'.includes(c))      pattern = Math.round(p.tick * 1.3);
  else if (c && '「」『』'.includes(c))       pattern = Math.max(VIB_MIN_MS, Math.round(p.tick * 0.6));
  playPulse(pattern);
}

/* =========================================================
   朗读（TTS）—— 夜里的低语
   故事可在 settings.ttsVoice 里覆盖（rate / pitch / volume / lang）。
   ========================================================= */
const TTS_VOICE     = { lang: 'zh-CN', rate: 0.78, pitch: 0.86, volume: 0.95 };
const TTS_VOICE_END = { rate: 0.70, pitch: 0.82 };          // 结局：再慢一档、再低一档

function ttsOn(){
  return !!(S && S.settings && S.settings.tts === true);
}

function ttsSupported(){
  try {
    const t = window.webcat && window.webcat.tts;
    if (!t || typeof t.speak !== 'function') return false;
    if (typeof t.isSupported === 'function') return t.isSupported().supported !== false;
    return true;
  } catch(e){ return false; }
}

/* 去标签，留纯文本 */
function plainText(html){
  return String(html == null ? '' : html)
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* v1.8 · N4：朗读语速 3 档（存 settings.ttsRate） */
const TTS_RATES = [0.8, 1.0, 1.2];

/* v1.8 · N4：朗读期间静音打字音（settings.ttsMuteType，默认开） */
let ttsSpeaking = false;

function ttsMuteType(){
  const v = S && S.settings ? S.settings.ttsMuteType : undefined;
  return v !== false;
}

function ttsRate(){
  const v = Number(S && S.settings ? S.settings.ttsRate : 1);
  return Number.isFinite(v) && v > 0 ? Math.min(2, Math.max(0.5, v)) : 1;
}

/* 只有标点/符号的行（「——」「E N D」「☾」之类）不念 */
function speakable(text){
  return /[\u4e00-\u9fa5A-Za-z0-9]/.test(text);
}

/* 念一段。未开启 / 无引擎 / 没有可念的字，都安静跳过 */
function speak(text, extra){
  if (!ttsOn()) return null;
  const t = (window.webcat || {}).tts;
  if (!t || typeof t.speak !== 'function') return null;

  const body = plainText(text);
  if (!body || !speakable(body)) return Promise.resolve();

  const base = Object.assign({}, TTS_VOICE, (CFG.settings && CFG.settings.ttsVoice) || {});
  const opts = Object.assign(base, extra || {}, { rate: ttsRate() });   // v1.8：语速 3 档
  try {
    const p = t.speak(body, opts);
    if (p && typeof p.then === 'function'){
      ttsSpeaking = true;                                   // v1.8：打字音静音判据
      return p.then(v => { ttsSpeaking = false; return v; },
                    () => { ttsSpeaking = false; });
    }
    ttsSpeaking = false;
    return Promise.resolve();
  } catch(e){ ttsSpeaking = false; return Promise.resolve(); }
}

function stopSpeak(){
  ttsSpeaking = false;
  try {
    const t = (window.webcat || {}).tts;
    if (t && typeof t.stop === 'function') t.stop();
  } catch(e){}
}

/* 念完这一段，打字机才继续下一段 —— 声音与文字同步；
   中途被打断（换节点 / 点屏幕跳过）就立刻收声 */
async function speakAndWait(text, myId, extra){
  const p = speak(text, extra);
  if (!p) return;
  let done = false;
  p.then(() => { done = true; }, () => { done = true; });
  // 兜底：万一引擎不回调，等够"大约念完"的时间就放行，别把剧情卡死
  const capMs = Math.max(6000, (plainText(text).length / 3) * 2000 + 6000);
  const until = Date.now() + capMs;
  while (!done && typer.runId === myId && !typer.skip && ttsOn() && Date.now() < until){
    await sleep(120);
  }
  if (!done) stopSpeak();
}
