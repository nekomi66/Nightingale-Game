/* =========================================================
   《夜莺》· 断网彩蛋《句号》
   js/easter/dino.js
   ---------------------------------------------------------
   一个在「该有网却没有网」时才浮上来的备用页。

   触发
     · 设置 › 实验功能 ›「下载并启用」语音/语义包 —— 这个按钮要联网。
       断着网点它，主应用会发一个注定失败的请求，再把失败写进设置；
       这里改成截住那次点击，把备用页递过去。
     · 下载进行中断了网，同样会浮出来（NGLlm 还在 loading 时）。
     · 进游戏时断网不弹：这游戏本来就离线可玩，断网不是异常。
     · 调试：地址后加 ?dino=1 直接进入；?dino=0 彻底关掉。
     · 控制台：window.NGDino.open() / close() / cue()。

   独立性
     · 不依赖 NGSfx / NGI18N / CFG / render()，只借用它们的
       声音静音与当前语言（都包在 try/catch 里）。
     · 自带 DOM、样式、存档键：localStorage['ng.dino.v1']。
       不碰主存档，不改 stories.list.js，不改版本号。
     · ES5：老内核（Chrome 49 / iOS 10）也能跑。
   ========================================================= */
(function (global) {
  'use strict';

  if (global.NGDino) return;

  var doc = global.document;
  var VERSION = '2.0.0';
  var KEY = 'ng.dino.v1';
  var LW = 900;              // 逻辑宽度：窄屏收成 560，恐龙才不至于太小
  var PX_PER_M = 28;

  /* =========================================================
     小工具
     ========================================================= */
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function ce(tag, cls) {
    var el = doc.createElement(tag);
    if (cls) el.className = cls;
    return el;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return (vars && vars[k] != null) ? esc(vars[k]) : m;
    });
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randi(a, b) { return Math.floor(rand(a, b + 1)); }
  function pad4(n) {
    var s = String(Math.max(0, Math.floor(n)));
    while (s.length < 4) s = '0' + s;
    return s;
  }
  function nowMs() {
    try { return global.performance && global.performance.now ? global.performance.now() : Date.now(); }
    catch (e) { return Date.now(); }
  }
  function isTouch() {
    try { return ('ontouchstart' in global) || (global.matchMedia && global.matchMedia('(pointer:coarse)').matches); }
    catch (e) { return false; }
  }
  function storeGet(k) {
    try { return global.localStorage.getItem(k); } catch (e) { return null; }
  }
  function storeSet(k, v) {
    try { global.localStorage.setItem(k, v); return true; } catch (e) { return false; }
  }
  function storeDel(k) {
    try { global.localStorage.removeItem(k); } catch (e) {}
  }
  function locale() {
    var l = '';
    try { if (global.NGI18N && global.NGI18N.locale) l = global.NGI18N.locale; } catch (e) {}
    if (!l) l = storeGet('ng.locale') || '';
    if (!l) l = (global.navigator && global.navigator.language) || 'zh-CN';
    return /^en/i.test(l) ? 'en' : 'zh';
  }
  function isEn() { return locale() === 'en'; }

  /* =========================================================
     文案
     ---------------------------------------------------------
     所有的「故事」都在这儿。中文是原文，英文是同一页的翻面。
     字符串里的 {xxx} 会被 fmt() 转义后替换。
     ========================================================= */
  var TXT = {
    zh: {
      cue: {
        line: '网断了 · 下载停在这儿',
        sub: '要联网的包下不来，不用联网的还在',
        go: '先 玩 一 会 儿',
        close: '关闭'
      },
      hud: {
        brand: '第 零 夜 · 离 线 备 用 页',
        brandShort: '句 号',
        brandEndless: '无 尽 夜 跑 · 离 线 备 用 页',
        hi: 'HI',
        m: 'M',
        pause: '暂停',
        resume: '继续',
        soundOn: '关闭声音',
        soundOff: '打开声音',
        close: '返回夜莺',
        dots: '信号',
        hint: '空格 / ↑ 轻点小跳 · 长按高跳 · ↓ 蹲 / 急降 · P 暂停',
        sheetTitle: '第 零 夜 · 离 线 备 用 页',
        sheetFoot: '它 还 在 跑'
      },
      intro: {
        kicker: '写 给 没 送 到 的 那 句 话',
        title: '句 号',
        sub: '一个跑在断网之后的小故事',
        paras: [
          '灯不是一下子灭的。它先闪了两下，像在找一个没接住它的人。',
          '然后，所有正在路上的话，都停在了半路。',
          '备用页从屏幕底下浮上来。这里没有夜莺，只有一条很长的线。',
          '线上有一只很小的恐龙。它跑了很多年，嘴里叼着一句话。',
          '那句话，本来是要给你的。'
        ],
        btn: '看 看 它 叼 着 什 么',
        endless: '无 尽 夜 跑',
        note: '键盘：空格 / ↑ 跳（长按跳得更高），↓ 蹲 / 急降，P 暂停。手机：点上半屏或上滑跳，按住下半屏或下滑蹲。',
        noteTouch: '点上半屏或上滑跳（长按更高），按住下半屏或下滑蹲。戴上耳机，会听见它跑。',
        archive: '离线档案 · {n}/6',
        last: '上次它叼的是「{last}」。',
        fromDownload: '你是来下载的。网断了，包停在半路；备用页不用下载，它一直在跑。',
        archiveEmpty: '它还没把任何一页交给你'
      },
      letter: {
        kicker: '它 把 那 句 话 放 在 你 面 前',
        title: '你要送哪一句？',
        lines: [
          '字是散的，像刚被雨打湿。',
          '它叼了很久，已经忘了这句话是谁写的。只记得，还没送到。'
        ],
        options: ['我还在。', '别等我。', '等雨停了，我就回来。'],
        custom: '我自己写一句。',
        placeholder: '不超过十四个字',
        confirm: '就 这 句',
        back: '再 想 想',
        empty: '再多写两个字。',
        note: '这句话会散在沿途。捡回一个字，它就多一个字；被撞掉一个字，它就少一个字。'
      },
      brief: {
        lines: ['它把这句话咬住，试了试重量。', '「{letter}」', '然后，它开始跑。'],
        btn: '跟 上 去'
      },
      cp: {
        '1': {
          sym: '，',
          kicker: '第 一 个 逗 号 · 400 M',
          title: '信 号 塔',
          lines: [
            '信号塔下，一截电缆垂进雨里。',
            '电缆是旧路，通向城里每一盏还亮着的灯。雨里没有路，但雨会把字洗得更亮。'
          ],
          options: [
            { label: '贴 着 电 缆 跑', sub: '字会自己靠过来。电缆上停着更多没送出去的东西。' },
            { label: '冲 进 雨 里', sub: '雨会挡住视线，也会让每个字变得更重。' }
          ],
          response: [
            '它跳上电缆。整座城的未接来电，在脚下嗡了一声。',
            '它一头扎进雨里。字在它嘴里，一个一个亮了起来。'
          ]
        },
        '2': {
          sym: ';',
          kicker: '第 二 个 分 号 · 1000 M',
          title: '末 班 车 站 台',
          lines: [
            '前面是末班车的站台。站台还亮着一盏灯。',
            '把信放在长椅上，会有人替你等。继续跑，前面就没有站了。'
          ],
          options: [
            { label: '把 信 放 在 站 台', sub: '有些话，放在有灯的地方就够了。' },
            { label: '继 续 跑', sub: '句尾还在前面。它想亲眼看看。' }
          ],
          response: [
            '',
            '它没有停。站台的灯在它背后，慢慢缩成一个句点。'
          ]
        },
        '3': {
          sym: '。',
          kicker: '最 后 一 个 句 号 · 1600 M',
          title: '句 尾',
          lines: [
            '句尾到了。',
            '它停下来，嘴里还咬着你的那句话。',
            '你可以让句子在这里结束，也可以把句号留下，或者，换一个结尾。'
          ],
          options: [
            { label: '让 句 子 在 这 里 结 束', sub: '把信送出去。无论它完整，还是缺了几个字。' },
            { label: '把 句 号 留 下', sub: '让这句话没有结尾。它自己继续往前跑。' },
            { label: '换 一 个 结 尾', sub: '最后半句，由你来写。' }
          ]
        }
      },
      responseBtn: '继 续 跑',
      rewrite: {
        kicker: '改 写',
        title: '最 后 半 句',
        lines: ['它把嘴里的后半句松开。', '新的结尾，不超过十四个字。'],
        placeholder: '比如：明天见。',
        btn: '让 它 跑',
        empty: '写一个结尾，哪怕只有一个字。'
      },
      ending: {
        'A': {
          no: 1, kicker: '彩蛋 · 送 达', title: '信 到 了',
          lines: [
            '信号恢复的那一秒，那句话先到了。',
            '比网络早一点，比天亮早一点。',
            '收信的人没有回。但你知道，它读到了。',
            '备用页慢慢沉回去。小恐龙站在原地，嘴里空了。',
            '它第一次不知道，接下来该往哪跑。',
            '你在屏幕前坐了一会儿。窗外正好有一辆车经过。'
          ],
          note: '所有字都捡齐了。'
        },
        'A2': {
          no: 2, kicker: '彩蛋 · 残 句', title: '也 算 送 到',
          lines: [
            '信送到了，但缺了几个字。',
            '收信的人读了三遍，把它读成了另一句话。',
            '它被读成了：「{readable}」',
            '也许那样更好。',
            '小恐龙舔了舔嘴，尝到一点雨的味道。'
          ],
          note: '有几个字没能捡回来。'
        },
        'B': {
          no: 3, kicker: '彩蛋 · 句 未 完 成', title: '下 次 再 送',
          lines: [
            '它摔在线上。字散了一地。',
            '备用页没有关。它把那些字一个一个捡回来，排好，等下一次断网。',
            '你退出去的时候，屏幕右下角闪了一下。',
            '像一个没说完的句子。'
          ],
          note: '三个信号点都用完了。'
        },
        'C': {
          no: 4, kicker: '彩蛋 · 站 台', title: '放 在 有 灯 的 地 方',
          lines: [
            '它把信放在站台的长椅上。',
            '灯替它守着。',
            '末班车来了又走，没有人取。',
            '但每个路过的人都读了一遍。',
            '有些话不必送到谁手里。放在有灯的地方，就够了。'
          ],
          note: '它在第二个分号处停了下来。'
        },
        'D': {
          no: 5, kicker: '彩蛋 · 留 下', title: '它 只 送 它 自 己',
          lines: [
            '它把信咽了回去。',
            '句号留在了句尾，它自己继续往前跑。',
            '从那天起，它跑得更快了。',
            '因为它不再需要把谁的话送到。',
            '它只送它自己。'
          ],
          note: '它第一次为自己跑。'
        },
        'E': {
          no: 6, kicker: '彩蛋 · 改 写', title: '跑 出 那 条 线',
          lines: [
            '你把结尾改了。',
            '它咬住新的那半句，重新跑起来。',
            '这一次，它跑得比句子还快。',
            '到了句尾，它没有停。',
            '它跑出了那条线。',
            '屏幕上只剩一个小小的、发亮的点。',
            '后来，每次断网，那个点都会回来。'
          ],
          note: '最后半句是你写的。'
        }
      },
      stats: {
        title: '这 一 程',
        dist: '距离',
        chars: '字',
        hits: '断句',
        graze: '擦肩',
        route: '路',
        best: '最高',
        routes: { line: '那条线', cable: '电缆', rain: '雨', station: '站台', end: '句尾', rewrite: '改写', endless: '无尽夜跑' }
      },
      archive: {
        kicker: '离 线 档 案',
        title: '句 号 · 已收录 {n}/6',
        sub: '断网的时候，它们才会醒。点开已收录的一页，可以再读一遍。',
        locked: '未 收 录',
        back: '返 回',
        backList: '返回档案',
        clear: '清空离线档案',
        clearAsk: '清空以后，这一页会重新变白。确定吗？',
        clearYes: '清 空',
        clearNo: '不 清 了'
      },
      endless: {
        kicker: '无 尽 夜 跑 · 停 下 的 地 方',
        title: '它 跑 过 了 天 亮',
        newBest: '新的远方',
        lines: [
          '没有句号，也没有站台。',
          '天黑了又亮，雨落了又停，它一直跑在那条线上。',
          '这一次，它替你跑到了 {dist} M。'
        ],
        footLine: '无尽夜跑 · 每拾三颗光点回复一点信号',
        again: '再 跑 一 程',
        story: '回 到 《 句 号 》'
      },
      buttons: {
        again: '再 跑 一 次',
        endless: '无 尽 夜 跑',
        change: '换 一 句 话',
        archive: '翻 开 离 线 档 案',
        backHome: '回 到 夜 莺'
      },
      pause: {
        title: '信 号 暂 停',
        line: '它停下来，在原地喘气。',
        resume: '继 续 跑',
        leave: '回 到 夜 莺'
      },
      leave: {
        title: '要 回 去 了 吗？',
        line: '备用页会记住这里。下次断网，它还在跑。',
        stay: '继 续 跑',
        go: '离 开'
      },
      toasts: {
        online: '信号回来了。备用页要沉下去了。',
        offline: '信号又断了。它继续跑。',
        drop: '「{ch}」掉了。',
        get: '捡到「{ch}」。',
        all: '这句话齐了。',
        full: '信号回满了一点。',
        milestone: '已跑过 {m} M',
        newBest: '新的远方 · {m} M'
      }
    },

    en: {
      cue: {
        line: 'NETWORK LOST · THE DOWNLOAD STOPS HERE',
        sub: 'The pack needs a signal. This page does not.',
        go: 'PLAY FOR A WHILE',
        close: 'Close'
      },
      hud: {
        brand: 'NIGHT ZERO · OFFLINE FALLBACK',
        brandShort: 'FULL STOP',
        brandEndless: 'ENDLESS RUN · OFFLINE FALLBACK',
        hi: 'HI',
        m: 'M',
        pause: 'Pause',
        resume: 'Resume',
        soundOn: 'Mute',
        soundOff: 'Sound on',
        close: 'Back to Nightingale',
        dots: 'Signal',
        hint: 'Space / ↑ tap short · hold high · ↓ duck / fast-fall · P pause',
        sheetTitle: 'NIGHT ZERO · OFFLINE FALLBACK',
        sheetFoot: 'IT IS STILL RUNNING'
      },
      intro: {
        kicker: 'FOR THE SENTENCE THAT NEVER ARRIVED',
        title: 'THE FULL STOP',
        sub: 'a small story that runs after the signal dies',
        paras: [
          'The light did not go out all at once. It flickered twice, as if looking for someone who had failed to catch it.',
          'Then every sentence still on its way stopped halfway.',
          'The fallback page rose from beneath the screen. There was no nightingale here. Only a very long line.',
          'A tiny dinosaur was running on it. It had been running for years, carrying a sentence in its mouth.',
          'That sentence was meant for you.'
        ],
        btn: 'SEE WHAT IT IS CARRYING',
        endless: 'ENDLESS RUN',
        note: 'Keyboard: Space / ↑ jump (hold for higher), ↓ duck / fast-fall, P pause. Touch: tap upper half or swipe up to jump; hold lower half or swipe down to duck.',
        noteTouch: 'Tap upper half or swipe up to jump, hold lower half or swipe down to duck. Headphones help.',
        archive: 'Offline archive · {n}/6',
        last: 'Last time it carried “{last}”.',
        fromDownload: 'You came to download. The signal died and the pack stopped halfway; this page needs no download. It just keeps running.',
        archiveEmpty: 'It has not handed you a page yet'
      },
      letter: {
        kicker: 'IT LAYS THE SENTENCE BEFORE YOU',
        title: 'Which sentence will you carry?',
        lines: [
          'The characters are scattered, as if just caught in the rain.',
          'It has carried them so long it has forgotten who wrote them. It only remembers they were never delivered.'
        ],
        options: ['I\'m still here.', 'Don\'t wait for me.', 'When the rain stops, I\'ll come back.'],
        custom: 'I\'ll write my own.',
        placeholder: 'No more than twenty-eight characters',
        confirm: 'THIS ONE',
        back: 'LET ME THINK',
        empty: 'A few more letters, please.',
        note: 'The sentence will scatter along the way. Pick up a character and it grows; lose one and it shrinks.'
      },
      brief: {
        lines: ['It takes the sentence in its mouth and tests its weight.', '“{letter}”', 'Then it starts to run.'],
        btn: 'FOLLOW IT'
      },
      cp: {
        '1': {
          sym: ',',
          kicker: 'FIRST COMMA · 400 M',
          title: 'THE SIGNAL TOWER',
          lines: [
            'At the foot of the tower, a cable hangs down into the rain.',
            'The cable is the old road, running to every light still on in the city. There is no road in the rain, but the rain washes every character brighter.'
          ],
          options: [
            { label: 'RUN ALONG THE CABLE', sub: 'The characters will drift toward you. But more undelivered things wait on the wire.' },
            { label: 'RUN INTO THE RAIN', sub: 'The rain will blur your sight, and make every character heavier.' }
          ],
          response: [
            'It leaps onto the cable. The whole city\'s missed calls hum beneath its feet.',
            'It plunges into the rain. One by one, the characters light up in its mouth.'
          ]
        },
        '2': {
          sym: ';',
          kicker: 'SECOND SEMICOLON · 1000 M',
          title: 'THE LAST BUS STOP',
          lines: [
            'Ahead is the last bus stop. One lamp is still on.',
            'Leave the letter on the bench, and someone will wait for it. Keep running, and there will be no more stops.'
          ],
          options: [
            { label: 'LEAVE IT ON THE BENCH', sub: 'Some words only need a lit place to stay.' },
            { label: 'KEEP RUNNING', sub: 'The end of the sentence is still ahead. It wants to see it.' }
          ],
          response: [
            '',
            'It does not stop. Behind it, the lamp shrinks to a full stop.'
          ]
        },
        '3': {
          sym: '.',
          kicker: 'THE LAST FULL STOP · 1600 M',
          title: 'THE END OF THE LINE',
          lines: [
            'The end of the sentence.',
            'It stops, your sentence still in its mouth.',
            'You can end the sentence here, leave the full stop behind, or write another ending.'
          ],
          options: [
            { label: 'END THE SENTENCE HERE', sub: 'Deliver it, complete or with a few characters missing.' },
            { label: 'LEAVE THE FULL STOP', sub: 'Let the sentence have no ending. Let it keep running.' },
            { label: 'WRITE ANOTHER ENDING', sub: 'The last half-sentence is yours.' }
          ]
        }
      },
      responseBtn: 'KEEP RUNNING',
      rewrite: {
        kicker: 'REWRITE',
        title: 'THE LAST HALF-SENTENCE',
        lines: ['It loosens the second half of the sentence.', 'A new ending. No more than twenty-eight characters.'],
        placeholder: 'e.g. See you tomorrow.',
        btn: 'LET IT RUN',
        empty: 'Write an ending, even one word.'
      },
      ending: {
        'A': {
          no: 1, kicker: 'EASTER EGG · DELIVERED', title: 'IT ARRIVED',
          lines: [
            'The second the signal returned, the sentence arrived first.',
            'A little before the network. A little before dawn.',
            'The one who received it did not reply. But you know they read it.',
            'The fallback page sank back down. The little dinosaur stood still, its mouth empty.',
            'For the first time, it did not know where to run next.',
            'You sat there for a while. Outside, a car passed.'
          ],
          note: 'Every character made it.'
        },
        'A2': {
          no: 2, kicker: 'EASTER EGG · A SENTENCE WITH GAPS', title: 'IT STILL ARRIVED',
          lines: [
            'The letter arrived, but a few characters were missing.',
            'The one who received it read it three times and made it into another sentence.',
            'It read: “{readable}”',
            'Maybe that was better.',
            'The little dinosaur licked its lips and tasted a little rain.'
          ],
          note: 'A few characters never came back.'
        },
        'B': {
          no: 3, kicker: 'EASTER EGG · UNFINISHED', title: 'NEXT TIME',
          lines: [
            'It fell on the line. Characters scattered everywhere.',
            'The fallback page did not close. It picked them up one by one, put them in order, and waited for the next time the signal died.',
            'As you left, something flickered in the corner of the screen.',
            'Like a sentence that never got to finish.'
          ],
          note: 'All three signal dots were used.'
        },
        'C': {
          no: 4, kicker: 'EASTER EGG · THE BUS STOP', title: 'A LIT PLACE',
          lines: [
            'It left the letter on the bench.',
            'The lamp kept watch for it.',
            'The last bus came and went. No one took it.',
            'But everyone who passed read it once.',
            'Some words do not need to reach a hand. A lit place is enough.'
          ],
          note: 'It stopped at the second semicolon.'
        },
        'D': {
          no: 5, kicker: 'EASTER EGG · LEFT BEHIND', title: 'IT ONLY CARRIES ITSELF',
          lines: [
            'It swallowed the letter.',
            'The full stop stayed at the end of the line, and it kept running.',
            'From that day on, it ran faster.',
            'It no longer had anyone\'s words to deliver.',
            'It only carried itself.'
          ],
          note: 'For the first time, it ran for itself.'
        },
        'E': {
          no: 6, kicker: 'EASTER EGG · REWRITTEN', title: 'OFF THE LINE',
          lines: [
            'You changed the ending.',
            'It took the new half-sentence and ran again.',
            'This time it ran faster than the sentence.',
            'At the end of the line, it did not stop.',
            'It ran off the line.',
            'Only a small, bright dot was left on the screen.',
            'After that, every time the signal died, the dot came back.'
          ],
          note: 'You wrote the last half-sentence.'
        }
      },
      stats: {
        title: 'THIS RUN',
        dist: 'Distance',
        chars: 'Characters',
        hits: 'Breaks',
        graze: 'Near miss',
        route: 'Route',
        best: 'Best',
        routes: { line: 'the line', cable: 'the cable', rain: 'the rain', station: 'the bus stop', end: 'the end', rewrite: 'rewritten', endless: 'endless run' }
      },
      archive: {
        kicker: 'OFFLINE ARCHIVE',
        title: 'THE FULL STOP · {n}/6 COLLECTED',
        sub: 'They only wake when the signal is gone. Select a collected page to read it again.',
        locked: 'NOT COLLECTED',
        back: 'BACK',
        backList: 'BACK TO ARCHIVE',
        clear: 'Clear the offline archive',
        clearAsk: 'Clear it? This page will go blank again.',
        clearYes: 'CLEAR',
        clearNo: 'KEEP IT'
      },
      endless: {
        kicker: 'ENDLESS RUN · WHERE IT STOPPED',
        title: 'PAST THE DAWN',
        newBest: 'NEW RECORD',
        lines: [
          'No full stop, no bus stop ahead.',
          'Night turned to dawn and rain fell again, while it kept running along the line.',
          'This time, it carried the distance to {dist} M.'
        ],
        footLine: 'Endless run · Every 3 sparks restores 1 signal dot',
        again: 'RUN AGAIN',
        story: 'BACK TO THE FULL STOP'
      },
      buttons: {
        again: 'RUN AGAIN',
        endless: 'ENDLESS RUN',
        change: 'ANOTHER SENTENCE',
        archive: 'OPEN THE OFFLINE ARCHIVE',
        backHome: 'BACK TO NIGHTINGALE'
      },
      pause: {
        title: 'PAUSED',
        line: 'It stops and catches its breath.',
        resume: 'RESUME',
        leave: 'BACK TO NIGHTINGALE'
      },
      leave: {
        title: 'LEAVE?',
        line: 'The fallback page will remember this place. Next time the signal dies, it will still be running.',
        stay: 'KEEP RUNNING',
        go: 'LEAVE'
      },
      toasts: {
        online: 'The signal is back. The fallback page is sinking.',
        offline: 'The signal died again. It keeps running.',
        drop: '“{ch}” was knocked out.',
        get: 'Picked up “{ch}”.',
        all: 'The sentence is whole.',
        full: 'Signal restored.',
        milestone: '{m} M reached',
        newBest: 'New record · {m} M'
      }
    }
  };

  function T() { return isEn() ? TXT.en : TXT.zh; }

  /* =========================================================
     存档（独立于主存档）
     ========================================================= */
  function loadProgress() {
    var p = null;
    try { p = JSON.parse(storeGet(KEY) || 'null'); } catch (e) { p = null; }
    if (!p || typeof p !== 'object') p = {};
    if (!p.endings || typeof p.endings !== 'object') p.endings = {};
    if (typeof p.best !== 'number') p.best = 0;
    if (typeof p.bestEndless !== 'number') p.bestEndless = 0;
    if (typeof p.runs !== 'number') p.runs = 0;
    if (typeof p.mute !== 'boolean') p.mute = false;
    if (typeof p.lastLetter !== 'string') p.lastLetter = '';
    return p;
  }
  var P = loadProgress();
  function saveProgress() {
    try { storeSet(KEY, JSON.stringify(P)); } catch (e) {}
  }
  function endingCount() {
    var n = 0, k;
    for (k in P.endings) { if (P.endings.hasOwnProperty(k)) n++; }
    return n;
  }

  /* =========================================================
     画布 / 颜色
     ========================================================= */
  var PAL = {
    dawn:  { bg: [246, 245, 241], ink: [42, 42, 39], dim: [150, 148, 141], line: [58, 58, 56], glow: [176, 141, 85] },
    rain:  { bg: [220, 226, 226], ink: [44, 50, 53], dim: [126, 137, 140], line: [60, 68, 71], glow: [95, 127, 138] },
    night: { bg: [12, 17, 21], ink: [224, 231, 228], dim: [94, 107, 113], line: [184, 199, 196], glow: [232, 201, 154] }
  };
  function mix(a, b, t) {
    return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
  }
  function mixPal(a, b, t) {
    return {
      bg: mix(a.bg, b.bg, t),
      ink: mix(a.ink, b.ink, t),
      dim: mix(a.dim, b.dim, t),
      line: mix(a.line, b.line, t),
      glow: mix(a.glow, b.glow, t)
    };
  }
  function css(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')';
  }
  function paletteAt(d) {
    if (endless) {
      var cyc = d % 1600;
      if (cyc < 440) return { p: PAL.dawn, name: 'dawn', mix: 0 };
      if (cyc < 520) {
        var t1 = (cyc - 440) / 80;
        return { p: mixPal(PAL.dawn, PAL.rain, t1), name: t1 < .5 ? 'dawn' : 'rain', mix: t1 };
      }
      if (cyc < 960) return { p: PAL.rain, name: 'rain', mix: 0 };
      if (cyc < 1040) {
        var t2 = (cyc - 960) / 80;
        return { p: mixPal(PAL.rain, PAL.night, t2), name: t2 < .5 ? 'rain' : 'night', mix: t2 };
      }
      if (cyc < 1510) return { p: PAL.night, name: 'night', mix: 0 };
      var t3 = (cyc - 1510) / 90;
      return { p: mixPal(PAL.night, PAL.dawn, t3), name: t3 < .5 ? 'night' : 'dawn', mix: 0 };
    }
    if (d < 340) return { p: PAL.dawn, name: 'dawn', mix: 0 };
    if (d < 400) {
      var t = (d - 340) / 60;
      return { p: mixPal(PAL.dawn, PAL.rain, t), name: t < .5 ? 'dawn' : 'rain', mix: t };
    }
    if (d < 940) return { p: PAL.rain, name: 'rain', mix: 0 };
    if (d < 1000) {
      var u = (d - 940) / 60;
      return { p: mixPal(PAL.rain, PAL.night, u), name: u < .5 ? 'rain' : 'night', mix: u };
    }
    return { p: PAL.night, name: 'night', mix: 0 };
  }

  /* =========================================================
     DOM
     ========================================================= */
  var root = null, frame = null, canvas = null, ctx = null;
  var hudDist = null, hudHi = null, hudDots = null, hudBrand = null;
  var progEl = null, progFill = null;
  var letterEl = null, beatEl = null, beatFoot = null, hintEl = null, toastEl = null;
  var pageEl = null, screenEl = null, stageEl = null;
  var muteBtn = null, pauseBtn = null, closeBtn = null;
  var built = false;
  var isOpen = false;
  var previousFocus = null;
  var didHold = false;
  var cueEl = null, entryFrom = '';
  var REDUCE = false;
  try { REDUCE = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function syncLocaleUI() {
    if (!root) return;
    root.setAttribute('aria-label', isEn() ? 'Offline fallback page: The Full Stop' : '离线备用页：句号');
    if (canvas) {
      canvas.setAttribute('aria-label', isEn() ? 'A small dinosaur running along a line. Space to jump.' : '一条线，一只小恐龙。按空格跳过障碍。');
    }
    var bl = $('.ngd__brandLong', root);
    var bs = $('.ngd__brandShort', root);
    if (bl) bl.textContent = endless ? T().hud.brandEndless : T().hud.brand;
    if (bs) bs.textContent = T().hud.brandShort;
    if (closeBtn) closeBtn.textContent = T().hud.close;
    var lh = $('.ngd__letterhead', root);
    var lf = $('.ngd__letterfoot', root);
    if (lh) lh.textContent = T().hud.sheetTitle;
    if (lf) lf.textContent = T().hud.sheetFoot;
    updatePauseBtn();
    updateMute();
  }

  function updatePauseBtn() {
    if (!pauseBtn) return;
    var show = (state === 'run' || state === 'paused');
    pauseBtn.style.display = show ? '' : 'none';
    var isP = (state === 'paused');
    pauseBtn.innerHTML = isP ? '▶' : '‖';
    pauseBtn.setAttribute('aria-label', isP ? T().hud.resume : T().hud.pause);
    pauseBtn.setAttribute('title', isP ? T().hud.resume : T().hud.pause);
  }

  function build() {
    if (built) return;
    built = true;

    root = ce('div', 'ngd');
    root.id = 'ngd';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-hidden', 'true');

    root.innerHTML =
      '<div class="ngd__wash" aria-hidden="true"></div>' +
      '<div class="ngd__frame">' +
        '<header class="ngd__hud">' +
          '<div class="ngd__brand"><i class="ngd__lamp" aria-hidden="true"></i><span class="ngd__brandLong"></span><span class="ngd__brandShort"></span></div>' +
          '<div class="ngd__meters">' +
            '<span class="ngd__hi"><b>' + esc(T().hud.hi) + '</b> 0000</span>' +
            '<span class="ngd__dist">0000 <i>' + esc(T().hud.m) + '</i></span>' +
            '<span class="ngd__dots" role="img"></span>' +
          '</div>' +
          '<div class="ngd__acts">' +
            '<button type="button" class="ngd__iconbtn ngd__pausebtn" data-act="pause" style="display:none">‖</button>' +
            '<button type="button" class="ngd__iconbtn" data-act="mute"></button>' +
            '<button type="button" class="ngd__close" data-act="close">' + esc(T().hud.close) + '</button>' +
          '</div>' +
          '<div class="ngd__prog" aria-hidden="true">' +
            '<i class="ngd__progFill"></i>' +
            '<b class="ngd__progMark" style="left:25%"></b>' +
            '<b class="ngd__progMark" style="left:62.5%"></b>' +
          '</div>' +
        '</header>' +
        '<div class="ngd__stage">' +
          '<canvas id="ngdCanvas"></canvas>' +
          '<div class="ngd__scan" aria-hidden="true"></div>' +
          '<div class="ngd__beat" aria-live="polite"></div>' +
          '<div class="ngd__screen" aria-live="polite"></div>' +
        '</div>' +
        '<footer class="ngd__foot">' +
          '<div class="ngd__letterhead" aria-hidden="true"></div>' +
          '<div class="ngd__beatfoot" aria-live="polite"></div>' +
          '<div class="ngd__letter" aria-live="polite"></div>' +
          '<div class="ngd__hint"></div>' +
          '<div class="ngd__letterfoot" aria-hidden="true"></div>' +
        '</footer>' +
        '<div class="ngd__page" aria-live="polite"></div>' +
        '<div class="ngd__toast" role="status" aria-live="polite"></div>' +
      '</div>';

    doc.body.appendChild(root);

    frame = $('.ngd__frame', root);
    canvas = $('#ngdCanvas', root);
    ctx = canvas.getContext('2d');
    stageEl = $('.ngd__stage', root);
    pageEl = $('.ngd__page', root);
    screenEl = $('.ngd__screen', root);
    letterEl = $('.ngd__letter', root);
    beatEl = $('.ngd__beat', root);
    beatFoot = $('.ngd__beatfoot', root);
    hintEl = $('.ngd__hint', root);
    toastEl = $('.ngd__toast', root);
    hudDist = $('.ngd__dist', root);
    hudHi = $('.ngd__hi', root);
    hudDots = $('.ngd__dots', root);
    hudBrand = $('.ngd__brand', root);
    progEl = $('.ngd__prog', root);
    progFill = $('.ngd__progFill', root);
    pauseBtn = $('[data-act="pause"]', root);
    muteBtn = $('[data-act="mute"]', root);
    closeBtn = $('[data-act="close"]', root);

    syncLocaleUI();
    hintEl.textContent = isTouch() ? T().intro.noteTouch : T().intro.note;

    root.addEventListener('click', onClick, false);
    /* window 捕获阶段先接：主应用在 document 上有快捷键，
       不先接住的话 P / 空格会被它拿去翻页 */
    global.addEventListener('keydown', onKey, true);
    global.addEventListener('keyup', onKeyUp, true);
    global.addEventListener('blur', onWindowBlur, false);
    root.addEventListener('touchstart', onTouchStart, false);
    root.addEventListener('touchmove', onTouchMove, false);
    root.addEventListener('touchend', onTouchEnd, false);
    root.addEventListener('touchcancel', onTouchEnd, false);
    root.addEventListener('mousedown', onMouseDown, false);
    doc.addEventListener('mouseup', onMouseUp, false);
    doc.addEventListener('visibilitychange', onVisibility, false);
    global.addEventListener('resize', onResize, false);
    global.addEventListener('offline', onOffline, false);
    global.addEventListener('online', onOnline, false);
    if (global.MutationObserver) {
      try {
        new MutationObserver(onResize).observe(stageEl, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
  }

  /* =========================================================
     状态
     ========================================================= */
  var state = 'idle';        // idle | run | choice | response | paused | dying | page | ending
  var pageName = '';
  var paused = false;
  var endless = false;
  var letter = '';
  var chars = [];            // { ch, collect, got }
  var lastGot = [];          // collect order
  var dots = 3;
  var hits = 0;
  var grazeCount = 0;
  var endlessSparks = 0;
  var traveled = 0;
  var distance = 0;
  var act = 1;
  var route = 'line';
  var speedBase = 7.2;
  var mode = '';
  var obstacles = [];
  var flies = [];
  var particles = [];
  var splashes = [];
  var nextObstacle = 0;
  var nextFly = 0;
  var nextMilestone = 200;
  var bestBroken = false;
  var cpDone = { '1': false, '2': false, '3': false };
  var beatsShown = {};
  var beatQueue = [], beatBusy = false, beatTimer = 0;
  var phaseName = 'dawn';
  var shake = 0, flash = 0;
  var invuln = 0;            // 碰撞后的短暂无敌保护（秒）
  var coyoteT = 0;           // 土狼时间（秒）
  var jumpBufT = 0;          // 跳跃预输入缓冲（秒）
  var jumpHoldT = 0;         // 可变跳高持续时间（秒）
  var jumpHeld = false;
  var duckHeld = false;
  var resumeRamp = 1;        // 暂停/选择恢复后的速度渐入因子
  var stepDustT = 0;
  var trailT = 0;
  var lastFrame = 0, rafId = 0;
  var hudTick = 0;
  var dino = { x: 104, y: 0, vy: 0, onGround: true, duck: false, frame: 0, frameT: 0, blink: 0, blinkT: 3 };
  var groundY = 280;
  var scale = 1;
  var logicalH = 360;
  var diedAt = 0;
  var endingShown = false;
  var toastTimer = 0;
  var hintTimer = 0;
  var pendingOnlineToast = false;
  var stars = [], buildings = [], rainDrops = [], clouds = [], grain = [], groundMarks = [];
  var idleT = 0;
  var lastCheckpoint = 0;
  var screenAction = null;
  var archiveConfirm = false;
  var archiveViewId = '';
  var touchStartY = 0, touchStartX = 0, touchSwiped = false, touchJumpHeld = false;

  /* =========================================================
     绘制资源
     ========================================================= */
  /* 位形参考 Chromium 离线页那只小恐龙（BSD-3-Clause），按 26×28 重画；
     眼睛是位图上的两个空洞，蹲下时整只往下沉，靠地面裁掉腿。 */
  var DINO_W = 26, DINO_H = 28, DINO_S = 2;   /* 52 × 56 像素 */
  var DINO_H_PX = DINO_H * DINO_S;
  var DINO_RUN = [
    '..........................',
    '..........................',
    '..............##########..',
    '.............############.',
    '.............##..########.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............######.......',
    '.............#########....',
    '.#..........######........',
    '.#........########........',
    '.##......###########......',
    '.###....############......',
    '.####..###########.#......',
    '.#################........',
    '.#################........',
    '..################........',
    '...##############.........',
    '....############..........',
    '.....##########...........',
    '......########............',
    '......#####.#####.........',
    '......###....###..........',
    '......###....###..........',
    '.....#####..######........',
    '....######..#######.......'
  ];
  var DINO_RUN2 = [
    '..........................',
    '..........................',
    '..............##########..',
    '.............############.',
    '.............##..########.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............######.......',
    '.............#########....',
    '.#..........######........',
    '.#........########........',
    '.##......###########......',
    '.###....############......',
    '.####..###########.#......',
    '.#################........',
    '.#################........',
    '..################........',
    '...##############.........',
    '....############..........',
    '.....##########...........',
    '......########............',
    '.......#########..........',
    '........###...###.........',
    '........###....#####......',
    '.......#####....#####.....',
    '......#######.............'
  ];
  var DINO_JUMP = [
    '..........................',
    '..........................',
    '..............##########..',
    '.............############.',
    '.............##..########.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............######.......',
    '.............#########....',
    '.#..........######........',
    '.#........########........',
    '.##......###########......',
    '.###....############......',
    '.####..###########.#......',
    '.#################........',
    '.#################........',
    '..################........',
    '...##############.........',
    '....############..........',
    '.....##########...........',
    '......########............',
    '.......####..####.........',
    '.....#####....#####.......',
    '....#####......#####......',
    '..........................',
    '..........................'
  ];
  var DINO_DUCK_W = 34, DINO_DUCK_H = 18;   /* 68 × 36 像素：压低身子前探奔跑 */
  var DINO_DUCK_H_PX = DINO_DUCK_H * DINO_S;
  var DINO_DUCK1 = [
    '..................................',
    '......................##########..',
    '.....................############.',
    '.....................##..########.',
    '.....................############.',
    '.#..................#############.',
    '.##...............###############.',
    '.####...........#################.',
    '.######.......##########..........',
    '..########################........',
    '...#####################..........',
    '.....##################...........',
    '.......##############.............',
    '........####...####...............',
    '........###.....###...............',
    '........###.....#####.............',
    '.......#####....######............',
    '......######......................'
  ];
  var DINO_DUCK2 = [
    '..................................',
    '......................##########..',
    '.....................############.',
    '.....................##..########.',
    '.....................############.',
    '.#..................#############.',
    '.##...............###############.',
    '.####...........#################.',
    '.######.......##########..........',
    '..########################........',
    '...#####################..........',
    '.....##################...........',
    '.......##############.............',
    '.........####..####...............',
    '..........###...###...............',
    '.........#####...###..............',
    '.........#####..#####.............',
    '................######............'
  ];
  var DINO_HURT = [
    '..........................',
    '..........................',
    '..............##########..',
    '.............#...########.',
    '.............#.#.########.',
    '.............#...########.',
    '.............############.',
    '.............############.',
    '.............############.',
    '.............######.......',
    '.............#########....',
    '.#..........######........',
    '.#........########........',
    '.##......###########......',
    '.###....############......',
    '.####..###########.#......',
    '.#################........',
    '.#################........',
    '..################........',
    '...##############.........',
    '....############..........',
    '.....##########...........',
    '......########............',
    '......#####.#####.........',
    '......###....###..........',
    '......###....###..........',
    '.....#####..######........',
    '....######..#######.......'
  ];
  var BIRD_1 = [
    '........###.........',
    '.......####.........',
    '......#####.........',
    '....########........',
    '..#############.....',
    '##################..',
    '....################',
    '......###########...',
    '........######......',
    '....................',
    '....................',
    '....................'
  ];
  var BIRD_2 = [
    '....................',
    '....................',
    '....................',
    '....######..........',
    '..############......',
    '##################..',
    '....################',
    '......###########...',
    '.......######.......',
    '........####........',
    '.........###........',
    '..........##........'
  ];
  var CACTUS = [
    '......##........',
    '......##........',
    '..##..##..##....',
    '..##..##..##....',
    '..##..##..##....',
    '..##..##..##....',
    '..##..##..##....',
    '..##########....',
    '......##........',
    '......##........',
    '......##........',
    '......##........',
    '......##........',
    '......##........',
    '......##........'
  ];
  var CACTUS_BIG = [
    '........##......',
    '...##...##......',
    '...##...##..##..',
    '...##...##..##..',
    '...##...##..##..',
    '...##...##..##..',
    '...##...##..##..',
    '...##########...',
    '........##......',
    '........##......',
    '........##......',
    '........##......',
    '........##......',
    '........##......',
    '........##......',
    '........##......',
    '........##......'
  ];

  function bitmap(bm, x, y, s, color) {
    ctx.fillStyle = color;
    for (var r = 0; r < bm.length; r++) {
      var row = bm[r];
      for (var q = 0; q < row.length; q++) {
        if (row.charAt(q) === '#') {
          ctx.fillRect(x + q * s, y + r * s, s, s);
        }
      }
    }
  }

  function drawDino(pal) {
    var s = DINO_S;
    var isHurt = (state === 'dying' || invuln > 0.72);
    var isDuck = !isHurt && dino.onGround && dino.duck;
    var bm;
    if (isHurt) bm = DINO_HURT;
    else if (!dino.onGround) bm = DINO_JUMP;
    else if (isDuck) bm = (dino.frame ? DINO_DUCK2 : DINO_DUCK1);
    else bm = (dino.frame ? DINO_RUN2 : DINO_RUN);

    var y = isDuck ? (groundY - DINO_DUCK_H_PX) : dino.y;
    var alpha = 1;
    if (invuln > 0 && state !== 'dying') {
      alpha = (Math.sin(invuln * 34) > 0) ? 0.36 : 0.96;
    }

    /* 脚下柔和接地影：起跳越高阴影越淡越小，空间感更清晰 */
    var airH = Math.max(0, (groundY - DINO_H_PX) - dino.y);
    var shScale = Math.max(0.35, 1 - airH / 170);
    var shW = (isDuck ? 54 : 38) * shScale;
    ctx.fillStyle = css(pal.ink, 0.14 * shScale * alpha);
    ctx.fillRect(Math.round(dino.x + (isDuck ? 8 : 6) + ((isDuck ? 54 : 38) - shW) * 0.5), groundY + 2, Math.round(shW), 2);

    bitmap(bm, dino.x, y, s, css(pal.ink, alpha));

    /* 眼睛：位图上留的两个空；眨眼时用身体色盖住（受伤睁大眼时不眨） */
    if (!isHurt && dino.blink > 0) {
      ctx.fillStyle = css(pal.ink, alpha);
      if (isDuck) ctx.fillRect(dino.x + 46, y + 6, 4, 2);
      else ctx.fillRect(dino.x + 28, y + 8, 4, 4);
    }

    /* 嘴里叼着的字：有字或无尽模式拾到光点时亮起暖光 */
    var got = endless ? endlessSparks : gotCount();
    if (got > 0 && state !== 'dying') {
      var pulse = 0.55 + 0.35 * Math.sin(idleT * 4.5);
      var mx = isDuck ? (dino.x + 58) : (dino.x + 38);
      var my = isDuck ? (y + 12) : (y + 17);
      var glowR = Math.min(12, 6 + got * 0.8);
      var mg = ctx.createRadialGradient(mx + 3, my + 1, 0, mx + 3, my + 1, glowR);
      mg.addColorStop(0, css(pal.glow, pulse * 0.55 * alpha));
      mg.addColorStop(1, css(pal.glow, 0));
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx + 3, my + 1, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(pal.glow, Math.min(1, pulse + 0.15) * alpha);
      ctx.fillRect(mx, my, 8, 3);
    }
  }

  function drawCactus(x, y, s, pal, big) {
    var bm = big ? CACTUS_BIG : CACTUS;
    var w = bm[0].length * s;
    bitmap(bm, x, y, s, css(pal.ink));
    /* 左侧一点高光，和 Chrome 那张图一样只有两层灰 */
    ctx.fillStyle = css(pal.bg, 0.22);
    for (var r = 0; r < bm.length; r++) {
      for (var q = 0; q < bm[r].length; q++) {
        if (bm[r].charAt(q) === '#' && (q === 0 || bm[r].charAt(q - 1) !== '#')) {
          ctx.fillRect(x + q * s, y + r * s, s, s);
        }
      }
    }
    return w;
  }

  function px(x, y, w, h, pal, alpha) {
    ctx.fillStyle = css(pal.ink, alpha == null ? 1 : alpha);
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawUmbrella(o, pal) {
    var x = o.x, y = o.y;
    /* 伞面：三层台阶，比一行线厚一点，才像伞 */
    px(x + 9, y + 1, 22, 4, pal);
    px(x + 5, y + 5, 30, 4, pal);
    px(x + 1, y + 9, 38, 4, pal);
    /* 伞骨之间的缺口 */
    ctx.fillStyle = css(pal.bg, .9);
    ctx.fillRect(x + 13, y + 5, 2, 3);
    ctx.fillRect(x + 25, y + 5, 2, 3);
    ctx.fillRect(x + 9, y + 9, 2, 3);
    ctx.fillRect(x + 29, y + 9, 2, 3);
    /* 断掉的一根伞骨 */
    ctx.fillStyle = css(pal.ink, .55);
    ctx.fillRect(x + 3, y + 13, 2, 6);
    ctx.fillRect(x + 5, y + 18, 2, 3);
    /* 伞柄与弯钩 */
    px(x + 18, y + 13, 3, 26, pal);
    px(x + 11, y + 36, 10, 3, pal);
    px(x + 9, y + 33, 3, 4, pal);
  }

  function drawClock(o, pal) {
    var x = o.x + 15, y = o.y + 15, r = 13;
    ctx.strokeStyle = css(pal.ink);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = css(pal.ink);
    ctx.fillRect(x - 1, y - r - 3, 4, 3);
    /* 指针停在 11:11 */
    ctx.strokeStyle = css(pal.ink);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y - 5);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 7);
    ctx.stroke();
    ctx.fillRect(x - 1, y - 1, 3, 3);
  }

  function drawBottle(o, pal) {
    var x = o.x, y = o.y;
    px(x + 5, y, 8, 5, pal);
    px(x + 3, y + 5, 12, 4, pal);
    px(x + 2, y + 9, 14, 23, pal);
    ctx.fillStyle = css(pal.bg, 0.55);
    ctx.fillRect(x + 5, y + 13, 8, 9);
    px(x + 5, y + 25, 8, 2, pal, 0.45);
  }

  function drawTicket(o, pal) {
    var bob = Math.sin(idleT * 5.2 + (o.ph || 0)) * 2.5;
    var x = o.x, y = o.y + bob, w = 40, h = 18;
    /* 飘行尾迹 */
    ctx.fillStyle = css(pal.dim, 0.25);
    ctx.fillRect(Math.round(x + w + 4), Math.round(y + 5), 10, 1);
    ctx.fillRect(Math.round(x + w + 7), Math.round(y + 11), 6, 1);
    px(x, y, w, h, pal);
    ctx.fillStyle = css(pal.bg);
    ctx.beginPath();
    ctx.arc(x, y + h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w, y + h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(pal.bg, 0.75);
    for (var i = 0; i < 4; i++) ctx.fillRect(x + 8 + i * 7, y + 8, 4, 2);
    ctx.fillStyle = css(pal.ink);
    ctx.fillRect(x + 7, y + 4, 3, 3);
  }

  function drawBird(o, pal) {
    var flap = (Math.floor(idleT * 7.5 + (o.ph || 0)) % 2 === 0);
    var bm = flap ? BIRD_1 : BIRD_2;
    var bob = Math.sin(idleT * 4.5 + (o.ph || 0)) * 2.5;
    bitmap(bm, Math.round(o.x), Math.round(o.y + bob), 2, css(pal.ink));
    /* 尾尖一点微光，夜里也能提前看清高度 */
    ctx.fillStyle = css(pal.glow, 0.45);
    ctx.fillRect(Math.round(o.x + 36), Math.round(o.y + bob + 10), 4, 2);
  }

  function drawLantern(o, pal) {
    var x = o.x, y = o.y;
    /* 提手 */
    ctx.strokeStyle = css(pal.ink);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 14, y + 8, 7, Math.PI, 0);
    ctx.stroke();
    /* 灯身 */
    px(x + 3, y + 8, 22, 22, pal);
    /* 发光 */
    var g = ctx.createRadialGradient(x + 14, y + 18, 1, x + 14, y + 18, 22);
    g.addColorStop(0, css(pal.glow, 0.55));
    g.addColorStop(1, css(pal.glow, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - 10, y - 4, 48, 46);
    /* 窗 */
    ctx.fillStyle = css(pal.bg, 0.8);
    ctx.fillRect(x + 7, y + 12, 14, 13);
    px(x + 13, y + 12, 2, 13, pal, 0.7);
    px(x + 7, y + 18, 14, 2, pal, 0.7);
  }

  function drawBubble(o, pal) {
    var bob = Math.sin(idleT * 3.8 + (o.ph || 0)) * 4;
    var x = o.x + 12, y = o.y + 12 + bob, r = 11;
    ctx.strokeStyle = css(pal.ink, 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = css(pal.bg, 0.55);
    ctx.beginPath();
    ctx.arc(x, y, r - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(pal.ink, 0.5);
    ctx.fillRect(x - 5, y - 6, 3, 3);
    ctx.fillRect(x + 4, y + 4, 2, 2);
  }

  function drawObstacle(o, pal) {
    if (o.kind === 'cactusS') { drawCactus(o.x, o.y, 3, pal, false); }
    else if (o.kind === 'cactusL') { drawCactus(o.x, o.y, 3, pal, true); }
    else if (o.kind === 'cactusD') {
      drawCactus(o.x, o.y, 3, pal, false);
      drawCactus(o.x + 26, o.y - 8, 3, pal, true);
    }
    else if (o.kind === 'umbrella') { drawUmbrella(o, pal); }
    else if (o.kind === 'clock') { drawClock(o, pal); }
    else if (o.kind === 'bottle') { drawBottle(o, pal); }
    else if (o.kind === 'ticket') { drawTicket(o, pal); }
    else if (o.kind === 'bird') { drawBird(o, pal); }
    else if (o.kind === 'lantern') { drawLantern(o, pal); }
    else if (o.kind === 'bubble') { drawBubble(o, pal); }
  }

  /* =========================================================
     尺寸 / 背景
     ========================================================= */
  function resize() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var oldGround = groundY;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    LW = rect.width < 640 ? 560 : 900;
    scale = canvas.width / LW;
    logicalH = canvas.height / scale;
    groundY = logicalH - Math.max(44, Math.min(78, logicalH * 0.18));
    var dy = groundY - oldGround;
    if (dy && obstacles.length) {
      for (var i = 0; i < obstacles.length; i++) obstacles[i].y += dy;
      for (var j = 0; j < flies.length; j++) flies[j].y += dy;
    }
    if (dino.onGround) dino.y = groundY - DINO_H_PX;
    else dino.y += dy;
    buildScenery();
    ctx.imageSmoothingEnabled = false;
  }

  function buildScenery() {
    stars = [];
    for (var i = 0; i < 46; i++) {
      stars.push({ x: Math.random() * LW, y: rand(18, groundY - 120), r: Math.random() < .2 ? 2 : 1, ph: Math.random() * 6.28 });
    }
    grain = [];
    for (var g = 0; g < 90; g++) {
      grain.push({ x: Math.random() * LW, y: Math.random() * (groundY - 10), a: rand(.025, .075), s: Math.random() < .18 ? 2 : 1 });
    }
    buildings = [];
    for (var layer = 0; layer < 2; layer++) {
      var x = -60 - layer * 30;
      while (x < LW + 100) {
        var w = rand(24, 58) + layer * 6;
        var h = (layer ? rand(34, 96) : rand(22, 64));
        buildings.push({
          x: x, w: w, h: h, layer: layer,
          win: layer === 1 && Math.random() < .55,
          roof: Math.random() < .3 ? (Math.random() < .5 ? 'tank' : 'ant') : '',
          seed: Math.random()
        });
        x += w + rand(10, 28) + layer * 12;
      }
    }
    rainDrops = [];
    for (var k = 0; k < 64; k++) {
      rainDrops.push({ x: Math.random() * LW, y: Math.random() * logicalH, v: rand(8, 15), l: rand(7, 16) });
    }
    clouds = [];
    for (var c = 0; c < 4; c++) {
      clouds.push({ x: rand(0, LW), y: rand(24, Math.max(90, groundY * .38)), w: rand(26, 58), s: rand(.4, 1) });
    }
    /* 确定性的地面纹理：稳定滚动，不再每帧闪烁 */
    groundMarks = [];
    var gx = 0;
    while (gx < LW + 180) {
      groundMarks.push({
        x: gx,
        dy: Math.random() < .55 ? 7 : 12,
        w: randi(3, 10),
        a: rand(.3, .58)
      });
      gx += rand(28, 74);
    }
  }

  function drawSky(pal, phase) {
    var g = ctx.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, css(pal.bg));
    g.addColorStop(.62, css(mix(pal.bg, pal.ink, .035)));
    g.addColorStop(.96, css(mix(pal.bg, pal.ink, .09)));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LW, logicalH);

    /* 地平线的一层暖光：纸不是纯白的 */
    var hg = ctx.createLinearGradient(0, groundY - 120, 0, groundY);
    hg.addColorStop(0, css(pal.glow, 0));
    hg.addColorStop(1, css(pal.glow, phase === 'night' ? .055 : .045));
    ctx.fillStyle = hg;
    ctx.fillRect(0, groundY - 120, LW, 120);

    /* 一枚很淡的太阳 / 月亮，给空天一个落点 */
    var mx = LW * .78, my = Math.max(64, logicalH * .19), mr = Math.max(18, Math.min(30, logicalH * .065));
    var mg = ctx.createRadialGradient(mx, my, mr * .2, mx, my, mr * 4.2);
    mg.addColorStop(0, css(pal.glow, phase === 'night' ? .12 : .09));
    mg.addColorStop(1, css(pal.glow, 0));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(pal.glow, phase === 'night' ? .16 : .12);
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    if (phase === 'night') {
      ctx.fillStyle = css(pal.bg, .88);
      ctx.beginPath();
      ctx.arc(mx + mr * .38, my - mr * .2, mr * .92, 0, Math.PI * 2);
      ctx.fill();
    }

    if (phase === 'night' || (phase === 'rain' && pal.bg[0] < 120)) {
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var tw = .4 + .6 * (0.5 + 0.5 * Math.sin(idleT * 1.7 + st.ph));
        ctx.fillStyle = css(pal.ink, .18 + .35 * tw);
        ctx.fillRect(st.x, st.y, st.r, st.r);
      }
    }

    /* 上一封信留下的折痕 */
    var crease = phase === 'night' ? .045 : .07;
    ctx.strokeStyle = css(pal.dim, crease);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, logicalH * .34);
    ctx.lineTo(LW, logicalH * .34 + 4);
    ctx.moveTo(0, logicalH * .47);
    ctx.lineTo(LW, logicalH * .47 - 3);
    ctx.stroke();

    /* 纸的颗粒 */
    for (var k = 0; k < grain.length; k++) {
      var gr = grain[k];
      ctx.fillStyle = css(pal.dim, gr.a);
      ctx.fillRect(gr.x, gr.y, gr.s, gr.s);
    }
  }

  function drawBuildings(pal, phase) {
    var base = phase === 'night' ? [.30, .50] : [.085, .17];
    var wrap = LW + 220;
    for (var layer = 0; layer < 2; layer++) {
      var scroll = (traveled * (layer ? .085 : .035)) % wrap;
      for (var i = 0; i < buildings.length; i++) {
        var b = buildings[i];
        if (b.layer !== layer) continue;
        var x = b.x - scroll;
        if (x < -140) x += wrap;
        if (x > LW + 140) x -= wrap;
        var y = groundY - b.h;
        ctx.fillStyle = css(pal.ink, base[layer] * (0.85 + b.seed * .3));
        ctx.fillRect(x, y, b.w, b.h);
        /* 屋顶：水箱 / 天线 / 一小截女儿墙 */
        if (b.roof === 'tank' && b.w > 30) {
          ctx.fillRect(x + b.w * .18, y - 7, b.w * .28, 6);
          ctx.fillRect(x + b.w * .22, y - 9, 2, 2);
        } else if (b.roof === 'ant' && b.w > 26) {
          ctx.fillRect(x + b.w * .62, y - 14, 1, 14);
          ctx.fillRect(x + b.w * .62 - 3, y - 8, 7, 1);
        } else {
          ctx.fillRect(x + 2, y - 3, Math.max(6, b.w * .3), 3);
        }
        if (phase === 'night' && b.win) {
          ctx.fillStyle = css(pal.glow, .22);
          for (var r = 0; r < 3; r++) {
            for (var c = 0; c < 2; c++) {
              if ((r + c + Math.floor(b.seed * 10)) % 4 !== 0) {
                ctx.fillRect(x + 7 + c * 14, y + 12 + r * 17, 3, 4);
              }
            }
          }
        }
      }
    }
  }

  function drawClouds(pal, phase) {
    var alpha = phase === 'night' ? .10 : .20;
    var tint = mix(pal.ink, pal.bg, .38);
    for (var i = 0; i < clouds.length; i++) {
      var cl = clouds[i];
      var x = (cl.x - traveled * 0.10 * cl.s) % (LW + 140);
      if (x < -80) x += LW + 140;
      ctx.fillStyle = css(tint, alpha);
      var y = cl.y;
      if (phase === 'night') {
        ctx.fillRect(x, y, cl.w, 1);
        ctx.fillRect(x + 9, y + 4, cl.w * .55, 1);
      } else {
        ctx.fillRect(x + 4, y + 1, cl.w * .62, 4);
        ctx.fillRect(x, y + 4, cl.w, 3);
        ctx.fillRect(x + 10, y + 7, cl.w * .7, 2);
      }
    }
  }

  function stepRain(dt, strength) {
    if (strength <= 0) return;
    for (var i = 0; i < rainDrops.length; i++) {
      var r = rainDrops[i];
      r.x -= 2.2 * strength * dt;
      r.y += r.v * strength * dt;
      if (r.y > groundY || r.x < -10) {
        if (r.y > groundY && splashes.length < 24 && Math.random() < 0.35 * strength) {
          splashes.push({ x: r.x, life: 1 });
        }
        r.x = Math.random() * LW + 40;
        r.y = rand(-40, groundY * .45);
      }
    }
    for (var s = splashes.length - 1; s >= 0; s--) {
      splashes[s].life -= 0.08 * dt;
      splashes[s].x -= (state === 'run' ? currentSpeed() * 0.5 : 0) * dt;
      if (splashes[s].life <= 0) splashes.splice(s, 1);
    }
  }

  function drawRain(pal, strength) {
    if (strength <= 0) return;
    ctx.fillStyle = css(pal.ink, .22 * strength);
    for (var i = 0; i < rainDrops.length; i++) {
      var r = rainDrops[i];
      ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, r.l);
    }
    for (var s = 0; s < splashes.length; s++) {
      var sp = splashes[s];
      var a = Math.max(0, sp.life) * 0.45 * strength;
      var spread = Math.round((1 - sp.life) * 6);
      ctx.fillStyle = css(pal.ink, a);
      ctx.fillRect(Math.round(sp.x - spread), groundY - 2, 2, 1);
      ctx.fillRect(Math.round(sp.x + spread), groundY - 2, 2, 1);
    }
  }

  function drawGround(pal, phase) {
    /* 电缆路线：远景电线杆与脚下微微脉动的信号线 */
    if (mode === 'cable' && !endless) {
      var poleGap = 280;
      var poleOff = (traveled * 0.42) % poleGap;
      ctx.fillStyle = css(pal.ink, phase === 'night' ? .26 : .14);
      for (var pxp = -poleOff; pxp < LW + poleGap; pxp += poleGap) {
        ctx.fillRect(Math.round(pxp), groundY - 122, 2, 122);
        ctx.fillRect(Math.round(pxp - 10), groundY - 114, 22, 2);
      }
      ctx.strokeStyle = css(pal.glow, phase === 'night' ? .28 : .22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var cx = 0; cx <= LW; cx += 40) {
        var sag = Math.sin((cx + poleOff) / poleGap * Math.PI) * 8;
        if (cx === 0) ctx.moveTo(cx, groundY - 112 + sag);
        else ctx.lineTo(cx, groundY - 112 + sag);
      }
      ctx.stroke();
    }

    ctx.fillStyle = css(pal.line, phase === 'night' ? .95 : .9);
    ctx.fillRect(0, groundY, LW, 2);
    if (phase === 'night' || mode === 'cable') {
      ctx.fillStyle = css(pal.glow, mode === 'cable' ? .22 : .13);
      ctx.fillRect(0, groundY - 2, LW, 1);
    }

    var span = LW + 180;
    var off = traveled % span;
    for (var m = 0; m < groundMarks.length; m++) {
      var gm = groundMarks[m];
      var x = gm.x - off;
      if (x < -20) x += span;
      if (x <= LW) {
        ctx.fillStyle = css(pal.line, gm.a);
        ctx.fillRect(Math.round(x), groundY + gm.dy, gm.w, 1);
      }
    }
    if (phase === 'rain' || mode === 'rain') {
      ctx.fillStyle = css(pal.dim, .25);
      for (var i = 0; i < 4; i++) {
        var px2 = (i * 241 - traveled * .5) % (LW + 80);
        if (px2 < -40) px2 += LW + 80;
        ctx.fillRect(Math.round(px2), groundY + 15, 34, 2);
      }
    }
  }

  function drawTowerAt(pal, bx) {
    var top = groundY - 152;
    var x = Math.round(bx);
    ctx.fillStyle = css(pal.ink, .55);
    ctx.fillRect(x, top, 2, 152);
    ctx.fillRect(x + 38, top, 2, 152);
    for (var i = 0; i < 8; i++) {
      var yy = top + i * 19;
      ctx.fillRect(x, yy, 40, 1);
    }
    ctx.fillRect(x - 6, top + 14, 52, 1);
    ctx.fillRect(x + 19, top - 14, 2, 14);
    var blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(idleT * 3.0));
    var lg = ctx.createRadialGradient(x + 20, top - 16, 1, x + 20, top - 16, 18);
    lg.addColorStop(0, css(pal.glow, blink * .55));
    lg.addColorStop(1, css(pal.glow, 0));
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(x + 20, top - 16, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(pal.glow, blink);
    ctx.fillRect(x + 18, top - 18, 4, 4);
    ctx.fillStyle = css(pal.ink, .4);
    ctx.fillRect(x + 14, top + 26, 12, 2);
    ctx.fillRect(x + 12, top + 52, 16, 2);
  }

  function drawStationAt(pal, bx) {
    var x = Math.round(bx);
    var y = groundY;
    /* 站台雨棚与灯柱 */
    ctx.fillStyle = css(pal.ink, .62);
    ctx.fillRect(x, y - 82, 92, 3);
    ctx.fillRect(x + 8, y - 79, 3, 79);
    ctx.fillRect(x + 80, y - 79, 3, 79);
    /* 长椅 */
    ctx.fillStyle = css(pal.ink, .48);
    ctx.fillRect(x + 22, y - 16, 46, 3);
    ctx.fillRect(x + 26, y - 13, 2, 13);
    ctx.fillRect(x + 62, y - 13, 2, 13);
    /* 亮着的一盏孤灯 */
    var lx = x + 46, ly = y - 74;
    var g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58);
    g.addColorStop(0, css(pal.glow, .42));
    g.addColorStop(1, css(pal.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(pal.glow, .95);
    ctx.fillRect(lx - 4, ly - 2, 8, 4);
  }

  function drawFullStopAt(pal, bx) {
    var x = Math.round(bx);
    var cy = groundY - 22;
    var pulse = 0.72 + 0.28 * Math.sin(idleT * 2.8);
    var g = ctx.createRadialGradient(x, cy, 4, x, cy, 44);
    g.addColorStop(0, css(pal.glow, .45 * pulse));
    g.addColorStop(1, css(pal.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = css(pal.glow, .9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, cy, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = css(pal.glow, .35);
    ctx.beginPath();
    ctx.arc(x, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  /* 临近检查点时，让真实地标从右侧地平线滑入 */
  function drawLandmarks(pal) {
    if (endless) return;
    if (distance > 340 && distance < 450) {
      var x1 = dino.x + 170 + (400 - distance) * (PX_PER_M * 0.42);
      if (x1 > -80 && x1 < LW + 80) drawTowerAt(pal, x1);
    }
    if (distance > 940 && distance < 1050) {
      var x2 = dino.x + 150 + (1000 - distance) * (PX_PER_M * 0.42);
      if (x2 > -110 && x2 < LW + 110) drawStationAt(pal, x2);
    }
    if (distance > 1540) {
      var x3 = dino.x + 180 + Math.max(0, 1600 - distance) * (PX_PER_M * 0.42);
      if (x3 > -60 && x3 < LW + 60) drawFullStopAt(pal, x3);
    }
  }

  /* =========================================================
     粒子 / 火虫
     ========================================================= */
  function burst(x, y, color, n, up) {
    for (var i = 0; i < n; i++) {
      particles.push({
        x: x, y: y,
        vx: rand(-2.4, 2.4),
        vy: rand(-2.8, .6) - (up ? 2.2 : 0),
        g: rand(.08, .18),
        life: rand(.5, 1),
        size: Math.random() < .3 ? 3 : 2,
        color: color
      });
    }
    if (particles.length > 110) particles.splice(0, particles.length - 110);
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.life -= 0.022 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.fillStyle = css(p.color, Math.max(0, p.life));
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  function spawnFly() {
    var missing = [];
    if (!endless) {
      for (var i = 0; i < chars.length; i++) {
        if (chars[i].collect && !chars[i].got) missing.push(i);
      }
    }
    var idx = -1;
    if (missing.length) idx = missing[randi(0, missing.length - 1)];
    var high = idx >= 0 ? Math.random() < .52 : Math.random() < .38;
    var y = groundY - (high ? rand(90, 134) : rand(46, 74));
    var fx = LW + 36;
    /* 避开刚刷出来的障碍物正上方/内部，避免出现“无解必撞字” */
    for (var j = 0; j < obstacles.length; j++) {
      var o = obstacles[j];
      if (Math.abs(o.x - fx) < 95) {
        if (o.high) y = groundY - 40;
        else y = Math.min(y, o.y - 44);
      }
    }
    flies.push({ x: fx, y: y, idx: idx, ph: Math.random() * 6.28, dead: false, pulled: false });
  }

  function drawFlies(pal) {
    var dinoCX = dino.x + (dino.duck ? 36 : 28);
    var dinoCY = dino.duck ? (groundY - 18) : (dino.y + 24);
    for (var i = 0; i < flies.length; i++) {
      var f = flies[i];
      var bob = Math.sin(idleT * 3 + f.ph) * 3;
      var x = f.x, y = f.y + bob;
      /* 电缆磁吸时的极细牵引光丝 */
      if (f.pulled && state === 'run') {
        ctx.strokeStyle = css(pal.glow, .22);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(dinoCX, dinoCY);
        ctx.stroke();
      }
      var r = (mode === 'rain' ? 16 : 13);
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, css(pal.glow, mode === 'rain' ? .70 : .55));
      g.addColorStop(1, css(pal.glow, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(pal.glow, .95);
      ctx.fillRect(Math.round(x - 1), Math.round(y - 4), 2, 8);
      ctx.fillRect(Math.round(x - 4), Math.round(y - 1), 8, 2);
      ctx.fillStyle = css(pal.ink, .85);
      ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
      if (f.idx >= 0 && f.idx < chars.length) {
        ctx.fillStyle = css(pal.bg, .68);
        ctx.beginPath();
        ctx.arc(x, y - 16, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css(pal.ink, .88);
        ctx.font = '600 12px "Noto Serif SC","Songti SC",serif';
        ctx.textAlign = 'center';
        ctx.fillText(chars[f.idx].ch, x, y - 12);
        ctx.textAlign = 'left';
      }
    }
  }

  /* =========================================================
     游戏逻辑
     ========================================================= */
  function collectible(ch) {
    return /[0-9A-Za-z\u00C0-\u024F\u3040-\u30FF\u4E00-\u9FFF]/.test(ch);
  }

  function prepareChars(str) {
    chars = [];
    lastGot = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      chars.push({ ch: ch, collect: collectible(ch), got: !collectible(ch) });
    }
  }

  function gotCount() {
    var n = 0;
    for (var i = 0; i < chars.length; i++) if (chars[i].collect && chars[i].got) n++;
    return n;
  }
  function totalCount() {
    var n = 0;
    for (var i = 0; i < chars.length; i++) if (chars[i].collect) n++;
    return n;
  }
  function allGot() { return gotCount() === totalCount(); }

  function renderLetter() {
    if (!letterEl) return;
    if (endless) {
      letterEl.innerHTML = '<span class="ngd-endless-line">' + esc(T().endless.footLine) + '</span>';
      return;
    }
    var html = '';
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      var cls = 'ngd-ch';
      if (!c.collect) cls += ' is-auto';
      else if (c.got) cls += ' is-got';
      else cls += ' is-miss';
      html += '<span class="' + cls + '" data-i="' + i + '">' + (c.ch === ' ' ? '&nbsp;' : esc(c.ch)) + '</span>';
    }
    letterEl.innerHTML = html;
  }

  function updateDots() {
    if (!hudDots) return;
    var html = '';
    for (var i = 0; i < 3; i++) {
      html += '<i class="' + (i < dots ? 'on' : 'off') + '"></i>';
    }
    hudDots.innerHTML = html;
    hudDots.setAttribute('aria-label', T().hud.dots + ' ' + dots + '/3');
  }

  function updateHUD() {
    if (!hudDist) return;
    var bestVal = endless ? Math.max(P.bestEndless, P.best, distance) : Math.max(P.best, distance);
    hudDist.innerHTML = pad4(distance) + ' <i>' + esc(T().hud.m) + '</i>';
    hudHi.innerHTML = '<b>' + esc(T().hud.hi) + '</b> ' + pad4(bestVal);
    if (progEl && progFill) {
      if (endless) {
        progEl.className = 'ngd__prog is-endless';
        var cycPct = ((distance % 1600) / 1600) * 100;
        progFill.style.width = cycPct.toFixed(2) + '%';
      } else {
        progEl.className = 'ngd__prog';
        var pct = Math.min(100, (distance / 1600) * 100);
        progFill.style.width = pct.toFixed(2) + '%';
      }
    }
  }

  function resetRun(str, isEndless) {
    endless = !!isEndless;
    letter = str || '';
    prepareChars(letter);
    dots = 3; hits = 0; grazeCount = 0; endlessSparks = 0;
    traveled = 0; distance = 0;
    act = 1; route = endless ? 'endless' : 'line'; mode = '';
    obstacles = []; flies = []; particles = []; splashes = [];
    nextObstacle = 860; nextFly = 600; nextMilestone = 200;
    bestBroken = false;
    cpDone = { '1': false, '2': false, '3': false };
    beatsShown = {}; beatQueue = []; beatBusy = false;
    if (beatTimer) { clearTimeout(beatTimer); beatTimer = 0; }
    beatEl.className = 'ngd__beat';
    beatEl.textContent = '';
    if (beatFoot) { beatFoot.className = 'ngd__beatfoot'; beatFoot.textContent = ''; }
    dino.x = 104; dino.onGround = true; dino.duck = false; dino.vy = 0; dino.frame = 0; dino.frameT = 0;
    dino.y = groundY - DINO_H_PX;
    dino.blink = 0; dino.blinkT = 3;
    shake = 0; flash = 0; invuln = 0;
    coyoteT = 0; jumpBufT = 0; jumpHoldT = 0; jumpHeld = false; duckHeld = false;
    resumeRamp = 1; stepDustT = 0; trailT = 0;
    diedAt = 0; endingShown = false;
    scheduledEnding = '';
    pendingOnlineToast = false;
    syncLocaleUI();
    updateDots();
    renderLetter();
    updateHUD();
    root.setAttribute('data-phase', 'dawn');
    phaseName = 'dawn';
  }

  function startRun(str, skipIntro) {
    resetRun(str, false);
    hidePage();
    hideScreen();
    setState('run');
    paused = false;
    hintEl.textContent = isTouch() ? T().intro.noteTouch : T().hud.hint;
    hintEl.classList.remove('is-off');
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { if (hintEl) hintEl.classList.add('is-off'); }, 7000);
    chirp(520, 780, .09, 'triangle', .03);
    setTimeout(function () { chirp(780, 1040, .1, 'sine', .026); }, 70);
    if (skipIntro) showBeat(isEn() ? 'It starts to run.' : '它开始跑。');
  }

  function startEndless() {
    resetRun('', true);
    hidePage();
    hideScreen();
    setState('run');
    paused = false;
    hintEl.textContent = isTouch() ? T().intro.noteTouch : T().hud.hint;
    hintEl.classList.remove('is-off');
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { if (hintEl) hintEl.classList.add('is-off'); }, 7000);
    chirp(440, 660, .09, 'triangle', .03);
    setTimeout(function () { chirp(660, 990, .11, 'sine', .026); }, 70);
  }

  function currentSpeed() {
    var cap = endless ? 7.8 : 4.6;
    var rate = endless ? 0.0017 : 0.0016;
    var s = speedBase + Math.min(cap, distance * rate);
    if (mode === 'rain') s += 0.35;
    if (!endless && act === 3) s += 0.5;
    return s * resumeRamp;
  }

  function spawnObstacle() {
    var kinds1 = ['cactusS', 'cactusS', 'cactusL', 'cactusD', 'cactusS', 'umbrella'];
    var kinds2 = ['cactusS', 'cactusL', 'cactusD', 'bottle', 'lantern', 'ticket', 'bird', 'bubble', 'umbrella'];
    var kinds3 = ['cactusD', 'bottle', 'lantern', 'ticket', 'bird', 'bird', 'bubble', 'clock', 'cactusL'];
    var pool;
    if (endless) {
      pool = distance < 220 ? kinds1 : (distance < 700 ? kinds2 : kinds3);
    } else {
      pool = act === 1 ? kinds1 : (act === 2 ? kinds2 : kinds3);
    }
    var kind = pool[randi(0, pool.length - 1)];
    var o = { kind: kind, x: LW + 40, y: 0, w: 30, h: 30, air: false, high: false, hit: false, passed: false, minDist: 999, ph: Math.random() * 6.28 };
    if (kind === 'cactusS') { o.w = 42; o.h = 45; }
    else if (kind === 'cactusL') { o.w = 42; o.h = 51; }
    else if (kind === 'cactusD') { o.w = 68; o.h = 51; }
    else if (kind === 'umbrella') { o.w = 40; o.h = 46; }
    else if (kind === 'clock') { o.w = 30; o.h = 30; }
    else if (kind === 'bottle') { o.w = 16; o.h = 32; }
    else if (kind === 'ticket') { o.w = 40; o.h = 18; o.air = true; o.high = true; }
    else if (kind === 'bird') { o.w = 40; o.h = 24; o.air = true; o.high = true; }
    else if (kind === 'lantern') { o.w = 28; o.h = 30; }
    else if (kind === 'bubble') { o.w = 24; o.h = 24; o.air = true; o.high = true; }

    if (kind === 'ticket') {
      /* 精准设在“站立撞头、蹲下刚好稳过”的高度 */
      o.y = groundY - 52;
    } else if (kind === 'bird') {
      /* 飞鹤/夜蛾：中低两档，中档逼迫下蹲，低档可跳可躲 */
      o.y = groundY - (Math.random() < 0.65 ? 58 : 34);
    } else if (kind === 'bubble') {
      o.y = groundY - 94;
    } else {
      o.y = groundY - o.h;
    }
    obstacles.push(o);

    var gap = 295 + currentSpeed() * 24 + rand(0, 155);
    if (mode === 'cable') gap -= 22;
    if (!endless && act === 3) gap -= 12;
    if (endless) gap -= Math.min(35, distance * 0.012);
    nextObstacle = traveled + Math.max(245, gap);
  }

  function executeJump() {
    dino.vy = -12.2;
    dino.onGround = false;
    dino.duck = false;
    coyoteT = 0;
    jumpBufT = 0;
    jumpHoldT = 0.16;
    chirp(360, 620, .075, 'triangle', .03);
    burst(dino.x + 22, groundY - 2, paletteAt(distance).p.dim, 5, false);
  }

  function jump() {
    if (state !== 'run' || paused) return;
    jumpHeld = true;
    if (dino.onGround || coyoteT > 0) {
      executeJump();
    } else {
      /* 预输入缓冲：落地前 125ms 内按下跳，触地瞬间无缝起跳 */
      jumpBufT = 0.125;
    }
  }

  function releaseJump() {
    jumpHeld = false;
    jumpHoldT = 0;
    /* 轻点松手时柔和收住上升速度，实现可变跳高 */
    if (!dino.onGround && dino.vy < -6.2) {
      dino.vy *= 0.62;
    }
  }

  function duck(on) {
    duckHeld = !!on;
    if (state !== 'run' || paused) return;
    if (on) {
      if (dino.onGround) {
        dino.duck = true;
      } else {
        /* 空中急降：利落回地面并衔接下蹲 */
        jumpHoldT = 0;
        if (dino.vy < 11.5) dino.vy = Math.max(dino.vy + 4.2, 8.5);
      }
    } else {
      dino.duck = false;
    }
  }

  function dinoBox() {
    /* 蹲姿与站姿碰撞盒严格贴合像素轮廓，各向微内缩 3–4px 带来爽快不憋屈的手感 */
    if (dino.duck && dino.onGround) {
      return { x: dino.x + 10, y: groundY - DINO_DUCK_H_PX + 6, w: 50, h: DINO_DUCK_H_PX - 8 };
    }
    return { x: dino.x + 10, y: dino.y + 8, w: 34, h: 42 };
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function boxDistance(a, b) {
    var dx = Math.max(0, Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)));
    var dy = Math.max(0, Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h)));
    return Math.sqrt(dx * dx + dy * dy);
  }

  function triggerGraze(o, pal) {
    grazeCount++;
    chirp(980, 1320, .055, 'sine', .018);
    burst(dino.x + 26, dino.y + 30, pal.glow, 4, true);
    if (endless) {
      traveled += 5 * PX_PER_M;
      distance = traveled / PX_PER_M;
    }
  }

  function hitObstacle(o) {
    if (o.hit || invuln > 0) return;
    o.hit = true;
    hits++;
    dots = Math.max(0, dots - 1);
    updateDots();
    invuln = 1.05;
    resumeRamp = 0.72;
    shake = REDUCE ? 0 : 7;
    flash = REDUCE ? .28 : .75;
    chirp(180, 72, .18, 'sawtooth', .045);
    setTimeout(function () { beep(92, .18, 'square', .03); }, 65);
    burst(dino.x + 24, groundY - 24, paletteAt(distance).p.ink, 14, false);

    if (!endless) {
      var dropped = -1;
      for (var i = lastGot.length - 1; i >= 0; i--) {
        var idx = lastGot[i];
        if (chars[idx] && chars[idx].got) {
          chars[idx].got = false;
          dropped = idx;
          lastGot.splice(i, 1);
          break;
        }
      }
      if (dropped >= 0) {
        renderLetter();
        var node = letterEl.querySelector('[data-i="' + dropped + '"]');
        if (node) {
          node.className = 'ngd-ch is-miss is-drop';
          setTimeout(function () { if (node) node.className = 'ngd-ch is-miss'; }, 700);
        }
        toast(fmt(T().toasts.drop, { ch: chars[dropped].ch }));
      }
    }

    if (dots <= 0 && !diedAt) {
      diedAt = nowMs();
      paused = true;
      setState('dying');
      setTimeout(function () {
        if (isOpen && state === 'dying') {
          if (endless) showEndlessResult();
          else showEnding('B');
        }
      }, 920);
    }
  }

  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  function collectFly(f) {
    f.dead = true;
    var pal = paletteAt(distance).p;
    burst(f.x, f.y, pal.glow, 10, true);
    var noteIdx = (endless ? endlessSparks : gotCount()) % PENTA.length;
    var f0 = PENTA[noteIdx];
    chirp(f0, f0 * 1.25, .07, 'sine', .034);
    setTimeout(function () { beep(f0 * 1.5, .08, 'sine', .024); }, 50);

    if (endless) {
      endlessSparks++;
      if (dots < 3 && endlessSparks % 3 === 0) {
        dots++;
        updateDots();
        toast(T().toasts.full);
      }
      return;
    }

    if (f.idx >= 0 && chars[f.idx] && !chars[f.idx].got) {
      chars[f.idx].got = true;
      lastGot.push(f.idx);
      if (dots < 3 && lastGot.length % 3 === 0) { dots++; updateDots(); }
      renderLetter();
      var node = letterEl.querySelector('[data-i="' + f.idx + '"]');
      if (node) {
        node.className = 'ngd-ch is-got is-pop';
        setTimeout(function () { if (node) node.className = 'ngd-ch is-got'; }, 520);
      }
      toast(fmt(T().toasts.get, { ch: chars[f.idx].ch }));
      if (allGot()) {
        setTimeout(function () {
          toast(T().toasts.all);
          beep(880, .1, 'sine', .03);
          setTimeout(function () { beep(1174.66, .14, 'sine', .026); }, 100);
        }, 350);
      }
    } else if (dots < 3) {
      dots++;
      updateDots();
      toast(T().toasts.full);
    }
  }

  function update(dt) {
    if (state !== 'run' || paused) return;
    var sec = dt * 0.016667;
    idleT += sec;
    if (invuln > 0) invuln = Math.max(0, invuln - sec);
    if (resumeRamp < 1) resumeRamp = Math.min(1, resumeRamp + sec * 1.4);

    var sp = currentSpeed();
    traveled += sp * dt;
    distance = traveled / PX_PER_M;

    if (!endless) {
      if (distance < 400) act = 1;
      else if (distance < 1000) act = 2;
      else act = 3;
    }

    var palInfo = paletteAt(distance);
    if (palInfo.name !== phaseName) {
      phaseName = palInfo.name;
      root.setAttribute('data-phase', phaseName);
    }

    /* 雨滴与地面水花受 dt 驱动，高刷屏速度一致 */
    var rainStr = (palInfo.name === 'rain' || mode === 'rain') ? 1 : (palInfo.mix > 0 ? palInfo.mix : 0);
    stepRain(dt, rainStr);

    if (traveled > nextObstacle) spawnObstacle();
    if (traveled > nextFly) {
      spawnFly();
      var missingN = endless ? 0 : (totalCount() - gotCount());
      var urgent = (!endless && missingN > 0 && distance > 1100);
      nextFly = traveled + (urgent ? rand(460, 760) : rand(720, 1200));
    }

    /* 200M 里程碑报时 & 突破最高分轻提示 */
    if (distance >= nextMilestone) {
      var m = nextMilestone;
      nextMilestone += 200;
      chirp(784, 1046.5, .09, 'sine', .024);
      setTimeout(function () { beep(1318.5, .11, 'sine', .02); }, 85);
      if (endless) toast(fmt(T().toasts.milestone, { m: m }));
    }
    var prevBest = endless ? Math.max(P.bestEndless, P.best) : P.best;
    if (!bestBroken && prevBest >= 100 && distance > prevBest) {
      bestBroken = true;
      toast(fmt(T().toasts.newBest, { m: Math.floor(distance) }));
      chirp(659, 987, .11, 'sine', .026);
    }

    /* 恐龙跳跃与物理（土狼时间 + 跳跃缓冲 + 可变跳高 + 急降） */
    if (jumpBufT > 0) jumpBufT = Math.max(0, jumpBufT - sec);
    if (dino.onGround) {
      coyoteT = 0.075;
    } else if (coyoteT > 0) {
      coyoteT = Math.max(0, coyoteT - sec);
    }

    if (!dino.onGround) {
      /* 长按跳跃键时前 160ms 减重力，跳得更高更舒展 */
      if (jumpHeld && jumpHoldT > 0 && dino.vy < 0) {
        jumpHoldT = Math.max(0, jumpHoldT - sec);
        dino.vy += 0.42 * dt;
      } else {
        dino.vy += (duckHeld ? 1.18 : 0.78) * dt;
      }
      if (dino.vy > 18) dino.vy = 18;
    }

    var dinoBottom = groundY - DINO_H_PX;
    if (!dino.onGround) {
      dino.y += dino.vy * dt;
      if (dino.y >= dinoBottom) {
        dino.y = dinoBottom;
        dino.onGround = true;
        dino.vy = 0;
        burst(dino.x + 24, groundY - 1, palInfo.p.dim, duckHeld ? 6 : 4, false);
        chirp(240, 150, .045, 'triangle', .018);
        if (jumpBufT > 0) {
          executeJump();
        } else if (duckHeld) {
          dino.duck = true;
        }
      }
    } else {
      dino.y = dinoBottom;
      dino.duck = duckHeld;
      dino.frameT += dt * (sp / speedBase);
      if (dino.frameT > 5.2) { dino.frameT = 0; dino.frame = 1 - dino.frame; }
      /* 轻盈脚步微尘 */
      stepDustT += sec;
      if (stepDustT > 0.22 && !REDUCE) {
        stepDustT = 0;
        particles.push({
          x: dino.x + 12, y: groundY - 1,
          vx: -sp * 0.25 + rand(-0.4, 0.2), vy: rand(-0.8, -0.2),
          g: 0.04, life: 0.42, size: 2, color: palInfo.p.dim
        });
      }
    }

    /* 嘴里叼字/光点时的暖金星屑尾迹 */
    var carry = endless ? endlessSparks : gotCount();
    if (carry > 0 && !REDUCE) {
      trailT += sec;
      if (trailT > Math.max(0.10, 0.26 - carry * 0.015)) {
        trailT = 0;
        var isD = dino.duck && dino.onGround;
        particles.push({
          x: dino.x + (isD ? 56 : 38),
          y: (isD ? groundY - DINO_DUCK_H_PX + 13 : dino.y + 18) + rand(-2, 2),
          vx: -sp * 0.35, vy: rand(-0.35, 0.25),
          g: 0.01, life: 0.48, size: 2, color: palInfo.p.glow
        });
      }
    }

    dino.blinkT -= sec;
    if (dino.blinkT <= 0) {
      dino.blink = 1;
      dino.blinkT = rand(2.6, 5.2);
      setTimeout(function () { dino.blink = 0; }, 120);
    }

    /* 障碍物 + 精准闪避（擦肩）判定 */
    var box = dinoBox();
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var o = obstacles[i];
      o.x -= sp * dt;
      if (o.x + o.w < -60) { obstacles.splice(i, 1); continue; }
      if (!o.hit) {
        var ob = { x: o.x + 4, y: o.y + 4, w: Math.max(6, o.w - 8), h: Math.max(6, o.h - 8) };
        if (overlap(box, ob)) {
          hitObstacle(o);
        } else {
          var dGap = boxDistance(box, ob);
          if (dGap < o.minDist) o.minDist = dGap;
          if (!o.passed && o.x + o.w < box.x) {
            o.passed = true;
            if (o.minDist < 15 && invuln <= 0) triggerGraze(o, palInfo.p);
          }
        }
      }
    }

    /* 火虫 */
    var dinoCX = dino.x + (dino.duck ? 34 : 26);
    var dinoCY = dino.duck ? (groundY - 18) : (dino.y + 26);
    for (var j = flies.length - 1; j >= 0; j--) {
      var f = flies[j];
      f.x -= sp * dt;
      f.pulled = false;
      if (mode === 'cable' && !endless) {
        var dx = dinoCX - f.x, dy = dinoCY - f.y;
        var dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < 165) {
          f.pulled = true;
          f.x += (dx / Math.max(1, dd)) * 2.8 * dt;
          f.y += (dy / Math.max(1, dd)) * 2.8 * dt;
        }
      }
      if (f.dead || f.x < -40) { flies.splice(j, 1); continue; }
      var fb = { x: f.x - 14, y: f.y - 14, w: 28, h: 28 };
      if (overlap(box, fb)) collectFly(f);
    }

    updateParticles(dt);
    if (shake > 0) shake = Math.max(0, shake - 0.5 * dt);
    if (flash > 0) flash = Math.max(0, flash - 0.06 * dt);

    if (!endless) {
      checkBeats();
      checkCheckpoints();
    }

    hudTick += dt;
    if (hudTick > 4) { hudTick = 0; updateHUD(); }

    if (pendingOnlineToast) {
      pendingOnlineToast = false;
      toast(T().toasts.online);
    }
  }

  function idleUpdate(dt) {
    idleT += dt * 0.016667;
    if (state === 'idle') {
      dino.blinkT -= dt * 0.016667;
      if (dino.blinkT <= 0) {
        dino.blink = 1;
        dino.blinkT = rand(2.8, 5.4);
        setTimeout(function () { dino.blink = 0; }, 130);
      }
      dino.frameT += dt;
      if (dino.frameT > 8) { dino.frameT = 0; dino.frame = 1 - dino.frame; }
      if (flies.length < 3 && Math.random() < .012 * dt) {
        flies.push({ x: rand(500, LW - 100), y: rand(60, groundY - 80), idx: -1, ph: Math.random() * 6.28, dead: false, pulled: false });
      }
      for (var i = flies.length - 1; i >= 0; i--) {
        flies[i].x -= .18 * dt;
        if (flies[i].x < 60) flies.splice(i, 1);
      }
      stepRain(dt * 0.25, 0.5);
    }
    updateParticles(dt);
    if (flash > 0) flash = Math.max(0, flash - 0.06 * dt);
    if (shake > 0) shake = Math.max(0, shake - 0.5 * dt);
  }

  /* =========================================================
     剧情节拍
     ========================================================= */
  var BEATS = {
    zh: [
      { at: 70, text: '线是旧的。上面还留着上一封信的折痕。' },
      { at: 160, text: '一把断伞横在路中间。它跳过去，没有回头。' },
      { at: 250, text: '钟停在十一点十一分。末班车早就开走了。' },
      { at: 330, text: '嘴里的字开始发烫。前面有一座信号塔。' },
      { at: 500, text: '它跳上电缆。整座城的未接来电，在脚下嗡了一声。', mode: 'cable' },
      { at: 500, text: '它一头扎进雨里。字在它嘴里，一个一个亮了起来。', mode: 'rain' },
      { at: 620, text: '雨里有一张车票，贴着它的脸飞过去。终点站写着：第零夜。' },
      { at: 760, text: '它想起自己本来是那句话末尾的一个句号。' },
      { at: 850, text: '句子没送出去，它就从句尾掉了下来。掉了很远，落在这条线上。' },
      { at: 930, text: '掉下来的东西都在这儿。药瓶、空杯、一只没拧亮的蓝灯。' },
      { at: 1080, text: '过了站台，灯就没了。屏幕开始省电。' },
      { at: 1200, text: '黑下来以后，字反而更亮。' },
      { at: 1320, text: '它看见每个字后面，都跟着一个小小的你。' },
      { at: 1450, text: '它跑得越来越快。不是着急，是句子本来就这么短。' },
      { at: 1550, text: '前面就是句尾。那里站着一个句号，和它一模一样。' }
    ],
    en: [
      { at: 70, text: 'The line is old. It still carries the crease of the last letter.' },
      { at: 160, text: 'A broken umbrella lies across the path. It jumps over and does not look back.' },
      { at: 250, text: 'The clock stopped at 11:11. The last bus left long ago.' },
      { at: 330, text: 'The characters in its mouth begin to burn. A signal tower is ahead.' },
      { at: 500, text: 'It leaps onto the cable. The city\'s missed calls hum beneath its feet.', mode: 'cable' },
      { at: 500, text: 'It plunges into the rain. One by one, the characters light up in its mouth.', mode: 'rain' },
      { at: 620, text: 'A ticket flies past its face in the rain. The destination reads: Night Zero.' },
      { at: 760, text: 'It remembers: it used to be the full stop at the end of that sentence.' },
      { at: 850, text: 'The sentence was never delivered. It fell from the end and landed on this line.' },
      { at: 930, text: 'Everything that fell is here. Medicine bottles, empty cups, an unlit blue lantern.' },
      { at: 1080, text: 'Past the bus stop, the lights are gone. The screen begins to save power.' },
      { at: 1200, text: 'In the dark, the characters only grow brighter.' },
      { at: 1320, text: 'Behind every character, it sees a tiny you.' },
      { at: 1450, text: 'It runs faster. Not from hurry — the sentence was always this short.' },
      { at: 1550, text: 'Ahead is the end of the line. A full stop stands there, exactly like it.' }
    ]
  };

  function checkBeats() {
    var list = isEn() ? BEATS.en : BEATS.zh;
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var key = i + ':' + b.at;
      if (beatsShown[key]) continue;
      if (distance < b.at) break;
      if (b.mode && mode !== b.mode) { beatsShown[key] = true; continue; }
      beatsShown[key] = true;
      queueBeat(b.text);
    }
  }

  function queueBeat(text) {
    beatQueue.push(text);
    if (!beatBusy) nextBeat();
  }

  function nextBeat() {
    if (!beatQueue.length) { beatBusy = false; return; }
    beatBusy = true;
    var text = beatQueue.shift();
    beatEl.textContent = text;
    beatEl.className = 'ngd__beat is-on';
    if (beatFoot) { beatFoot.textContent = text; beatFoot.className = 'ngd__beatfoot is-on'; }
    var ms = Math.max(2800, Math.min(6200, 1500 + text.length * 70));
    if (beatTimer) clearTimeout(beatTimer);
    beatTimer = setTimeout(function () {
      beatEl.className = 'ngd__beat';
      if (beatFoot) beatFoot.className = 'ngd__beatfoot';
      beatTimer = setTimeout(nextBeat, 420);
    }, ms);
  }

  function clearBeats() {
    beatQueue = [];
    beatBusy = false;
    if (beatTimer) { clearTimeout(beatTimer); beatTimer = 0; }
    beatEl.className = 'ngd__beat';
    beatEl.textContent = '';
    if (beatFoot) { beatFoot.className = 'ngd__beatfoot'; beatFoot.textContent = ''; }
  }

  /* =========================================================
     检查点
     ========================================================= */
  var CPS = [
    { id: '1', at: 400 },
    { id: '2', at: 1000 },
    { id: '3', at: 1600 }
  ];

  function checkCheckpoints() {
    for (var i = 0; i < CPS.length; i++) {
      var cp = CPS[i];
      if (!cpDone[cp.id] && distance >= cp.at) {
        cpDone[cp.id] = true;
        showCheckpoint(cp.id);
        return;
      }
    }
  }

  function showCheckpoint(id) {
    paused = true;
    if (toastEl) toastEl.className = 'ngd__toast';
    setState('choice');
    clearBeats();
    var cp = T().cp[id];
    beep(660, .1, 'sine', .03);
    setTimeout(function () { beep(880, .12, 'sine', .026); }, 110);
    var html =
      '<div class="ngd-choice">' +
        '<div class="ngd-choice__head">' +
          '<div class="ngd-choice__sym" aria-hidden="true">' + esc(cp.sym) + '</div>' +
          '<div class="ngd-choice__meta"><span>' + esc(cp.kicker) + '</span><h2>' + esc(cp.title) + '</h2></div>' +
        '</div>' +
        '<div class="ngd-choice__copy">';
    for (var i = 0; i < cp.lines.length; i++) {
      html += '<p style="animation-delay:' + (0.08 + i * 0.12) + 's">' + esc(cp.lines[i]) + '</p>';
    }
    html += '</div><div class="ngd-choice__opts">';
    for (var j = 0; j < cp.options.length; j++) {
      html += '<button type="button" class="ngd-opt" data-act="cp-opt" data-val="' + j + '">' +
        '<span class="ngd-opt__no">' + (j + 1) + '</span>' +
        '<span class="ngd-opt__body"><b>' + esc(cp.options[j].label) + '</b><em>' + esc(cp.options[j].sub) + '</em></span>' +
      '</button>';
    }
    html += '</div><div class="ngd-choice__foot">' + (isTouch()
      ? (isEn() ? 'Tap an option to continue.' : '点一个选项，继续。')
      : (isEn() ? 'Press 1 / 2 / 3 to choose.' : '按 1 / 2 / 3 选择。')) + '</div></div>';
    screenEl.innerHTML = html;
    screenEl.className = 'ngd__screen is-on';
    stageEl.classList.add('is-choice');
    lastCheckpoint = parseInt(id, 10);
    updateHUD();
    updateDots();
  }

  function chooseOption(idx) {
    if (state !== 'choice') return;
    var id = String(lastCheckpoint);
    if (id === '1') {
      if (idx === 0) { mode = 'cable'; route = 'cable'; }
      else { mode = 'rain'; route = 'rain'; }
      showResponse(T().cp[id].response[idx], function () {
        hideScreen();
        paused = false;
        resumeRamp = 0.65;
        lastFrame = 0;
        setState('run');
        stageEl.classList.remove('is-choice');
      });
    } else if (id === '2') {
      if (idx === 0) {
        pauseForEnding('C');
      } else {
        route = 'station';
        act = 3;
        showResponse(T().cp[id].response[1], function () {
          hideScreen();
          paused = false;
          resumeRamp = 0.65;
          lastFrame = 0;
          setState('run');
          stageEl.classList.remove('is-choice');
        });
      }
    } else if (id === '3') {
      if (idx === 0) {
        route = 'end';
        setTimeout(function () { showEnding(allGot() ? 'A' : 'A2'); }, 500);
      } else if (idx === 1) {
        route = 'end';
        setTimeout(function () { showEnding('D'); }, 500);
      } else {
        route = 'rewrite';
        showRewrite();
      }
    }
  }

  function pauseForEnding(id) {
    paused = true;
    setState('page');
    screenEl.className = 'ngd__screen';
    stageEl.classList.remove('is-choice');
    setTimeout(function () { showEnding(id); }, 600);
  }

  function showResponse(text, done, sym) {
    setState('response');
    paused = true;
    var html = '<div class="ngd-resp">' +
      ('<div class="ngd-resp__sym" aria-hidden="true">' + esc(sym || T().cp[String(lastCheckpoint)].sym) + '</div>') +
      '<p>' + esc(text) + '</p>' +
      '<button type="button" class="ngd-btn ngd-btn--gold" data-act="resp-continue">' + esc(T().responseBtn) + ' →</button>' +
      '</div>';
    screenEl.innerHTML = html;
    screenEl.className = 'ngd__screen is-on is-resp';
    screenAction = done;
  }

  function showRewrite() {
    paused = true;
    setState('page');
    screenEl.className = 'ngd__screen';
    stageEl.classList.remove('is-choice');
    var max = isEn() ? 28 : 14;
    var html =
      '<div class="ngd-rewrite">' +
        '<div class="ngd-kicker">' + esc(T().rewrite.kicker) + '</div>' +
        '<h2>' + esc(T().rewrite.title) + '</h2>' +
        '<p>' + esc(T().rewrite.lines[0]) + '</p>' +
        '<p class="ngd-dim">' + esc(T().rewrite.lines[1]) + '</p>' +
        '<div class="ngd-inputwrap"><input id="ngdRewrite" type="text" maxlength="' + max + '" placeholder="' + esc(T().rewrite.placeholder) + '" aria-label="' + esc(T().rewrite.placeholder) + '" autocomplete="off" spellcheck="false"><span class="ngd-count">0/' + max + '</span></div>' +
        '<p class="ngd-err" id="ngdRewriteErr"></p>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="rewrite-confirm">' + esc(T().rewrite.btn) + '</button></div>' +
      '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on is-center';
    pageName = 'rewrite';
    var inp = $('#ngdRewrite', pageEl);
    if (inp) {
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 260);
      inp.addEventListener('input', function () {
        var c = $('.ngd-count', pageEl);
        if (c) c.textContent = inp.value.length + '/' + max;
      }, false);
      inp.addEventListener('keydown', function (e) {
        if (e.keyCode === 13) { e.preventDefault(); confirmRewrite(); }
      }, false);
    }
  }

  function confirmRewrite() {
    var inp = $('#ngdRewrite', pageEl);
    if (!inp) return;
    var v = inp.value.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (!v) {
      var err = $('#ngdRewriteErr', pageEl);
      if (err) err.textContent = T().rewrite.empty;
      inp.className = 'is-shake';
      setTimeout(function () { inp.className = ''; }, 500);
      return;
    }
    letter = v;
    prepareChars(v);
    for (var i = 0; i < chars.length; i++) {
      if (chars[i].collect) { chars[i].got = true; lastGot.push(i); }
    }
    saveLastLetter(v);
    hidePage();
    pauseForEnding('E');
  }

  /* =========================================================
     结局 & 无尽结算
     ========================================================= */
  var scheduledEnding = '';

  function showEnding(id) {
    if (state === 'ending' && endingShown) return;
    if (toastEl) toastEl.className = 'ngd__toast';
    endingShown = true;
    paused = true;
    setState('ending');
    hideScreen();
    var E = T().ending[id];
    if (!E) return;
    if (!P.endings[id]) {
      P.endings[id] = 1;
      saveProgress();
    }
    if (distance > P.best) { P.best = Math.floor(distance); saveProgress(); }
    P.runs++;
    saveLastLetter(letter);
    saveProgress();
    beep(392, .18, 'sine', .032);
    setTimeout(function () { beep(523.25, .2, 'sine', .028); }, 160);
    setTimeout(function () { beep(659.25, .3, 'sine', .024); }, 320);

    var got = gotCount(), total = totalCount();
    var readable = readableLetter();
    var lines = E.lines;
    var body = '';
    for (var i = 0; i < lines.length; i++) {
      var t = fmt(lines[i], { readable: readable, letter: letter });
      body += '<p style="animation-delay:' + (0.18 + i * 0.11) + 's">' + t + '</p>';
    }
    var routeLabel = T().stats.routes[route] || T().stats.routes.line;
    var html =
      '<div class="ngd-end">' +
        '<div class="ngd-end__main">' +
          '<div class="ngd-end__head">' +
            '<div class="ngd-kicker">' + esc(E.kicker) + ' · ' + (isEn() ? 'PAGE ' : '第 ') + E.no + (isEn() ? '/6' : ' / 6 页') + '</div>' +
            '<h2>' + esc(E.title) + '</h2>' +
            '<div class="ngd-end__rule"></div>' +
          '</div>' +
          '<div class="ngd-end__copy">' + body + '</div>' +
        '</div>' +
        '<div class="ngd-end__side">' +
          '<div class="ngd-end__letter">' + renderFinalLetter() + '</div>' +
          '<div class="ngd-end__stats">' +
            '<div><span>' + esc(T().stats.dist) + '</span><b>' + pad4(distance) + ' ' + esc(T().hud.m) + '</b></div>' +
            '<div><span>' + esc(T().stats.chars) + '</span><b>' + got + '/' + total + '</b></div>' +
            '<div><span>' + esc(T().stats.hits) + '</span><b>' + hits + '</b></div>' +
            '<div><span>' + esc(T().stats.graze) + '</span><b>' + grazeCount + '</b></div>' +
            '<div><span>' + esc(T().stats.route) + '</span><b>' + esc(routeLabel) + '</b></div>' +
            '<div><span>' + esc(T().stats.best) + '</span><b>' + pad4(P.best) + ' ' + esc(T().hud.m) + '</b></div>' +
          '</div>' +
          '<p class="ngd-end__note">' + esc(E.note) + '</p>' +
          '<div class="ngd-actions ngd-actions--end">' +
            '<button type="button" class="ngd-btn ngd-btn--gold" data-act="ending-again">' + esc(T().buttons.again) + '</button>' +
            '<button type="button" class="ngd-btn" data-act="start-endless">' + esc(T().buttons.endless) + '</button>' +
            '<button type="button" class="ngd-btn" data-act="ending-change">' + esc(T().buttons.change) + '</button>' +
            '<button type="button" class="ngd-btn" data-act="ending-archive">' + esc(T().buttons.archive) + '</button>' +
            '<button type="button" class="ngd-btn ngd-btn--ghost ngd-btn--full" data-act="close">' + esc(T().buttons.backHome) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on ngd__page--end';
    pageName = 'ending';
    updateHUD();
    updateDots();
  }

  function showEndlessResult() {
    if (state === 'ending' && endingShown) return;
    if (toastEl) toastEl.className = 'ngd__toast';
    endingShown = true;
    paused = true;
    setState('ending');
    hideScreen();

    var distInt = Math.floor(distance);
    var isNew = distInt > P.bestEndless && distInt > 0;
    if (distInt > P.bestEndless) P.bestEndless = distInt;
    if (distInt > P.best) P.best = distInt;
    P.runs++;
    saveProgress();

    beep(392, .16, 'sine', .03);
    setTimeout(function () { beep(523.25, .2, 'sine', .026); }, 140);
    if (isNew) setTimeout(function () { beep(783.99, .26, 'sine', .024); }, 290);

    var EL = T().endless;
    var body = '';
    for (var i = 0; i < EL.lines.length; i++) {
      body += '<p style="animation-delay:' + (0.16 + i * 0.11) + 's">' + fmt(EL.lines[i], { dist: pad4(distInt) }) + '</p>';
    }
    var html =
      '<div class="ngd-end">' +
        '<div class="ngd-end__main">' +
          '<div class="ngd-end__head">' +
            '<div class="ngd-kicker">' + esc(EL.kicker) + (isNew ? ' · ' + esc(EL.newBest) : '') + '</div>' +
            '<h2>' + esc(EL.title) + '</h2>' +
            '<div class="ngd-end__rule"></div>' +
          '</div>' +
          '<div class="ngd-end__copy">' + body + '</div>' +
        '</div>' +
        '<div class="ngd-end__side">' +
          '<div class="ngd-end__stats">' +
            '<div><span>' + esc(T().stats.dist) + '</span><b>' + pad4(distInt) + ' ' + esc(T().hud.m) + '</b></div>' +
            '<div><span>' + esc(T().stats.best) + '</span><b>' + pad4(Math.max(P.bestEndless, P.best)) + ' ' + esc(T().hud.m) + '</b></div>' +
            '<div><span>' + esc(T().stats.graze) + '</span><b>' + grazeCount + '</b></div>' +
            '<div><span>' + esc(T().stats.hits) + '</span><b>' + hits + '</b></div>' +
          '</div>' +
          '<div class="ngd-actions ngd-actions--end">' +
            '<button type="button" class="ngd-btn ngd-btn--gold" data-act="start-endless">' + esc(EL.again) + '</button>' +
            '<button type="button" class="ngd-btn" data-act="archive-back">' + esc(EL.story) + '</button>' +
            '<button type="button" class="ngd-btn ngd-btn--ghost ngd-btn--full" data-act="close">' + esc(T().buttons.backHome) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on ngd__page--end';
    pageName = 'endless-end';
    updateHUD();
    updateDots();
  }

  function readableLetter() {
    var out = '', gap = false;
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      if (c.collect && !c.got) {
        if (!gap) { out += '…'; gap = true; }
      } else {
        out += c.ch;
        gap = false;
      }
    }
    return out;
  }

  function renderFinalLetter() {
    var html = '';
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      var cls = c.collect ? (c.got ? 'is-got' : 'is-miss') : 'is-auto';
      html += '<span class="' + cls + '">' + (c.ch === ' ' ? '&nbsp;' : esc(c.ch)) + '</span>';
    }
    return html;
  }

  function saveLastLetter(v) {
    P.lastLetter = v;
    saveProgress();
  }

  /* =========================================================
     页面
     ========================================================= */
  function hidePage() {
    if (!pageEl) return;
    pageEl.className = 'ngd__page';
    pageEl.innerHTML = '';
    pageName = '';
    if (state === 'page') setState('idle');
  }
  function hideScreen() {
    if (!screenEl) return;
    screenEl.className = 'ngd__screen';
    screenEl.innerHTML = '';
    stageEl.classList.remove('is-choice');
    screenAction = null;
  }

  function setState(s) {
    state = s;
    updatePauseBtn();
  }

  function pageIntro() {
    endless = false;
    setState('idle');
    paused = false;
    hideScreen();
    syncLocaleUI();
    var n = endingCount();
    var html =
      '<div class="ngd-intro">' +
        '<div class="ngd-kicker">' + esc(T().intro.kicker) + '</div>' +
        '<h1 class="ngd-title">' + esc(T().intro.title) + '</h1>' +
        '<div class="ngd-title__sub">' + esc(T().intro.sub) + '</div>' +
        '<div class="ngd-intro__copy">';
    for (var i = 0; i < T().intro.paras.length; i++) {
      html += '<p style="animation-delay:' + (0.25 + i * 0.18) + 's">' + esc(T().intro.paras[i]) + '</p>';
    }
    html += '</div>' +
      (entryFrom === 'download'
        ? '<p class="ngd-intro__last">' + esc(T().intro.fromDownload) + '</p>'
        : (P.lastLetter ? '<p class="ngd-intro__last">' + fmt(T().intro.last, { last: P.lastLetter }) + '</p>' : '')) +
      '<div class="ngd-actions">' +
        '<button type="button" class="ngd-btn ngd-btn--gold" data-act="intro-start">' + esc(T().intro.btn) + ' →</button>' +
        '<button type="button" class="ngd-btn" data-act="start-endless">' + esc(T().intro.endless) + '</button>' +
        (n ? '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="ending-archive">' + esc(fmt(T().intro.archive, { n: n })) + '</button>' : '') +
      '</div>' +
      '<div class="ngd-footnote">' + esc(isTouch() ? T().intro.noteTouch : T().intro.note) + '</div>' +
    '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on is-intro';
    pageName = 'intro';
  }

  function confirmCustomLetter() {
    var ci = $('#ngdCustom', pageEl);
    if (!ci) return;
    var v = ci.value.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    var ok = 0;
    for (var i = 0; i < v.length; i++) if (collectible(v.charAt(i))) ok++;
    if (!v || ok < 2) {
      var er = $('#ngdCustomErr', pageEl);
      if (er) er.textContent = T().letter.empty;
      ci.className = 'is-shake';
      setTimeout(function () { ci.className = ''; }, 460);
      return;
    }
    startBrief(v);
  }

  function pageLetter() {
    setState('idle');
    paused = false;
    var max = isEn() ? 28 : 14;
    var html =
      '<div class="ngd-letter">' +
        '<div class="ngd-kicker">' + esc(T().letter.kicker) + '</div>' +
        '<h2>' + esc(T().letter.title) + '</h2>' +
        '<div class="ngd-letter__lines">' +
          '<p>' + esc(T().letter.lines[0]) + '</p>' +
          '<p>' + esc(T().letter.lines[1]) + '</p>' +
        '</div>' +
        '<div class="ngd-letter__opts">';
    for (var i = 0; i < T().letter.options.length; i++) {
      html += '<button type="button" class="ngd-lopt" data-act="letter-pick" data-val="' + i + '">' +
        '<span class="ngd-lopt__q">「</span><span>' + esc(T().letter.options[i]) + '</span><span class="ngd-lopt__q">」</span>' +
      '</button>';
    }
    html += '<button type="button" class="ngd-lopt ngd-lopt--custom" data-act="letter-custom">' +
      '<span class="ngd-lopt__plus">+</span><span>' + esc(T().letter.custom) + '</span></button>';
    html += '</div>' +
      '<div class="ngd-letter__custom" id="ngdCustomWrap">' +
        '<div class="ngd-inputwrap"><input id="ngdCustom" type="text" maxlength="' + max + '" placeholder="' + esc(T().letter.placeholder) + '" aria-label="' + esc(T().letter.placeholder) + '" autocomplete="off" spellcheck="false"><span class="ngd-count">0/' + max + '</span></div>' +
        '<p class="ngd-err" id="ngdCustomErr"></p>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="letter-confirm">' + esc(T().letter.confirm) + '</button>' +
        '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="letter-custom-cancel">' + esc(T().letter.back) + '</button></div>' +
      '</div>' +
      '<div class="ngd-footnote">' + esc(T().letter.note) + '</div>' +
    '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on is-letter';
    pageName = 'letter';
    var inp = $('#ngdCustom', pageEl);
    if (inp) {
      inp.addEventListener('input', function () {
        var c = $('.ngd-count', pageEl);
        if (c) c.textContent = inp.value.length + '/' + max;
        var er = $('#ngdCustomErr', pageEl);
        if (er && er.textContent) er.textContent = '';
      }, false);
      inp.addEventListener('keydown', function (e) {
        if (e.keyCode === 13) { e.preventDefault(); confirmCustomLetter(); }
      }, false);
    }
  }

  function pickLetter(idx) {
    if (idx === 0) startBrief(T().letter.options[0]);
    else if (idx === 1) startBrief(T().letter.options[1]);
    else if (idx === 2) startBrief(T().letter.options[2]);
  }

  function pageBrief(str) {
    letter = str;
    prepareChars(str);
    setState('idle');
    paused = false;
    var html =
      '<div class="ngd-brief">' +
        '<div class="ngd-brief__quote">' +
          '<p>' + esc(T().brief.lines[0]) + '</p>' +
          '<p class="ngd-brief__sentence">' + esc(fmt(T().brief.lines[1], { letter: str })) + '</p>' +
          '<p>' + esc(T().brief.lines[2]) + '</p>' +
        '</div>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="brief-start">' + esc(T().brief.btn) + ' →</button></div>' +
      '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on is-center';
    pageName = 'brief';
  }

  function startBrief(str) {
    pageBrief(str);
  }

  function pageArchive() {
    if (pageName !== 'archive') archiveConfirm = false;
    archiveViewId = '';
    setState('idle');
    paused = false;
    hideScreen();
    var ids = ['A', 'A2', 'B', 'C', 'D', 'E'];
    var n = endingCount();
    var html =
      '<div class="ngd-archive">' +
        '<div class="ngd-kicker">' + esc(T().archive.kicker) + '</div>' +
        '<h2>' + esc(fmt(T().archive.title, { n: n })) + '</h2>' +
        '<p class="ngd-dim">' + esc(T().archive.sub) + '</p>' +
        '<div class="ngd-archive__grid">';
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var E = T().ending[id];
      var got = !!P.endings[id];
      if (got) {
        html += '<button type="button" class="ngd-card is-got is-read" data-act="archive-read" data-val="' + id + '">' +
          '<div class="ngd-card__no">' + (isEn() ? 'PAGE ' : '第 ') + E.no + '</div>' +
          '<div class="ngd-card__title">' + esc(E.title) + '</div>' +
          '<div class="ngd-card__line">' + esc(E.lines[0]) + '</div>' +
        '</button>';
      } else {
        html += '<div class="ngd-card">' +
          '<div class="ngd-card__no">' + (isEn() ? 'PAGE ' : '第 ') + E.no + '</div>' +
          '<div class="ngd-card__title">' + esc(T().archive.locked) + '</div>' +
          '<div class="ngd-card__line">· · ·</div>' +
        '</div>';
      }
    }
    html += '</div>';
    if (archiveConfirm) {
      html += '<div class="ngd-archive__ask">' +
        '<p>' + esc(T().archive.clearAsk) + '</p>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="archive-clear-yes">' + esc(T().archive.clearYes) + '</button>' +
        '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="archive-clear-no">' + esc(T().archive.clearNo) + '</button></div>' +
      '</div>';
    }
    html += '<div class="ngd-actions ngd-actions--wrap">' +
        '<button type="button" class="ngd-btn ngd-btn--gold" data-act="archive-back">' + esc(T().archive.back) + '</button>' +
        (n ? '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="archive-clear">' + esc(T().archive.clear) + '</button>' : '') +
      '</div>' +
    '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on ngd__page--archive';
    pageName = 'archive';
  }

  function pageArchiveDetail(id) {
    var E = T().ending[id];
    if (!E || !P.endings[id]) return;
    archiveViewId = id;
    var sample = P.lastLetter || T().letter.options[0];
    var body = '';
    for (var i = 0; i < E.lines.length; i++) {
      body += '<p style="animation-delay:' + (0.08 + i * 0.08) + 's">' + fmt(E.lines[i], { readable: sample, letter: sample }) + '</p>';
    }
    var html =
      '<div class="ngd-archive ngd-archive--detail">' +
        '<div class="ngd-kicker">' + esc(E.kicker) + ' · ' + (isEn() ? 'PAGE ' : '第 ') + E.no + (isEn() ? '/6' : ' / 6 页') + '</div>' +
        '<h2>' + esc(E.title) + '</h2>' +
        '<div class="ngd-end__rule"></div>' +
        '<div class="ngd-end__copy">' + body + '</div>' +
        '<p class="ngd-end__note">' + esc(E.note) + '</p>' +
        '<div class="ngd-actions ngd-actions--wrap">' +
          '<button type="button" class="ngd-btn ngd-btn--gold" data-act="ending-archive">← ' + esc(T().archive.backList) + '</button>' +
        '</div>' +
      '</div>';
    pageEl.innerHTML = html;
    pageEl.className = 'ngd__page is-on ngd__page--archive';
    pageName = 'archive-detail';
  }

  function pagePause() {
    pauseScreen(
      '<div class="ngd-pause">' +
        '<div class="ngd-kicker">' + esc(T().pause.title) + '</div>' +
        '<p>' + esc(T().pause.line) + '</p>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="pause-resume">' + esc(T().pause.resume) + '</button>' +
        '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="close">' + esc(T().pause.leave) + '</button></div>' +
      '</div>'
    );
  }

  function pageLeave() {
    pauseScreen(
      '<div class="ngd-pause">' +
        '<div class="ngd-kicker">' + esc(T().leave.title) + '</div>' +
        '<p>' + esc(T().leave.line) + '</p>' +
        '<div class="ngd-actions"><button type="button" class="ngd-btn ngd-btn--gold" data-act="leave-stay">' + esc(T().leave.stay) + '</button>' +
        '<button type="button" class="ngd-btn ngd-btn--ghost" data-act="leave-go">' + esc(T().leave.go) + '</button></div>' +
      '</div>'
    );
  }

  function pauseScreen(html) {
    screenEl.innerHTML = html;
    screenEl.className = 'ngd__screen is-on is-resp';
    stageEl.classList.add('is-choice');
  }

  function togglePause() {
    if (state === 'run' && !paused) {
      paused = true;
      jumpHeld = false;
      duckHeld = false;
      dino.duck = false;
      if (toastEl) toastEl.className = 'ngd__toast';
      setState('paused');
      pagePause();
    } else if (state === 'paused') {
      resumePause();
    }
  }

  function resumePause() {
    if (state === 'paused') {
      hideScreen();
      paused = false;
      resumeRamp = 0.7;
      lastFrame = 0;
      setState('run');
    }
  }

  /* =========================================================
     提示 / 声音
     ========================================================= */
  function toast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.className = 'ngd__toast is-on';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = 'ngd__toast'; }, 2600);
  }

  var AC = null;
  function audioCtx() {
    if (AC) {
      if (AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
      return AC;
    }
    var C = global.AudioContext || global.webkitAudioContext;
    if (!C) return null;
    try { AC = new C(); } catch (e) { AC = null; }
    return AC;
  }

  function beep(freq, dur, type, vol) {
    if (P.mute) return;
    var a = audioCtx();
    if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      var t = a.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol || .03, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + dur + .03);
    } catch (e) {}
  }

  function chirp(f1, f2, dur, type, vol) {
    if (P.mute) return;
    var a = audioCtx();
    if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'triangle';
      var t = a.currentTime;
      o.frequency.setValueAtTime(Math.max(40, f1), t);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol || .03, t + .007);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + dur + .03);
    } catch (e) {}
  }

  function updateMute() {
    if (!muteBtn) return;
    muteBtn.innerHTML = P.mute ? '×' : '♪';
    muteBtn.setAttribute('aria-label', P.mute ? T().hud.soundOff : T().hud.soundOn);
    muteBtn.setAttribute('title', P.mute ? T().hud.soundOff : T().hud.soundOn);
    muteBtn.className = 'ngd__iconbtn' + (P.mute ? ' is-muted' : '');
  }

  /* =========================================================
     输入
     ========================================================= */
  function onClick(e) {
    var t = e.target;
    while (t && t !== root && !t.getAttribute('data-act')) t = t.parentNode;
    if (!t || t === root) return;
    var act = t.getAttribute('data-act');
    var val = t.getAttribute('data-val');

    if (act === 'close') { tryClose(); return; }
    if (act === 'pause') { togglePause(); return; }
    if (act === 'mute') {
      P.mute = !P.mute;
      saveProgress();
      updateMute();
      if (!P.mute) beep(880, .06, 'sine', .03);
      return;
    }
    if (act === 'intro-start') { pageLetter(); return; }
    if (act === 'start-endless') { startEndless(); return; }
    if (act === 'letter-pick') { pickLetter(parseInt(val, 10)); return; }
    if (act === 'letter-custom') {
      var wrap = $('#ngdCustomWrap', pageEl);
      if (wrap) {
        wrap.className = 'ngd-letter__custom is-on';
        var inp = $('#ngdCustom', pageEl);
        if (inp) { try { inp.focus(); } catch (e2) {} }
      }
      return;
    }
    if (act === 'letter-custom-cancel') {
      var wrap2 = $('#ngdCustomWrap', pageEl);
      if (wrap2) wrap2.className = 'ngd-letter__custom';
      return;
    }
    if (act === 'letter-confirm') { confirmCustomLetter(); return; }
    if (act === 'brief-start') {
      startRun(letter, false);
      return;
    }
    if (act === 'cp-opt') {
      chooseOption(parseInt(val, 10));
      return;
    }
    if (act === 'resp-continue') {
      var fn = screenAction;
      screenAction = null;
      if (fn) fn();
      return;
    }
    if (act === 'rewrite-confirm') { confirmRewrite(); return; }
    if (act === 'ending-again') {
      hidePage();
      startRun(letter, false);
      return;
    }
    if (act === 'ending-change') {
      hidePage();
      pageLetter();
      return;
    }
    if (act === 'ending-archive') {
      pageArchive();
      return;
    }
    if (act === 'archive-read') {
      pageArchiveDetail(val);
      return;
    }
    if (act === 'archive-back') {
      pageIntro();
      return;
    }
    if (act === 'archive-clear') {
      archiveConfirm = true;
      pageArchive();
      return;
    }
    if (act === 'archive-clear-yes') {
      P.endings = {};
      archiveConfirm = false;
      saveProgress();
      pageArchive();
      return;
    }
    if (act === 'archive-clear-no') {
      archiveConfirm = false;
      pageArchive();
      return;
    }
    if (act === 'pause-resume') { resumePause(); return; }
    if (act === 'leave-stay') { resumePause(); return; }
    if (act === 'leave-go') { doClose(); return; }
  }

  function onKey(e) {
    if (!isOpen) return;
    function eat(ev) { ev.preventDefault(); ev.stopPropagation(); }
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    var k = e.keyCode || e.which;
    /* 主应用在 document 上还有快捷键：这层开着的时候先截住 */
    if (k === 27 || k === 32 || k === 13 || k === 37 || k === 38 || k === 39 || k === 40 || k === 80 || k === 82 || k === 87 || k === 83 || (k >= 49 && k <= 51)) {
      e.stopPropagation();
    }

    if (k === 27) { // Esc
      eat(e);
      if (state === 'run') { paused = true; jumpHeld = false; duckHeld = false; setState('paused'); pageLeave(); }
      else if (state === 'paused') { resumePause(); }
      else if (pageName === 'archive-detail') { pageArchive(); }
      else if (pageName === 'archive' || pageName === 'letter' || pageName === 'brief') { pageIntro(); }
      else { tryClose(); }
      return;
    }
    if (state === 'choice') {
      if (k >= 49 && k <= 51) {
        var idx = k - 49;
        var cp = T().cp[String(lastCheckpoint)];
        if (cp && idx < cp.options.length) { eat(e); chooseOption(idx); }
      }
      return;
    }
    if (state === 'response' && (k === 13 || k === 32)) {
      eat(e);
      var fn = screenAction;
      screenAction = null;
      if (fn) fn();
      return;
    }
    if (state === 'run' || state === 'dying') {
      if (k === 32 || k === 38 || k === 87) {
        eat(e);
        if (!e.repeat) jump();
        return;
      }
      if (k === 40 || k === 83) { eat(e); duck(true); return; }
      if (k === 80) { eat(e); togglePause(); return; }
      return;
    }
    if (state === 'paused' && (k === 80 || k === 32 || k === 13)) { eat(e); resumePause(); return; }
    if (state === 'idle' && pageName === 'intro' && (k === 13 || k === 32)) { eat(e); pageLetter(); return; }
    if (state === 'idle' && pageName === 'brief' && (k === 13 || k === 32)) { eat(e); startRun(letter, false); return; }
    if (state === 'ending' && k === 82) {
      eat(e);
      if (pageName === 'endless-end') startEndless();
      else { hidePage(); startRun(letter, false); }
      return;
    }
  }

  function onKeyUp(e) {
    if (!isOpen) return;
    var k = e.keyCode || e.which;
    if (k === 32 || k === 38 || k === 87) {
      releaseJump();
    } else if (k === 40 || k === 83) {
      duck(false);
    }
  }

  function onWindowBlur() {
    jumpHeld = false;
    duckHeld = false;
    if (dino) dino.duck = false;
  }

  function onTouchStart(e) {
    if (state !== 'run' || paused) return;
    var tgt = e.target;
    if (tgt && tgt.closest && tgt.closest('button')) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    touchSwiped = false;
    var rect = canvas.getBoundingClientRect();
    var y = t.clientY - rect.top;
    if (y > rect.height * 0.62) {
      e.preventDefault();
      touchJumpHeld = false;
      duck(true);
    } else {
      e.preventDefault();
      touchJumpHeld = true;
      jump();
    }
  }
  function onTouchMove(e) {
    if (state !== 'run' || paused) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var dy = t.clientY - touchStartY;
    if (!touchSwiped && Math.abs(dy) > 22) {
      touchSwiped = true;
      if (dy > 0) {
        /* 下滑：急降 / 下蹲 */
        if (touchJumpHeld) { releaseJump(); touchJumpHeld = false; }
        duck(true);
      } else {
        /* 上滑：跳跃 */
        duck(false);
        touchJumpHeld = true;
        jump();
      }
    }
  }
  function onTouchEnd(e) {
    if (touchJumpHeld) { releaseJump(); touchJumpHeld = false; }
    if (state === 'run') duck(false);
  }
  function onMouseDown(e) {
    if (state !== 'run' || paused) return;
    if (e.target !== canvas) return;
    var rect = canvas.getBoundingClientRect();
    var y = e.clientY - rect.top;
    if (y > rect.height * 0.62) duck(true);
    else jump();
  }
  function onMouseUp() {
    releaseJump();
    if (state === 'run') duck(false);
  }

  function onVisibility() {
    if (!isOpen) return;
    if (doc.hidden && state === 'run') {
      paused = true;
      jumpHeld = false;
      duckHeld = false;
      setState('paused');
      pagePause();
    }
  }

  var resizeTimer = 0;
  function onResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeTimer = 0;
      if (isOpen) resize();
    }, 120);
  }

  function onOffline() {
    if (isOpen && state === 'run') toast(T().toasts.offline);
  }
  function onOnline() {
    if (isOpen && state === 'run') pendingOnlineToast = true;
    else if (isOpen) toast(T().toasts.online);
    hideCue();
  }

  /* =========================================================
     开关
     ========================================================= */
  function tryClose() {
    if (state === 'run') {
      paused = true;
      jumpHeld = false;
      duckHeld = false;
      setState('paused');
      pageLeave();
      return;
    }
    doClose();
  }

  function doClose() {
    if (!isOpen) return;
    var distInt = Math.floor(distance);
    if (endless && distInt > P.bestEndless) P.bestEndless = distInt;
    if (distInt > P.best) P.best = distInt;
    saveProgress();
    isOpen = false;
    jumpHeld = false;
    duckHeld = false;
    if (rafId) { global.cancelAnimationFrame ? global.cancelAnimationFrame(rafId) : clearTimeout(rafId); rafId = 0; }
    root.className = 'ngd';
    root.setAttribute('aria-hidden', 'true');
    doc.documentElement.classList.remove('ngd-open');
    setTimeout(function () { if (root && !isOpen) root.style.display = 'none'; }, 420);
    /* 修复：只有由本页触发的 hold(true) 才在退出时解开，避免反锁主游戏声音 */
    try {
      if (didHold && global.NGSfx && global.NGSfx.hold) global.NGSfx.hold(false);
    } catch (e) {}
    didHold = false;
    if (previousFocus && previousFocus.focus) {
      try { previousFocus.focus(); } catch (e2) {}
    }
    previousFocus = null;
  }

  function open(opts) {
    opts = opts || {};
    build();
    if (isOpen) return;
    entryFrom = opts.from === 'download' ? 'download' : '';
    isOpen = true;
    endingShown = false;
    previousFocus = doc.activeElement;
    didHold = false;
    try {
      var alreadyHeld = !!(global.NGSfx && global.NGSfx.isHeld && global.NGSfx.isHeld());
      if (!alreadyHeld && global.NGSfx && global.NGSfx.hold) {
        global.NGSfx.hold(true);
        didHold = true;
      }
    } catch (e) {}
    doc.documentElement.classList.add('ngd-open');
    root.style.display = '';
    root.className = 'ngd is-on';
    root.setAttribute('aria-hidden', 'false');
    syncLocaleUI();
    hideCue();
    hideScreen();
    hidePage();
    resetRun(P.lastLetter || T().letter.options[0], false);
    resize();
    updateMute();
    updateDots();
    updateHUD();
    pageIntro();
    setState('idle');
    paused = false;
    idleT = 0;
    lastFrame = 0;
    startLoop();
    setTimeout(function () {
      var b = $('[data-act="intro-start"]', root);
      if (b) { try { b.focus(); } catch (e) {} }
    }, 320);
  }

  /* =========================================================
     循环
     ========================================================= */
  function startLoop() {
    if (rafId) return;
    var raf = global.requestAnimationFrame || function (fn) { return setTimeout(function () { fn(nowMs()); }, 16); };
    var loop = function (t) {
      if (!isOpen) { rafId = 0; return; }
      if (!lastFrame) lastFrame = t;
      var dt = Math.min(48, t - lastFrame) / 16.667;
      lastFrame = t;
      if (!dt || dt < 0) dt = 1;
      if (!doc.hidden) {
        if (state === 'run') update(dt);
        else idleUpdate(dt);
        draw();
      }
      rafId = raf(loop);
    };
    rafId = raf(loop);
  }

  function draw() {
    if (!ctx) return;
    var palInfo = paletteAt(distance);
    var pal = palInfo.p;
    var phase = palInfo.name;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, LW, logicalH);

    var ox = 0, oy = 0;
    if (shake > 0) {
      ox = rand(-shake, shake);
      oy = rand(-shake * .5, shake * .5);
      ctx.save();
      ctx.translate(ox, oy);
    }

    drawSky(pal, phase);
    drawBuildings(pal, phase);
    drawClouds(pal, phase);
    var rainStr = (phase === 'rain' || mode === 'rain') ? 1 : (palInfo.mix > 0 ? palInfo.mix : 0);
    drawRain(pal, rainStr);
    drawGround(pal, phase);
    drawLandmarks(pal);

    for (var i = 0; i < obstacles.length; i++) drawObstacle(obstacles[i], pal);
    drawFlies(pal);
    drawDino(pal);
    drawParticles();

    if (flash > 0) {
      ctx.fillStyle = css(pal.ink, flash * .10);
      ctx.fillRect(0, 0, LW, logicalH);
    }

    if (shake > 0) ctx.restore();

    /* 上下暗角，让画布像一块屏幕 */
    var vg = ctx.createLinearGradient(0, 0, 0, logicalH);
    vg.addColorStop(0, 'rgba(0,0,0,.16)');
    vg.addColorStop(.18, 'rgba(0,0,0,0)');
    vg.addColorStop(.82, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, LW, logicalH);
  }

  /* =========================================================
     提示条（唯一的入口）
     ---------------------------------------------------------
     这游戏本来就是离线的：进游戏时断网不算异常，不该拿彩蛋打扰。
     真正「该有网却没有」的时刻只有一处 —— 玩家在设置里点
     「下载并启用」那个要联网的包。断着网点它，主应用会发一个
     注定失败的请求，再把「没连上」写进设置里；这里改成截住
     那次点击，把备用页递过去。
     ========================================================= */
  function isOffline() {
    try { return global.navigator.onLine === false; } catch (e) { return false; }
  }

  function buildCue() {
    if (cueEl) return;
    cueEl = ce('div', 'ngd-cue');
    cueEl.setAttribute('role', 'status');
    cueEl.innerHTML =
      '<span class="ngd-cue__dot" aria-hidden="true"></span>' +
      '<span class="ngd-cue__text"><b>' + esc(T().cue.line) + '</b><em>' + esc(T().cue.sub) + '</em></span>' +
      '<button type="button" class="ngd-cue__go" data-act="cue-go">' + esc(T().cue.go) + '</button>' +
      '<button type="button" class="ngd-cue__x" data-act="cue-x" aria-label="' + esc(T().cue.close) + '">×</button>';
    doc.body.appendChild(cueEl);
    cueEl.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== cueEl && !t.getAttribute('data-act')) t = t.parentNode;
      if (!t || t === cueEl) return;
      if (t.getAttribute('data-act') === 'cue-go') {
        hideCue();
        open({ from: entryFrom });
      } else if (t.getAttribute('data-act') === 'cue-x') {
        hideCue();
      }
    }, false);
  }

  function showCue(reason) {
    if (isOpen || !isOffline()) return false;
    entryFrom = reason === 'download' ? 'download' : '';
    buildCue();
    var b = $('.ngd-cue__text b', cueEl);
    var em = $('.ngd-cue__text em', cueEl);
    var go = $('.ngd-cue__go', cueEl);
    var x = $('.ngd-cue__x', cueEl);
    if (b) b.textContent = T().cue.line;
    if (em) em.textContent = T().cue.sub;
    if (go) go.textContent = T().cue.go;
    if (x) x.setAttribute('aria-label', T().cue.close);
    cueEl.className = 'ngd-cue is-on';
    return true;
  }

  function hideCue() {
    if (cueEl) cueEl.className = 'ngd-cue';
  }

  /* 捕获阶段先接：主应用的 data-act 分发绑在 #app 上，
     这里 stopPropagation 之后它就收不到这次点击了。 */
  function onDocClick(e) {
    if (isOpen || !isOffline()) return;
    var t = e.target;
    while (t && t !== doc && t.getAttribute && !t.getAttribute('data-act')) t = t.parentNode;
    if (!t || t === doc || !t.getAttribute) return;
    if (t.getAttribute('data-act') !== 'llm-load-model') return;
    e.preventDefault();
    e.stopPropagation();
    showCue('download');
  }

  /* 下载进行中断了网：请求已经发出去了，不拦，只把同一页递出来 */
  function onOfflineGlobal() {
    if (isOpen) return;
    var loading = false;
    try { loading = !!(global.NGLlm && global.NGLlm.get && global.NGLlm.get().mode === 'loading'); } catch (e) {}
    if (loading) showCue('download');
  }

  /* =========================================================
     调试入口
     ========================================================= */
  function debugApi() {
    return {
      state: function () {
        return {
          state: state, paused: paused, endless: endless, distance: distance,
          dots: dots, hits: hits, graze: grazeCount, invuln: invuln,
          duck: dino.duck, onGround: dino.onGround, vy: dino.vy,
          letter: letter, got: gotCount(), total: totalCount(), route: route, mode: mode
        };
      },
      setDistance: function (m) {
        traveled = m * PX_PER_M;
        distance = m;
        for (var i = 0; i < CPS.length; i++) if (m > CPS[i].at) cpDone[CPS[i].id] = true;
      },
      collectAll: function () {
        for (var i = 0; i < chars.length; i++) if (chars[i].collect) { chars[i].got = true; lastGot.push(i); }
        renderLetter();
      },
      hit: function () { invuln = 0; hitObstacle({ hit: false }); },
      choose: function (i) { chooseOption(i); },
      ending: function (id) { showEnding(id); },
      endless: function () { startEndless(); },
      cue: function () { hideCue(); return showCue('download'); },
      open: open,
      close: function () { doClose(); }
    };
  }

  /* =========================================================
     启动
     ========================================================= */
  function bootEaster() {
    var q = '';
    try { q = global.location.search || ''; } catch (e) {}
    if (/[?&]dino=0\b/.test(q)) return;

    /* 唯一的入口：设置里那个要联网的下载按钮，断着网被点。
       主应用的 data-act 分发在冒泡阶段，这里用捕获阶段截住。 */
    doc.addEventListener('click', onDocClick, true);
    global.addEventListener('offline', onOfflineGlobal, false);
    /* 网回来了，提示条自己退下去 —— 下载可以重新点 */
    global.addEventListener('online', function () { if (!isOpen) hideCue(); }, false);

    if (/[?&]dino=1\b/.test(q)) {
      setTimeout(function () { if (!isOpen) open({ preview: true }); }, 900);
    }
  }

  global.NGDino = {
    version: VERSION,
    open: open,
    close: function () { if (isOpen) doClose(); },
    isOpen: function () { return isOpen; },
    toast: toast,
    debug: debugApi()
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', bootEaster, false);
  } else {
    bootEaster();
  }
})(window);
