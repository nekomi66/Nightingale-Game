/* ng-es5 5c9b42029e103ce7 */
/* =========================================================
   夜莺 · 环境音景  js/sfx-ambient.js
   ---------------------------------------------------------
   一层持续的环境声：雨 / 风 / 夜。不是 BGM，也不占音效事件，
   它只回答一件事 —— 「这个房间现在有没有声音」。

   为什么是合成：
     项目里的 mp3 都是故事 BGM；再塞 3 段循环环境音会让包体
     再涨几 MB，而且循环接缝很难藏。这里用 WebAudio 现场合成
     噪声（雨：高通白噪；风：低通风声；夜：更暗的底噪），
     零素材、零请求、可无缝循环、可实时调音量。

   对外：NGSfxAmbient.pref() / set(id) / volume() / setVolume(v)
         / apply() / stop() / info()
   ========================================================= */
(function (global) {
  'use strict';

  var LEVELS = [{
    id: 'off',
    name: '关',
    en: 'Off'
  }, {
    id: 'rain',
    name: '雨',
    en: 'Rain'
  }, {
    id: 'wind',
    name: '风',
    en: 'Wind'
  }, {
    id: 'night',
    name: '夜',
    en: 'Night'
  }];
  var ctx = null,
    master = null;
  var nodes = []; /* 当前正在响的整条链 */
  var current = ''; /* 当前已建的 id */
  var building = false;
  var pending = '';
  var bufferPink = null,
    bufferBrown = null;
  var gestureBound = false;
  function settings() {
    try {
      if (typeof S !== 'undefined' && S && S.settings) return S.settings;
    } catch (e) {}
    return null;
  }
  function pref() {
    var st = settings();
    var v = st && st.ambient;
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === v) return v;
    return 'off';
  }
  function label(id, opts) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return opts && opts.en ? LEVELS[i].en : LEVELS[i].name;
    }
    return opts && opts.en ? 'Off' : '关';
  }
  function volume() {
    var st = settings();
    var v = st ? Number(st.ambientVolume) : 0.45;
    if (!isFinite(v) || v < 0) return 0.45;
    return Math.min(1, v);
  }
  function sfxOn() {
    var st = settings();
    return !(st && st.sfx === false);
  }

  /* ---------------- 噪声素材 ---------------- */
  function makeNoise(kind, seconds, sampleRate) {
    var len = Math.max(1, Math.floor(seconds * sampleRate));
    var buf = ctx.createBuffer(2, len, sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      var b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        if (kind === 'pink') {
          /* Paul Kellet 的粉噪近似：低频更厚，听感比白噪「远」 */
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + white * 0.5362) * 0.11;
        } else if (kind === 'brown') {
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 3.5;
        } else {
          data[i] = white * 0.55;
        }
      }
    }
    return buf;
  }
  function ensureCtx() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    if (!ctx) return null;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    /* 在点击事件里创建：立刻 resume，iOS 的第一次选择也能出声 */
    try {
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    } catch (e) {}
    installGesture();
    return ctx;
  }
  function installGesture() {
    if (gestureBound) return;
    gestureBound = true;
    var resume = function resume() {
      try {
        if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume();
        if (pending) {
          var p = pending;
          pending = '';
          build(p);
        }
      } catch (e) {}
    };
    try {
      document.addEventListener('pointerdown', resume, {
        passive: true
      });
      document.addEventListener('keydown', resume, false);
    } catch (e) {}
  }
  function stopNodes(fade) {
    if (!ctx) return;
    if (!nodes.length) return;
    var list = nodes;
    nodes = [];
    list.forEach(function (n) {
      try {
        if (n.gain) {
          var t = ctx.currentTime;
          n.gain.gain.cancelScheduledValues(t);
          n.gain.gain.setValueAtTime(n.gain.gain.value, t);
          n.gain.gain.setTargetAtTime(0, t, 0.18);
        }
      } catch (e) {}
    });
    setTimeout(function () {
      list.forEach(function (n) {
        try {
          n.src.stop();
        } catch (e) {}
        try {
          n.lfo && n.lfo.stop();
        } catch (e) {}
        try {
          n.src.disconnect();
        } catch (e) {}
        try {
          n.lfo && n.lfo.disconnect();
        } catch (e) {}
        try {
          n.lfoGain && n.lfoGain.disconnect();
        } catch (e) {}
        if (n.filters) {
          n.filters.forEach(function (bq) {
            try {
              bq.disconnect();
            } catch (e) {}
          });
        } else {
          try {
            n.filter && n.filter.disconnect();
          } catch (e) {}
        }
        try {
          n.gain && n.gain.disconnect();
        } catch (e) {}
      });
    }, fade === false ? 0 : 900);
  }
  function connectChain(src, filterSpec, gainVal, lfoSpec) {
    var srcNode = ctx.createBufferSource();
    srcNode.buffer = src;
    srcNode.loop = true;
    var last = srcNode;
    var filters = [];
    filterSpec.forEach(function (f) {
      var bq = ctx.createBiquadFilter();
      bq.type = f.type;
      bq.frequency.value = f.freq;
      if (f.q !== undefined) bq.Q.value = f.q;
      if (f.gain !== undefined) bq.gain.value = f.gain;
      last.connect(bq);
      last = bq;
      filters.push(bq);
    });
    var gain = ctx.createGain();
    gain.gain.value = 0;
    last.connect(gain);
    gain.connect(master);
    var lfo = null,
      lfoGain = null;
    if (lfoSpec) {
      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = lfoSpec.freq;
      lfoGain.gain.value = lfoSpec.depth;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
    }
    srcNode.start();
    gain.gain.setTargetAtTime(gainVal, ctx.currentTime + 0.05, 0.6);
    var node = {
      src: srcNode,
      gain: gain,
      lfo: lfo,
      lfoGain: lfoGain,
      filter: filters[0],
      filters: filters
    };
    nodes.push(node);
    return node;
  }
  function build(id) {
    if (!ctx) return;
    if (current === id && nodes.length) return;
    stopNodes(true);
    current = id;
    if (id === 'off') return;
    var sr = ctx.sampleRate;
    if (!bufferPink) bufferPink = makeNoise('pink', 6, sr);
    if (!bufferBrown) bufferBrown = makeNoise('brown', 8, sr);
    if (id === 'rain') {
      /* 雨：宽频白噪 + 低通「雨幕」+ 一层低通「远处的雨脚」 */
      connectChain(bufferPink, [{
        type: 'highpass',
        freq: 420,
        q: 0.4
      }, {
        type: 'lowpass',
        freq: 7600,
        q: 0.5
      }], 0.55);
      connectChain(bufferBrown, [{
        type: 'lowpass',
        freq: 240,
        q: 0.6
      }], 0.30);
    } else if (id === 'wind') {
      connectChain(bufferBrown, [{
        type: 'lowpass',
        freq: 520,
        q: 0.9
      }, {
        type: 'highpass',
        freq: 55,
        q: 0.5
      }], 0.60, {
        freq: 0.065,
        depth: 0.20
      });
    } else if (id === 'night') {
      connectChain(bufferPink, [{
        type: 'lowpass',
        freq: 1050,
        q: 0.5
      }, {
        type: 'highpass',
        freq: 70,
        q: 0.4
      }], 0.40, {
        freq: 0.041,
        depth: 0.10
      });
      connectChain(bufferBrown, [{
        type: 'lowpass',
        freq: 120,
        q: 0.7
      }], 0.22);
    }
    applyVolume(true);
  }
  function applyVolume(instant) {
    if (!ctx || !master) return;
    var target = pref() === 'off' || !sfxOn() ? 0 : volume() * 0.55;
    try {
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      if (instant) master.gain.setTargetAtTime(target, t, 0.4);else master.gain.setTargetAtTime(target, t, 0.18);
    } catch (e) {}
  }
  function apply() {
    var id = pref();
    if (!sfxOn()) id = 'off';
    if (id === 'off') {
      pending = '';
      if (ctx) applyVolume(false);
      stopNodes(true);
      current = '';
      return;
    }
    if (!ensureCtx()) return;
    /* 即使上下文还在 suspended，也先把链路建好：
       浏览器允许恢复的那一次手势一到，声音就是现成的。 */
    if (current !== id || !nodes.length) build(id);
    applyVolume(false);
  }
  function set(id) {
    var st = settings();
    if (!st) return false;
    var ok = false;
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) ok = true;
    if (!ok) return false;
    st.ambient = id;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    apply();
    return true;
  }
  function setVolume(v) {
    var st = settings();
    if (!st) return false;
    var n = Number(v);
    if (!isFinite(n)) return false;
    st.ambientVolume = Math.max(0, Math.min(1, n));
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    applyVolume(false);
    return true;
  }
  function stop() {
    stopNodes(true);
    current = '';
    if (ctx && master) {
      try {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      } catch (e) {}
    }
  }
  global.NGSfxAmbient = {
    LEVELS: LEVELS,
    pref: pref,
    set: set,
    label: label,
    volume: volume,
    setVolume: setVolume,
    apply: apply,
    stop: stop,
    info: function info() {
      return {
        pref: pref(),
        volume: volume(),
        running: !!(ctx && ctx.state === 'running' && current),
        current: current,
        state: ctx ? ctx.state : 'none'
      };
    }
  };

  /* 切后台 / 锁屏：挂起 AudioContext；回来时如果有环境音就接上。
     只挂起自己这一条分支，不影响 NGSfx 的 BGM / 采样。 */
  try {
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      try {
        if (document.hidden) {
          if (ctx.state === 'running' && ctx.suspend) ctx.suspend();
        } else if (pref() !== 'off' && sfxOn()) {
          if (ctx.state === 'suspended' && ctx.resume) {
            var pr = ctx.resume();
            if (pending && pr && pr.then) {
              pr.then(function () {
                var id = pending;
                pending = '';
                if (id && id !== 'off' && current !== id) build(id);
              });
            }
          }
        }
      } catch (e) {}
    }, {
      passive: true
    });
  } catch (e) {}
})(window);
