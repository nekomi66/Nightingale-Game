/* ng-es5 fbfd91b7ab5fbf1f */
/* =========================================================
   夜莺 · 背景场景库  js/core/05-bg-scenes.js
   ---------------------------------------------------------
   一句话：把「背景」从 5 套固定配色，扩成 48 套场景；
   每次冷启动随机抽一套（同一次会话内不变），也可以在设置里钉死。

   为什么要这么多套
     v5.2 之前只有 5 套氛围，且按故事 theme 稳定映射 —— 同一故事
     永远同一张底，玩到第三遍就完全感觉不到「夜」的存在。
     现在底色拆成两层：
       · 色彩层（场景）    48 套，随机 / 可钉死
       · 氛围层（data-atmos）  5 类，决定 CSS 装饰与雨量基调
     场景自带 family，写 data-atmos 时两者永远一致，不会出现
     「配色是灯下、装饰是雾」的错位。

   随机怎么抽（不纯抽奖）
     ① 50% 落在当前故事的气质族（CFG.defaultTheme → family）
     ② 50% 全库均匀
     ③ 永远避开上一套（localStorage 记 last），连开两次不会重样
     这样每次进来都新鲜，又不会「这个故事突然变成雪原」。

   对外接口（window.NGScene）
     LIST / FAMILIES        场景表 / 六个族
     current()              当前场景 id
     currentObj()           当前场景对象（含 fx 参数，给 WebGL 读）
     pref()                 'auto' | 'fam:雨族id' | '场景id'
     setPref(v)             写存档并立即换
     reroll()               现在换一套（随机）
     apply()                重新落一次变量（切档 / 回标题时用）
     label(id)              显示名
     previewHTML()          给设置面板用的缩略色卡（同一份数据出图）

   变量契约（与 css/atmos.css 完全一致，只是改成内联写在 <html> 上）
     --atmo-top/mid/bot  --atmo-glow  --atmo-gx/gy
     --flow-a/b/c  --flow-band  --atmo-tex-o  --ambient-a/b
     data-tex="none|water|rain|paper|snow"
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;

  /* ---------------------------------------------------------
     48 套场景
     ---------------------------------------------------------
     fam   族（同时写进 data-atmos）
     top/mid/bot  纵向三段底色
     glow / ga    主光颜色与强度
     gx / gy      主光落点（0–1）
     tex / texo   纹理类型与不透明度
     cloud shaft moon   云量 / 光柱 / 月晕（0–1.5）
     rain snow dust stars neb aur  雨 / 雪 / 浮尘 / 星 / 银河 / 极光
     vig grain    暗角 / 颗粒
     --------------------------------------------------------- */
  var SCENES = [/* ---------------- 雾 · 青灰 ---------------- */
  {
    id: 'moss-harbor',
    fam: 'mist',
    n: '苔 港',
    en: 'Moss Harbor',
    top: '#122227',
    mid: '#183136',
    bot: '#091113',
    glow: [168, 226, 210],
    ga: .30,
    gx: .50,
    gy: .13,
    tex: 'water',
    texo: .050,
    cloud: 1.00,
    shaft: 1.00,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .50,
    grain: .040
  }, {
    id: 'pale-dawn',
    fam: 'mist',
    n: '晨 雾',
    en: 'Pale Dawn',
    top: '#17262c',
    mid: '#1d3a3c',
    bot: '#0a1517',
    glow: [206, 232, 214],
    ga: .34,
    gx: .42,
    gy: .20,
    tex: 'none',
    texo: .000,
    cloud: 1.25,
    shaft: 1.20,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .45,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .46,
    grain: .035
  }, {
    id: 'frost-wood',
    fam: 'mist',
    n: '霜 林',
    en: 'Frost Wood',
    top: '#14252a',
    mid: '#1a333a',
    bot: '#081114',
    glow: [176, 214, 224],
    ga: .26,
    gx: .58,
    gy: .10,
    tex: 'snow',
    texo: .035,
    cloud: .90,
    shaft: .80,
    moon: 1.00,
    rain: 0,
    snow: .35,
    dust: .20,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .52,
    grain: .040
  }, {
    id: 'moss-garden',
    fam: 'mist',
    n: '青 苔',
    en: 'Moss Garden',
    top: '#12231f',
    mid: '#1a3129',
    bot: '#08130f',
    glow: [150, 214, 178],
    ga: .28,
    gx: .50,
    gy: .18,
    tex: 'none',
    texo: .000,
    cloud: 1.10,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .50,
    grain: .040
  }, {
    id: 'lake-heart',
    fam: 'mist',
    n: '湖 心',
    en: 'Lake Heart',
    top: '#0f2026',
    mid: '#17343c',
    bot: '#071013',
    glow: [140, 208, 214],
    ga: .26,
    gx: .50,
    gy: .30,
    tex: 'water',
    texo: .050,
    cloud: 1.00,
    shaft: 1.40,
    moon: 1.20,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .50,
    grain: .040
  }, {
    id: 'mist-forest',
    fam: 'mist',
    n: '雨 林',
    en: 'Mist Forest',
    top: '#10221e',
    mid: '#173429',
    bot: '#07120e',
    glow: [148, 206, 176],
    ga: .26,
    gx: .46,
    gy: .12,
    tex: 'rain',
    texo: .040,
    cloud: 1.30,
    shaft: 1.00,
    moon: .80,
    rain: .25,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .50,
    grain: .040
  }, {
    id: 'harbor-night',
    fam: 'mist',
    n: '雾 港',
    en: 'Harbor Night',
    top: '#0d1c24',
    mid: '#14303c',
    bot: '#060f14',
    glow: [120, 190, 214],
    ga: .26,
    gx: .68,
    gy: .10,
    tex: 'water',
    texo: .040,
    cloud: 1.00,
    shaft: 1.00,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: .20,
    neb: 0,
    aur: 0,
    vig: .52,
    grain: .040
  }, {
    id: 'sage-dusk',
    fam: 'mist',
    n: '灰 绿',
    en: 'Sage Dusk',
    top: '#182428',
    mid: '#203a3a',
    bot: '#0a1414',
    glow: [198, 214, 196],
    ga: .28,
    gx: .50,
    gy: .16,
    tex: 'none',
    texo: .000,
    cloud: 1.20,
    shaft: 1.10,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .48,
    grain: .035
  }, /* ---------------- 雨 · 冷蓝 ---------------- */
  {
    id: 'rain-night',
    fam: 'rain',
    n: '雨 夜',
    en: 'Rain Night',
    top: '#0b1a29',
    mid: '#112f42',
    bot: '#060d14',
    glow: [132, 190, 240],
    ga: .28,
    gx: .72,
    gy: .10,
    tex: 'rain',
    texo: .060,
    cloud: 1.10,
    shaft: .80,
    moon: .90,
    rain: 1.00,
    snow: 0,
    dust: .15,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .55,
    grain: .040
  }, {
    id: 'storm',
    fam: 'rain',
    n: '暴 雨',
    en: 'Storm',
    top: '#08131f',
    mid: '#0e2536',
    bot: '#04090e',
    glow: [120, 176, 230],
    ga: .24,
    gx: .50,
    gy: .06,
    tex: 'rain',
    texo: .050,
    cloud: 1.45,
    shaft: .50,
    moon: .60,
    rain: 1.45,
    snow: 0,
    dust: .10,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .045
  }, {
    id: 'window-rain',
    fam: 'rain',
    n: '窗 雨',
    en: 'Window Rain',
    top: '#0c1a26',
    mid: '#14303f',
    bot: '#050b11',
    glow: [150, 200, 240],
    ga: .30,
    gx: .50,
    gy: .14,
    tex: 'rain',
    texo: .070,
    cloud: 1.00,
    shaft: .90,
    moon: 1.00,
    rain: .85,
    snow: 0,
    dust: .20,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .52,
    grain: .040
  }, {
    id: 'blue-hour',
    fam: 'rain',
    n: '蓝 调',
    en: 'Blue Hour',
    top: '#0f2136',
    mid: '#18395a',
    bot: '#071019',
    glow: [126, 176, 240],
    ga: .30,
    gx: .50,
    gy: .08,
    tex: 'none',
    texo: .000,
    cloud: .80,
    shaft: 1.10,
    moon: 1.00,
    rain: .20,
    snow: 0,
    dust: .20,
    stars: .15,
    neb: 0,
    aur: 0,
    vig: .50,
    grain: .038
  }, {
    id: 'ferry',
    fam: 'rain',
    n: '渡 口',
    en: 'Ferry',
    top: '#0a1a26',
    mid: '#123040',
    bot: '#061016',
    glow: [122, 186, 222],
    ga: .26,
    gx: .42,
    gy: .16,
    tex: 'water',
    texo: .050,
    cloud: 1.20,
    shaft: 1.00,
    moon: 1.00,
    rain: .55,
    snow: 0,
    dust: .20,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .52,
    grain: .040
  }, {
    id: 'deep-blue',
    fam: 'rain',
    n: '深 蓝',
    en: 'Deep Blue',
    top: '#071426',
    mid: '#0c2440',
    bot: '#030810',
    glow: [110, 168, 236],
    ga: .26,
    gx: .50,
    gy: .22,
    tex: 'none',
    texo: .000,
    cloud: .70,
    shaft: 1.00,
    moon: 1.10,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: .30,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .040
  }, {
    id: 'thunder',
    fam: 'rain',
    n: '雷 雨',
    en: 'Thunder',
    top: '#0a121f',
    mid: '#142437',
    bot: '#04080e',
    glow: [160, 190, 230],
    ga: .22,
    gx: .62,
    gy: .05,
    tex: 'rain',
    texo: .060,
    cloud: 1.50,
    shaft: .40,
    moon: .50,
    rain: 1.20,
    snow: 0,
    dust: .10,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .62,
    grain: .050
  }, {
    id: 'alley-rain',
    fam: 'rain',
    n: '雨 巷',
    en: 'Alley Rain',
    top: '#0d1a22',
    mid: '#153038',
    bot: '#060e12',
    glow: [140, 196, 210],
    ga: .26,
    gx: .50,
    gy: .18,
    tex: 'rain',
    texo: .040,
    cloud: 1.05,
    shaft: .70,
    moon: .80,
    rain: .70,
    snow: 0,
    dust: .20,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .55,
    grain: .042
  }, /* ---------------- 旧纸 · 灰褐 ---------------- */
  {
    id: 'old-paper',
    fam: 'paper',
    n: '旧 纸',
    en: 'Old Paper',
    top: '#231e19',
    mid: '#2c251e',
    bot: '#100e0b',
    glow: [216, 198, 172],
    ga: .26,
    gx: .38,
    gy: .18,
    tex: 'paper',
    texo: .050,
    cloud: .70,
    shaft: .80,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .40,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .58,
    grain: .045
  }, {
    id: 'archive',
    fam: 'paper',
    n: '档 案',
    en: 'Archive',
    top: '#221d17',
    mid: '#2b231b',
    bot: '#0f0c09',
    glow: [208, 186, 150],
    ga: .24,
    gx: .62,
    gy: .16,
    tex: 'paper',
    texo: .045,
    cloud: .65,
    shaft: .70,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .58,
    grain: .045
  }, {
    id: 'ash',
    fam: 'paper',
    n: '烟 灰',
    en: 'Ash',
    top: '#1d1b19',
    mid: '#262320',
    bot: '#0c0b0a',
    glow: [196, 186, 170],
    ga: .22,
    gx: .50,
    gy: .12,
    tex: 'paper',
    texo: .040,
    cloud: .80,
    shaft: .60,
    moon: .80,
    rain: 0,
    snow: 0,
    dust: .50,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .055
  }, {
    id: 'tea',
    fam: 'paper',
    n: '茶 色',
    en: 'Tea',
    top: '#241c14',
    mid: '#32261a',
    bot: '#110c07',
    glow: [226, 190, 140],
    ga: .28,
    gx: .44,
    gy: .14,
    tex: 'paper',
    texo: .040,
    cloud: .80,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .042
  }, {
    id: 'yellowed',
    fam: 'paper',
    n: '泛 黄',
    en: 'Yellowed',
    top: '#262019',
    mid: '#322a1d',
    bot: '#12100b',
    glow: [232, 206, 150],
    ga: .30,
    gx: .50,
    gy: .20,
    tex: 'paper',
    texo: .055,
    cloud: .75,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .45,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .54,
    grain: .042
  }, {
    id: 'sepia',
    fam: 'paper',
    n: '老 照 片',
    en: 'Sepia',
    top: '#211a15',
    mid: '#2d241c',
    bot: '#0e0a08',
    glow: [214, 180, 132],
    ga: .26,
    gx: .58,
    gy: .22,
    tex: 'paper',
    texo: .040,
    cloud: .60,
    shaft: .80,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .060
  }, {
    id: 'umber',
    fam: 'paper',
    n: '墨 褐',
    en: 'Umber',
    top: '#1c1712',
    mid: '#262019',
    bot: '#0b0908',
    glow: [190, 166, 134],
    ga: .24,
    gx: .50,
    gy: .10,
    tex: 'paper',
    texo: .030,
    cloud: .90,
    shaft: .70,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .048
  }, {
    id: 'letter',
    fam: 'paper',
    n: '信 笺',
    en: 'Letter',
    top: '#25201a',
    mid: '#30281f',
    bot: '#12100c',
    glow: [222, 204, 174],
    ga: .28,
    gx: .46,
    gy: .24,
    tex: 'paper',
    texo: .050,
    cloud: .80,
    shaft: 1.00,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .042
  }, /* ---------------- 灯 · 暖黄 ---------------- */
  {
    id: 'lamp',
    fam: 'lamp',
    n: '灯 下',
    en: 'Lamp',
    top: '#1e1407',
    mid: '#271a0d',
    bot: '#0d0804',
    glow: [248, 202, 124],
    ga: .34,
    gx: .74,
    gy: .12,
    tex: 'none',
    texo: .000,
    cloud: .80,
    shaft: 1.00,
    moon: .80,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .040
  }, {
    id: 'street-lamp',
    fam: 'lamp',
    n: '街 灯',
    en: 'Street Lamp',
    top: '#1c130a',
    mid: '#2a1c10',
    bot: '#0c0805',
    glow: [252, 196, 110],
    ga: .32,
    gx: .78,
    gy: .16,
    tex: 'none',
    texo: .000,
    cloud: .90,
    shaft: 1.00,
    moon: .70,
    rain: .20,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .042
  }, {
    id: 'hearth',
    fam: 'lamp',
    n: '炉 火',
    en: 'Hearth',
    top: '#20120a',
    mid: '#2c1a0f',
    bot: '#0e0705',
    glow: [250, 168, 96],
    ga: .34,
    gx: .50,
    gy: .30,
    tex: 'none',
    texo: .000,
    cloud: .70,
    shaft: .60,
    moon: .50,
    rain: 0,
    snow: 0,
    dust: .50,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .58,
    grain: .050
  }, {
    id: 'candle',
    fam: 'lamp',
    n: '烛',
    en: 'Candle',
    top: '#1b1108',
    mid: '#261708',
    bot: '#0b0603',
    glow: [255, 208, 140],
    ga: .38,
    gx: .50,
    gy: .24,
    tex: 'none',
    texo: .000,
    cloud: .50,
    shaft: .80,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .45,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .64,
    grain: .045
  }, {
    id: 'evening-lamp',
    fam: 'lamp',
    n: '晚 灯',
    en: 'Evening Lamp',
    top: '#1f160c',
    mid: '#2b1f12',
    bot: '#0d0906',
    glow: [246, 206, 146],
    ga: .30,
    gx: .66,
    gy: .20,
    tex: 'none',
    texo: .000,
    cloud: .80,
    shaft: .90,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .040
  }, {
    id: 'way-home',
    fam: 'lamp',
    n: '归 途',
    en: 'Way Home',
    top: '#1a1208',
    mid: '#251a0e',
    bot: '#090604',
    glow: [240, 186, 112],
    ga: .30,
    gx: .42,
    gy: .14,
    tex: 'none',
    texo: .000,
    cloud: .90,
    shaft: .90,
    moon: .80,
    rain: .30,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .58,
    grain: .042
  }, {
    id: 'copper',
    fam: 'lamp',
    n: '铜 色',
    en: 'Copper',
    top: '#201409',
    mid: '#2b1c0d',
    bot: '#0d0804',
    glow: [238, 176, 104],
    ga: .32,
    gx: .56,
    gy: .26,
    tex: 'paper',
    texo: .030,
    cloud: .70,
    shaft: .80,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .45,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .58,
    grain: .045
  }, {
    id: 'warm-night',
    fam: 'lamp',
    n: '暖 夜',
    en: 'Warm Night',
    top: '#1d140b',
    mid: '#281c11',
    bot: '#0c0805',
    glow: [250, 214, 160],
    ga: .30,
    gx: .50,
    gy: .18,
    tex: 'none',
    texo: .000,
    cloud: .75,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: .20,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .040
  }, /* ---------------- 深水 · 墨绿 ---------------- */
  {
    id: 'deep-water',
    fam: 'deep',
    n: '深 水',
    en: 'Deep Water',
    top: '#0a1e20',
    mid: '#0f2e32',
    bot: '#050e10',
    glow: [104, 214, 200],
    ga: .28,
    gx: .50,
    gy: .22,
    tex: 'water',
    texo: .050,
    cloud: .90,
    shaft: 1.00,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .62,
    grain: .040
  }, {
    id: 'ink-sea',
    fam: 'deep',
    n: '墨 海',
    en: 'Ink Sea',
    top: '#08181a',
    mid: '#0c2428',
    bot: '#04090a',
    glow: [92, 196, 190],
    ga: .26,
    gx: .50,
    gy: .06,
    tex: 'water',
    texo: .050,
    cloud: 1.20,
    shaft: .90,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .64,
    grain: .042
  }, {
    id: 'well',
    fam: 'deep',
    n: '井',
    en: 'Well',
    top: '#071417',
    mid: '#0b2023',
    bot: '#030809',
    glow: [88, 180, 190],
    ga: .26,
    gx: .50,
    gy: .34,
    tex: 'none',
    texo: .000,
    cloud: .70,
    shaft: 1.30,
    moon: 1.10,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .66,
    grain: .040
  }, {
    id: 'night-tide',
    fam: 'deep',
    n: '夜 潮',
    en: 'Night Tide',
    top: '#091a1c',
    mid: '#0e2a2e',
    bot: '#040b0c',
    glow: [112, 210, 196],
    ga: .26,
    gx: .64,
    gy: .14,
    tex: 'water',
    texo: .050,
    cloud: 1.00,
    shaft: .80,
    moon: .90,
    rain: .50,
    snow: 0,
    dust: .25,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .60,
    grain: .040
  }, {
    id: 'blue-abyss',
    fam: 'deep',
    n: '青 渊',
    en: 'Blue Abyss',
    top: '#07161c',
    mid: '#0b262e',
    bot: '#03090c',
    glow: [84, 176, 206],
    ga: .26,
    gx: .50,
    gy: .12,
    tex: 'none',
    texo: .000,
    cloud: 1.00,
    shaft: 1.00,
    moon: .80,
    rain: 0,
    snow: 0,
    dust: .20,
    stars: .10,
    neb: 0,
    aur: 0,
    vig: .64,
    grain: .040
  }, {
    id: 'moss-stone',
    fam: 'deep',
    n: '苔 石',
    en: 'Moss Stone',
    top: '#0b1a16',
    mid: '#102a22',
    bot: '#050d0a',
    glow: [110, 200, 168],
    ga: .26,
    gx: .44,
    gy: .20,
    tex: 'paper',
    texo: .030,
    cloud: 1.05,
    shaft: .90,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .35,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .62,
    grain: .045
  }, {
    id: 'dive',
    fam: 'deep',
    n: '潜 渊',
    en: 'Dive',
    top: '#061218',
    mid: '#0a222a',
    bot: '#020708',
    glow: [80, 170, 196],
    ga: .24,
    gx: .50,
    gy: .28,
    tex: 'water',
    texo: .050,
    cloud: .80,
    shaft: 1.20,
    moon: .80,
    rain: 0,
    snow: 0,
    dust: .50,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .68,
    grain: .042
  }, {
    id: 'quiet-pool',
    fam: 'deep',
    n: '幽 潭',
    en: 'Quiet Pool',
    top: '#081a1e',
    mid: '#0d2a2c',
    bot: '#03090a',
    glow: [96, 190, 186],
    ga: .26,
    gx: .50,
    gy: .16,
    tex: 'water',
    texo: .040,
    cloud: .90,
    shaft: 1.00,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .30,
    stars: 0,
    neb: 0,
    aur: 0,
    vig: .64,
    grain: .040
  }, /* ---------------- 星野 · 紫靛 ---------------- */
  {
    id: 'aurora',
    fam: 'aurora',
    n: '极 光',
    en: 'Aurora',
    top: '#101a33',
    mid: '#17284d',
    bot: '#070a16',
    glow: [140, 200, 240],
    ga: .30,
    gx: .50,
    gy: .10,
    tex: 'none',
    texo: .000,
    cloud: .60,
    shaft: .70,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .20,
    stars: .60,
    neb: .35,
    aur: 1.60,
    vig: .58,
    grain: .038
  }, {
    id: 'milky-way',
    fam: 'aurora',
    n: '银 河',
    en: 'Milky Way',
    top: '#0a1226',
    mid: '#101d3a',
    bot: '#05070f',
    glow: [160, 190, 240],
    ga: .28,
    gx: .50,
    gy: .06,
    tex: 'none',
    texo: .000,
    cloud: .50,
    shaft: .60,
    moon: .80,
    rain: 0,
    snow: 0,
    dust: .20,
    stars: 1.10,
    neb: .90,
    aur: 0,
    vig: .56,
    grain: .036
  }, {
    id: 'snow-field',
    fam: 'aurora',
    n: '雪 原',
    en: 'Snow Field',
    top: '#121a2a',
    mid: '#1a2840',
    bot: '#080c14',
    glow: [190, 210, 240],
    ga: .30,
    gx: .50,
    gy: .16,
    tex: 'snow',
    texo: .040,
    cloud: .70,
    shaft: .80,
    moon: 1.00,
    rain: 0,
    snow: 1.00,
    dust: .15,
    stars: .30,
    neb: .20,
    aur: 0,
    vig: .54,
    grain: .038
  }, {
    id: 'violet-night',
    fam: 'aurora',
    n: '紫 夜',
    en: 'Violet Night',
    top: '#171128',
    mid: '#221a3c',
    bot: '#0a0712',
    glow: [190, 160, 240],
    ga: .28,
    gx: .56,
    gy: .12,
    tex: 'none',
    texo: .000,
    cloud: .80,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .20,
    stars: .50,
    neb: .40,
    aur: 0,
    vig: .58,
    grain: .040
  }, {
    id: 'star-dome',
    fam: 'aurora',
    n: '星 穹',
    en: 'Star Dome',
    top: '#08101f',
    mid: '#0d1a30',
    bot: '#04060c',
    glow: [150, 190, 250],
    ga: .28,
    gx: .50,
    gy: .02,
    tex: 'none',
    texo: .000,
    cloud: .45,
    shaft: .50,
    moon: .70,
    rain: 0,
    snow: 0,
    dust: .15,
    stars: 1.35,
    neb: .50,
    aur: 0,
    vig: .54,
    grain: .036
  }, {
    id: 'mid-purple',
    fam: 'aurora',
    n: '午 夜 紫',
    en: 'Midnight Violet',
    top: '#140f22',
    mid: '#1d1734',
    bot: '#08060f',
    glow: [170, 150, 230],
    ga: .26,
    gx: .44,
    gy: .18,
    tex: 'none',
    texo: .000,
    cloud: .70,
    shaft: .80,
    moon: .90,
    rain: 0,
    snow: 0,
    dust: .20,
    stars: .40,
    neb: .30,
    aur: .80,
    vig: .60,
    grain: .040
  }, {
    id: 'cold-stars',
    fam: 'aurora',
    n: '寒 星',
    en: 'Cold Stars',
    top: '#0b1628',
    mid: '#112240',
    bot: '#050a12',
    glow: [170, 205, 245],
    ga: .28,
    gx: .62,
    gy: .08,
    tex: 'snow',
    texo: .030,
    cloud: .50,
    shaft: .70,
    moon: 1.00,
    rain: 0,
    snow: .35,
    dust: .10,
    stars: .90,
    neb: .30,
    aur: 0,
    vig: .56,
    grain: .036
  }, {
    id: 'indigo',
    fam: 'aurora',
    n: '靛 蓝',
    en: 'Indigo',
    top: '#101a2e',
    mid: '#182a48',
    bot: '#070b14',
    glow: [140, 180, 235],
    ga: .26,
    gx: .50,
    gy: .20,
    tex: 'none',
    texo: .000,
    cloud: .70,
    shaft: .90,
    moon: 1.00,
    rain: 0,
    snow: 0,
    dust: .25,
    stars: .25,
    neb: 0,
    aur: 0,
    vig: .56,
    grain: .038
  }];
  var FAMILIES = [{
    id: 'mist',
    name: '雾',
    en: 'Mist'
  }, {
    id: 'rain',
    name: '雨',
    en: 'Rain'
  }, {
    id: 'paper',
    name: '旧纸',
    en: 'Paper'
  }, {
    id: 'lamp',
    name: '灯下',
    en: 'Lamp'
  }, {
    id: 'deep',
    name: '深水',
    en: 'Deep'
  }, {
    id: 'aurora',
    name: '星野',
    en: 'Stars'
  }];

  /* 故事 theme → 族（随机抽签时的「气质加权」） */
  var THEME_FAMILY = {
    residual: 'deep',
    zen_abyss: 'deep',
    night: 'deep',
    indigo: 'aurora',
    rain: 'rain',
    storm: 'rain',
    platform: 'mist',
    porcelain: 'paper',
    vial: 'paper',
    ash: 'paper',
    dawn: 'lamp',
    moon: 'lamp',
    warm: 'lamp',
    aurora: 'aurora',
    snow: 'aurora',
    starlight: 'aurora'
  };
  var byId = {};
  SCENES.forEach(function (s) {
    byId[s.id] = s;
  });

  /* ---------------- 颜色工具 ---------------- */
  function hex2rgb(h) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(h || '').trim());
    if (!m) return [128, 128, 128];
    var n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgb2hsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    var mx = Math.max(r, g, b),
      mn = Math.min(r, g, b);
    var h = 0,
      s = 0,
      l = (mx + mn) / 2;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);else if (mx === g) h = (b - r) / d + 2;else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h * 360, s, l];
  }
  function hsl2rgb(h, s, l) {
    h = (h % 360 + 360) % 360 / 360;
    if (s <= 0) {
      var v = Math.round(l * 255);
      return [v, v, v];
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    function f(t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
  }
  function shift(rgb, dh, ds, dl) {
    var c = rgb2hsl(rgb[0], rgb[1], rgb[2]);
    return hsl2rgb(c[0] + dh, Math.max(0, Math.min(1, c[1] + ds)), Math.max(0, Math.min(1, c[2] + dl)));
  }
  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.round(a * 1000) / 1000 + ')';
  }

  /* 每套场景预算好「可插值的数值」——换场景时逐帧写，颜色才是化过去的 */
  SCENES.forEach(function (s) {
    var glow = s.glow;
    s._c = {
      top: hex2rgb(s.top),
      mid: hex2rgb(s.mid),
      bot: hex2rgb(s.bot),
      glow: [glow[0], glow[1], glow[2], s.ga],
      gx: s.gx,
      gy: s.gy,
      /* 流光要比主光更「有色」一点：压一点亮度、提一点饱和，
         否则在深底上会糊成一片白雾（v5.2 的问题）。 */
      flowA: shift(glow, 0, 0.10, -0.08).concat([0.30]),
      flowB: shift(glow, 24, 0.12, -0.16).concat([0.24]),
      flowC: shift(glow, -20, 0.02, 0.04).concat([0.17]),
      band: shift(glow, 8, -0.40, 0.22).concat([0.085]),
      ambA: glow.concat([0.18]),
      ambB: shift(hex2rgb(s.mid), 0, 0, 0.06).concat([0.075]),
      texo: s.texo || 0
    };
  });

  /* ---------------- 偏好 / 解析 ---------------- */
  function settings() {
    try {
      if (typeof S !== 'undefined' && S && S.settings) return S.settings;
    } catch (e) {}
    return null;
  }
  function pref() {
    var st = settings();
    var v = st && st.bgScene;
    if (typeof v === 'string' && v) return v;
    /* 老存档迁移：以前钉过 atmos 的，钉到该族的代表场景上 */
    var old = st && st.atmos;
    if (old && old !== 'auto') {
      var rep = {
        mist: 'moss-harbor',
        rain: 'rain-night',
        paper: 'old-paper',
        lamp: 'lamp',
        deep: 'deep-water'
      }[old];
      if (rep) return rep;
    }
    return 'auto';
  }
  function storyFamily() {
    try {
      if (typeof CFG !== 'undefined' && CFG && CFG.defaultTheme) {
        return THEME_FAMILY[String(CFG.defaultTheme)] || '';
      }
    } catch (e) {}
    return '';
  }
  var lastPick = '';
  try {
    lastPick = localStorage.getItem('ng.scene.last') || '';
  } catch (e) {}
  function pickRandom(fam) {
    var pool = fam ? SCENES.filter(function (s) {
      return s.fam === fam;
    }) : null;
    if (!pool || !pool.length) {
      /* 无族限制：一半落在故事气质里，一半全库 —— 既新鲜又不跑题 */
      var f = storyFamily();
      if (f && Math.random() < 0.5) pool = SCENES.filter(function (s) {
        return s.fam === f;
      });
      if (!pool || !pool.length) pool = SCENES;
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && pick.id === lastPick) {
      pick = pool[(pool.indexOf(pick) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
    }
    return pick;
  }
  function resolveObj() {
    var p = pref();
    if (p.indexOf('fam:') === 0) {
      var f = p.slice(4);
      var ok = FAMILIES.some(function (x) {
        return x.id === f;
      });
      return pickRandom(ok ? f : '');
    }
    if (p.indexOf('scene:') === 0) p = p.slice(6);
    if (byId[p]) return byId[p];
    return pickRandom('');
  }

  /* ---------------- 写变量 ---------------- */
  var curId = '';
  var curC = null;
  var animRaf = 0;
  function write(c) {
    var h = doc.documentElement;
    if (!h) return;
    h.style.setProperty('--atmo-top', 'rgb(' + c.top[0] + ',' + c.top[1] + ',' + c.top[2] + ')');
    h.style.setProperty('--atmo-mid', 'rgb(' + c.mid[0] + ',' + c.mid[1] + ',' + c.mid[2] + ')');
    h.style.setProperty('--atmo-bot', 'rgb(' + c.bot[0] + ',' + c.bot[1] + ',' + c.bot[2] + ')');
    h.style.setProperty('--atmo-glow', rgba(c.glow, c.glow[3]));
    h.style.setProperty('--atmo-gx', (c.gx * 100).toFixed(2) + '%');
    h.style.setProperty('--atmo-gy', (c.gy * 100).toFixed(2) + '%');
    h.style.setProperty('--flow-a', rgba(c.flowA, c.flowA[3]));
    h.style.setProperty('--flow-b', rgba(c.flowB, c.flowB[3]));
    h.style.setProperty('--flow-c', rgba(c.flowC, c.flowC[3]));
    h.style.setProperty('--flow-band', rgba(c.band, c.band[3]));
    h.style.setProperty('--ambient-a', rgba(c.ambA, c.ambA[3]));
    h.style.setProperty('--ambient-b', rgba(c.ambB, c.ambB[3]));
    h.style.setProperty('--atmo-tex-o', String(c.texo));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpArr(a, b, t) {
    var out = [];
    for (var i = 0; i < a.length; i++) out.push(lerp(a[i], b[i], t));
    return out;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /* 换场景：700ms 逐帧插值，颜色是「化」过去的，不是跳过去的。
     逐帧写内联变量后叫一次 NGGL.refresh，WebGL 与 CSS 两条路线同时生效。 */
  function applyScene(s, opts) {
    opts = opts || {};
    var h = doc.documentElement;
    if (!h || !s) return;
    var target = s._c;
    if (h.getAttribute('data-scene') !== s.id) h.setAttribute('data-scene', s.id);
    if (h.getAttribute('data-tex') !== s.tex) h.setAttribute('data-tex', s.tex);
    /* 氛围族跟场景一起走：装饰（雾带 / 月盘）与配色永远同一套 */
    if (h.getAttribute('data-atmos') !== s.fam) h.setAttribute('data-atmos', s.fam);
    var from = curC || target;
    var dur = opts.instant || !curC ? 0 : opts.dur || 700;
    curId = s.id;
    curC = target;
    try {
      localStorage.setItem('ng.scene.last', s.id);
    } catch (e) {}
    if (animRaf) {
      cancelAnimationFrame(animRaf);
      animRaf = 0;
    }
    if (!dur) {
      write(target);
      refreshGL();
      return;
    }
    var t0 = 0,
      lastPaint = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      /* 40ms 一帧：这是 20 秒才动一次的底色渐变，24fps 已经足够顺，
         还能省下 getComputedStyle 的重复读 */
      if (p >= 1) {
        write(target);
        refreshGL();
        animRaf = 0;
        return;
      }
      if (ts - lastPaint >= 38) {
        lastPaint = ts;
        var e = easeOutCubic(p);
        write({
          top: lerpArr(from.top, target.top, e),
          mid: lerpArr(from.mid, target.mid, e),
          bot: lerpArr(from.bot, target.bot, e),
          glow: lerpArr(from.glow, target.glow, e),
          gx: lerp(from.gx, target.gx, e),
          gy: lerp(from.gy, target.gy, e),
          flowA: lerpArr(from.flowA, target.flowA, e),
          flowB: lerpArr(from.flowB, target.flowB, e),
          flowC: lerpArr(from.flowC, target.flowC, e),
          band: lerpArr(from.band, target.band, e),
          ambA: lerpArr(from.ambA, target.ambA, e),
          ambB: lerpArr(from.ambB, target.ambB, e),
          texo: lerp(from.texo, target.texo, e)
        });
        refreshGL();
      }
      animRaf = requestAnimationFrame(step);
    }
    animRaf = requestAnimationFrame(step);
  }
  function refreshGL() {
    try {
      if (global.NGGL && NGGL.refresh) NGGL.refresh();
    } catch (e) {}
  }

  /* ---------------- 对外 ---------------- */
  function currentObj() {
    return byId[curId] || resolveObj();
  }
  function setPref(v) {
    var st = settings();
    if (!st) return false;
    if (typeof v !== 'string' || !v) v = 'auto';
    if (v !== 'auto' && v.indexOf('fam:') !== 0 && !byId[v] && v.indexOf('scene:') !== 0) return false;
    st.bgScene = v;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    /* 钉死某一套 → 直接落那一套；随机 → 现在先抽一套（下次启动再抽） */
    applyScene(resolveObj(), {
      dur: 620
    });
    return true;
  }
  function reroll() {
    applyScene(pickRandom(''), {
      dur: 620
    });
    return curId;
  }
  function label(id, opts) {
    var s = byId[id];
    if (!s) return opts && opts.en ? 'Random' : '随 机';
    return opts && opts.en ? s.en : s.n;
  }
  function sceneThumb(s) {
    var c = s._c;
    return 'radial-gradient(120% 90% at ' + (c.gx * 100).toFixed(0) + '% ' + (c.gy * 100).toFixed(0) + '%,' + rgba(c.glow, Math.min(0.55, c.glow[3] * 1.7)) + ' 0%, rgba(0,0,0,0) 62%),' + 'linear-gradient(180deg, rgb(' + c.top + ') 0%, rgb(' + c.mid + ') 52%, rgb(' + c.bot + ') 100%)';
  }
  function apply() {
    var s = resolveObj();
    if (!curId) applyScene(s, {
      instant: true
    });else applyScene(s, {
      dur: 520
    });
    return s.id;
  }
  global.NGScene = {
    LIST: SCENES,
    FAMILIES: FAMILIES,
    current: function current() {
      return curId || apply();
    },
    currentObj: currentObj,
    pref: pref,
    setPref: setPref,
    reroll: reroll,
    apply: apply,
    label: label,
    thumb: sceneThumb,
    fx: function fx() {
      var s = currentObj();
      return {
        cloud: s.cloud,
        shaft: s.shaft,
        moon: s.moon,
        rain: s.rain,
        snow: s.snow,
        dust: s.dust,
        stars: s.stars,
        neb: s.neb,
        aur: s.aur,
        vig: s.vig,
        grain: s.grain,
        fam: s.fam,
        id: s.id,
        tex: s.tex
      };
    }
  };

  /* 存档里换了故事 / 批了氛围：06-atmos 的 apply 会重写 --ambient-a/b 与
     data-atmos，场景必须在它之后落一次，否则配色会被打回族默认值。 */
  try {
    if (global.NGAtmos) {
      var wrap = function wrap(name) {
        var orig = global.NGAtmos[name];
        if (typeof orig !== 'function' || orig.__ngSceneWrapped) return;
        var w = function w() {
          var r = orig.apply(this, arguments);
          var s = currentObj();
          var h = doc.documentElement;
          if (h && h.getAttribute('data-atmos') !== s.fam) h.setAttribute('data-atmos', s.fam);
          write(s._c);
          refreshGL();
          return r;
        };
        w.__ngSceneWrapped = true;
        global.NGAtmos[name] = w;
      };
      wrap('apply');
      wrap('set');
    }
  } catch (e) {}

  /* 首屏：先把场景落下去（06-atmos 紧随其后，会再被我们纠正一次） */
  apply();
})(window);
