/* =========================================================
   夜莺 · 17-worlds.js
   故事世界 · 让回信站在「当前这个故事」里（v7.4）
   ---------------------------------------------------------
   v7.3 的病：不管你在读《末班车》还是《睡眠药店》，回信都是
   「夜莺落在窗台上」。故事换了，口吻没换 —— 玩家一眼就看出来
   这段话不是写给这个世界的。

   这一层只做一件事：给每个故事配四个名词 + 两句只有这个世界
   才说得出口的话。回信模板里留 {place} {light} {air} {thing}
   四个空，由当前故事填。同一句安慰，在站台上是「车厢顶上的灯
   还亮着」，在药店里是「药柜的灯还亮着」。

   文件不放剧情正文、不放角色名、不剧透 —— 只有场景与口气。
   新增故事：往 STORIES 里加一条即可；没登记的会按 CFG.meta
   自动降级成一套中性世界，不会报错、不会空白。
   ========================================================= */
(function () {
  'use strict';

  /* 四个空的口语约束（写模板时按这个来，读起来才不别扭）：
       {place}  能接「在…」：窗台边 / 站台上 / 柜台前
       {light}  能接「…还亮着」：车厢顶上的灯 / 药柜的灯
       {air}    光秃秃的名词：雨 / 风 / 月光 / 电流声
       {thing}  能接「…还在」：车票 / 杯子 / 那盘带子 */
  var STORIES = {
    './nightingale.config.js': {
      name: '夜莺',
      place: '窗台边', light: '窗台上那盏灯', air: '雨', thing: '这场雨',
      note: '雨夜的老屋，窗台上停着一只夜莺，屋里有一盏一直没熄的灯。',
      own: [
        '雨还在下。你听着它，它也在听你。',
        '灯在窗台上，一直没熄。'
      ]
    },
    './memory/story1.js': {
      name: '抑郁生活的一天',
      place: '房间里', light: '窗帘缝里那点光', air: '风', thing: '床头那只杯子',
      note: '一个起不来床的白天，灰色的房间，今天也只是一天。',
      own: [
        '今天也只是今天。起床那一步，你已经走过了。',
        '灰不是坏掉，是还没亮。'
      ]
    },
    './memory/story2.js': {
      name: '上学的一天',
      place: '校门口', light: '走廊的灯', air: '晨雾', thing: '书包',
      note: '清晨的校门口，雾还没散，脚步比平时沉。',
      own: [
        '脚步比平时沉，也没关系。路不会因为你慢就消失。',
        '校门口的风今天有点凉，进去就好了。'
      ]
    },
    './memory/story3.js': {
      name: '末班车',
      place: '站台上', light: '车厢顶上的灯', air: '风', thing: '车票',
      note: '深夜的公交站台，离末班车还有十一分钟，站牌下只有你和一团影子。',
      own: [
        '还有十一分钟。你不用急着上车。',
        '站台上的风，把话吹得很轻。'
      ]
    },
    './memory/story4.js': {
      name: '被遗忘的世界',
      place: '这片灰白里', light: '很远的一点光', air: '回声', thing: '那件旧东西',
      note: '一片灰白的空地，只放没人再记得的东西，你也想不起自己是怎么来的。',
      own: [
        '这里只放没人再记得的东西。你写的这句，我替你记得。',
        '灰白的地方也有影子，说明你还在。'
      ]
    },
    './memory/story5.js': {
      name: '少了一样',
      place: '桌边', light: '台灯', air: '安静', thing: '空出来的位置',
      note: '一间收拾得很整齐的房间，桌上少了一样东西，你记得太清楚。',
      own: [
        '少的那样东西，位置还在。',
        '你记得太清楚了，所以才这么疼。'
      ]
    },
    './memory/story6.js': {
      name: '月夜归人',
      place: '回家的路上', light: '路灯', air: '月光', thing: '影子',
      note: '月亮很亮的夜里，他送你回家第六天，你数了一路的证据。',
      own: [
        '你数了一路的证据，其实只是想确认他没走。',
        '月亮跟着你走了一段，现在换我。'
      ]
    },
    './archive/stoy1.js': {
      name: '睡眠药店',
      place: '柜台前', light: '药柜的灯', air: '薄荷味', thing: '药瓶',
      note: '夜里十一点的睡眠药店，柜台后面亮着药柜的灯，门铃像猫打哈欠。',
      own: [
        '夜里十一点，门铃像猫打哈欠。你要的那瓶，还在架上。',
        '睡不着不是病，是今天还没说完。'
      ]
    },
    './archive/stoy2.js': {
      name: '暗夜行',
      place: '高空中', light: '舷窗外的光', air: '风声', thing: '翅膀',
      note: '向黑暗飞去的高空，舷窗外没有灯，黎明之前是最深的夜。',
      own: [
        '天最黑的时候，你已经飞过一半了。',
        '舷窗外没有灯，但你还在。'
      ]
    },
    './archive/stoy3.js': {
      name: '杯底',
      place: '桌边', light: '桌角那盏灯', air: '热气', thing: '杯子',
      note: '桌上一只茶杯和一个纸杯，热气正在散，所有温度都会凉下来。',
      own: [
        '所有温度都会凉下来。凉之前，先喝完这口。',
        '一只茶杯，一个纸杯，都装过同一句话。'
      ]
    },
    './archive/stoy4.js': {
      name: '蓝灯匣',
      place: '匣子边', light: '匣子里的蓝灯', air: '夜风', thing: '灯',
      note: '一只旧匣子，里面亮着一盏蓝灯，一灯破万年暗。',
      own: [
        '一灯破万年暗。你这盏还亮着。',
        '匣子里的光不外借，但可以照你一会儿。'
      ]
    },
    './archive/stoy6.js': {
      name: '缺氧',
      place: '气闸边', light: '面罩上的雾', air: '警报声', thing: '那只手套',
      note: '月面中继站，两个人，一瓶剩三分之一的氧气。'
    },
    './archive/stoy5.js': {
      name: '余音',
      place: '录音机旁', light: '录音机的指示灯', air: '电流声', thing: '那盘带子',
      note: '一台旧录音机，指示灯亮着，有些话没说完，你得先听一遍。',
      own: [
        '有些话没说完。你先听一遍，再说。',
        '电流声里那点余音，是你留下的。'
      ]
    }
  };

  var FALLBACK = {
    place: '这儿', light: '灯', air: '风', thing: '这一段',
    own: []
  };

  /* 模板：{place} {light} {air} {thing} 四个空。
     每条都念过一遍，保证填进任何一套世界都不出语法错。 */
  var POOL = {
    tired: [
      '把重的东西放一放。{light}还亮着，我陪你坐会儿。',
      '你已经走了很远了。今晚在{place}，只做一件事——什么都不做。',
      '累不是你的错。把身体放下，把心事交给{air}。',
      '不用撑着。这一页可以空着，明天再写。'
    ],
    sad: [
      '难过不用急着整理。在{place}坐一会儿，等它自己变轻。',
      '眼泪也是阅读，读的是你自己的那一页。慢慢来。',
      '你不必一直坚强。今晚，{light}替你守着这段安静。',
      '不用现在就振作。{place}的夜还长，够你慢慢缓。'
    ],
    miss: [
      '被想起的人，会感觉到一点点。今晚的{air}替你捎到了。',
      '有些人不在身边，却还留在{air}里。你记得，就够了。',
      '思念是一条很长的线，这头是你，那头一定有人。',
      '怀念说明那段日子真的很好。它没有消失，只是换了地方住。'
    ],
    happy: [
      '你笑起来的时候，{place}也跟着亮了一页。',
      '把这一刻收好。它是你自己的、谁也拿不走的晚上。',
      '真好。这样的晚上，值得多留一会儿。',
      '记住现在这个感觉。以后难的时候，它会回来找你。'
    ],
    lost: [
      '路看不清的时候，先看看脚下这一步。{light}不算亮，但够照下一步。',
      '不必现在就选对。很多答案，是走着走着才长出来的。',
      '把问题放到明天，今晚先让它在{place}安静地躺一会儿。',
      '迷茫不是错路，是还在找路。找的时候，也算在走。'
    ],
    lonely: [
      '你不是一个人。此刻{air}也在，我和你同看这一片。',
      '{place}只有你一个。但{light}还亮着，说明有人在等。',
      '一个人的晚上也可以很满——满得装下整个天空。',
      '空荡会放大声音，也会放大你自己。你还在，这就够了。'
    ],
    selfdoubt: [
      '你会这样想，是因为你对自己有期待。那不是没用。',
      '把「一无是处」这四个字还回去。它不是事实，是今天太累了。',
      '你不需要配得上谁。{thing}还在，你也还在。',
      '失败是做过事的证据。什么都没做的人，不会失败。'
    ],
    angry: [
      '气是真的。先让它烧一会儿，别急着熄，也别急着用它做事。',
      '被这样对待，会生气是应当的。你不必先检讨自己。',
      '愤怒常常是边界被踩了。看看是哪条线，然后把它画回去。',
      '这一口气我陪你扛着。等它落下来，你再说下一步。'
    ],
    numb: [
      '麻木有时候是身体在替你省电。先别急着好起来。',
      '没感觉也是一种感觉。它说明你撑了太久，需要停一停。',
      '空的时候不用硬填。{place}本来就是空的，也好看。',
      '不想动就不动。今晚不用交任何作业。'
    ],
    thank: [
      '不必谢。{light}一直亮着，你什么时候回来，它都还亮着。',
      '该说谢谢的是我。谢谢你把这一段留给了我。',
      '你说的这句，我收下了。放在{place}，不会丢。'
    ],
    greet: [
      '你来了。{light}已经亮着，故事在等你。',
      '{place}一直留着你的位置。',
      '来啦。坐吧，这里没有别人。'
    ],
    generic: [
      '我听见了。把这句话留在{place}，今晚它就有了归处。',
      '{light}亮着，你慢慢说。我在。',
      '有些话不必有答案。说过，就已经不一样了。',
      '你写到这儿，{place}就安静了一点。我也在听。',
      '慢慢说。这一页的时间，全是你的。'
    ]
  };

  /* 渲染缓存：每个故事 × 每种情绪只算一次 */
  var cache = {};

  function fill(t, w) {
    return t.replace(/\{place\}/g, w.place)
            .replace(/\{light\}/g, w.light)
            .replace(/\{air\}/g, w.air)
            .replace(/\{thing\}/g, w.thing);
  }

  function norm(file) {
    var s = String(file || '').replace(/\\/g, '/').replace(/^\.\//, '');
    if (!s) return './nightingale.config.js';
    return STORIES['./' + s] ? './' + s : (STORIES[s] ? s : './' + s);
  }

  /* 没登记的故事：从 CFG.meta 里取标题与提示，凑一套中性世界。
     不硬塞「夜莺」的意象 —— 不知道就不装懂。 */
  function derive(file) {
    var meta = null;
    try { if (typeof CFG !== 'undefined' && CFG && CFG.meta) meta = CFG.meta; } catch (e) {}
    var title = (meta && meta.title) || '';
    return {
      name: title,
      place: FALLBACK.place,
      light: FALLBACK.light,
      air: FALLBACK.air,
      thing: FALLBACK.thing,
      note: title ? ('玩家正在读《' + title + '》。') : '',
      own: [],
      derived: true
    };
  }

  function get(file) {
    var key = norm(file);
    var w = STORIES[key];
    if (!w) return derive(file);
    return w;
  }

  function pool(cluster, world) {
    var id = POOL[cluster] ? cluster : 'generic';
    var key = (world.name || '_') + '|' + id;
    if (cache[key]) return cache[key];
    var list = POOL[id].map(function (t) { return fill(t, world); });
    cache[key] = list;
    return list;
  }

  /* 当前故事的专属句：给「没听懂 / 中性」的回信添一点本地感。
     只在有登记的故事里出现；派生世界没有这两句。 */
  function own(world) { return world && world.own ? world.own : []; }

  /* 给桌面版真 LLM 的一句话世界观（不剧透，只给场景与口气） */
  function brief(file) {
    var w = get(file);
    if (!w.note) return '';
    return w.note;
  }

  window.NGWorlds = {
    get: get,
    pool: pool,
    own: own,
    brief: brief,
    keys: function () { return Object.keys(STORIES); },
    _stories: STORIES
  };
})();
