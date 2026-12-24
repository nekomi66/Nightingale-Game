/* ng-es5 b05dd42ab1d7eb38 */
/* =========================================================
   夜莺 · 预制字体  js/core/07-fonts.js
   ---------------------------------------------------------
   八套内置字体方案，全部开源 / 免费可商用（OFL 或厂商免费授权，
   来源与许可证见 docs/字体清单.md）。

   一套「方案」= 一款中文字体 + 一款配对的西文字体 + 标题处理。
   为什么中西文分开：中文字体自带的拉丁字形大多潦草，西文另配
   一款同气质的开源字体，中英混排才不会一半精致一半将就。

   规则
     ① 玩家在设置里选了哪套 → 用哪套（存 S.settings.fontPack）
     ② 没选过 → kai（霞鹜文楷）
     ③ 字体文件按需加载：@font-face 声明本身不下载，
        只有 --font-family 真正用到时才请求 woff2

   对外接口（window.NGFonts）
     PACKS        八套方案（id / 中文名 / 英文名 / 组成 / 一句话）
     pref()       当前方案 id
     set(id)      写入存档并立即应用
     apply(id)    只应用，不写存档（启动时用）
     label(id)    给设置面板用的显示名
     isLoaded(id) 该套字体是否已下载完成（诊断用）
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;

  /* 八套的气质刻意拉开：楷 / 宋 / 黑 / 斜切 / 仿宋 / 圆 / 毛笔 / 等宽。
     每套的 tone 就是它在设置里显示的那一格标签，玩家扫一眼能分辨。 */
  var PACKS = [{
    id: 'kai',
    tone: '楷',
    toneEn: 'Kai',
    name: '文 楷',
    en: 'WenKai',
    zh: '霞鹜文楷',
    zhEn: 'LXGW WenKai',
    latin: 'EB Garamond',
    desc: '笔锋温润，像一封手写的信',
    descEn: 'Soft brush-written Kai, like a handwritten letter'
  }, {
    id: 'song',
    tone: '宋',
    toneEn: 'Song',
    name: '宋 雅',
    en: 'Song',
    zh: '思源宋体',
    zhEn: 'Noto Serif SC',
    latin: 'Cormorant Garamond',
    desc: '横细竖粗，旧书页的端庄',
    descEn: 'High-contrast Song serif, an old book page'
  }, {
    id: 'hei',
    tone: '黑',
    toneEn: 'Sans',
    name: '墨 黑',
    en: 'Ink',
    zh: '思源黑体',
    zhEn: 'Noto Sans SC',
    latin: 'Inter',
    desc: '干净利落，现代排版',
    descEn: 'Clean modern sans, made for screens'
  }, {
    id: 'poster',
    tone: '斜',
    toneEn: 'Oblique',
    name: '海 报',
    en: 'Poster',
    zh: '得意黑',
    zhEn: 'Smiley Sans',
    latin: 'Space Grotesk',
    desc: '斜切标题，锋利的海报感',
    descEn: 'Oblique display face, sharp poster energy'
  }, {
    id: 'fang',
    tone: '仿',
    toneEn: 'Fang',
    name: '旧 稿',
    en: 'Manuscript',
    zh: '朱雀仿宋',
    zhEn: 'Zhuque Fangsong',
    latin: 'Lora',
    desc: '瘦长均匀，像摊开的旧公文',
    descEn: 'Slender Fangsong, an opened case file'
  }, {
    id: 'round',
    tone: '圆',
    toneEn: 'Round',
    name: '圆 光',
    en: 'Round',
    zh: '站酷快乐体',
    zhEn: 'ZCOOL KuaiLe',
    latin: 'Nunito',
    desc: '圆头笔画，轻快的童话',
    descEn: 'Rounded strokes, a lighter fairy tale'
  }, {
    id: 'brush',
    tone: '笔',
    toneEn: 'Brush',
    name: '手 记',
    en: 'Journal',
    zh: '马善政毛笔楷书',
    zhEn: 'Ma Shan Zheng',
    latin: 'Caveat',
    desc: '毛笔飞白，私人笔记',
    descEn: 'Brush strokes, a private journal'
  }, {
    id: 'mono',
    tone: '码',
    toneEn: 'Mono',
    name: '打 字 机',
    en: 'Typewriter',
    zh: '更纱等距黑',
    zhEn: 'Noto Sans Mono CJK',
    latin: 'JetBrains Mono',
    desc: '等宽排布，档案与电文',
    descEn: 'Fixed width, archives and telegrams'
  }];
  var DEFAULT_ID = 'kai';
  var current = '';
  function settings() {
    try {
      if (typeof S !== 'undefined' && S && S.settings) return S.settings;
    } catch (e) {}
    return null;
  }
  function find(id) {
    for (var i = 0; i < PACKS.length; i++) {
      if (PACKS[i].id === id) return PACKS[i];
    }
    return null;
  }
  function pref() {
    var st = settings();
    var v = st && st.fontPack;
    return find(v) ? v : DEFAULT_ID;
  }

  /* ---------------------------------------------------------
     v4.9.2 · 字体预热与原子切换
     ---------------------------------------------------------
     问题：@font-face 是 font-display:swap。字体文件 0.5~1.7MB，
     中文字形解压本身就要几十到几百毫秒。这期间整屏用系统字渲染，
     文件一到，每个字的宽度立刻变 —— 玩家看到的是「整页文字跳一下」，
     在慢设备上还会叠上逐字动画的重排，很像局部闪烁。
      做法：
       · warm()  启动时就把当前方案的文件取下来，不等第一次绘制
       · set()   换方案时先等 fonts.load 落定再改 data-font，
                 拿到之后一次到位，中间不发生「系统字 → 目标字」的替换
       · 最多等 0.9s，超时照常切（加载失败也要能用）
     --------------------------------------------------------- */
  function warm(id) {
    if (!doc.fonts || !doc.fonts.load) return;
    try {
      doc.fonts.load('18px "NG ' + id + '"', '夜莺');
    } catch (e) {}
  }

  /* 真正落到 DOM 上：只改 html[data-font]，字体族由 css/fonts.css 里的
     属性选择器接管。这样即使 JS 只跑了半截，样式也不会停在空字体上。 */
  function apply(id) {
    var p = find(id) || find(DEFAULT_ID);
    var h = doc.documentElement;
    if (!h) return p.id;
    if (h.getAttribute('data-font') !== p.id) h.setAttribute('data-font', p.id);
    current = p.id;
    warm(p.id);
    return p.id;
  }

  /* 换方案：先让字体就位，再改 DOM。已经加载过 / 没有 FontFaceSet
     的环境走同步路径，点击立刻生效。 */
  function set(id) {
    var st = settings();
    var p = find(id);
    if (!p) return false;
    if (st) st.fontPack = id;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    if (p.id === current) {
      apply(id);
      return true;
    }
    if (!doc.fonts || !doc.fonts.load) {
      apply(id);
      return true;
    }
    var settled = false;
    function commit() {
      if (settled) return;
      settled = true;
      apply(id);
    }
    try {
      var pr = doc.fonts.load('18px "NG ' + p.id + '"', '夜莺的灯下，雨落在窗上。');
      if (pr && pr.then) {
        pr.then(commit, commit);
        setTimeout(commit, 900); // 兜底：加载失败 / 卡住也要能用
        return true;
      }
    } catch (e) {}
    commit();
    return true;
  }
  function label(id, opts) {
    var p = find(id) || find(DEFAULT_ID);
    return opts && opts.en ? p.en : p.name;
  }
  function currentId() {
    return current || apply(pref());
  }

  /* 诊断中心用：问浏览器这套字体到底有没有下来。
     document.fonts.check 在不支持 FontFaceSet 的老 WebView 上会抛，
     所以整体包一层，返回 null 表示「问不了」。 */
  function isLoaded(id) {
    var p = find(id);
    if (!p || !doc.fonts || !doc.fonts.check) return null;
    try {
      return doc.fonts.check('16px "NG ' + p.id + '"');
    } catch (e) {
      return null;
    }
  }
  global.NGFonts = {
    PACKS: PACKS,
    DEFAULT_ID: DEFAULT_ID,
    pref: pref,
    set: set,
    apply: apply,
    label: label,
    current: currentId,
    isLoaded: isLoaded
  };

  /* 尽早落一次：index.html 上的 data-font="kai" 只是兜底，
     这里按玩家存档纠正；S 还没初始化时 pref() 自然回落到默认。 */
  apply(pref());
})(window);
