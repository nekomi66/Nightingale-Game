/* =========================================================
   《夜莺》云存档与账号系统 · js/cloud.js
   ---------------------------------------------------------
   基于 Cloudflare Workers + Cloudflare D1（nekomi）。
   · 同步内容：全部故事存档槽位 (nightingale.save.*)、当前槽位、
     书签 / 摘句 / 手记 / 阅读舱 (ng.v12.*) / 工坊书签与心愿 (ng.v14.*) /
     灯影偏好 (ng_lantern_*) / 离线彩蛋记录 (ng.dino.v1)。
   · 完全可选：未登录或离线（file://）打开时不影响任何本地游玩功能。
   ========================================================= */
(function (global) {
  'use strict';

  var TOKEN_KEY = 'ng.cloud.token';
  var AUTO_KEY = 'ng.cloud.autosync';
  var VER_KEY = 'ng.cloud.version';
  var BASE_KEY = 'ng.cloud.apiBase';
  var DEFAULT_REMOTE = 'https://7319520.xyz';

  var EXTRA_KEYS = [
    'nightingale.currentSlot',
    'ng.v12.data',
    'ng.v12.scroll',
    'ng.v12.prefs',
    'ng.v14.data',
    'ng.v14.prefs',
    'ng_lantern_prefs',
    'ng_lantern_stats',
    'ng.dino.v1'
  ];

  var state = {
    checked: false,
    busy: false,
    user: null,
    cloudMeta: null,
    tab: 'login',       // 'login' | 'register'
    draftUser: '',
    showPwChange: false,
    msg: '',
    msgKind: '',        // 'ok' | 'err'
    armPullAt: 0,
    armForcePushAt: 0,
    autoTimer: 0
  };

  function isEn() {
    try { return !!(global.NGI18N && global.NGI18N.locale === 'en-US'); } catch (e) { return false; }
  }
  function T(zh, en) { return isEn() ? en : zh; }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtTime(t) {
    if (!t) return T('从未同步', 'Never');
    var d = new Date(t);
    var diff = Date.now() - t;
    if (diff < 60000) return T('刚刚', 'Just now');
    if (diff < 3600000) return Math.floor(diff / 60000) + T(' 分钟前', 'm ago');
    if (diff < 86400000) return Math.floor(diff / 3600000) + T(' 小时前', 'h ago');
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function apiBase() {
    try {
      var custom = localStorage.getItem(BASE_KEY);
      if (custom) return custom.replace(/\/+$/, '');
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        return '';
      }
    } catch (e) {}
    return DEFAULT_REMOTE;
  }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  function isAutoSync() {
    try { return localStorage.getItem(AUTO_KEY) === '1'; } catch (e) { return false; }
  }
  function setAutoSync(on) {
    try { localStorage.setItem(AUTO_KEY, on ? '1' : '0'); } catch (e) {}
  }

  function getLocalVersion() {
    try { return parseInt(localStorage.getItem(VER_KEY) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function setLocalVersion(v) {
    try { localStorage.setItem(VER_KEY, String(v || 0)); } catch (e) {}
  }

  function toast(msg, ico) {
    try { if (typeof global.showToast === 'function') global.showToast(msg, ico || '✦'); } catch (e) {}
  }
  function activePanelName() {
    try { if (typeof panel !== 'undefined' && panel) return panel; } catch (e) {}
    if (document.querySelector('.cloud-panel')) return 'cloud';
    if (document.querySelector('.saves-panel')) return 'saves';
    if (document.querySelector('.ngset-panel')) return 'settings';
    return null;
  }

  function hasPanelBack() {
    try { return !!(typeof panelBack !== 'undefined' && panelBack); } catch (e) {}
    return false;
  }

  function repaint() {
    try {
      var cur = activePanelName();
      if (typeof global.rebuildPanel === 'function' && (cur === 'cloud' || cur === 'saves' || cur === 'settings')) {
        global.rebuildPanel({ animate: false });
      }
    } catch (e) {}
  }

  function apiFetch(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    var tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    var url = apiBase() + path;
    return fetch(url, {
      method: opts.method || 'GET',
      credentials: 'include',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: 'HTTP ' + res.status }; })
        .then(function (data) {
          data._status = res.status;
          return data;
        });
    });
  }

  /* 收集全部需要云同步的本地存档、书签与摘句 */
  function collectLocalPayload() {
    try {
      if (typeof global.save === 'function' && typeof S !== 'undefined' && S && typeof currentSlotId !== 'undefined' && currentSlotId) {
        global.save();
      }
    } catch (e) {}
    var saves = {};
    var extras = {};
    var slotCount = 0;
    var quoteCount = 0;
    var bookmarkCount = 0;

    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        if (k.indexOf('nightingale.save.') === 0) {
          var raw = localStorage.getItem(k);
          if (raw) {
            saves[k] = raw;
            slotCount++;
            try {
              var parsed = JSON.parse(raw);
              if (parsed && Array.isArray(parsed.quotes)) quoteCount += parsed.quotes.length;
            } catch (e2) {}
          }
        }
      }
      for (var j = 0; j < EXTRA_KEYS.length; j++) {
        var ek = EXTRA_KEYS[j];
        var val = localStorage.getItem(ek);
        if (val !== null) {
          extras[ek] = val;
          if (ek === 'ng.v14.data') {
            try {
              var v14 = JSON.parse(val);
              if (v14 && v14.bookmarks && typeof v14.bookmarks === 'object') {
                bookmarkCount += Object.keys(v14.bookmarks).length;
              }
            } catch (e3) {}
          }
        }
      }
    } catch (e) {}

    return {
      payload: {
        schema: 1,
        exportedAt: Date.now(),
        saves: saves,
        extras: extras
      },
      summary: {
        slots: slotCount,
        quotes: quoteCount,
        bookmarks: bookmarkCount
      }
    };
  }

  function applyCloudPayload(payload) {
    if (!payload || typeof payload !== 'object') return { slots: 0, extras: 0 };
    var slots = 0, extras = 0;
    var saveMap = payload.saves || {};
    var extraMap = payload.extras || {};

    Object.keys(saveMap).forEach(function (k) {
      if (k.indexOf('nightingale.save.') === 0 && typeof saveMap[k] === 'string') {
        try { localStorage.setItem(k, saveMap[k]); slots++; } catch (e) {}
      }
    });
    Object.keys(extraMap).forEach(function (k) {
      if (EXTRA_KEYS.indexOf(k) >= 0 && typeof extraMap[k] === 'string') {
        try { localStorage.setItem(k, extraMap[k]); extras++; } catch (e) {}
      }
    });
    return { slots: slots, extras: extras };
  }

  function checkSession(silent) {
    return apiFetch('/api/auth/me', { method: 'GET' })
      .then(function (r) {
        state.checked = true;
        if (r && r.ok) {
          state.user = r.user || null;
          state.cloudMeta = r.cloudMeta || null;
          if (!state.user) setToken('');
          if (state.cloudMeta && state.cloudMeta.version) {
            if (!getLocalVersion()) setLocalVersion(state.cloudMeta.version);
          }
        }
        if (!silent) repaint();
        return state.user;
      })
      .catch(function () {
        state.checked = true;
        return null;
      });
  }

  function submitAuth(mode) {
    if (state.busy) return;
    var uEl = document.getElementById('ngCloudUser');
    var pEl = document.getElementById('ngCloudPass');
    var p2El = document.getElementById('ngCloudPass2');
    var username = uEl ? uEl.value.trim() : '';
    var password = pEl ? pEl.value : '';
    state.draftUser = username;

    if (!username || !password) {
      state.msg = T('请输入用户名和密码', 'Please enter username and password');
      state.msgKind = 'err';
      repaint();
      return;
    }
    if (mode === 'register') {
      var password2 = p2El ? p2El.value : '';
      if (password !== password2) {
        state.msg = T('两次输入的密码不一致', 'Passwords do not match');
        state.msgKind = 'err';
        repaint();
        return;
      }
    }

    state.busy = true;
    state.msg = '';
    repaint();

    apiFetch(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
      method: 'POST',
      body: { username: username, password: password }
    })
      .then(function (r) {
        state.busy = false;
        if (!r || !r.ok) {
          state.msg = (r && r.error) || T('操作失败，请稍后重试', 'Request failed');
          state.msgKind = 'err';
          repaint();
          return;
        }
        if (r.token) setToken(r.token);
        state.user = r.user;
        state.cloudMeta = r.cloudMeta || null;
        if (state.cloudMeta && state.cloudMeta.version) setLocalVersion(state.cloudMeta.version);
        state.msg = mode === 'register'
          ? T('注册成功，已自动登录', 'Registered and signed in')
          : T('登录成功', 'Signed in');
        state.msgKind = 'ok';
        toast(state.msg, '✓');
        repaint();
      })
      .catch(function () {
        state.busy = false;
        state.msg = T('无法连接云端服务，请检查网络', 'Unable to reach cloud service');
        state.msgKind = 'err';
        repaint();
      });
  }

  function logout() {
    if (state.busy) return;
    state.busy = true;
    repaint();
    apiFetch('/api/auth/logout', { method: 'POST' })
      .catch(function () {})
      .then(function () {
        state.busy = false;
        setToken('');
        state.user = null;
        state.cloudMeta = null;
        state.showPwChange = false;
        state.msg = T('已退出登录', 'Signed out');
        state.msgKind = 'ok';
        toast(state.msg, '✓');
        repaint();
      });
  }

  function pushToCloud(force, silent) {
    if (!state.user) return Promise.resolve(false);
    if (state.busy && !silent) return Promise.resolve(false);
    var bundle = collectLocalPayload();
    if (!silent) {
      state.busy = true;
      state.msg = '';
      repaint();
    }
    var baseVer = getLocalVersion();
    return apiFetch('/api/sync', {
      method: 'PUT',
      body: {
        payload: bundle.payload,
        summary: bundle.summary,
        baseVersion: baseVer || null,
        force: !!force
      }
    })
      .then(function (r) {
        if (!silent) state.busy = false;
        if (r && r.conflict) {
          state.cloudMeta = r.remote || state.cloudMeta;
          state.armForcePushAt = Date.now();
          if (!silent) {
            state.msg = T(
              '云端存在更新版本（v' + (r.remote ? r.remote.version : '?') + '），建议先拉取；若确认覆盖请再点一次「上传到云端」。',
              'Cloud has a newer save. Pull first, or click Upload again to overwrite.'
            );
            state.msgKind = 'err';
            repaint();
          }
          return false;
        }
        if (!r || !r.ok) {
          if (!silent) {
            state.msg = (r && r.error) || T('上传失败', 'Upload failed');
            state.msgKind = 'err';
            repaint();
          }
          return false;
        }
        state.armForcePushAt = 0;
        setLocalVersion(r.version);
        state.cloudMeta = {
          version: r.version,
          updatedAt: r.updatedAt,
          summary: bundle.summary
        };
        if (!silent) {
          state.msg = T('云存档已同步（v' + r.version + '）', 'Cloud save synced (v' + r.version + ')');
          state.msgKind = 'ok';
          toast(state.msg, '✓');
          repaint();
        }
        return true;
      })
      .catch(function () {
        if (!silent) {
          state.busy = false;
          state.msg = T('网络异常，上传失败', 'Network error while uploading');
          state.msgKind = 'err';
          repaint();
        }
        return false;
      });
  }

  function pullFromCloud() {
    if (!state.user || state.busy) return;
    var now = Date.now();
    if (now - state.armPullAt > 6000) {
      state.armPullAt = now;
      state.msg = T('再次点击「从云端拉取」确认：将用云端存档与书签覆盖本机并刷新页面', 'Click Pull again within 6s to overwrite local saves & bookmarks and reload');
      state.msgKind = 'ok';
      repaint();
      return;
    }
    state.armPullAt = 0;
    state.busy = true;
    state.msg = '';
    repaint();

    apiFetch('/api/sync', { method: 'GET' })
      .then(function (r) {
        state.busy = false;
        if (!r || !r.ok) {
          state.msg = (r && r.error) || T('拉取失败', 'Pull failed');
          state.msgKind = 'err';
          repaint();
          return;
        }
        if (r.empty || !r.payload) {
          state.msg = T('云端还没有存档，请先上传一份', 'No cloud save yet. Upload one first.');
          state.msgKind = 'err';
          repaint();
          return;
        }
        var applied = applyCloudPayload(r.payload);
        setLocalVersion(r.version);
        state.cloudMeta = {
          version: r.version,
          updatedAt: r.updatedAt,
          summary: r.summary || null
        };
        toast(T('已还原 ' + applied.slots + ' 份存档与书签，正在刷新…', 'Restored ' + applied.slots + ' slots, reloading…'), '✓');
        setTimeout(function () { location.reload(); }, 550);
      })
      .catch(function () {
        state.busy = false;
        state.msg = T('网络异常，拉取失败', 'Network error while pulling');
        state.msgKind = 'err';
        repaint();
      });
  }

  function submitPasswordChange() {
    if (state.busy) return;
    var curEl = document.getElementById('ngCloudCurPw');
    var newEl = document.getElementById('ngCloudNewPw');
    var curPw = curEl ? curEl.value : '';
    var newPw = newEl ? newEl.value : '';
    if (!curPw || !newPw) {
      state.msg = T('请填写当前密码和新密码', 'Enter both current and new password');
      state.msgKind = 'err';
      repaint();
      return;
    }
    state.busy = true;
    repaint();
    apiFetch('/api/auth/password', {
      method: 'POST',
      body: { currentPassword: curPw, newPassword: newPw }
    })
      .then(function (r) {
        state.busy = false;
        if (!r || !r.ok) {
          state.msg = (r && r.error) || T('修改密码失败', 'Failed to update password');
          state.msgKind = 'err';
          repaint();
          return;
        }
        if (r.token) setToken(r.token);
        state.showPwChange = false;
        state.msg = T('密码已更新', 'Password updated');
        state.msgKind = 'ok';
        toast(state.msg, '✓');
        repaint();
      })
      .catch(function () {
        state.busy = false;
        state.msg = T('网络异常', 'Network error');
        state.msgKind = 'err';
        repaint();
      });
  }

  function notifyLocalChange() {
    if (!state.user || !isAutoSync()) return;
    clearTimeout(state.autoTimer);
    state.autoTimer = setTimeout(function () {
      pushToCloud(false, true);
    }, 3000);
  }

  function panelHTML() {
    if (!state.checked) checkSession(false);
    var ico = typeof global.ICON === 'function' ? global.ICON : function () { return ''; };
    var backBtn = hasPanelBack()
      ? ico('chevron-left') + T('返 回', 'Back')
      : T('关 闭', 'Close') + ico('x');

    var statusBox = state.msg
      ? '<div class="cloud-status ' + (state.msgKind === 'err' ? 'is-err' : 'is-ok') + '">' + esc(state.msg) + '</div>'
      : '';

    var body = '';
    if (!state.user) {
      var isReg = state.tab === 'register';
      body = '' +
        '<div class="cloud-card">' +
          '<div class="cloud-tabs">' +
            '<button type="button" class="cloud-tab' + (!isReg ? ' is-on' : '') + '" data-act="cloud-tab" data-tab="login">' + T('登 录', 'Sign In') + '</button>' +
            '<button type="button" class="cloud-tab' + (isReg ? ' is-on' : '') + '" data-act="cloud-tab" data-tab="register">' + T('注 册', 'Register') + '</button>' +
          '</div>' +
          '<div class="cloud-field">' +
            '<label for="ngCloudUser">' + T('用 户 名（3–24 位字母、数字、下划线）', 'Username (3-24 chars: letters, digits, _ -)') + '</label>' +
            '<input id="ngCloudUser" class="cloud-input" type="text" autocomplete="username" maxlength="24" value="' + esc(state.draftUser || '') + '" placeholder="' + T('例如：nekomi', 'e.g. nekomi') + '">' +
          '</div>' +
          '<div class="cloud-field">' +
            '<label for="ngCloudPass">' + T('密 码（至少 6 位）', 'Password (min 6 chars)') + '</label>' +
            '<input id="ngCloudPass" class="cloud-input" type="password" autocomplete="' + (isReg ? 'new-password' : 'current-password') + '" maxlength="128">' +
          '</div>' +
          (isReg ? (
            '<div class="cloud-field">' +
              '<label for="ngCloudPass2">' + T('确 认 密 码', 'Confirm Password') + '</label>' +
              '<input id="ngCloudPass2" class="cloud-input" type="password" autocomplete="new-password" maxlength="128">' +
            '</div>'
          ) : '') +
          '<button type="button" class="btn small" style="width:100%" data-act="' + (isReg ? 'cloud-register' : 'cloud-login') + '"' + (state.busy ? ' disabled' : '') + '>' +
            (state.busy ? T('请 稍 候 …', 'Please wait…') : (isReg ? T('注 册 并 登 录', 'Create Account') : T('登 录 云 存 档', 'Sign In'))) +
          '</button>' +
          statusBox +
          '<p class="cloud-note">' + T(
            '密码在服务端经 PBKDF2-SHA256 随机加盐哈希后存入 Cloudflare D1 数据库，绝不保存明文。不登录也可继续纯本地离线游玩。',
            'Passwords are salted & hashed with PBKDF2-SHA256 in Cloudflare D1. Offline play always works without an account.'
          ) + '</p>' +
        '</div>';
    } else {
      var meta = state.cloudMeta;
      var sum = (meta && meta.summary) || {};
      var localNow = collectLocalPayload().summary;
      var autoOn = isAutoSync();
      var pullArmed = (Date.now() - state.armPullAt) <= 6000;
      var pushArmed = (Date.now() - state.armForcePushAt) <= 15000;

      body = '' +
        '<div class="cloud-card">' +
          '<div class="cloud-user-head">' +
            '<div>' +
              '<div class="cloud-user-name">@' + esc(state.user.displayName) + '</div>' +
              '<div class="cloud-user-sub">' + T('Cloudflare D1 云存档已连接', 'Connected to Cloudflare D1') + '</div>' +
            '</div>' +
            '<button type="button" class="btn small ghost" data-act="cloud-logout"' + (state.busy ? ' disabled' : '') + '>' + T('退 出', 'Sign Out') + '</button>' +
          '</div>' +
          '<div class="cloud-stats-grid">' +
            '<div class="cloud-stat"><span>' + T('本机存档 / 摘句 / 书签', 'Local Slots / Quotes / Bookmarks') + '</span><b>' + localNow.slots + ' / ' + localNow.quotes + ' / ' + localNow.bookmarks + '</b></div>' +
            '<div class="cloud-stat"><span>' + T('云端版本与时间', 'Cloud Version & Time') + '</span><b>' + (meta ? ('v' + meta.version + ' · ' + fmtTime(meta.updatedAt)) : T('暂无云存档', 'Empty')) + '</b></div>' +
          '</div>' +
          (meta ? (
            '<div class="cloud-note" style="margin-top:0;margin-bottom:8px">' +
              T('云端包含：', 'Cloud contains: ') +
              (sum.slots || 0) + T(' 份存档 · ', ' slots · ') +
              (sum.quotes || 0) + T(' 条摘句 · ', ' quotes · ') +
              (sum.bookmarks || 0) + T(' 枚书签', ' bookmarks') +
            '</div>'
          ) : '') +
          '<div class="cloud-actions">' +
            '<button type="button" class="btn small" data-act="cloud-push"' + (state.busy ? ' disabled' : '') + '>' +
              (pushArmed ? T('确认覆盖上传', 'Confirm Overwrite') : T('上传到云端', 'Upload to Cloud')) +
            '</button>' +
            '<button type="button" class="btn small ghost" data-act="cloud-pull"' + (state.busy ? ' disabled' : '') + '>' +
              (pullArmed ? T('再点一次确认拉取', 'Confirm Pull') : T('从云端拉取', 'Pull from Cloud')) +
            '</button>' +
          '</div>' +
          '<div class="cloud-toggle-row">' +
            '<span>' + T('自动云同步（保存进度 3 秒后静默上传）', 'Auto cloud sync (3s after save)') + '</span>' +
            '<button type="button" class="chip' + (autoOn ? ' is-on' : '') + '" data-act="cloud-auto-toggle">' +
              (autoOn ? T('已 开 启', 'ON') : T('已 关 闭', 'OFF')) +
            '</button>' +
          '</div>' +
          statusBox +
          '<div class="cloud-divider"></div>' +
          (state.showPwChange ? (
            '<div class="cloud-field"><label for="ngCloudCurPw">' + T('当 前 密 码', 'Current Password') + '</label>' +
            '<input id="ngCloudCurPw" class="cloud-input" type="password" autocomplete="current-password"></div>' +
            '<div class="cloud-field"><label for="ngCloudNewPw">' + T('新 密 码（至少 6 位）', 'New Password (min 6 chars)') + '</label>' +
            '<input id="ngCloudNewPw" class="cloud-input" type="password" autocomplete="new-password"></div>' +
            '<div class="cloud-actions">' +
              '<button type="button" class="btn small" data-act="cloud-pw-save">' + T('保存新密码', 'Save Password') + '</button>' +
              '<button type="button" class="btn small ghost" data-act="cloud-pw-toggle">' + T('取消', 'Cancel') + '</button>' +
            '</div>'
          ) : (
            '<button type="button" class="btn small ghost" style="width:100%;opacity:.82" data-act="cloud-pw-toggle">' + T('修 改 密 码', 'Change Password') + '</button>'
          )) +
        '</div>';
    }

    return '' +
      '<div class="panel cloud-panel">' +
        '<div class="panel-inner">' +
          '<div class="panel-head">' +
            '<h2>' + ico('sparkles') + T('云 存 档 与 账 号', 'Cloud Account & Sync') + '</h2>' +
            '<button class="icon-btn" data-act="close-panel">' + backBtn + '</button>' +
          '</div>' +
          body +
        '</div>' +
      '</div>';
  }

  function handleAction(act, el) {
    if (act === 'cloud-tab') {
      state.tab = (el && el.dataset && el.dataset.tab === 'register') ? 'register' : 'login';
      state.msg = '';
      repaint();
      return true;
    }
    if (act === 'cloud-login') { submitAuth('login'); return true; }
    if (act === 'cloud-register') { submitAuth('register'); return true; }
    if (act === 'cloud-logout') { logout(); return true; }
    if (act === 'cloud-push') {
      var force = (Date.now() - state.armForcePushAt) <= 15000;
      pushToCloud(force, false);
      return true;
    }
    if (act === 'cloud-pull') { pullFromCloud(); return true; }
    if (act === 'cloud-auto-toggle') {
      setAutoSync(!isAutoSync());
      toast(isAutoSync() ? T('已开启自动云同步', 'Auto cloud sync enabled') : T('已关闭自动云同步', 'Auto cloud sync disabled'), '✦');
      repaint();
      return true;
    }
    if (act === 'cloud-pw-toggle') {
      state.showPwChange = !state.showPwChange;
      state.msg = '';
      repaint();
      return true;
    }
    if (act === 'cloud-pw-save') { submitPasswordChange(); return true; }
    return false;
  }

  /* 表单回车直接提交，且防止输入框内快捷键冒泡 */
  document.addEventListener('keydown', function (e) {
    if (!e.target || !e.target.classList || !e.target.classList.contains('cloud-input')) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (state.user && state.showPwChange) {
        submitPasswordChange();
      } else if (!state.user) {
        submitAuth(state.tab === 'register' ? 'register' : 'login');
      }
      return;
    }
    if (e.key !== 'Escape') e.stopPropagation();
  }, true);

  /* 启动后静默检测登录态 */
  setTimeout(function () {
    if (location.protocol === 'http:' || location.protocol === 'https:' || getToken()) {
      checkSession(true);
    }
  }, 1200);

  global.NGCloud = {
    user: function () { return state.user; },
    meta: function () { return state.cloudMeta; },
    panelHTML: panelHTML,
    handleAction: handleAction,
    notifyLocalChange: notifyLocalChange,
    checkSession: checkSession,
    push: pushToCloud
  };
})(window);
