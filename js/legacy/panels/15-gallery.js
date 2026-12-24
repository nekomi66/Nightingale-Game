/* ng-es5 bbd80460f7fe5bff */
/* =========================================================
   夜莺 · 15-gallery.js
   作品导览 · 时间线
   ---------------------------------------------------------
   把全部故事按「主故事 / 记忆 / 档案」摆成一条可读的线。
   数据全部来自运行时已有对象，零新增存储、零网络请求：
     · 每篇的标题 / 副题 / 一句梗概 / 主题色 → window.NIGHTINGALE_STORIES
     · 分组 / 顺序 / BGM 编号              → window.NIGHTINGALE_LIST
   读没读过只做「已读」标记，不藏标题、不剧透（这是目录，不是成就）。
   纯静态 DOM 字符串，不建全屏混合层、不逐帧写 style —— 手机端不闪。
   ========================================================= */

function galleryAccent(cfg) {
  try {
    var th = cfg.themes && cfg.themes[cfg.defaultTheme];
    var c = th && th.colors && th.colors.accent;
    if (c) return c;
    var first = cfg.themes && cfg.themes[Object.keys(cfg.themes)[0]];
    return first && first.colors && first.colors.accent || 'var(--gold)';
  } catch (e) {
    return 'var(--gold)';
  }
}

/* 取某篇的主题名作氛围标识（真实数据：themes[defaultTheme].name）。
   BGM 在引擎里是事件式音效、没有逐故事曲名表，所以不显示编造的曲名，
   只标这一篇的主题与清单里的配乐编号。 */
function galleryStoryCfg(file) {
  var reg = window.NIGHTINGALE_STORIES || {};
  if (reg[file]) return reg[file];
  if (file === './nightingale.config.js' || file === 'nightingale.config.js') return window.NIGHTINGALE_CONFIG || {};
  return {};
}
function galleryThemeName(file) {
  try {
    var cfg = galleryStoryCfg(file);
    if (!cfg) return '';
    var th = cfg.themes && cfg.themes[cfg.defaultTheme];
    return th && th.name || '';
  } catch (e) {
    return '';
  }
}

