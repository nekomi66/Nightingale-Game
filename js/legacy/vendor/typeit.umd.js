/* ng-es5 b06f4fe0ff06a31c */
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _classPrivateFieldInitSpec(e, t, a) { _checkPrivateRedeclaration(e, t), t.set(e, a); }
function _classPrivateMethodInitSpec(e, a) { _checkPrivateRedeclaration(e, a), a.add(e); }
function _checkPrivateRedeclaration(e, t) { if (t.has(e)) throw new TypeError("Cannot initialize the same private elements twice on an object"); }
function _classPrivateGetter(s, r, a) { return a(_assertClassBrand(s, r)); }
function _classPrivateFieldGet(s, a) { return s.get(_assertClassBrand(s, a)); }
function _assertClassBrand(e, t, n) { if ("function" == typeof e ? e === t : e.has(t)) return arguments.length < 3 ? t : n; throw new TypeError("Private element is not present on this object"); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t || !t) return t; var r; if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) { var i = r.call(t, e || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === e ? String : Number)(t); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var n = 0, F = function F() {}; return { s: F, n: function (_n2) { function n() { return _n2.apply(this, arguments); } n.toString = function () { return _n2.toString(); }; return n; }(function () { return n >= r.length ? { done: !0 } : { done: !1, value: r[n++] }; }), e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
// TypeIt by Alex MacArthur - https://typeitjs.com
!function (e, t) {
  "object" == typeof exports && "undefined" != typeof module ? module.exports = t() : "function" == typeof define && define.amd ? define(t) : (e = "undefined" != typeof globalThis ? globalThis : e || self).TypeIt = t();
}(this, function () {
  "use strict";

  var _Class_brand, _e3;
  var e = function e(_e) {
      return Array.isArray(_e);
    },
    t = function t(_t) {
      return e(_t) ? _t : [_t];
    };
  var s = "data-typeit-id",
    i = "ti-cursor",
    r = {
      started: !1,
      completed: !1,
      frozen: !1,
      destroyed: !1
    },
    n = {
      breakLines: !0,
      cursor: {
        autoPause: !0,
        autoPauseDelay: 500,
        animation: {
          frames: [0, 0, 1].map(function (e) {
            return {
              opacity: e
            };
          }),
          options: {
            iterations: 1 / 0,
            easing: "steps(2, start)",
            fill: "forwards"
          }
        }
      },
      cursorChar: "|",
      cursorSpeed: 1e3,
      deleteSpeed: null,
      html: !0,
      lifeLike: !0,
      loop: !1,
      loopDelay: 750,
      nextStringDelay: 750,
      speed: 100,
      startDelay: 250,
      startDelete: !1,
      strings: [],
      waitUntilVisible: !1,
      beforeString: function beforeString() {},
      afterString: function afterString() {},
      beforeStep: function beforeStep() {},
      afterStep: function afterStep() {},
      afterComplete: function afterComplete() {}
    },
    o = "[".concat(s, "]:before {content: '.'; display: inline-block; width: 0; visibility: hidden;}"),
    a = function a(e) {
      return document.createElement(e);
    },
    u = function u(e) {
      return document.createTextNode(e);
    },
    l = function l(e) {
      var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : "";
      var s = a("style");
      s.id = t, s.appendChild(u(e)), document.head.appendChild(s);
    },
    h = function h(t) {
      return e(t) || (t = [t / 2, t / 2]), t;
    },
    d = function d(e, t) {
      return Math.abs(Math.random() * (e + t - (e - t)) + (e - t));
    };
  var p = function p(e) {
    return e / 2;
  };
  var c = function c(e) {
    return Array.from(e);
  };
  var _f = function f(e) {
    return _toConsumableArray(e.childNodes).forEach(function (e) {
      if (e.nodeValue) return _toConsumableArray(e.nodeValue).forEach(function (t) {
        e.parentNode.insertBefore(u(t), e);
      }), void e.remove();
      _f(e);
    }), e;
  };
  var m = function m(e) {
    var t = document.implementation.createHTMLDocument();
    return t.body.innerHTML = e, _f(t.body);
  };
  function y(e) {
    var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !1;
    var s = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : !1;
    var r,
      n = e.querySelector(".".concat(i)),
      o = document.createTreeWalker(e, NodeFilter.SHOW_ALL, {
        acceptNode: function acceptNode(e) {
          var _e$classList2;
          if (n && s) {
            var _e$classList;
            if ((_e$classList = e.classList) !== null && _e$classList !== void 0 && _e$classList.contains(i)) return NodeFilter.FILTER_ACCEPT;
            if (n.contains(e)) return NodeFilter.FILTER_REJECT;
          }
          return (_e$classList2 = e.classList) !== null && _e$classList2 !== void 0 && _e$classList2.contains(i) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      }),
      a = [];
    for (; r = o.nextNode();) r.originalParent || (r.originalParent = r.parentNode), a.push(r);
    return t ? a.reverse() : a;
  }
  function g(e) {
    var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !0;
    return t ? y(m(e)) : c(e).map(u);
  }
  var b = function b(_ref) {
      var e = _ref.index,
        t = _ref.newIndex,
        s = _ref.queueItems,
        i = _ref.cleanUp;
      for (var _r = e + 1; _r < t + 1; _r++) i(s[_r][0]);
    },
    P = function P(e) {
      return Number.isInteger(e);
    },
    C = function C(_ref2) {
      var e = _ref2.queueItems,
        t = _ref2.selector,
        s = _ref2.cursorPosition,
        i = _ref2.to;
      if (P(t)) return -1 * t;
      var r = new RegExp("END", "i").test(i),
        n = t ? _toConsumableArray(e).reverse().findIndex(function (_ref3) {
          var e = _ref3.char;
          var s = e.parentElement,
            i = s.matches(t);
          return !(!r || !i) || i && s.firstChild.isSameNode(e);
        }) : -1;
      return n < 0 && (n = r ? 0 : e.length - 1), n - s + (r ? 0 : 1);
    },
    I = function I(e, t) {
      return new Array(t).fill(e);
    };
  var v = function v(e) {
      return new Promise(function (t) {
        requestAnimationFrame(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
          var _t2;
          return _regenerator().w(function (_context) {
            while (1) switch (_context.n) {
              case 0:
                _t2 = t;
                _context.n = 1;
                return e();
              case 1:
                _t2(_context.v);
              case 2:
                return _context.a(2);
            }
          }, _callee);
        })));
      });
    },
    w = function w(e) {
      return e === null || e === void 0 ? void 0 : e.getAnimations().find(function (t) {
        return t.id === e.dataset.tiAnimationId;
      });
    },
    T = function T(_ref5) {
      var e = _ref5.cursor,
        t = _ref5.frames,
        s = _ref5.options;
      var i = e.animate(t, s);
      return i.pause(), i.id = e.dataset.tiAnimationId, v(function () {
        v(function () {
          i.play();
        });
      }), i;
    },
    q = function q(e) {
      var _e$func;
      return (_e$func = e.func) === null || _e$func === void 0 ? void 0 : _e$func.call(null);
    },
    S = /*#__PURE__*/function () {
      var _ref7 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(_ref6) {
        var e, t, s, i, r, n, o, a, u, l, h, d, p;
        return _regenerator().w(function (_context4) {
          while (1) switch (_context4.n) {
            case 0:
              e = _ref6.index, t = _ref6.queueItems, s = _ref6.wait, i = _ref6.cursor, r = _ref6.cursorOptions;
              n = t[e][1], o = [], a = e, u = n, l = function l() {
                return u && !u.delay;
              }, h = n.shouldPauseCursor() && r.autoPause;
              for (; l();) o.push(u), l() && a++, u = t[a] ? t[a][1] : null;
              if (!o.length) {
                _context4.n = 2;
                break;
              }
              _context4.n = 1;
              return v(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
                var _iterator, _step, _e2, _t3;
                return _regenerator().w(function (_context2) {
                  while (1) switch (_context2.p = _context2.n) {
                    case 0:
                      _iterator = _createForOfIteratorHelper(o);
                      _context2.p = 1;
                      _iterator.s();
                    case 2:
                      if ((_step = _iterator.n()).done) {
                        _context2.n = 4;
                        break;
                      }
                      _e2 = _step.value;
                      _context2.n = 3;
                      return q(_e2);
                    case 3:
                      _context2.n = 2;
                      break;
                    case 4:
                      _context2.n = 6;
                      break;
                    case 5:
                      _context2.p = 5;
                      _t3 = _context2.v;
                      _iterator.e(_t3);
                    case 6:
                      _context2.p = 6;
                      _iterator.f();
                      return _context2.f(6);
                    case 7:
                      return _context2.a(2);
                  }
                }, _callee2, null, [[1, 5, 6, 7]]);
              })));
            case 1:
              return _context4.a(2, a - 1);
            case 2:
              p = w(i);
              p && (d = _objectSpread(_objectSpread({}, p.effect.getComputedTiming()), {}, {
                delay: h ? r.autoPauseDelay : 0
              }));
              _context4.n = 3;
              return s(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
                return _regenerator().w(function (_context3) {
                  while (1) switch (_context3.n) {
                    case 0:
                      p && h && p.cancel();
                      _context3.n = 1;
                      return v(function () {
                        q(n);
                      });
                    case 1:
                      return _context3.a(2);
                  }
                }, _callee3);
              })), n.delay);
            case 3:
              _context4.n = 4;
              return function (_ref0) {
                var e = _ref0.cursor,
                  t = _ref0.options,
                  s = _ref0.cursorOptions;
                if (!e || !s) return;
                var i,
                  r = w(e);
                r && (t.delay = r.effect.getComputedTiming().delay, i = r.currentTime, r.cancel());
                var n = T({
                  cursor: e,
                  frames: s.animation.frames,
                  options: t
                });
                return i && (n.currentTime = i), n;
              }({
                cursor: i,
                options: d,
                cursorOptions: r
              });
            case 4:
              return _context4.a(2, e);
          }
        }, _callee4);
      }));
      return function S(_x) {
        return _ref7.apply(this, arguments);
      };
    }();
  var E = function E(e) {
    return "value" in e;
  };
  var N = function N(e) {
      return "function" == typeof e ? e() : e;
    },
    A = function A(e) {
      var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : document;
      var s = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : !1;
      return t["querySelector" + (s ? "All" : "")](e);
    };
  var L = function L(e, t) {
    return Object.assign({}, e, t);
  };
  var x = {
    "font-family": "",
    "font-weight": "",
    "font-size": "",
    "font-style": "",
    "line-height": "",
    color: "",
    transform: "translateX(-.125em)"
  };
  return _Class_brand = /*#__PURE__*/new WeakSet(), _e3 = /*#__PURE__*/new WeakMap(), /*#__PURE__*/function () {
    function _class(_e4) {
      var _this5 = this;
      var _s2 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
      _classCallCheck(this, _class);
      _classPrivateMethodInitSpec(this, _Class_brand);
      _defineProperty(this, "element", void 0);
      _defineProperty(this, "timeouts", void 0);
      _defineProperty(this, "cursorPosition", void 0);
      _defineProperty(this, "predictedCursorPosition", void 0);
      _defineProperty(this, "statuses", {
        started: !1,
        completed: !1,
        frozen: !1,
        destroyed: !1,
        firing: !1
      });
      _defineProperty(this, "opts", void 0);
      _defineProperty(this, "id", void 0);
      _defineProperty(this, "queue", void 0);
      _defineProperty(this, "cursor", void 0);
      _defineProperty(this, "flushCallback", null);
      _defineProperty(this, "unfreeze", function () {});
      _defineProperty(this, "is", function (e) {
        return this.statuses[e];
      });
      _classPrivateFieldInitSpec(this, _e3, function (e) {
        var _e$cursor;
        _this5.opts.cursor = function (e) {
          if ("object" == typeof e) {
            var _e$animation, _e$animation2, _e$autoPause;
            var _t5 = {},
              _n$cursor$animation = n.cursor.animation,
              _s3 = _n$cursor$animation.frames,
              _i3 = _n$cursor$animation.options;
            return _t5.animation = e.animation || {}, _t5.animation.frames = ((_e$animation = e.animation) === null || _e$animation === void 0 ? void 0 : _e$animation.frames) || _s3, _t5.animation.options = L(_i3, ((_e$animation2 = e.animation) === null || _e$animation2 === void 0 ? void 0 : _e$animation2.options) || {}), _t5.autoPause = (_e$autoPause = e.autoPause) !== null && _e$autoPause !== void 0 ? _e$autoPause : n.cursor.autoPause, _t5.autoPauseDelay = e.autoPauseDelay || n.cursor.autoPauseDelay, _t5;
          }
          return !0 === e ? n.cursor : e;
        }((_e$cursor = e.cursor) !== null && _e$cursor !== void 0 ? _e$cursor : n.cursor), _this5.opts.strings = _assertClassBrand(_Class_brand, _this5, _w).call(_this5, t(_this5.opts.strings)), _this5.opts = L(_this5.opts, {
          html: !_classPrivateGetter(_Class_brand, _this5, _get_T) && _this5.opts.html,
          nextStringDelay: h(_this5.opts.nextStringDelay),
          loopDelay: h(_this5.opts.loopDelay)
        });
      });
      var _i2;
      this.opts = L(n, _s2), this.element = "string" == typeof (_i2 = _e4) ? A(_i2) : _i2, this.timeouts = [], this.cursorPosition = 0, this.unfreeze = function () {}, this.predictedCursorPosition = null, this.statuses = L({}, r), this.id = Math.random().toString().substring(2, 9), this.queue = function (e) {
        var s = function s(e) {
            return t(e).forEach(function (e) {
              var _e$char;
              return o.set(Symbol((_e$char = e.char) === null || _e$char === void 0 ? void 0 : _e$char.innerText), i(_objectSpread({}, e)));
            }), this;
          },
          i = function i(e) {
            return e.shouldPauseCursor = function () {
              return Boolean(this.typeable || this.cursorable || this.deletable);
            }, e;
          },
          r = function r() {
            return o;
          },
          n = function n() {
            return Array.from(o.values());
          },
          o = new Map();
        return s(e), {
          add: s,
          set: function set(e, t) {
            var s = _toConsumableArray(o.keys());
            o.set(s[e], i(t));
          },
          wipe: function wipe() {
            o = new Map(), s(e);
          },
          done: function done(e) {
            var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !1;
            return t ? o.delete(e) : o.get(e).done = !0;
          },
          reset: function reset() {
            o.forEach(function (e) {
              return delete e.done;
            });
          },
          destroy: function destroy(e) {
            return o.delete(e);
          },
          getItems: function getItems() {
            var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !1;
            return e ? n() : n().filter(function (e) {
              return !e.done;
            });
          },
          getQueue: r,
          getTypeable: function getTypeable() {
            return n().filter(function (e) {
              return e.typeable;
            });
          },
          getPendingQueueItems: function getPendingQueueItems() {
            var e = [];
            var _iterator2 = _createForOfIteratorHelper(r()),
              _step2;
            try {
              for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
                var _step2$value = _slicedToArray(_step2.value, 2),
                  _t6 = _step2$value[1];
                _t6.done || e.push(_t6);
              }
            } catch (err) {
              _iterator2.e(err);
            } finally {
              _iterator2.f();
            }
            return e;
          }
        };
      }([{
        delay: this.opts.startDelay
      }]), _classPrivateFieldGet(_e3, this).call(this, _s2), this.cursor = _assertClassBrand(_Class_brand, this, _t4).call(this), this.element.dataset.typeitId = this.id, l(o), this.opts.strings.length && _assertClassBrand(_Class_brand, this, _s).call(this);
    }
    return _createClass(_class, [{
      key: "go",
      value: function go() {
        return this.statuses.started ? this : (_assertClassBrand(_Class_brand, this, _i).call(this), this.opts.waitUntilVisible ? (e = this.element, t = _assertClassBrand(_Class_brand, this, _r2).bind(this), new IntersectionObserver(function (s, i) {
          s.forEach(function (s) {
            s.isIntersecting && (t(), i.unobserve(e));
          });
        }, {
          threshold: 1
        }).observe(e), this) : (_assertClassBrand(_Class_brand, this, _r2).call(this), this));
        var e, t;
      }
    }, {
      key: "destroy",
      value: function destroy() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !0;
        this.timeouts = (this.timeouts.forEach(clearTimeout), []), N(e) && this.cursor && _assertClassBrand(_Class_brand, this, _n).call(this, this.cursor), this.statuses.destroyed = !0;
      }
    }, {
      key: "reset",
      value: function reset(e) {
        !this.is("destroyed") && this.destroy(), e ? (this.queue.wipe(), e(this)) : this.queue.reset(), this.cursorPosition = 0;
        for (var _t7 in this.statuses) this.statuses[_t7] = !1;
        return this.element[_assertClassBrand(_Class_brand, this, _o).call(this) ? "value" : "innerHTML"] = "", this;
      }
    }, {
      key: "type",
      value: function type(e) {
        var _this6 = this;
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        e = N(e);
        var s = t.instant,
          i = _assertClassBrand(_Class_brand, this, _a).call(this, t),
          r = g(e, this.opts.html).map(function (e) {
            return {
              func: function func() {
                return _assertClassBrand(_Class_brand, _this6, _u).call(_this6, e);
              },
              char: e,
              delay: s || (t = e, /<(.+)>(.*?)<\/(.+)>/.test(t.outerHTML)) ? 0 : _assertClassBrand(_Class_brand, _this6, _l).call(_this6),
              typeable: e.nodeType === Node.TEXT_NODE
            };
            var t;
          }),
          n = [i[0], {
            func: function () {
              var _func = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5() {
                return _regenerator().w(function (_context5) {
                  while (1) switch (_context5.n) {
                    case 0:
                      _context5.n = 1;
                      return _this6.opts.beforeString(e, _this6);
                    case 1:
                      return _context5.a(2, _context5.v);
                  }
                }, _callee5);
              }));
              function func() {
                return _func.apply(this, arguments);
              }
              return func;
            }()
          }].concat(_toConsumableArray(r), [{
            func: function () {
              var _func2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6() {
                return _regenerator().w(function (_context6) {
                  while (1) switch (_context6.n) {
                    case 0:
                      _context6.n = 1;
                      return _this6.opts.afterString(e, _this6);
                    case 1:
                      return _context6.a(2, _context6.v);
                  }
                }, _callee6);
              }));
              function func() {
                return _func2.apply(this, arguments);
              }
              return func;
            }()
          }, i[1]]);
        return _assertClassBrand(_Class_brand, this, _h).call(this, n, t);
      }
    }, {
      key: "break",
      value: function _break() {
        var _this7 = this;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
        return _assertClassBrand(_Class_brand, this, _h).call(this, {
          func: function func() {
            return _assertClassBrand(_Class_brand, _this7, _u).call(_this7, a("BR"));
          },
          typeable: !0
        }, e);
      }
    }, {
      key: "move",
      value: function move(e) {
        var _this8 = this;
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        e = N(e);
        var s = _assertClassBrand(_Class_brand, this, _a).call(this, t),
          i = t.instant,
          r = t.to,
          n = C({
            queueItems: this.queue.getTypeable(),
            selector: null === e ? "" : e,
            to: r,
            cursorPosition: _classPrivateGetter(_Class_brand, this, _get_d)
          }),
          o = n < 0 ? -1 : 1;
        return this.predictedCursorPosition = _classPrivateGetter(_Class_brand, this, _get_d) + n, _assertClassBrand(_Class_brand, this, _h).call(this, [s[0]].concat(_toConsumableArray(I({
          func: function func() {
            return _assertClassBrand(_Class_brand, _this8, _p).call(_this8, o);
          },
          delay: i ? 0 : _assertClassBrand(_Class_brand, this, _l).call(this),
          cursorable: !0
        }, Math.abs(n))), [s[1]]), t);
      }
    }, {
      key: "exec",
      value: function exec(e) {
        var _this9 = this;
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        var s = _assertClassBrand(_Class_brand, this, _a).call(this, t);
        return _assertClassBrand(_Class_brand, this, _h).call(this, [s[0], {
          func: function func() {
            return e(_this9);
          }
        }, s[1]], t);
      }
    }, {
      key: "options",
      value: function options(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        return e = N(e), _assertClassBrand(_Class_brand, this, _c).call(this, e), _assertClassBrand(_Class_brand, this, _h).call(this, {}, t);
      }
    }, {
      key: "pause",
      value: function pause(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        return _assertClassBrand(_Class_brand, this, _h).call(this, {
          delay: N(e)
        }, t);
      }
    }, {
      key: "delete",
      value: function _delete() {
        var _this0 = this;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
        e = N(e);
        var s = _assertClassBrand(_Class_brand, this, _a).call(this, t),
          i = e,
          r = t.instant,
          n = t.to,
          o = this.queue.getTypeable(),
          a = function () {
            return null === i ? o.length : P(i) ? i : C({
              queueItems: o,
              selector: i,
              cursorPosition: _classPrivateGetter(_Class_brand, _this0, _get_d),
              to: n
            });
          }();
        return _assertClassBrand(_Class_brand, this, _h).call(this, [s[0]].concat(_toConsumableArray(I({
          func: _assertClassBrand(_Class_brand, this, _f2).bind(this),
          delay: r ? 0 : _assertClassBrand(_Class_brand, this, _l).call(this, 1),
          deletable: !0
        }, a)), [s[1]]), t);
      }
    }, {
      key: "freeze",
      value: function freeze() {
        this.statuses.frozen = !0;
      }
    }, {
      key: "flush",
      value: function flush() {
        var _this1 = this;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;
        return this.flushCallback = e || this.flushCallback, this.statuses.firing || (_assertClassBrand(_Class_brand, this, _i).call(this), _assertClassBrand(_Class_brand, this, _r2).call(this, !1).then(function () {
          if (_this1.queue.getPendingQueueItems().length > 0) return _this1.flush();
          _this1.flushCallback(), _this1.flushCallback = null;
        })), this;
      }
    }, {
      key: "getQueue",
      value: function getQueue() {
        return this.queue;
      }
    }, {
      key: "getOptions",
      value: function getOptions() {
        return this.opts;
      }
    }, {
      key: "updateOptions",
      value: function updateOptions(e) {
        return _assertClassBrand(_Class_brand, this, _c).call(this, e);
      }
    }, {
      key: "getElement",
      value: function getElement() {
        return this.element;
      }
    }, {
      key: "empty",
      value: function empty() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
        return _assertClassBrand(_Class_brand, this, _h).call(this, {
          func: _assertClassBrand(_Class_brand, this, _m).bind(this)
        }, e);
      }
    }]);
  }();
  function _m() {
    return _m2.apply(this, arguments);
  }
  function _m2() {
    _m2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7() {
      return _regenerator().w(function (_context7) {
        while (1) switch (_context7.n) {
          case 0:
            _assertClassBrand(_Class_brand, this, _o).call(this) ? this.element.value = "" : _classPrivateGetter(_Class_brand, this, _get_y).forEach(_assertClassBrand(_Class_brand, this, _n).bind(this));
          case 1:
            return _context7.a(2);
        }
      }, _callee7, this);
    }));
    return _m2.apply(this, arguments);
  }
  function _r2() {
    return _r3.apply(this, arguments);
  }
  function _r3() {
    _r3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee9() {
      var _this12 = this;
      var e,
        t,
        _s4,
        _e5,
        _s4$_e,
        _i5,
        _r5,
        _i6,
        _i7,
        _args9 = arguments,
        _t9;
      return _regenerator().w(function (_context9) {
        while (1) switch (_context9.p = _context9.n) {
          case 0:
            e = _args9.length > 0 && _args9[0] !== undefined ? _args9[0] : !0;
            this.statuses.started = !0, this.statuses.firing = !0;
            t = function (_t8) {
              function t(_x7) {
                return _t8.apply(this, arguments);
              }
              t.toString = function () {
                return _t8.toString();
              };
              return t;
            }(function (t) {
              _this12.queue.done(t, !e);
            });
            _context9.p = 1;
            _s4 = _toConsumableArray(this.queue.getQueue());
            _e5 = 0;
          case 2:
            if (!(_e5 < _s4.length)) {
              _context9.n = 6;
              break;
            }
            _s4$_e = _slicedToArray(_s4[_e5], 2), _i5 = _s4$_e[0], _r5 = _s4$_e[1];
            if (_r5.done) {
              _context9.n = 5;
              break;
            }
            if (!(!_r5.deletable || _r5.deletable && _classPrivateGetter(_Class_brand, this, _get_y).length)) {
              _context9.n = 4;
              break;
            }
            _context9.n = 3;
            return _assertClassBrand(_Class_brand, this, _g).call(this, _e5, _s4);
          case 3:
            _i6 = _context9.v;
            b({
              index: _e5,
              newIndex: _i6,
              queueItems: _s4,
              cleanUp: t
            }), _e5 = _i6;
          case 4:
            t(_i5);
          case 5:
            _e5++;
            _context9.n = 2;
            break;
          case 6:
            if (e) {
              _context9.n = 7;
              break;
            }
            return _context9.a(2, (this.statuses.firing = !1, this));
          case 7:
            this.statuses.completed = !0;
            this.statuses.firing = !1;
            _context9.n = 8;
            return this.opts.afterComplete(this);
          case 8:
            if (this.opts.loop) {
              _context9.n = 9;
              break;
            }
            throw "";
          case 9:
            _i7 = this.opts.loopDelay;
            _assertClassBrand(_Class_brand, this, _b).call(this, /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee8() {
              return _regenerator().w(function (_context8) {
                while (1) switch (_context8.n) {
                  case 0:
                    _context8.n = 1;
                    return _assertClassBrand(_Class_brand, _this12, _P).call(_this12, _i7[0]);
                  case 1:
                    _assertClassBrand(_Class_brand, _this12, _r2).call(_this12);
                  case 2:
                    return _context8.a(2);
                }
              }, _callee8);
            })), _i7[1]);
            _context9.n = 11;
            break;
          case 10:
            _context9.p = 10;
            _t9 = _context9.v;
          case 11:
            return _context9.a(2, (this.statuses.firing = !1, this));
        }
      }, _callee9, this, [[1, 10]]);
    }));
    return _r3.apply(this, arguments);
  }
  function _p(_x2) {
    return _p2.apply(this, arguments);
  }
  function _p2() {
    _p2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee0(e) {
      var t, s, r;
      return _regenerator().w(function (_context0) {
        while (1) switch (_context0.n) {
          case 0:
            this.cursorPosition = (t = e, s = this.cursorPosition, r = _classPrivateGetter(_Class_brand, this, _get_y), Math.min(Math.max(s + t, 0), r.length)), function (e, t, s) {
              var r = t[s - 1],
                n = A(".".concat(i), e);
              (e = (r === null || r === void 0 ? void 0 : r.parentNode) || e).insertBefore(n, r || null);
            }(this.element, _classPrivateGetter(_Class_brand, this, _get_y), this.cursorPosition);
          case 1:
            return _context0.a(2);
        }
      }, _callee0, this);
    }));
    return _p2.apply(this, arguments);
  }
  function _P(_x3) {
    return _P2.apply(this, arguments);
  }
  function _P2() {
    _P2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee1(e) {
      var _this13 = this;
      var t, s, _i8, _t0;
      return _regenerator().w(function (_context1) {
        while (1) switch (_context1.n) {
          case 0:
            t = _classPrivateGetter(_Class_brand, this, _get_d);
            _t0 = t;
            if (!_t0) {
              _context1.n = 1;
              break;
            }
            _context1.n = 1;
            return _assertClassBrand(_Class_brand, this, _p).call(this, {
              value: t
            });
          case 1:
            s = _classPrivateGetter(_Class_brand, this, _get_y).map(function (e) {
              return [Symbol(), {
                func: _assertClassBrand(_Class_brand, _this13, _f2).bind(_this13),
                delay: _assertClassBrand(_Class_brand, _this13, _l).call(_this13, 1),
                deletable: !0,
                shouldPauseCursor: function shouldPauseCursor() {
                  return !0;
                }
              }];
            });
            _i8 = 0;
          case 2:
            if (!(_i8 < s.length)) {
              _context1.n = 4;
              break;
            }
            _context1.n = 3;
            return _assertClassBrand(_Class_brand, this, _g).call(this, _i8, s);
          case 3:
            _i8++;
            _context1.n = 2;
            break;
          case 4:
            this.queue.reset(), this.queue.set(0, {
              delay: e
            });
          case 5:
            return _context1.a(2);
        }
      }, _callee1, this);
    }));
    return _P2.apply(this, arguments);
  }
  function _g(e, t) {
    return S({
      index: e,
      queueItems: t,
      wait: _assertClassBrand(_Class_brand, this, _b).bind(this),
      cursor: this.cursor,
      cursorOptions: this.opts.cursor
    });
  }
  function _b(_x4, _x5) {
    return _b2.apply(this, arguments);
  }
  function _b2() {
    _b2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee11(e, t) {
      var _this14 = this;
      var s,
        _args11 = arguments,
        _t1,
        _t10,
        _t11;
      return _regenerator().w(function (_context11) {
        while (1) switch (_context11.n) {
          case 0:
            s = _args11.length > 2 && _args11[2] !== undefined ? _args11[2] : !1;
            _t1 = this.statuses.frozen;
            if (!_t1) {
              _context11.n = 1;
              break;
            }
            _context11.n = 1;
            return new Promise(function (e) {
              _this14.unfreeze = function () {
                _this14.statuses.frozen = !1, e();
              };
            });
          case 1:
            _t10 = s;
            if (_t10) {
              _context11.n = 2;
              break;
            }
            _context11.n = 2;
            return this.opts.beforeStep(this);
          case 2:
            _context11.n = 3;
            return function (e, t, s) {
              return new Promise(function (i) {
                s.push(setTimeout(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee10() {
                  return _regenerator().w(function (_context10) {
                    while (1) switch (_context10.n) {
                      case 0:
                        _context10.n = 1;
                        return e();
                      case 1:
                        i();
                      case 2:
                        return _context10.a(2);
                    }
                  }, _callee10);
                })), t || 0));
              });
            }(e, t, this.timeouts);
          case 3:
            _t11 = s;
            if (_t11) {
              _context11.n = 4;
              break;
            }
            _context11.n = 4;
            return this.opts.afterStep(this);
          case 4:
            return _context11.a(2);
        }
      }, _callee11, this);
    }));
    return _b2.apply(this, arguments);
  }
  function _i() {
    return _i4.apply(this, arguments);
  }
  function _i4() {
    _i4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee12() {
      var e, _t12, _r6;
      return _regenerator().w(function (_context12) {
        while (1) switch (_context12.n) {
          case 0:
            if (!_assertClassBrand(_Class_brand, this, _o).call(this) && this.cursor && this.element.appendChild(this.cursor), _classPrivateGetter(_Class_brand, this, _get_C)) {
              (function (e, t) {
                var r = "[".concat(s, "='").concat(e, "'] .").concat(i),
                  n = getComputedStyle(t),
                  o = Object.entries(x).reduce(function (e, _ref11) {
                    var _ref12 = _slicedToArray(_ref11, 2),
                      t = _ref12[0],
                      s = _ref12[1];
                    return "".concat(e, " ").concat(t, ": var(--ti-cursor-").concat(t, ", ").concat(s || n[t], ");");
                  }, "");
                l("".concat(r, " { display: inline-block; width: 0; ").concat(o, " }"), e);
              })(this.id, this.element), this.cursor.dataset.tiAnimationId = this.id;
              e = this.opts.cursor.animation, _t12 = e.frames, _r6 = e.options;
              T({
                frames: _t12,
                cursor: this.cursor,
                options: _objectSpread({
                  duration: this.opts.cursorSpeed
                }, _r6)
              });
            }
          case 1:
            return _context12.a(2);
        }
      }, _callee12, this);
    }));
    return _i4.apply(this, arguments);
  }
  function _o() {
    return E(this.element);
  }
  function _h(e, t) {
    return this.queue.add(e), _assertClassBrand(_Class_brand, this, _I).call(this, t), this;
  }
  function _I() {
    var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    var t = e.delay;
    t && this.queue.add({
      delay: t
    });
  }
  function _a() {
    var _this10 = this;
    var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    return [{
      func: function func() {
        return _assertClassBrand(_Class_brand, _this10, _c).call(_this10, e);
      }
    }, {
      func: function func() {
        return _assertClassBrand(_Class_brand, _this10, _c).call(_this10, _this10.opts);
      }
    }];
  }
  function _c(_x6) {
    return _c2.apply(this, arguments);
  }
  function _c2() {
    _c2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee13(e) {
      return _regenerator().w(function (_context13) {
        while (1) switch (_context13.n) {
          case 0:
            this.opts = L(this.opts, e);
          case 1:
            return _context13.a(2);
        }
      }, _callee13, this);
    }));
    return _c2.apply(this, arguments);
  }
  function _s() {
    var _this11 = this;
    var e = this.opts.strings.filter(function (e) {
      return !!e;
    });
    e.forEach(function (t, s) {
      if (_this11.type(t), s + 1 === e.length) return;
      var i = _this11.opts.breakLines ? [{
        func: function func() {
          return _assertClassBrand(_Class_brand, _this11, _u).call(_this11, a("BR"));
        },
        typeable: !0
      }] : I({
        func: _assertClassBrand(_Class_brand, _this11, _f2).bind(_this11),
        delay: _assertClassBrand(_Class_brand, _this11, _l).call(_this11, 1)
      }, _this11.queue.getTypeable().length);
      _assertClassBrand(_Class_brand, _this11, _v).call(_this11, i);
    });
  }
  function _w(e) {
    var t = this.element.innerHTML;
    return t ? (this.element.innerHTML = "", this.opts.startDelete ? (this.element.innerHTML = t, _f(this.element), _assertClassBrand(_Class_brand, this, _v).call(this, I({
      func: _assertClassBrand(_Class_brand, this, _f2).bind(this),
      delay: _assertClassBrand(_Class_brand, this, _l).call(this, 1),
      deletable: !0
    }, _classPrivateGetter(_Class_brand, this, _get_y).length)), e) : (s = t, s.replace(/<!--(.+?)-->/g, "").trim().split(/<br(?:\s*?)(?:\/)?>/)).concat(e)) : e;
    var s;
  }
  function _t4() {
    if (_classPrivateGetter(_Class_brand, this, _get_T)) return null;
    var e = a("span");
    return e.className = i, _classPrivateGetter(_Class_brand, this, _get_C) ? (e.innerHTML = m(this.opts.cursorChar).innerHTML, e) : (e.style.visibility = "hidden", e);
  }
  function _v(e) {
    var t = this.opts.nextStringDelay;
    this.queue.add([{
      delay: t[0]
    }].concat(_toConsumableArray(e), [{
      delay: t[1]
    }]));
  }
  function _u(e) {
    (function (e, t, _r4) {
      if (E(e)) return void (e.value = "".concat(e.value).concat(t.textContent));
      t.innerHTML = "";
      var s = (r = t.originalParent, /body/i.test((_r4 = r) === null || _r4 === void 0 ? void 0 : _r4.tagName) ? e : t.originalParent || e);
      var r;
      var n = A("." + i, s) || null;
      n && n.parentElement !== s && (s = n.parentElement), s.insertBefore(t, n);
    })(this.element, e);
  }
  function _f2() {
    _classPrivateGetter(_Class_brand, this, _get_y).length && (_classPrivateGetter(_Class_brand, this, _get_T) ? this.element.value = this.element.value.slice(0, -1) : _assertClassBrand(_Class_brand, this, _n).call(this, _classPrivateGetter(_Class_brand, this, _get_y)[this.cursorPosition]));
  }
  function _n(e) {
    (function (e, t) {
      if (!e) return;
      var s = e.parentNode;
      (s.childNodes.length > 1 || s.isSameNode(t) ? e : s).remove();
    })(e, this.element);
  }
  function _l() {
    var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 0;
    return function (e) {
      var t = e.speed,
        s = e.deleteSpeed,
        i = e.lifeLike;
      return s = null !== s ? s : t / 3, i ? [d(t, p(t)), d(s, p(s))] : [t, s];
    }(this.opts)[e];
  }
  function _get_d(_this) {
    var _this$predictedCursor;
    return (_this$predictedCursor = _this.predictedCursorPosition) !== null && _this$predictedCursor !== void 0 ? _this$predictedCursor : _this.cursorPosition;
  }
  function _get_T(_this2) {
    return E(_this2.element);
  }
  function _get_C(_this3) {
    return !!_this3.opts.cursor && !_classPrivateGetter(_Class_brand, _this3, _get_T);
  }
  function _get_y(_this4) {
    return e = _this4.element, E(e) ? c(e.value) : y(e, !0).filter(function (e) {
      return !(e.childNodes.length > 0);
    });
    var e;
  }
});
