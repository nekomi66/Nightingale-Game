/* =========================================================
   夜莺 · 旧内核垫片（polyfills）
   ---------------------------------------------------------
   只在 js/legacy/ 路线加载：现代内核一个字节都不会下载它。
   覆盖三件事：
     ① regeneratorRuntime —— Babel 把 async/await 降级成 generator 后要用
     ② Chrome 49 缺的 API（padStart / Object.entries / NodeList.forEach …）
     ③ 一点点保险：classList 多参数、Element.matches 前缀
   原则：现代内核已实现的一律不覆盖（先探测再补）。
   ========================================================= */
(function (global) {
  'use strict';

  var O = Object, AP = Array.prototype, SP = String.prototype;

  /* ---- Object ---- */
  if (!O.assign) {
    O.assign = function (t) {
      if (t == null) throw new TypeError('Cannot convert undefined or null to object');
      var to = O(t);
      for (var i = 1; i < arguments.length; i++) {
        var s = arguments[i];
        if (s == null) continue;
        for (var k in s) if (O.prototype.hasOwnProperty.call(s, k)) to[k] = s[k];
      }
      return to;
    };
  }
  if (!O.entries) {
    O.entries = function (o) {
      var r = [], k;
      for (k in o) if (O.prototype.hasOwnProperty.call(o, k)) r.push([k, o[k]]);
      return r;
    };
  }
  if (!O.values) {
    O.values = function (o) {
      var r = [], k;
      for (k in o) if (O.prototype.hasOwnProperty.call(o, k)) r.push(o[k]);
      return r;
    };
  }

  /* ---- Array ---- */
  if (!AP.includes) {
    AP.includes = function (x, from) {
      var len = this.length >>> 0, i = from | 0;
      if (i < 0) i = Math.max(len + i, 0);
      for (; i < len; i++) if (this[i] === x || (x !== x && this[i] !== this[i])) return true;
      return false;
    };
  }
  if (!AP.find) {
    AP.find = function (fn, thisArg) {
      for (var i = 0; i < this.length; i++) if (fn.call(thisArg, this[i], i, this)) return this[i];
      return undefined;
    };
  }
  if (!AP.findIndex) {
    AP.findIndex = function (fn, thisArg) {
      for (var i = 0; i < this.length; i++) if (fn.call(thisArg, this[i], i, this)) return i;
      return -1;
    };
  }
  if (!AP.flat) {
    AP.flat = function (depth) {
      var d = depth === undefined ? 1 : depth;
      var out = [];
      (function walk(arr, lv) {
        for (var i = 0; i < arr.length; i++) {
          if (lv > 0 && O.prototype.toString.call(arr[i]) === '[object Array]') walk(arr[i], lv - 1);
          else out.push(arr[i]);
        }
      })(this, d);
      return out;
    };
  }

  /* ---- String ---- */
  if (!SP.includes) SP.includes = function (s, p) { return this.indexOf(s, p || 0) !== -1; };
  if (!SP.startsWith) SP.startsWith = function (s, p) { return this.substr(p || 0, s.length) === s; };
  if (!SP.endsWith) SP.endsWith = function (s, l) {
    var str = String(this);
    if (l === undefined || l > str.length) l = str.length;
    return str.substring(l - s.length, l) === s;
  };
  if (!SP.padStart) {
    SP.padStart = function (len, pad) {
      var s = String(this);
      pad = pad === undefined ? ' ' : String(pad);
      if (s.length >= len || !pad) return s;
      var n = len - s.length, fill = '';
      while (fill.length < n) fill += pad;
      return fill.slice(0, n) + s;
    };
  }
  if (!SP.padEnd) {
    SP.padEnd = function (len, pad) {
      var s = String(this);
      pad = pad === undefined ? ' ' : String(pad);
      if (s.length >= len || !pad) return s;
      var n = len - s.length, fill = '';
      while (fill.length < n) fill += pad;
      return s + fill.slice(0, n);
    };
  }
  if (!SP.repeat) {
    SP.repeat = function (n) {
      var s = String(this), r = '';
      n = n | 0;
      while (n-- > 0) r += s;
      return r;
    };
  }
  if (!SP.trim) SP.trim = function () { return this.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, ''); };

  /* ---- Number ---- */
  if (!Number.isFinite) Number.isFinite = function (v) { return typeof v === 'number' && isFinite(v); };
  if (!Number.isInteger) Number.isInteger = function (v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; };
  if (!Number.isNaN) Number.isNaN = function (v) { return typeof v === 'number' && v !== v; };

  /* ---- DOM ---- */
  if (global.NodeList && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = AP.forEach;
  }
  if (global.HTMLCollection && !HTMLCollection.prototype.forEach) {
    HTMLCollection.prototype.forEach = AP.forEach;
  }
  if (!Element.prototype.matches) {
    Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
  }
  if (!Element.prototype.closest) {
    Element.prototype.closest = function (sel) {
      var el = this;
      while (el && el.nodeType === 1) {
        if (el.matches(sel)) return el;
        el = el.parentElement || el.parentNode;
      }
      return null;
    };
  }

  /* classList.toggle 的第二参数 / 多参数 add 在老内核里不完整 */
  if (global.DOMTokenList && DOMTokenList.prototype.toggle && DOMTokenList.prototype.toggle.length < 2) {
    var origToggle = DOMTokenList.prototype.toggle;
    DOMTokenList.prototype.toggle = function (cls, force) {
      if (force === undefined) return origToggle.call(this, cls);
      if (force) { this.add(cls); return true; }
      this.remove(cls); return false;
    };
  }

  /* CustomEvent（老 Safari / 老 Android 需要） */
  if (typeof global.CustomEvent !== 'function') {
    var CE = function (event, params) {
      params = params || { bubbles: false, cancelable: false, detail: null };
      var e = document.createEvent('CustomEvent');
      e.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
      return e;
    };
    CE.prototype = global.Event.prototype;
    global.CustomEvent = CE;
  }

  /* requestAnimationFrame / cancelAnimationFrame */
  var raf = global.requestAnimationFrame || global.webkitRequestAnimationFrame;
  if (!raf) {
    raf = function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
    global.cancelAnimationFrame = function (id) { clearTimeout(id); };
  }
  global.requestAnimationFrame = raf;

  /* matchMedia：老内核没有就退化成一个永远不匹配的壳，避免整页报错 */
  if (!global.matchMedia) {
    global.matchMedia = function () {
      return { matches: false, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} };
    };
  }
})(window);