/* 判定一篇故事是否读过并读取其结局进度：真实读取该槽位存档，零写入 */
function gallerySlotProgress(file) {
  try {
    var cfg = galleryStoryCfg(file);
    var totalEndings = Array.isArray(cfg.memories) ? cfg.memories.length : 0;
    var all = (typeof SAVE_SLOTS !== 'undefined' ? SAVE_SLOTS : []).concat(typeof STORY_SLOTS !== 'undefined' ? STORY_SLOTS : []);
    var key = String(file || '').replace(/^\.\//, '');
    var slot = all.find(function (s) {
      return String(s.storyFile || s.entryFile || '').replace(/^\.\//, '') === key;
    });
    if (!slot) return {
      seen: false,
      endings: 0,
      totalEndings: totalEndings
    };
    var raw = localStorage.getItem('nightingale.save.' + slot.id);
    if (!raw) return {
      seen: false,
      endings: 0,
      totalEndings: totalEndings
    };
    var st = JSON.parse(raw);
    var endings = Array.isArray(st && st.seenMemories) ? st.seenMemories.length : 0;
    var rcKeys = st && st.readCount && typeof st.readCount === 'object' ? Object.keys(st.readCount).length : 0;
    var nights = st && st.nights || {};
    var hasProgress = endings > 0 || rcKeys > 0 || Object.keys(nights).some(function (k) {
      var n = nights[k];
      if (!n) return false;
      var vLen = Array.isArray(n.visited) ? n.visited.length : n.visited ? Object.keys(n.visited).length : 0;
      var hLen = Array.isArray(n.history) ? n.history.length : 0;
      return vLen > 1 || hLen > 0 || Array.isArray(n.clues) && n.clues.length > 0;
    });
    return {
      seen: hasProgress,
      endings: endings,
      totalEndings: totalEndings
    };
  } catch (e) {
    return {
      seen: false,
      endings: 0,
      totalEndings: 0
    };
  }
}
function gallerySeen(file) {
  return gallerySlotProgress(file).seen;
}
function galleryEntry(file, name, tagline, order, index) {
  var cfg = galleryStoryCfg(file);
  var meta = cfg.meta || {};
  var sub = meta.subtitle || meta.hint || tagline || '';
  var accent = galleryAccent(cfg);
  var prog = gallerySlotProgress(file);
  var seen = prog.seen;
  var themeName = galleryThemeName(file);
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var no = order != null ? String(order).padStart(2, '0') : String(index + 1).padStart(2, '0');
  var endBadge = prog.totalEndings ? "<span class=\"gal-seen\" style=\"opacity:".concat(prog.endings ? '.92' : '.55', "\">").concat(prog.endings, "/").concat(prog.totalEndings, " ").concat(isEn ? 'END' : '结局', "</span>") : '';
  return "\n    <div class=\"gal-node".concat(seen ? ' is-seen' : '', "\" style=\"--i:").concat(Math.min(index, 12), ";--gal-accent:").concat(accent, "\">\n      <span class=\"gal-dot\" aria-hidden=\"true\"></span>\n      <div class=\"gal-card ng-card\" data-ngat-jump=\"").concat(file, "\" role=\"button\" tabindex=\"0\" title=\"").concat(isEn ? 'Open story' : '点击进入此故事', "\">\n        <div class=\"gal-top\">\n          <span class=\"gal-no\">").concat(no, "</span>\n          <span class=\"gal-name\">").concat(name || meta.title || '未 命 名', "</span>\n          ").concat(seen ? "<span class=\"gal-seen\">".concat(isEn ? 'READ' : '读 过', "</span>") : '', "\n          ").concat(endBadge, "\n        </div>\n        ").concat(tagline ? "<span class=\"gal-tag\">".concat(tagline, "</span>") : '', "\n        ").concat(sub ? "<p class=\"gal-sub\">".concat(sub, "</p>") : '', "\n        ").concat(themeName ? "<span class=\"gal-bgm\">".concat(ICON('palette', {
    size: 12
  })).concat(isEn ? 'Theme · ' : '主 题 · ').concat(themeName, "</span>") : '', "\n      </div>\n    </div>");
}
function galleryGroup(title, note, items, startIndex) {
  if (!items.length) return '';
  var body = items.map(function (it, i) {
    return galleryEntry(it.file, it.name, it.tagline, it.order, startIndex + i);
  }).join('');
  return "\n    <section class=\"gal-group\">\n      <div class=\"gal-group-head\">\n        <h3>".concat(title, "</h3>\n        <span>").concat(note, "</span>\n      </div>\n      <div class=\"gal-line\">").concat(body, "</div>\n    </section>");
}
function galleryHTML() {
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var list = null;
  try {
    list = window.NIGHTINGALE_LIST || null;
  } catch (e) {}
  var reg = window.NIGHTINGALE_STORIES || {};

  /* 主故事：恒为首项，不在清单里 */
  var mainCfg = galleryStoryCfg('./nightingale.config.js');
  var mainMeta = mainCfg.meta || {};
  var main = [{
    file: './nightingale.config.js',
    name: isEn ? 'Nightingale' : mainMeta.title || '夜莺',
    tagline: mainMeta.tagline || '',
    order: 0
  }];
  var mem = ((list && list.groups && list.groups.memory || {}).files || []).map(function (f) {
    return {
      file: f.path || f.file,
      name: isEn && f.nameEn ? f.nameEn : f.name,
      tagline: (reg[f.path || f.file] || {}).meta && reg[f.path || f.file].meta.tagline,
      order: f.order
    };
  });
  var arc = ((list && list.groups && list.groups.archive || {}).files || []).map(function (f) {
    return {
      file: f.path || f.file,
      name: isEn && f.nameEn ? f.nameEn : f.name,
      tagline: (reg[f.path || f.file] || {}).meta && reg[f.path || f.file].meta.tagline,
      order: f.order
    };
  });
  var total = main.length + mem.length + arc.length;
  if (total <= 1 && !mem.length && !arc.length) {
    return "\n  <div class=\"panel gallery-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('route', {
      size: 16
    })).concat(isEn ? 'WORKS' : '作 品 导 览', "</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <div class=\"ng-empty\"><b>").concat(isEn ? 'No stories yet' : '暂 时 没 有 故 事', "</b><span>").concat(isEn ? 'The story index is still loading' : '故 事 清 单 还 没 加 载 完', "</span></div>\n    </div>\n  </div>");
  }
  var seenN = [main, mem, arc].reduce(function (n, g) {
    return n + g.filter(function (it) {
      return gallerySeen(it.file);
    }).length;
  }, 0);
  return "\n  <div class=\"panel gallery-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('route', {
    size: 16
  })).concat(isEn ? 'WORKS' : '作 品 导 览', "</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n\n      <p class=\"panel-tip gal-intro\">").concat(isEn ? '<b>' + total + '</b> works · <b>' + seenN + '</b> read · from the first day to the seventh night' : '一 共 <b>' + total + '</b> 篇 · 读 过 <b>' + seenN + '</b> 篇 · 从 最 早 的 一 天 排 到 第 七 夜', "</p>\n\n      ").concat(galleryGroup(isEn ? 'MAIN STORY' : '主 故 事', isEn ? 'Nightingale · the seventh night' : '夜莺 · 第七夜', main, 0), "\n      ").concat(galleryGroup(isEn ? 'MEMORIES' : '记 忆', isEn ? 'Those days' : '那 些 日 子', mem, main.length), "\n      ").concat(galleryGroup(isEn ? 'ARCHIVE' : '档 案', isEn ? 'Nights elsewhere' : '别 处 的 夜', arc, main.length + mem.length), "\n\n      <p class=\"panel-tip gal-foot\">").concat(isEn ? 'Each colour comes from that story\'s own theme; the subtitle is its one line.' : '颜 色 取 自 各 篇 的 主 题 · 每 篇 的 副 题 就 是 它 的 那 一 句', "</p>\n      <p class=\"panel-tip gal-zero\">").concat(isEn ? 'When the signal dies, undelivered letters drift into Night Zero<button type="button" class="gal-zero-dot" data-act="open-dino" aria-label="Night Zero: The Full Stop" title="Night Zero · The Full Stop">.</button>' : '断 网 时 ， 没 送 到 的 信 会 落 进 第 零 夜<button type="button" class="gal-zero-dot" data-act="open-dino" aria-label="第零夜 · 句号" title="第零夜 · 句号">。</button>', "</p>\n    </div>\n  </div>");
}
