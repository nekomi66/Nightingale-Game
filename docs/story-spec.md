# 《夜莺》多故事引擎 · 故事文件规范 v1.8

> 引擎文件：`index.html`（含全部 UI / CSS / 逻辑）
> 动效层：`js/motion.js` + `js/vendor/*`（GSAP / SplitText / CustomEase / DrawSVG / tsParticles，全部本地）
> 音效层：`js/sfx.js`（内置合成音色；每个故事可自定义，见 §20）
> 音效方案：`js/sfx-presets.js`（玩家可选的一整套「已排好的音效」，跨故事生效）
> 主故事 + 故事清单：`nightingale.config.js`
> 其他故事：`story1.js`、`story2.js` …
>
> 把本文档连同 `nightingale.config.js`（或 `story1.js` 示例）一起给 AI，即可让它按规范续写新故事。

> **v1.6 变更（音效大改；故事格式**没有**变，故事文件一行都不用改）**
> - 内置音色 **18 → 49 个**，分 6 个家族（敲击 / 铃钟 / 气流 / 玻璃 / 低频 / 起落）。
> - 新增「**音效方案**」`js/sfx-presets.js`：5 套已排好的整套音效
>   （墨与纸 / 老打字机 / 玻璃与铃 / 雨夜收音机 / 星野静默），设置里按 1–9 或点卡片整套切换。
> - 设置里新增「**逐项音效**」：23 个事件都能单独选音色、单独调音量、单独试听
>   （存 `settings.sfxTone / sfxGain`）。
> - 「背景音乐」独立成一块：单独开关 + 单独音量（存 `settings.bgmOn / bgmVolume`），
>   老存档没设过 → 仍跟随音效音量，听起来完全一样。
> - 设置面板整体重排为 **画面 / 文字 / 阅读 / 音效 / 触感 / 系统 / 存档** 七个分区。
> - 解析优先级：**玩家逐项自选 ＞ 玩家选的方案 ＞ 故事 events ＞ 内置默认**
>   （方案只换「音色」；故事写的是素材文件 `file` / `url` 时，方案不会覆盖它）。
> - 详见 `music/README.md` §7–§11 与 `js/sfx.js` §2 / §6。

> **v1.5 变更（音效；故事格式**没有**变，故事文件一行都不用改）**
> - 新增音效层 `js/sfx.js`：内置一套 WebAudio 合成音色 —— **一个音频文件都不放也能响**。
> - 每个故事可以有自己的音效配置：`music/storymusicN.js`，与故事文件同名
>   （`./story1.js` → `./music/storymusic1.js`）。引擎在**加载故事之前**先读它。
> - 覆盖 23 个事件：逐字 / 标点 / 段落 / 选项浮现 / 选择 / 线索 / 记忆 / 羁绊 / 成就 /
>   解锁新夜 / 热点 / 面板开关 / 结局 / 开始 / 标题 / 跳过 / 通用点击 / 换主题 / 切换存档 / 时钟 / 出错。
> - 可选背景音乐：`bgm: { title / game / ending }`，不写 = 没有 BGM。
> - 玩家侧：设置里新增「音效」开关 + 音量滑杆 + 试听；存在存档 `settings.sfx / sfxVolume`。
> - 音效缺失 / 素材损坏 / 设备不支持 → 静默跳过，剧情、存档、动效一律不受影响。
> - 写法见 **§20** 与 `music/README.md`；示例：`music/storymusic1.js`。

> **v1.4 变更（打字机与阅读；故事格式**没有**变，全部是玩家项）**
> - 正文改由**阅读视窗**承载：`.text-box.viewport > .text-flow`，页面不再滚动，滚的是文字流
>   → 新增「每屏行数」与三种翻页方式（跟随 / 上卷 / 翻页），达到行数后自动向下滚动。
> - 选项改为**固定底栏**（默认）：`全部输出完之后`才滑上来；底栏高度写回 `--dock-h`，正文自动让位。
> - 打字引擎可切换：**TypeIt**（本地 `js/vendor/typeit.umd.js`）／引擎自带实现；
>   库缺失、抛错、超时都会自动退回原生，剧情不会卡死。
> - 新增玩家项：逐字动效（5 种）、光标（4 种）、阅读字号 / 行距等 —— 见 §4.3。
> - **注意授权**：TypeIt 8.x 是 `GPL-3.0`。若要闭源分发（打包 APK 上架等），
>   需向作者购买商业授权，或把「输出引擎」改用 `native` / 换成 MIT 许可的库（如 typed.js）。
> - 图标全部换成 **Lucide**（ISC，本地内联 `js/icons.js`），不再使用 `≡ › ✕ ✦ ☾` 这类字形。

> **v1.3 变更（换成动效引擎重写；故事格式**没有**变，只在 `background` 里多了可选字段）**
> - 全站动画改由 `js/motion.js` 用 **GSAP 时间线**驱动（标题逐字、结局落定、面板上浮、选项错峰、
>   过场幕布、主题色过渡、热点呼吸、时钟脉冲…）；文本拆分用 SplitText，线条装饰用 DrawSVG。
> - §3.3 新增第 8 层 **`particles`（粒子层）**：雪 / 落樱 / 萤火 / 余烬 / 浮尘 / 灰烬，一个 `preset` 就能用；
>   新增 `background.parallax` 视差深度。
> - §3.1 引擎主题包**新增 `ember`（炭）**，现为 樱 / 苔 / 霞 / 炭 四个；四个都自带粒子层。
> - §3.4 新增**动效与主题的关系**（想改动画去哪改）；细节见 `docs/motion-spec.md`。
> - 玩家侧：设置里的「光影」多出「粒 子」一层可开关；「浓淡」滑杆现在会实时预览（100ms 节流）。
> - 「设置 › 主题」切换现在是**颜色平滑过渡**（不再是硬跳）。
> - 降级：任一库缺失 → 自动退回 CSS 动画（`html:not(.has-gsap)`），观感等价、剧情不受影响；
>   `prefers-reduced-motion` 下所有入场动画直接落终态、环境层静止。

> **v1.2 变更（新增「光影层」与「存档分类」，故事格式没变）**
> - §3.3 新增**背景光影层** `aurora / dust / glow / grain`（可选，主题不写就不显示）。
> - §10 存档 `settings` 增加 `bgOff / bgIntensity`（玩家在「设置 › 光影」里的开关，引擎自动补齐）。
> - §19 新增**存档分类**：`记忆 / 故事` 两个标签，及在主配置里手写「记忆卡」的写法。
> - 引擎「存档」面板改为**塔罗牌式横排牌组**；所有已存在的存档自动归入「记忆」，「故事」为预留分类（当前为空）。

> **v1.1 变更（相对 v1，只影响"玩家可调项"，故事格式没变）**
> - §3.1 新增**引擎主题包** `樱 / 苔 / 霞`，自动并进所有故事，无需作者自己写。
> - §3.2 新增 `accent` 派生的 6 档透明色变量 `--accent-a04…a35`，选项/按钮/光晕统一吃它。
> - §4.1 新增**打字方案（4 种）**：即显 / 轻快 / 标准 / 沉浸 —— `settings.typewriter` 退化为兜底默认值。
> - §4.2 新增**震动方式（5 种）**：极轻 / 轻触 / 标准 / 低沉 / 双响；旧的 1–5 档强度自动迁移。
> - §10 存档 `settings` 增加 `typingPreset / vibrateStyle / tts`（引擎自动补齐，作者无需关心）。

---

## ⚡ 铁律（最高优先级，违反任何一条 = 返工重写）

**以下 10 条压倒本文档其它一切描述。若某节内容与铁律冲突，以铁律为准。**

1. **输出物 = 一个 `.js` 文件**（扩展名必须是 `.js`，绝不能是 `.gs`/`.txt`/`.js.txt`），文件名格式 `storyN.js`（N 为数字，如 `story3.js`）。
2. **文件第 1 行必须原样复制下面这行，只把 N 换成数字**，不得增删引号或 `./`：
   ```js
   (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./storyN.js'] = {
   ```
   文件最后一行必须是 `};`。**禁止**写成 `window.NIGHTINGALE_CONFIG = {...}`。
3. **`features.clock` 默认 `false`**。只有故事主题需要"时间感"才写 `clock: true`，并且**必须同时写 `clockTime: 'XX:XX'`**（与故事开场时间一致，如 `'23:47'`）。不写 `clockTime` 又开了 `clock`，时钟会显示无意义的 `00:00`。
4. **高亮只允许一种写法**：`'<span class="hl">重点句</span>'`。全篇 10–16 处，每节点最多 1 处，只圈转折句/收尾句。禁止 `<b>` `<i>` `<br>`、禁止 `**加粗**` 等 Markdown（不会被渲染，会原样显示）。
5. **段落类型只允许 3 种**：普通字符串、`{ type: 'echo', content: '...' }`、`{ type: 'whisper', content: '...' }`。
6. **每个结局节点的 `ending: 'end_xx'` 必须能在本文件 `memories` 数组里找到同名 `id`**；每个选项的 `to` 必须指向本夜已定义的节点。写错 = 点了没反应或黑屏。
7. **结局节点没有 `choices`；非结局节点必须有 `choices`**。
8. **每个 `gainClue` 的 key 必须在本文件 `clues` 里定义过**（`name` + `desc`）。
9. `meta` / `settings` / `memories` / `achievements` / `nights` 六个顶层字段**必须全部出现**（`achievements` 允许 `[]`，其余不可省）。
10. **纯数据文件**：不得有函数调用、DOM、localStorage、`setTimeout`、网络请求、注释以外的任何代码副作用；字符串一律单引号、中文全角标点。

> 交付时：按 §12 自检清单逐条核对，并把核对结果附在输出末尾。

---

## 0. 文件与加载机制

### 0.1 故事清单 / 目录布局（v1.8：清单 + 自动扫描）

**目录约定**

```
nightingale.html
nightingale.config.js        ← 主故事（恒为第一张牌，不进清单）
stories.list.js              ← 内容清单（scan.py 生成，可手写）
memory/story1.js …           ← 「记忆」面板
archive/stoy1.js …           ← 「故事」面板
tools/scan.py                ← 扫描目录 → 生成 stories.list.js
music/storymusicN.js         ← 8 份音效配置（见 §20）
music/bgm/*.mp3              ← 8 首背景音乐
```

**加载顺序（命中即止）**

1. `stories.list.js`（静态预加载已注入 → 0ms；缺失时动态补一次）
2. 清单逐条加载（并发 4）
3. 某条失败 → 单序号补探
4. `strict:false` 时从 `max(已声明序号)+1` 起「序号续探」（M=2 断号容忍）
5. `nightingale.config.js` 的 `stories` / `storyFiles` 作补充（清单覆盖该目录时只补目录外的路径）
6. 全空 → 根目录直探 `./storyN.js` / `./stoyN.js`（旧包兜底）

> **增删文件的正确姿势**：把文件放进 `memory/` 或 `archive/` → `python3 tools/scan.py` → （打包 APK 时）在 `index.html` 预加载区补一行。
> 忘了跑 scan.py 也不会丢牌：清单之后还会「续探」下一个序号。

```js
// stories.list.js（scan.py 产物）
window.NIGHTINGALE_LIST = {
  version: '1.8', generator: 'tools/scan.py', strict: false,
  groups: {
    memory:  { prefix: 'story', files: [ { name: '…', file: 'story1.js', path: './memory/story1.js', order: 1 } ] },
    archive: { prefix: 'stoy',  files: [ … ] }
  }
};
```

槽位 id = `story_` + `hashString(文件名)`（**与目录无关**）——文件搬家不会丢存档；
旧版本按完整路径算的 id 由 `nightingale.migrate.v18` 一次性迁移（幂等、不删旧键）。

### 0.2 三种加载方式（引擎按序尝试，取第一个成功的）

| 顺序 | 方式 | 适用 |
|---|---|---|
| 1 | `window.NIGHTINGALE_STORIES` 注册表 | **推荐**，任何环境都行 |
| 2 | 动态插 `<script>` 加载 | `file://` 可用，不受服务器查询串影响 |
| 3 | `fetch` 沙箱执行 | 仅 http 且服务器支持 `?t=` 时 |

### 0.3 故事文件写法（二选一）

**A. 注册式（推荐，绝不污染主配置）**
```js
(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story1.js'] = {
  meta: { ... },
  nights: [ ... ]
};
```

**B. 兼容式（旧写法，只能给主故事用）**
```js
window.NIGHTINGALE_CONFIG = { meta: { ... }, nights: [ ... ] };
```
> 动态 `<script>` 加载 B 写法时，引擎会临时读走后把它还原成主配置，但**不要**给非主故事用，避免与主配置打架。

### 0.4 让故事一定出现（可选但强烈建议）
在 `index.html` 里对应位置静态预加载（同步、`file://` 也可靠）：
```html
<script src="./nightingale.config.js" data-story-file="./nightingale.config.js"></script>
<script src="./story1.js"></script>
```
> 打包 APK / 用 `file://` 打开时，`fetch` 一定不可用 → 必须用注册式 + 静态 `<script>`。

---

## 1. 顶层结构总览

| 字段 | 必需 | 说明 |
|---|---|---|
| `meta` | ✅ | 标题、副标题、标题大字 |
| `defaultTheme` | 建议 | 默认主题 id |
| `themes` | 建议 | 主题库；缺省时沿用上次主题/无主题。**另有引擎主题包 `樱/苔/霞` 自动合并过来**（§3.1）|
| `settings` | ✅ | 打字机参数与功能开关（缺了会报错）。`typewriter` 现为**兜底默认值**，玩家可在「设置」里用「打字方案」覆盖（§4.1）|
| `clues` | 建议 | 线索表（空对象也行）|
| `memories` | ✅ | 结局表（结局页/回忆面板遍历它）|
| `achievements` | ✅ | 成就表（可为空数组 `[]`）|
| `nights` | ✅ | 夜/章节数组，至少 1 个 |

---

## 2. `meta`

```js
meta: {
  title: '抑郁生活的一天',      // 存档名 + document.title
  tagline: '第一天 · 灰',       // 存档卡片副标题
  subtitle: '今 天 也 只 是 一 天',  // 标题屏小字（建议逐字加空格）
  hint: '起 床 是 一 天 里 最 难 的 事',
  titleChars: ['一', '天']      // 标题屏大字（逐字入场动画）。省略则用 title.split('')
}
```

---

## 3. `themes` 与颜色变量映射

```js
themes: {
  <id>: {
    name: '灰',
    colors: {
      bg:         '#0b0b0d',            // --bg        页面底色
      ink:        '#c4c4c8',            // --ink       正文
      inkDim:     '#6c6c72',            // --ink-dim   次要文字
      accent:     '#a8a8b0',            // --gold      【重点色】重点字/成就符号/结局符号/按钮/toast
      accentDeep: '#74747c',            // --gold-deep 胶囊式弱重点（echo）
      line:       'rgba(168,168,176,.14)' // --line    分割线
    },
    titleGradient: ['#dcdce2', '#a8a8b0', '#74747c'], // 标题渐变三色
    typography: {
      fontFamily: '"Noto Serif SC","Songti SC",serif',
      fontSizeBase: '17px', lineHeight: 2.05, letterSpacing: '.05em'
    },
    ui: { borderRadius: 2 },
    background: {
      stars: { enabled: true, count: 90, color: [198,198,208], speed: 0.5, shootingStars: false },
      fog:   { enabled: true, animationDuration: 90, layers: [ { x:'30%', y:'24%', color:'rgba(...)', size:'50%' } ] },
      vignette: { enabled: true, strength: 0.86 }
    }
  }
}
```

**关键规则：`accent` 决定"有没有颜色感"。** 若 accent 是灰白（如 `#a8a8b0`），全站成就符号、重点字、按钮都会显灰 —— 想要有色就选有彩度的 accent（如暖金 `#d8c294`、雨青 `#9ac8e0`）。

### 3.1 引擎主题包（所有故事通用，无需自己写）

引擎内置 3 个额外主题，`mergeThemePack()` 会在载入时自动并进**每个故事**的 `CFG.themes`：

| id | 名字 | 色调 | accent |
|---|---|---|---|
| `sakura` | 樱 | 樱花粉 | `#f0a6be` |
| `moss` | 苔 | 苔痕墨绿 | `#8ec89c` |
| `dusk` | 霞 | 黄昏暖橙 | `#e8a878` |
| `ember` | 炭 | 余烬暗红 | `#e07a52` |

- 故事自带的同名 id **优先**，不会被覆盖（引擎只在 id 不存在时才写入）。
- 所以"想要一个樱花粉主题"这类通用需求**不必自己造**；只有需要贴合剧情的专属配色时才写 `themes`。
- 主题的 `background`（`stars / fog / vignette` + 光影层 `aurora / dust / particles / glow / grain`）、
  `typography`、`ui.borderRadius` 都给全了，和故事自带主题结构完全一致（新光影层见 §3.3）。
- 四个包内主题都写了 `particles`：樱=落樱、苔=萤火、霞=余烬、炭=灰烬 —— 可以直接抄字段。

### 3.2 `accent` 自动派生的透明色变量

`applyTheme()` 会把主题的 `accent` 解析成 6 档同色透明度，挂到 `:root`：

| 变量 | 透明度 | 用在哪 |
|---|---|---|
| `--accent-a04` / `--accent-a06` | 4% / 6% | 按钮与选项的底色、内壁微光 |
| `--accent-a10` / `--accent-a14` | 10% / 14% | 选中态底色、呼吸光晕、阴影 |
| `--accent-a22` / `--accent-a35` | 22% / 35% | hover 描边、外发光、文字辉光 |

> 这是**新的选项/按钮视觉**的取色来源。自写 CSS 时请优先用这些变量，而不是写死 `rgba(232,201,154,…)`（那是"夜"的旧金，换主题不会跟着变）。
> 注意：`accent` 必须是 `#rrggbb` 十六进制；写 `rgba(...)` 时派生变量不会更新（会沿用上一个主题的值）。

主题的 `background` 除原有的 `stars / fog / vignette` 外，还支持五层"光影"。
**新层不写 = 不显示**（旧层 `stars / fog / vignette` 不写仍按默认渲染，旧主题不受影响）。

| 层 | 作用 | 字段 |
|---|---|---|
| `stars` | 星空（canvas：星点 + 流星） | `enabled, count, color:[r,g,b], speed, shootingStars, shootingInterval:[min,max]` |
| `dust` | 浮尘粒子（与星空同一 canvas，缓缓上浮） | `enabled, count, color:[r,g,b], size, speed` |
| `fog` | 雾（CSS 径向渐变，缓慢漂移） | `enabled, animationDuration, opacity, layers:[{x,y,color,size}]` |
| `aurora` | 极光 / 斜向光带（CSS 模糊光带，缓慢游移） | `enabled, duration, opacity, colors:['rgba(...)',…]` |
| **`particles`** | **粒子层（v1.3 新增：雪 / 落樱 / 萤火 / 余烬 / 浮尘 / 灰烬）** | `enabled, preset, count, color, size:[min,max], opacity:[min,max], speed:[min,max], direction, glow` |
| `glow` | 一处光源辉光（地平线/窗口感） | `enabled, x, y, color, size, opacity` |
| `grain` | 胶片颗粒（SVG 噪点覆盖） | `enabled, opacity`（建议 0.03–0.06） |
| `vignette` | 暗角 | `enabled, strength` |
| `parallax` | **（v1.3 新增）视差深度**，随指针轻移背景层；只在有鼠标的设备上生效 | 数字，`0`（不写）= 关；建议 `0.4–0.8` |

```js
background: {
  parallax: 0.6,                                  // 可选：视差深度
  stars: { enabled: true, count: 220, color: [232, 220, 192], speed: 1,
           shootingStars: true, shootingInterval: [9000, 15000] },
  fog: { enabled: true, animationDuration: 50,
         layers: [ { x:'24%', y:'18%', color:'rgba(90,110,190,.14)', size:'42%' } ] },
  aurora: { enabled: true, duration: 75, opacity: 0.42,
            colors: ['rgba(90,140,220,.16)','rgba(140,110,210,.13)','rgba(80,180,190,.11)'] },
  particles: { enabled: true, preset: 'snow', count: 40 },   // ← v1.3：一个 preset 就有氛围
  dust:   { enabled: true, count: 46, color: [232, 224, 200], size: 1.6, speed: 0.45 },
  glow:   { enabled: true, x: '50%', y: '106%', color: 'rgba(232,201,154,.20)', size: '62%' },
  grain:  { enabled: true, opacity: 0.04 },
  vignette: { enabled: true, strength: 0.82 }
}
```

**规则与坑**

- `enabled: false` = 关；**新的光影层不写 = 不显示**；`stars / fog / vignette` 不写仍按默认渲染（向后兼容）。
- `color` 是 `[r,g,b]` 数字数组（canvas 用）；`fog.layers[].color`、`aurora.colors[]`、`glow.color` 是 `rgba(...)` 字符串。
- `particles.color` 可以是 `'#rrggbb'` 字符串，也可以是颜色数组（同层随机取色）；`size / opacity / speed` 都写 `[min,max]`。
- `opacity` 是这一层的基准浓度（0–1）。引擎还会乘以玩家在「设置 › 光影」里的**整体浓淡**（`bgIntensity`）。
- 玩家可以在「设置 › 光影」里**逐层开关**（星空/雾/极光/浮尘/粒子/辉光/颗粒/暗角）并调浓淡，开关存在存档 `settings.bgOff / bgIntensity` 里 —— 作者不用管，写了默认值即可。
- 光效层级越少越省电。低端机建议只留 `stars + fog + vignette`（或再留一层 `particles` 且把 count 压到 20 以内）；
  `aurora` 用了 CSS 模糊、`grain` 用了混合模式、`particles` 是第二块 canvas，属于"好看但偏重"的层。
- 引擎尊重系统「减弱动态效果」：`prefers-reduced-motion` 下所有入场动画直接落终态，雾 / 极光 / 辉光 / 粒子全部静止。

### 3.4 动效与主题的关系（v1.3）

| 想改什么 | 改哪里 | 要不要改代码 |
|---|---|---|
| 某一层的光是什么颜色 / 多浓 / 多快 | 主题的 `background`（雾的 `layers`、极光的 `colors`、辉光的 `color`…） | 不用 |
| 加一层氛围粒子（雪 / 落樱 / 萤火…） | 主题里写 `particles: { enabled: true, preset: 'snow', count: 40 }` | 不用 |
| 换背景层漂移的**速度** | `fog.animationDuration`（秒）/ `aurora.duration`（秒） | 不用 |
| 换标题、结局、选项的**动效节奏** | —— | **要改**：`js/motion.js`（见 `docs/motion-spec.md` §5 / §9.2） |
| 加一种全新的粒子观感 | —— | **要改**：`js/motion.js` 的 `PARTICLE_PRESETS` 加一项（§9.1） |

> 一句话：**主题只管"长什么样"，动效节奏全在 `js/motion.js`。**
> 引擎所有入场动画都按"新增可降级"来写：有 GSAP 时走时间线，没有时走 CSS keyframes（`html:not(.has-gsap)`），
> 两条路的观感刻意做成等价 —— 所以不存在"某个主题没动画"的情况。

---

## 4. `settings`（必需）

---

## 4. `settings`（必需）

```js
settings: {
  typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
  hotspotDuration: 3600,          // 热点文字停留毫秒
  features: {
    clock: false,         // 右侧动画时钟挂件（默认关闭！）
    clockTime: '06:40',   // 时钟显示的时间，仅 clock: true 时生效（可省略，省略为 00:00）
    statsBar: true,       // 顶部「记忆 / 羁绊」数值条
    hotspots: true,       // 可点亮的闪烁热点
    achievements: true    // 成就系统
  }
}
```
> **玩家可在「设置」里调整的项**：主题（色板）、打字方案（4 种）、文字速度（微调）、朗读开关、打字震动开关、震动方式（5 种）。
> 故事里写的 `typewriter.*` 只是**默认值的来源**：玩家一旦选了方案，`baseDelay` 就会被方案值覆盖（见 §4.1）。其余 `punctDelay / commaDelay / paraDelay / endStartDelay` 只有在该方案没定义对应项时才回落到故事的值。

**`features` 各开关说明（按故事单独设置）**

| 开关 | 默认 | 说明 |
|---|---|---|
| `clock` | **`false`** | 右侧动画时钟挂件。**必须显式写 `clock: true` 才会显示**——引擎规定：不写这个键 = 关闭。这是为了避免 AI 生成的故事一上来就挂着无意义的 `00:00` |
| `clockTime` | —（`'00:00'`） | 自定义时钟下方的数字，如 `'06:40'`、`'23:05'`。只在 `clock: true` 时生效。**建议把它设成故事开场的时间**（与 wake 节点文本呼应） |
| `statsBar` | `true` | `false` 时不显示顶部「记 忆 / 羁 绊」数值（本来也只在本夜数值 > 0 时出现） |
| `hotspots` | `true` | `false` 时不生成 `hotspots` 定义的闪烁可点亮点 |
| `achievements` | `true` | `false` 时关闭成就检测，标题页不显示「成 就」入口 |

### 4.1 打字方案（玩家可在「设置」切换，4 种）

引擎内置 4 套节奏，选项存在 `state.settings.typingPreset`。**故事作者不需要在 `settings` 里写任何东西**，写 `typewriter` 只是为了兜底。

| 方案 | id | 字 `baseDelay` | 句末「。！？」 | 顿逗「，、；：」 | 换段 `paraDelay` | 抖动 `jitter` |
|---|---|---|---|---|---|---|
| 即 显 | `instant` | — 整段一次铺满 | — | — | 60 | — |
| 轻 快 | `brisk` | 22 | 150 | 80 | 130 | ±30% |
| 标 准（默认） | `standard` | 45 | 380 | 200 | 260 | ±22% |
| 沉 浸 | `immersive` | 82 | 680 | 360 | 460 | ±30% |

- 「文字速度」滑杆只覆盖 `baseDelay`（写入 `settings.baseDelay`），标点与换段仍按方案走。
- 选「即显」时 `settings.baseDelay` 会被写成 `0` 且滑杆隐藏；**`0` 是合法值**，引擎不会用 `||` 把它吞掉。
- 每个字以 `.tw` 淡入（0.34s）**浮现**，不再硬跳；`<span class="hl">` 等标签不会被逐字拆开，跳过后剩余文字会一次补齐、不留半截。
- 方案的改动在**下一段**生效：引擎每段开始前都会重取一次参数，所以正在打的那一段不受影响，之后立刻换挡。
- 引号「」『』固定 110ms、破折号 — 与省略号 … 固定 200ms，不由 `settings.typewriter` 控制。

### 4.2 打字震动（玩家可在「设置」切换，5 种）

选项存在 `state.settings.vibrateStyle`；总开关是 `settings.vibrate`（默认 **开**）。

| 方案 | id | 每字脉冲 `tick` | 标点强脉冲 `strong` |
|---|---|---|---|
| 极 轻 | `light` | 6ms | 20ms |
| 轻 触（默认） | `tap` | 12ms | 34ms |
| 标 准 | `steady` | 22ms | 52ms |
| 低 沉 | `heavy` | 40ms | 84ms |
| 双 响 | `double` | 14ms | 16ms · 停 64ms · 16ms |

- `strong` 支持「震动-间隔-震动」序列：**偶数位 = 震动毫秒，奇数位 = 间隔毫秒**（如 `[16,64,16]`）。
- 每字之间有 38ms 节流；上一记没走完时新的脉冲会被丢掉，避免糊成一片。
- 桥接口 `webcat.ui.vibrate(ms)` 只收「时长」，所以"强度"就等于脉冲毫秒数；打包 APK 需勾选「震动」。
- 旧存档的 `settings.vibrateStrength`（1–5 档）会自动迁移：`5→heavy`、`4→steady`、`≥2→tap`、其余 `→light`。

### 4.3 打字机与阅读（玩家项，v1.4 · 每个存档独立）

引擎从 v1.4 起把「逐字输出」和「怎么读」都做成玩家可调项，**故事作者不需要写任何东西**；
新存档的默认值在 `ensureState()` 里补齐（老存档自动迁移，缺键不会报错）。

| 项 | 键 | 取值 | 默认 | 说明 |
|---|---|---|---|---|
| 输出引擎 | `typingEngine` | `typeit` / `native` | `typeit` | `typeit` 走本地 `js/vendor/typeit.umd.js`；库缺失 / 抛错 / 超时自动退回 `native`，观感一致 |
| 逐字动效 | `twEffect` | `fade` `rise` `blur` `pop` `none` | `fade` | 每个字的入场动画；`none` 最省电 |
| 光标 | `cursorStyle` | `block` `bar` `dot` `none` | `block` | 打字光标样式 |
| 每屏行数 | `pageLines` | `0`（不限）– `14` | `6` | 正文装在固定高度的视窗里，超出即滚动 |
| 翻页方式 | `pageMode` | `scroll` / `roll` / `page` | `scroll` | 跟随（连续）／上卷（整行）／翻页（整屏） |
| 自动跟随 | `autoFollow` | `true` / `false` | `true` | 正在写的那一行是否始终留在视窗里 |
| 跟随位置 | `followAt` | `0.25`–`0.85` | `0.58` | 该行停在视窗高度的几分处（越小越靠上） |
| 跟随速度 | `followSpeed` | `0.1`–`1`（秒） | `0.45` | 每次滚动的时长 |
| 选项栏 | `choicesDock` | `dock` / `inline` | `dock` | `dock` = 固定底栏，且**全部输出完之后**才滑上来 |
| 阅读字号 | `readScale` | `0.85`–`1.35` | `1` | 在主题排版之上整体缩放正文字号 |
| 阅读行距 | `readLine` | `1.6`–`2.6` | `2` | 覆盖主题的 `lineHeight` |

**运行时行为（作者需要知道的几条）**

- 正文一律进 `.text-box.viewport`（内部是 `.text-flow`）：**页面本身不滚动**，滚的是视窗内的文字流，
  滚动只写 `transform`（合成层），不逐帧布局。
- 「输出一句 → 往下滚 → 再输出一句」= 每个字浮现后由引擎按 `pageMode` 调整偏移，
  每两个字量一次几何（逐字量会强制重排，所以做了 2 字的抽样）。
- 选项底栏默认固定在下沿并**藏起来**，`onDone` 之后才滑上来；底栏高度会写回 `--dock-h`
  （`.game-screen` 的 `padding-bottom` 与视窗高度都会跟着让位，**最后一句不会被挡住**）。
- 结局页不走视窗（它本来就是可滚动的整页），但同样吃「输出引擎 / 逐字动效 / 光标」三项。
- `prefers-reduced-motion` 下：逐字动画落终态、滚动过渡为瞬时。

**给 AI 的时钟约定（重要）**

1. 写故事时 `features` 里**不要**默认带 `clock: true`；只有故事主题明确需要"时间压迫感/整夜倒计时"才开，并把 `clockTime` 设为与文本一致的时间。
   - 现有参照：`nightingale.config.js`（夜莺）= `clock: true` 无 clockTime（0 点感）；`story1.js` = `clock: false`；`story2.js`（上学的一天）= `clock: true, clockTime: '06:40'`。
2. `clock` 打开后，文本里出现 `00:00` 会让时钟播放一次脉冲动画（`pulseClock()`）。若想触发脉冲但不想要 `00:00` 字样，当前版本只认这个字符串——直接不开 `clock` 即可。
3. 时钟当前**不计时**（不是真钟表），显示什么完全由 `clockTime` 决定，切场景也不会自己变。若想要"随剧情推进改时间"，需改引擎（在 `go()` 里按节点更新），找开发者。

---

## 5. `clues`（线索）

```js
clues: {
  alarm: { name: '响着的闹钟', desc: '七点零五。你没有接第二次。' }
}
```
节点用 `gainClue: 'alarm'` 获得；`cluesHTML` 面板展示 `name` + `desc`。

---

## 6. `memories`（结局）· **颜色字段**

```js
memories: [
  { id: 'end_sleep', no: '03', name: '睡着', symbol: '☾', color: '#b0a8c8',
    epilogue: '你关灯的那一刻，觉得今天也不算太糟。' }
]
```

| 字段 | 用途 |
|---|---|
| `id` | 必须与某个 `node.ending` 的值完全一致 |
| `no` | 结局页 "E N D 0X" |
| `symbol` | 结局页大符号 + 回忆列表符号 |
| `color` | **结局专属色**：结局页 `--ec`（符号/标题/分割线）＋ 回忆列表符号色 + 同色辉光 |
| `epilogue` | 结局页尾注 |

> 颜色建议：按情绪从冷到暖排布，同一故事内不要重复色相。

---

## 7. `achievements`（成就）· **颜色字段**

```js
achievements: [
  { id: 'ach_pill', name: '按时吃药', desc: '今天你做的第一件事。', symbol: '◦', color: '#9fd3c7',
    unlock: { type: 'flag', flag: 'tookPill' } }
]
```

| 字段 | 用途 |
|---|---|
| `symbol` | 成就列表符号（缺省 `✦`）|
| `color` | **成就专属色**：成就列表符号色 + 同色辉光 + **解锁 toast 的边框/文字色**；缺省回退主题 `--gold` |
| `unlock` | 解锁条件（见 9.3）|
| `rarity` | **v1.8 可选**：`'common' \| 'rare' \| 'legend'` → 卡片角标 1/2/3 个菱形。<br>缺省派生：`ending → rare`、`memoryAll → legend`、其余 `common` |
| `series` | **v1.8 可选**：分组标题。缺省派生：`ending/memoryAll → 结局`、`cluesCount/allClues → 探索`、其余 `旅程` |
| `hidden` | **v1.8 可选**：`true` = 未解锁时只显示剪影 + `？？？` + 谜面 |
| `hint` | **v1.8 可选**：`hidden` 成就未解锁时的谜面（替代 `desc`） |

> 未解锁时**不**应用 `color`，由 CSS 统一渲染为灰暗态 —— 所以不要把颜色写进 CSS，写进数据即可。
>
> **防剧透硬规则（v1.8）**：未解锁条目的 `name` / `desc` / `symbol` **不得写进 DOM**
> （`achievementsHTML()` 只输出 `？ ？ ？`；`hidden` 才给 `hint`）。详情浮层同样只给
> 「怎么解锁」与谜面。旧版本把 `desc` 无条件输出，属剧透缺陷（见 `docs/bug.js` BUG-ACH-01）。

---

## 8. `nights`（夜 / 章节）与节点

```js
nights: [{
  id: 'day1', order: 1, name: '第一天 · 灰', desc: '昨天也是这样过去的。',
  startNode: 'wake',
  unlock: { type: 'always' },                       // 解锁条件
  sceneTint: { wake: 'radial-gradient(...)' },      // 按节点切换全屏色调（可选）
  decor:     { wash: '<g ...>...</g>' },            // 按节点显示 SVG 线条装饰，包在 <svg viewBox="0 0 100 100">
  hotspots:  { wake: [ { x:'50%', y:'32%', text:'窗帘缝里有一条光。' } ] },  // 可点亮点
  nodes: { /* 见下 */ }
}]
```

### 8.1 节点

```js
nodeId: {
  text: [ ... ],                    // 段落数组（字符串 或 对象）
  choices: [ ... ],                 // 有 choices 则不是结局
  ending: 'end_sleep',              // 有 ending 则是结局节点（id 必须存在于 memories）
  gainClue: 'pill',                 // 进入即获得（可写在节点上）
  gainMemory: 2, gainBond: 1,       // 进入即加：记忆 / 羁绊（上限 99）
  setFlag: 'tookPill'
}
```

### 8.2 选项

```js
choices: [
  { text: '就着冷水吞下去', to: 'wash' },
  { text: '放在掌心，发呆', to: 'pill_stare' },
  { text: '说一句话给自己听', to: 'talk', require: ['pill', 'phone'] },  // 缺线索则显示为锁定项
  { text: '定一个明天的闹钟', to: 'set_alarm', when: { memoryMin: 8 } }, // 条件不符则不显示
  { text: '开门，出去', to: 'out_choice', setFlag: 'wentOut',
    gainClue: 'light', gainMemory: 1, gainBond: 1 }                      // 选择即结算
]
```
- `to` **必须**是本节存在的节点 id（错字会导致点了没反应）
- `require`：线索数组，缺则渲染为"还 缺 少 什 么"的锁定项
- `when`：条件，不满足则**不显示**该选项

### 8.3 解锁条件

| 位置 | 可用 `type` |
|---|---|
| `nights[].unlock` | `always`、`ending`(id)、`memoryAll`(ids)、`achievement`(id) |
| `achievements[].unlock` | `flag`(flag)、`ending`(id)、`night`(id)、`allClues`、`cluesCount`(count)、`memoryMin`(value)、`bondMin`(value)、`memoryAll`(ids)、`condition`(when) |

### 8.4 条件对象（`when`）全集

```js
when: {
  memoryMin: 8, memoryMax: 20,        // 本夜记忆值区间
  bondMin: 1,  bondMax: 5,            // 本夜羁绊值区间
  hasClues: ['pill'], noClues: ['mirror'],
  flags: ['tookPill'], noFlags: ['showered'],
  visitsMin: { wash: 2 }, visitsMax: { lie: 3 },   // 节点访问次数
  hasMemory: 'end_sleep',                           // 已解锁的结局
  hasMemoryAll: ['end_bed', 'end_loop']
}
```
同时也可写在段落对象上：`{ when: {...}, type: 'p', content: '...' }`（条件不符则该段不显示）。

---

## 9. 文本排版 · 颜色与重点标注 ⭐

### 9.1 段落两种写法

```js
text: [
  '闹钟响了。',                                        // ① 普通段落
  { type: 'echo',    content: '白天那么长，你还得再听一遍。' },  // ② 对象段落（可带 when）
  { type: 'whisper', content: '——你昨晚是打算早起的。' },
  { when: { flags: ['tookPill'] }, content: '嘴里还有药片的苦味。' }
]
```

### 9.2 段落类型（对应 CSS 类）

| `type` | 效果 | CSS |
|---|---|---|
| 省略 或 `p` | 正文（`--ink`）| `.text-box p` |
| `echo` | 斜体 + `--gold-deep` + 左侧竖线（"回响/尾注"）| `.text-box p.echo` |
| `whisper` | 小字 + `--ink-dim` + 宽字距（"自语/画外音"）| `.text-box p.whisper` |
| 其他自定义 | 会输出为对应 class（`p.<type>`），**需自行补 CSS** | — |

### 9.3 行内重点标注（写在字符串内，**推荐 15-25 行文本配 1-2 处**）

```js
'<span class="hl">七点零五。</span>',          // 重点：主题 accent + 辉光（金色描边发光）
'医生说要<span class="hl">按时吃</span>。',     // 可只圈住词
'<span class="dim">（他什么也没说。）</span>',  // 弱化：--ink-dim
'<span style="color:#9fd3c7">冷水</span>',     // 特例：一次性自定义色（尽量少用）
```

- `.hl{color:var(--gold);text-shadow:0 0 22px var(--gold)}`
- `.dim{color:var(--ink-dim)}`
- 打字机对 `<span>` 有栈式处理，**标签不会被逐字拆开**，可以放心用
- 想全局换"重点色"，改主题的 `colors.accent` 即可（所有 `hl` 自动跟随）

### 9.4 符号与标点约定（本项目风格）
- 对话用 `「」`；破折号/省略号用 `——` `……`
- 标签页文字逐字加空格：`开 始`、`存 档`、`设 置`（UI 由引擎生成，故事里只需写内容）
- 关键转折句单独成段，并加 `hl`

---

## 10. 状态与存档（引擎侧，作者不必写）

- `localStorage`：`nightingale.save.<hash(故事文件名)>`、`nightingale.currentSlot`
- 一个存档 = 一个故事文件；`state` 结构：
```js
{
  currentNight: 'day1',
  nights: { day1: { node, clues:[], visited:{}, flags:{}, memory, bond, hotUsed:{} } },
  seenMemories: [], achievements: [], unlockedNights: [],
  settings: { typingPreset, baseDelay, themeId, vibrate, vibrateStyle, tts, bgOff, bgIntensity },
  _lastSave, _sum                 // _sum 为存档摘要快照
  // typingPreset : 'instant' | 'brisk' | 'standard' | 'immersive'  （打字方案，见 §4.1）
  // baseDelay    : 玩家微调后的字间隔（0 = 即显）
  // themeId      : 主题 id（可为故事自带主题或引擎主题包）
  // vibrate      : 打字震动开关（true/false）
  // vibrateStyle : 'light'|'tap'|'steady'|'heavy'|'double'         （震动方式，见 §4.2）
  // tts          : 朗读开关（true/false，默认 false）
  // bgOff        : 玩家关掉的光影层 id 数组
  //                （stars / fog / aurora / dust / particles / glow / grain / vignette，见 §3.3 / §19）
  // bgIntensity  : 光影整体浓淡（0.3–1.4，默认 1）
  // —— v1.5 新增（见 §20，有兜底，老存档自动补齐）——
  // sfx          : 音效总开关（true/false，默认 true）
  // sfxVolume    : 音效总音量（0–1，默认 0.8；再乘故事配置 volume 与事件 gain）
  // —— v1.4 新增（见 §4.3，全部有兜底，老存档自动补齐）——
  // typingEngine : 'typeit' | 'native'          （输出引擎）
  // twEffect     : 'fade'|'rise'|'blur'|'pop'|'none'   （逐字动效）
  // cursorStyle  : 'block'|'bar'|'dot'|'none'   （光标样式）
  // pageLines    : 0–14（0 = 不限）             （每屏行数）
  // pageMode     : 'scroll'|'roll'|'page'       （翻页方式）
  // autoFollow   : true/false                   （自动跟随滚动）
  // followAt     : 0.25–0.85                    （跟随位置）
  // followSpeed  : 0.1–1（秒）                  （跟随速度）
  // choicesDock  : 'dock'|'inline'              （选项固定底栏 / 文中流）
  // readScale    : 0.85–1.35                    （阅读字号缩放）
  // readLine     : 1.6–2.6                      （阅读行距）
}
```
- 切故事时引擎会校正 `currentNight` / `unlockedNights`（旧 id 自动重置为第一夜）
- 存档面板的**分类（记忆 / 故事）与手写「记忆卡」**见 §19。

---

## 11. 最小可运行模板（复制即用）

```js
(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story9.js'] = {

  meta: { title: '新故事', tagline: '第一夜 · 测试', subtitle: '测 试', hint: '测 试', titleChars: ['测','试'] },
  defaultTheme: 'warm',

  themes: {
    warm: {
      name: '暖',
      colors: { bg:'#0c0b09', ink:'#d4cec2', inkDim:'#7a7268',
                accent:'#d8c294', accentDeep:'#9a8258', line:'rgba(216,194,148,.15)' },
      titleGradient: ['#f0e2c4','#d8c294','#9a8258'],
      typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2, letterSpacing:'.05em' },
      ui: { borderRadius: 3 },
      background: { stars:{ enabled:true, count:60, color:[240,220,190], speed:.35, shootingStars:false },
                    fog:{ enabled:true, animationDuration:100, layers:[] },
                    vignette:{ enabled:true, strength:.8 } }
    }
  },

  settings: {
    typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
    hotspotDuration: 3600,
    features: { clock:true, statsBar:true, hotspots:true, achievements:true }
  },

  clues: { letter: { name:'一封信', desc:'没寄出去。' } },

  memories: [
    { id:'end_open', no:'01', name:'拆开', symbol:'✉', color:'#d8c8a0', epilogue:'你终于拆开了它。' }
  ],

  achievements: [
    { id:'ach_letter', name:'收信', desc:'你拿到了一封信。', symbol:'✎', color:'#d8c8a0',
      unlock:{ type:'flag', flag:'hasLetter' } }
  ],

  nights: [{
    id: 'n1', order: 1, name: '第一夜 · 测试', desc: '只是一个测试。', startNode: 'start',
    unlock: { type: 'always' },
    nodes: {
      start: {
        text: [ '你在桌子前坐下。', '<span class="hl">桌上有一封信。</span>',
                { type: 'whisper', content: '——它在这里很多天了。' } ],
        choices: [
          { text: '拆开', to: 'open', setFlag: 'hasLetter', gainClue: 'letter', gainMemory: 1 },
          { text: '不看', to: 'ignore' }
        ]
      },
      open:   { gainMemory: 1, text: [ '你拆开了它。', '里面只有一行字。' ], choices: [ { text: '读完', to: 'end_open' } ] },
      ignore: { gainMemory: 0, text: [ '你把它推到了一边。' ], choices: [ { text: '睡吧', to: 'end_open' } ] },
      end_open: { ending: 'end_open', text: [ '<span class="hl">你没有哭。</span>', '只是坐了很久。' ] }
    }
  }]
};
```

---

## 12. 交付前自检清单

- [ ] `meta` / `settings` / `memories` / `achievements` / `nights` 全部存在（`achievements` 可为 `[]`）
- [ ] 每个 `ending` 节点的值都能在 `memories` 里找到同 `id` 项
- [ ] 每个 `choices[].to` 指向的节点都存在（含 `require` 锁定的项）
- [ ] 每个 `gainClue` 的 key 都在 `clues` 里有定义
- [ ] 每夜至少有 1 个结局可达；`startNode` 存在
- [ ] 成就 `color` / 结局 `color` 不重复，且与主题 accent 有色相差
- [ ] 文本里 `hl` 重点控制在 15-25 行 1-2 处，不整段刷色
- [ ] 结尾（结局节点）没有 `choices`；非结局节点都有 `choices`
- [ ] 第 1 行注册 key 与文件名完全一致（`['./story3.js']` 对应 `story3.js`）
- [ ] `features.clock`：不需要时间感 = `false`；需要 = `true` 且带 `clockTime`，且该时间与开场文本一致
- [ ] 若要在 `file://` 下运行：故事文件用注册式写法 + `index.html` 静态 `<script>` 预加载
- [ ] 自拟主题的 id 未占用引擎主题包的 `sakura` / `moss` / `dusk` / `ember`（同名 = 有意覆盖，否则避免）；`settings` 里**不要**写 `typingPreset` / `vibrateStyle`（那是玩家的项，不归故事管）
- [ ] 若写了 `background.particles`：`preset` 必须是 `snow` / `petals` / `embers` / `fireflies` / `motes` / `ash` 之一（写错会静默退回 `motes`），`count` 建议 ≤ 44
- [ ] `background.parallax` 只写数字（0–2；不写 = 关），不要写对象
- [ ] 低端机考虑：不要同时开满 `aurora + grain + particles` 三层
- [ ] 若写了 `music/storymusicN.js`：注册 key 与路径一致（`['./music/storymusic1.js']` ↔ `music/storymusic1.js`）；打字类 `throttle` ≥ 40；素材路径相对 `music/`

---

## 13. 已知限制

1. 故事文件缺 `settings` / `memories` / `achievements` 时，引擎虽有兜底但建议写全（缺失会导致界面异常或空面板）。
2. 重命名故事文件 = 存档 id 变化 = 旧进度读不到（存档按文件名哈希）。
3. 自定义段落 `type` 只输出 class，不自动带样式，需要补 CSS。
4. 每夜 `memory` / `bond` 上限 99；`memoryMin` 常用于"隐藏结局"门槛。
5. 一个故事一个存档槽；槽位名固定取 `meta.title`。
6. `background.particles` 依赖 `js/vendor/tsparticles.bundle.min.js`。该文件缺失时粒子层不显示（只在控制台留一条提示），
   其余光影层与全部动效照常 —— 引擎不会因为一个库缺失就报错或卡住。
7. 动效节奏（时长、曲线、错峰）统一写在 `js/motion.js`，**不是**主题能配的项；需要自定义请看 `docs/motion-spec.md` §9.2。
8. 音效层 `js/sfx.js` 缺失时全站无声（不会报错）；故事音效配置缺失时用内置合成音色。
   手机端要等一次用户点击之后才会出声（浏览器自动播放政策，引擎已自动等手势）。

---

## 14. 硬性限制（把这份文档交给其他 AI 时，这一节最重要）

### 14.1 文件格式

- 输出 = **一个 JS 文件**，整体只有一条赋值表达式，注册式：
  ```js
  (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./storyN.js'] = { ... };
  ```
  路径字符串必须和主配置 `stories` 数组里的写法**完全一致**（含 `./`）。
- **禁止**：`import` / `export` / `require` / class / TS 语法 / 拆分多文件 / 网络请求 / 图片字体外链。
- 故事文件必须是**纯数据**：不能有 DOM 操作、localStorage、`setTimeout`、`window.` 副作用（注册语句本身除外）。
- 不得出现字符串 `</script>`；不得再写 `window.NIGHTINGALE_CONFIG =`（会顶掉主配置）。
- 字符串一律用**单引号**；内含单引号时改中文标点或 `\'`。
- 编码 UTF-8；标点用中文全角（`「」` `——` `……` `、`）。
- 不使用 Markdown 语法：`**粗体**`、`*斜体*`、`#` 标题、`- 列表` 都不会被渲染，只会原样显示。

**常见错误对照表（历史上真实踩过的坑，逐条自检）**

| # | ❌ 错误写法 | ✅ 正确写法 | 后果 |
|---|---|---|---|
| 1 | 文件叫 `story3.gs` / `story3.js.txt` | `story3.js` | 不会被当脚本加载，存档消失 |
| 2 | `['./story1.js'] = {`（复制别的文件忘改） | `['./story3.js'] = {` | 该存档不出现，还顶掉被冒名的那个故事 |
| 3 | `features: { clock: true, ... }`（默认带开） | `clock: false`；确实需要才 `clock: true, clockTime: '23:47'` | 挂着无意义的 `00:00` 时钟 |
| 4 | `clock: true` 但没有 `clockTime` | 补 `clockTime: 'XX:XX'` 并与开场文本一致 | 时钟显示 `00:00` |
| 5 | `'**重要**的句子'` | `'<span class="hl">重要的句子</span>'` | 星号原样显示 |
| 6 | `<span class="hl">…`（没闭合） | 成对闭合，不跨段落 | 打字机渲染错乱 |
| 7 | `'第一行<br>第二行'` | 拆成两个数组元素 | `<br>` 原样显示 |
| 8 | `ending: 'end_sleep'` 但 memories 里没有 | memories 必须有 `{ id: 'end_sleep', ... }` | 结局页空白崩溃 |
| 9 | `to: 'Wake'`（大小写/拼写错） | 与节点定义逐字符一致 | 选项点了没反应 |
| 10 | `gainClue: 'alarm'` 但 `clues` 里没写 | 先在 `clues` 定义再发放 | 线索面板空白 |
| 11 | 结局节点带 `choices` | 结局节点只有 `text` + `ending` | 结局页异常 |
| 12 | 用 `import` / `export default` | 单条赋值表达式 | 直接语法错误 |

### 14.2 高亮与排版的允许清单（白名单）

| 目的 | 唯一正确写法 | 渲染效果 |
|---|---|---|
| 重点句 / 重点词 | `<span class="hl">文字</span>` | 主题重点色 + 辉光 |
| 弱化、旁白小字 | `<span class="dim">文字</span>` | 次要文字色 |
| 回响、尾注 | `{ type: 'echo', content: '...' }` | 斜体 + 深重点色 + 左侧竖线 |
| 自语、画外音 | `{ type: 'whisper', content: '...' }` | 小字 + 次要色 + 宽字距 |
| 换段 | 数组里**再加一个字符串** | — |

**禁止使用**：`<b>` `<strong>` `<i>` `<em>` `<u>` `<mark>` `<font>` `<a>` `<img>` `<p>` `<div>` `<br>`、Markdown 的 `**`/`*`/`---`、装饰性 emoji、以及常规使用 `<span style="color:...">`。

原因：引擎 CSS 只定义了 `hl` / `dim` / `echo` / `whisper` 四种样式；打字机只对 `<span>` 做栈式补全，其它标签既没有样式，还可能在逐字显示时被拆开而错乱。

### 14.3 硬性数据约束（写错 = 崩掉或点了没反应）

1. `ending` 的值**必须**能在本文件 `memories[].id` 中找到。
2. 所有 `to` **必须**指向同一 night 内已定义的节点 id。
3. 每个 night 的 `startNode` 必须存在；每个 night 至少 1 个结局可达。
4. 所有 `gainClue` 的 key 必须在本文件 `clues` 中定义。
5. `nights` 至少 1 个；`settings` / `memories` / `achievements` 三个字段必须出现（`achievements` 可为 `[]`）。
6. `hl` / `dim` 标签必须成对闭合，且不要跨段落、不要一段内叠用。
7. 每段 ≤ 2 句；每节点 4–8 段；每 night 15–30 节点。
8. 未解锁内容只显示 `？ ？ ？`，所以 `memories[].name` / `achievements[].name` 不要写成剧透句。

### 14.4 数值约定

| 项 | 约定 |
|---|---|
| `gainMemory` | 普通节点 +1，关键节点 +2，结局前重大节点 +3 |
| `gainBond` | 仅在"与他人产生真实连接"的节点 +1 |
| 隐藏结局门槛 | `when: { memoryMin: 8 }` 左右（本作取 8） |
| 线索总数 | 5–7 条 |
| 成就总数 | 5–8 条，至少覆盖 `flag` / `cluesCount` / `ending` / `memoryAll` 四类 |
| 每 night 结局 | 4–6 个（含 1–2 个隐藏） |

---

## 15. 写作指南（这个故事应该怎么写）

### 15.1 基调与文体

- 第二人称「你」，短句，白描：**写动作与物，不写情绪结论**
  - ✅ `你躺着没动，听它响完一整分钟。`
  - ❌ `你感到无比悲伤和绝望。`
- 情绪由具体物件承载：药瓶、三条未读、便利店门口的十分钟、镜子上的雾、窗帘缝里的光。
- 允许留白：用 `……`、`——` 收尾，不用感叹号。
- 一段只推进一件事；不强塞比喻。

### 15.2 结构模板（一天 / 一夜制）

```
早晨起床        （选择点 1：起来 / 赖床）
  ↓
白天            （选择点 2：出门 / 不出门 → 各 2–3 个走向）
  ↓
傍晚            （汇合点：怎么走都回到这里）
  ↓
夜晚            （选择点 3：睡 / 刷手机 / 对自己说一句话）
  ↓
结局            （4–6 个）
```
- **3 个选择点、每 3–4 节点汇合一次**，分支像树但定期合流，避免指数膨胀。
- 允许小回环（`sit → lie → sit`）：引擎记录 `visited`，可用 `visitsMin` 写出"反复赖床"的专属文本。
- 每个选择点至少留一个"什么都不做"的选项 —— 这是本作主题的核心动作。

### 15.3 结局设计

| 类型 | 到达方式 | 例子 |
|---|---|---|
| 主结局 | 常规路径 | `end_sleep` 睡着 |
| 反向结局 | 放弃 / 沉溺路径 | `end_bed` 一整天、`end_loop` 又一天 |
| 隐藏结局 A | 线索门槛 `require: ['pill','phone']` | `end_talk` 一句话 |
| 隐藏结局 B | 数值门槛 `when: { memoryMin: 8 }` | `end_tomorrow` 明天 |

结局标题 2–4 字（`睡着` / `明天` / `一句话`）；`epilogue` 一句话收束，**不解释主题**。

### 15.4 高亮节奏（关键）

- 每个节点最多 1 处 `hl`；全 night 10–16 处。
- 打在**转折句 / 回答句 / 收尾句**上，不要打在普通叙述上：
  - ✅ `'<span class="hl">「我还在。」</span>'`
  - ✅ `'医生说要<span class="hl">按时吃</span>。'`（只圈词）
  - ❌ 整段刷 `hl`（等于没有重点）
- `hl` 与 `dim` 不要在同一段落同时使用。

### 15.5 命名约定

- `nights[].name`：`第一天 · 灰` / `第八夜 · 黑狗`
- 节点 id：小写英文 + 下划线，取场景或动作（`wake` `snooze` `oversleep` `out_choice` `end_bed`）
- 结局 id 统一前缀 `end_`；成就统一 `ach_`；线索用单个名词（`pill` `phone` `mirror`）

---

## 16. 自定义说明（想加东西时怎么做）

### 16.1 只加内容（完全不用改引擎）

| 想做 | 步骤 |
|---|---|
| 新故事 | ① 新建 `storyN.js`（注册式）② 主配置 `stories` 加 `'./storyN.js'` ③ `index.html` 加 `<script src="./storyN.js"></script>` |
| 新故事音效 | 新建 `music/storymusicN.js`（与故事同名，见 §20）；想更稳就在 `index.html` 的「音效配置预加载」处补一行 `<script src="./music/storymusicN.js"></script>`。**故事文件不用改** |
| 新主题 | `themes` 加一个 id，`defaultTheme` 指向它（≥2 个主题时「设置」里出现色板）。**想要"樱花粉"这类通用色不必自己写**：引擎自带主题包 `樱(sakura)/苔(moss)/霞(dusk)` 会自动并进每个故事（见 §3 末尾） |
| 新结局 | `memories` 加一项（`id`/`no`/`name`/`symbol`/`color`/`epilogue`）+ 对应 `ending` 节点 |
| 新成就 | `achievements` 加一项（`symbol`/`color`/`unlock`），`unlock.type` 用 §8.3 白名单 |
| 新线索 | `clues` 加一项，节点上用 `gainClue` 发放 |
| 新场景色调 | `nights[].sceneTint[节点id] = 'radial-gradient(...)'` |
| 新线条装饰 | `nights[].decor[节点id] = '<g ...>...</g>'`（SVG 片段，`viewBox="0 0 100 100"`，颜色写 `currentColor`） |
| 新热点 | `nights[].hotspots[节点id] = [{ x:'50%', y:'32%', text:'...' }]` |

### 16.2 想用新字段驱动逻辑（必须改 `index.html`）

故事文件里的自定义键会被**忽略**；要让它生效，在对应函数里加分支：

| 想新增 | 改哪里 | 加什么 |
|---|---|---|
| 段落类型（如 `type:'quote'`） | `index.html` 的 CSS | `.text-box p.quote{...}`（`buildText` 已自动输出该 class，无需改 JS） |
| `when` 条件字段（如 `itemsMin`） | `evalWhen()` | 一行 `if (when.itemsMin !== undefined && ...) return false;` |
| 成就解锁类型 | `checkAchievements()` | 一行 `else if (u.type === 'xxx') ok = ...` |
| 夜晚解锁类型 | `checkNightUnlocks()` | 同上 |
| 节点新字段（如 `node.tint`） | `go()` / `render()` | 进入节点时处理 |
| 主题新变量（如 `colors.warn`） | `applyTheme()` + `:root` CSS | 加 `--warn` 映射（想让它跟着主题平滑过渡，只要在 `vars` 表里再写一行） |
| 结局专属表现 | `endingHTML()` | 按 `node.ending` 或 `memories[].color` 分支 |
| 槽位命名 / 顺序 | `discoverStories()` | 槽位来自 `stories` 顺序，名字取 `meta.title` |
| **一种新的粒子观感** | `js/motion.js` 的 `PARTICLE_PRESETS` | 加一项 preset（形状只用 `circle` / `square`，详见 `docs/motion-spec.md` §9.1） |
| **某处入场动效的节奏** | `js/motion.js` 对应时间线 | 改时长 / 曲线 / 错峰（`docs/motion-spec.md` §5 有全站清单） |
| **某个界面元素的动效** | `js/motion.js` + 样式表末尾「后置覆盖区」 | 同时在 `html.has-gsap` 下关掉它的 CSS 动画、在 `html:not(.has-gsap)` 下给出等价 keyframes |
| **一个新的音效事件** | `js/sfx.js` 的 `DEFAULT_EVENTS` + `TONES`，再在 `index.html` 对应位置调 `sfx('事件名')` | 事件名进 `DEFAULT_EVENTS`，音色进 `TONES`（写法见 §20） |

### 16.3 颜色自定义的三条正规途径

1. **主题级** `themes[id].colors.accent` → 一次改变全站重点色（`hl`、成就符号、结局符号、按钮、toast）
2. **条目级** `memories[].color`（结局页大符号 + 回忆列表）、`achievements[].color`（成就列表 + 解锁 toast 色）
3. **行内级** `<span style="color:#9fd3c7">` → 仅一次性特例，**不要常规使用**（脱离主题联动）
4. **派生变量级** `colors.accent` 会被引擎解析成 6 档同色透明变量并挂到 `:root`：`--accent-a04` `--accent-a06` `--accent-a10` `--accent-a14` `--accent-a22` `--accent-a35`。选项底色、hover 光晕、按钮、主题色板都吃这些变量 —— 所以**改一个 `accent`，整套 UI 的强调色会一起换**。
   > 自写 CSS 时**不要写死** `rgba(232,201,154,…)`（那是"夜"的旧金），否则换主题时这一处不跟随。另外 `accent` 必须是 `#rrggbb` 十六进制；写成 `rgba(...)` 时派生变量不会更新。

### 16.4 常用改法示例（可直接照抄）

```js
// ① 条件段落：只有出过门才会看到
{ when: { flags: ['wentOut'] }, type: 'echo', content: '你出门的时候，开始下雨了。' }

// ② 拿齐两条线索才出现的隐藏选项
{ text: '打个电话', to: 'call', require: ['phone', 'pill'] }

// ③ 第三次赖床才出现的文本
{ when: { visitsMin: { snooze: 3 } }, content: '你已经第三次按掉它了。' }

// ④ 按线索数量解锁的成就
{ id: 'ach_seen', name: '看得见', desc: '你看见了四样东西。', symbol: '✦',
  color: '#e0cfa0', unlock: { type: 'cluesCount', count: 4 } }
```

---

## 17. 交给其他 AI 的提示词模板

下面这段**整体复制**给其他 AI 使用（尖括号处填空即可）。即使对方没读到规范全文，这段话 + 文档的铁律与 §14.1 错误对照表也足以约束输出：

```
你要为《夜莺》文字冒险引擎写一个故事文件。严格按 docs/story-spec.md 执行，
先读「⚡ 铁律」一节（10 条，压倒一切），再读 §14 硬性限制与错误对照表。

【任务】
- 产出：story<N>.js 一个文件，纯 JavaScript 数据，UTF-8，单引号字符串
- 文件第一行（只把 N 换成数字，其余逐字符一致）：
  (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story<N>.js'] = {
  文件最后一行：};

【故事要求】
- 标题：<名字>（存档槽名，4-6 字）
- 基调：<一句话，如"深夜便利店，孤独但温柔">
- 结构：1 个 night，18-24 个节点，3 个选择点，4-5 个结局（其中 1 个用 require 或 when 做隐藏）
- 视觉：自拟 2 个主题（默认主题 + 备选），配色要贴合剧情；结局/成就各配专属 color，色相互不重复
  - 引擎自带主题包 sakura（樱）/ moss（苔）/ dusk（霞）/ ember（炭）会自动合并，**不要占用这四个 id**；用户在「设置」里也能切到它们
  - 可选加分项（不写也完全正常，写错会静默退回默认值）：
    background.particles: { enabled:true, preset:'snow'|'petals'|'embers'|'fireflies'|'motes'|'ash', count:20~44 }
    background.parallax: 0.5（数字，不写 = 关）

【时钟规则（务必严格执行）】
- settings.features.clock 默认写 false
- 仅当主题真的需要"时间感"才写 true，且必须同写 clockTime，例如：
  features: { clock: true, clockTime: '23:47', statsBar: true, hotspots: true, achievements: true }
- clockTime 必须与开场节点文本中出现的时间一致
- 文本中不要出现字符串 00:00（会触发时钟脉冲动画）

【文本规则】
- 第二人称短句白描，写动作与物，不写情绪结论
- 重点标注只许 <span class="hl">…</span>，全篇 10-16 处，每节点最多 1 处，只圈转折句
- 段落类型只许：普通字符串 / { type:'echo', content } / { type:'whisper', content }
- 禁止 Markdown、禁止 <b><i><br> 等标签、禁止 emoji

【数据规则】
- 线索 5-6 条（clues 里先定义，节点才能 gainClue）
- 成就 5-6 条（每条写 symbol + color，unlock 类型至少覆盖 flag / cluesCount / ending / memoryAll）
- 结局 4-5 个（每个写 no / name / symbol / color / epilogue）
- 每夜 startNode 存在；结局节点无 choices；所有 to 指向已定义节点

【交付】
- 先输出完整 story<N>.js 文件
- 然后逐条输出 §12 自检清单的核对结果（每项 ✅/❌）
- 若有任何一项 ❌，自行修正后再交
```

---

## 18. 故障排查：新建了故事文件，却不出现在「存档」里

按顺序检查这 6 条（**第 2 条是最常犯的错**）：

1. **扩展名必须是 `.js`** —— `story3.gs`、`story3.js.txt`、`story3`（无后缀）都不会被当成脚本加载。
2. **第 1 行的注册 key 必须等于自己的文件名**：
   ```js
   ✅ (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story3.js'] = {
   ❌ (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story1.js'] = {   // 复制上个文件忘了改
   ```
   写错时，引擎去找 `'./story3.js'` 会找不到 → 该存档不出现，而且会**顶掉**被冒充那个故事的槽位。
   （引擎现在有容错：会按内容读出来并在控制台警告 `注册 key 与文件名不符`，但仍必须改对。）
3. **文件名是否写进了主配置 `nightingale.config.js` 的 `stories` 数组**：
   ```js
   stories: [ './nightingale.config.js', './story1.js', './story2.js', ... ]
   ```
   预置了 `./story1.js` ~ `./story5.js`，所以命名成 `story3.js` 时无需改动。**否则必须加一行才扫描。**
4. **`file://` 打开 / 打包 APK 时**：必须用注册式写法，并在 `index.html` 中静态预加载：
   ```html
   <script src="./story3.js"></script>
   ```
5. **最低结构检查**：文件里必须有 `meta` 和 `nights`，否则引擎会直接丢弃该文件（`fetchStoryConfig` 的校验条件）。
6. **看控制台**：加载失败会打印 `[夜莺] 故事加载失败：...`；key 不符会打印 `注册 key 与文件名不符`。另外「存档」面板打开时若点了已是当前的槽，会提示「已经是当前存档」（不是故障）。

---

## 19. 存档分类：记忆 / 故事（v1.2 新增）

「存档」面板顶部有两个标签：

| 标签 | 内容 | 现状 |
|---|---|---|
| **记 忆** | 所有已存在的存档（`stories` 里每个能加载成功的文件各一张牌），外加你手写的「记忆卡」 | 自动生成，点牌即切换 |
| **故 事** | 预留分类，读取主配置 `archives.story` | **当前为空**（面板显示"故事存档暂时为空"） |

> 牌面是**塔罗牌式横排牌组**：横放的卡、左右滑动、当前存档排在最前（"记忆的原点"）并高亮。

### 19.1 归入规则

- 「记忆」里的可切换牌 = 自动扫描出来的故事存档：**一张牌 = 一个故事文件 = 一个 `localStorage` 槽**。
- 排序：**当前存档永远第一** → 其余按最近保存时间倒序 → 再按配置顺序。
- 「故事」标签的牌是纯陈列（当前不可切换），字段与记忆卡一致。

### 19.2 手写「记忆卡」（留给以后的自己写）

在主配置 `nightingale.config.js` 里加 `archives.memory` 数组即可；**不写 / 写空数组 = 只显示自动扫描的存档**，不影响任何已有进度：

```js
archives: {
  memory: [
    // ① 绑定到某个故事存档：只改卡面文案，进度照旧
    { slot: './story3.js', title: '末班车', tagline: '第末班 · 青雾',
      symbol: '班', note: '深夜站台，末班车前的十一分钟', order: 1 },

    // ② 纯陈列卡：不绑存档，点了不会切换（用来放"还没写成故事的记忆"）
    { title: '第八夜', symbol: '☾', note: '还没写完的一段记忆', order: 9 }
  ],
  story: [
    // 预留：故事存档（当前为空）。写法与 memory 完全一致。
  ]
}
```

**卡片字段（`memory` 与 `story` 通用）**

| 字段 | 必填 | 说明 |
|---|---|---|
| `title` | ✅ | 卡面主标题 |
| `slot` / `file` | 可选 | 要绑定的故事文件名（如 `'./story3.js'`）。能对上已扫描的存档 → 变成可点击切换的牌并覆盖其文案；对不上 → 当作纯陈列卡 |
| `tagline` | 可选 | 标题下的小字（不写则用故事的 `meta.tagline`） |
| `symbol` | 可选 | 卡面左侧符印（一个字/一个符号；不写取标题首字） |
| `note` | 可选 | 追加一句斜体小注 |
| `order` | 可选 | 排序权重（越小越靠前） |

**坑**

- `slot` 写的故事文件必须也在 `stories` 数组里、且能加载成功，否则绑定不上，只会当成纯陈列卡。
- 「记忆」里**能切换的牌一定要有 `slot`/`file`**；没绑定的牌点了不会有反应（设计如此）。
- 手写卡**只影响卡面显示**，不写入、不改动 `localStorage` 进度。
- 改牌**不动存档**：存档 id 仍按文件名哈希计算，所以改文案 / 调顺序都不会丢进度。
- 想新增一个「记忆」存档：只要把故事文件加进 `stories`（见 §18），它就会自动多出一张记忆牌。

---

## 20. 音效：`music/storymusicN.js`（v1.5 新增）

引擎 V1.5 起带一层音效（`js/sfx.js`）。**故事文件不用改** —— 音效是独立的一份配置，
放在 `music/` 下、与故事文件同名，引擎在加载故事**之前**读它。没有这个文件 = 内置合成音色。

> 完整写法（含素材路径、BGM 细节）见 `music/README.md`；示例：`music/storymusic1.js`。

### 20.1 文件对应关系

| 故事文件 | 音效配置 |
|---|---|
| `./story1.js` | `./music/storymusic1.js` |
| `./story2.js` | `./music/storymusic2.js` |
| `./stoy3.js` | `./music/storymusic_stoy3.js` |
| `./nightingale.config.js`（主故事） | `./music/storymusic_main.js` |

- 规律：`storyN.js` → `music/storymusicN.js`；其它名字 → `music/storymusic_<文件名>.js`。
- 想让 `file://` / 打包 APK 更稳，在 `index.html` 的「音效配置预加载」处补一行：
  ```html
  <script src="./music/storymusic1.js"></script>
  ```
- 音效文件缺失 / 写错 / 素材 404 → **静默用内置音色**，不影响剧情、存档与动效。

### 20.2 最小模板

```js
(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic9.js'] = {
  meta: { name: '新故事 · 音效' },      // 设置面板里显示的名字（可选）
  volume: 0.9,                         // 本配置总音量（乘在玩家音量之上）

  events: {
    type:  { tone: 'tick', gain: 0.4, throttle: 70 },   // 打字
    clue:  { tone: 'chime' },                           // 得到线索
    ending: 'none'                                      // 这个事件不响
  }

  // bgm: { game: { url: 'bgm/room.mp3', volume: 0.3 } }   // 可选
};
```

- 第 1 行原样复制，只改文件名；文件最后 `};`。
- 纯数据文件：不要函数、`import`、DOM、网络请求。字符串用单引号。

### 20.3 事件全表（不写 = 用默认音色）

| 事件 | 触发时机 | 默认音色 |
|---|---|---|
| `type` | 逐字输出（自带 52ms 节流） | `tick` |
| `punct` | 句末 `。！？` | `tap` |
| `comma` | 顿逗 `，、；：` / `—…` | `tick` |
| `para` | 一段打完 | `air` |
| `choices` | 选项浮现 | `paper` |
| `choice` | 选了一个选项 | `knock` |
| `clue` | 得到线索（`gainClue`） | `chime` |
| `memory` | 记忆 +1（`gainMemory`） | `chime2` |
| `bond` | 羁绊 +1（`gainBond`） | `chime3` |
| `achievement` | 成就解锁 | `bell` |
| `night` | 解锁新的夜 | `bell2` |
| `hotspot` | 点了热点 | `glass` |
| `panelOpen` | 打开面板（线索 / 回看 / 设置 / 存档…） | `air` |
| `panelClose` | 关闭面板 | `air2` |
| `ending` | 进入结局页 | `swell` |
| `start` | 开始 / 继续 / 切换夜 | `swell2` |
| `title` | 回到标题屏 | `air2` |
| `skip` | 点屏幕跳过打字 | `tick` |
| `click` | 通用按钮（没有专属音的动作） | `tap` |
| `theme` | 换主题 | `chime` |
| `slot` | 切换存档 | `paper` |
| `clock` | 时钟脉冲（文本里出现 `clockTime`） | `pulse` |
| `error` | 红色提示（加载失败 / 存档不匹配） | `thud` |
| `toggle` | 开关类操作（音效 / BGM / 震动 / 朗读 / 自动跟随 / 光影层） | `lever` |
| `tab` | 切 tab / 设置分区折叠头展开收起 | `paper2` |
| `slider` | 按下滑杆时一记（松手不补；节流 200ms） | `dot` |
| `wheel` | 存档轮盘转过一张（极轻，与轻震同步；确认切换仍是 `slot`） | `dot` |
| `save` | 进度落盘（切换存档的保存 / 自动存档） | `air2` |

> 后 5 个为 v1.7 新增（共 28 个）。5 套旧方案（`js/sfx-presets.js`）没写它们
> = 自动落到上表的默认音色，旧方案听感零变化；玩家可在「逐项音效」单独覆盖。
> 调用位置见 §20.8。

### 20.4 一个事件的四种写法

```js
events: {
  type: 'tap',                            // ① 只换音色
  clue: 'sounds/chime.wav',               // ② 直接给文件（相对 music/）
  choice: { tone: 'knock', gain: 0.8 },   // ③ 对象：音色 + 参数
  ending: { file: 'sounds/swell.wav', gain: 1, rate: 0.9, fallback: true },
  clock: 'none'                           // ④ 关掉这个事件
}
```

| 字段 | 默认 | 说明 |
|---|---|---|
| `tone` | — | 内置音色名：`tick` `tap` `knock` `chime` `chime2` `chime3` `bell` `bell2` `air` `air2` `paper` `glass` `pulse` `thud` `swell` `swell2` |
| `file` / `url` / `src` | — | 音频路径，**相对 `music/` 目录**；也可写 `./` `../` `/` `http(s)://` |
| `gain` | 事件默认 | 该事件音量 0–1 |
| `throttle` | 事件默认 | 毫秒，同一事件的最小间隔（打字类建议 ≥ 40） |
| `rate` | `1` | 播放速率 / 音高倍率（合成音也会跟着变） |
| `delay` | `0` | 延迟多少毫秒再响 |
| `fallback` | `true` | 文件播不了时是否退回默认音色；`false` = 宁可不响 |

> 同时写 `tone` 和 `file`：优先文件，失败退回 `tone`。
> 目录别名（可选）：`files: { type: 'sounds/type.wav' }` 之后事件里可写 `{ file: 'type' }`。

### 20.5 背景音乐（可选）

```js
bgm: {
  title:  { url: 'bgm/rain.mp3', volume: 0.30, loop: true, fade: 2 },
  game:   { url: 'bgm/room.mp3', volume: 0.26, loop: true, fade: 2 },
  ending: { url: 'bgm/hush.mp3', volume: 0.32, loop: true, fade: 3 }
}
```

- 场景只有三个：`title` / `game` / `ending`。不写 `bgm` = 完全没有背景音乐。
- 移动端要求先有一次用户点击才能出声：引擎会等第一次触摸后自动接上。
- 玩家关掉音效 → BGM 一起停。

### 20.6 玩家设置与音量算法

存档 `settings` 自动补齐两项（作者不用管）：`sfx`（默认 `true`）、`sfxVolume`（默认 `0.8`）。

**最终音量 = 玩家音量 × 配置 `volume` × 事件 `gain`** —— 整个故事想更安静，只改 `volume` 一处。

设置面板（「设置 › 音效」）提供：开关、音量滑杆（拖动即时生效）、试听，并显示
「本故事音效 · 名称（定制 N 个事件）」或「内置合成音色」。

### 20.7 坑

| # | 现象 | 原因 / 处理 |
|---|---|---|
| 1 | 换了配置没生效 | 注册 key 与路径不一致（必须 `['./music/storymusic1.js']`）；或 `index.html` 静态预加载与动态加载读到旧缓存 → 强刷 |
| 2 | 打字声糊成一片 | `type.throttle` 太小；建议 52–90ms |
| 3 | 素材不响 | 路径基准是 `music/`（`sounds/a.mp3` → `music/sounds/a.mp3`）；Android 优先 `mp3` |
| 4 | 手机上没声音 | 需要一次用户手势后才出声（引擎已自动处理）；另检查系统静音 / 媒体音量 |
| 5 | 声音太吵 | 先降 `volume`，再降各事件 `gain`，最后才考虑 `'none'` |
| 6 | story2–5 的定制音效「静默」不生效 | 文件名大小写：引擎按小写 `./music/storymusicN.js` 生成路径，大小写敏感环境（Linux 静态服务器 / APK assets）下大写文件名 404 且**无任何提示**，悄悄退回内置音色。文件名必须全小写，并在 `index.html` 预加载区挂齐 |
| 7 | 换了音效方案，几秒后又被换回旧方案 | 试听窗口（4s）内又切了方案：`previewPack` 已加代次令牌（v1.7），旧调用的恢复定时器发现代次已变即作废；若在其他入口改 `settings.sfxPack` 后不同步 `syncSfx()`，也可能被旧值覆盖 |

### 20.8 音效调用规范（v1.7）

**门面与试听 API（唯一入口）**：

- 一切交互音效只走 `index.html` 的 `sfx(name, opts)` 门面（`sfx()` 函数体内的 `NGSfx.play` 调用除外；全项目禁止裸调 `NGSfx.play`）；
- 一切试听只走 `NGSfx.previewEvent(name)` / `NGSfx.previewTone(tone, gain)` / `NGSfx.previewPack(id)`；禁止 `sfx('click',{gain:1})` + 手写 `at:` 排程这类试听写法；
- 同一交互不叠两个音：有专属声音的动作进 `quietActs` 静默通用点击；v1.7 起开关类走 `TOGGLE_ACTS → sfx('toggle')`、分页/折叠类走 `TAB_ACTS → sfx('tab')`，从通用 click 里摘除；
- 新交互先查下面的事件调用清单再加事件，不允许临时造私有事件名（加事件 = `DEFAULT_EVENTS` + `EVENT_META` + 本表登记，三处）。

**事件调用清单（28 个；位置按「文件 : 函数 : 场景」记，行号随版本漂移时以函数名为准）**：

| 事件 | 调用位置（文件 : 函数 : 场景） |
|---|---|
| `type` | `index.html : tickSfx()` ← 逐字输出每字 |
| `punct` | `index.html : tickSfx()` ← 句末 `。！？` |
| `comma` | `index.html : tickSfx()` ← 顿逗 `，、；：—…` |
| `para` | `index.html : typer` 段落结束回调（即显分支 / TypeIt 完成同样落点） |
| `skip` | `index.html : app click` / hotspot body click / keydown 空格回车 |
| `choices` | `index.html : buildChoices()` 后 |
| `choice` | `index.html : onAct` 分发 `act==='go'` |
| `clue` / `memory` / `bond` | `index.html : advanceNode()` 结算（错开 120ms） |
| `achievement` | `index.html : checkAchievements()` |
| `night` | `index.html : checkNightUnlocks()` |
| `hotspot` | `index.html : body click .hotspot` |
| `panelOpen` | `index.html : togglePanel()` |
| `panelClose` | `index.html : closePanel()` |
| `click` | `index.html : onAct` 默认分支（未被 quietActs/TOGGLE_ACTS/TAB_ACTS 摘走的按钮） |
| `theme` | `index.html : case 'pick-theme'` |
| `title` | `index.html : case 'title'` |
| `start` | `index.html : case 'start'/'continue'/'pick-night'` |
| `ending` | `index.html : advanceNode()` 结局分支（`at:80`） |
| `clock` | `index.html : pulseClock()` |
| `error` | `index.html : showToast()` symbol==='✕' |
| `slot` | **v1.7**：`index.html : mountSaveWheel → onSwitch` 成功回调（旧 `switch-slot` 死代码已删） |
| `toggle` | **v1.7**：`index.html : onAct` 顶部 `TOGGLE_ACTS` 分发 |
| `tab` | **v1.7**：`index.html : case 'archive-tab'` + `case 'settings-fold'`（经 `TAB_ACTS`） |
| `slider` | **v1.7**：`index.html : pointerdown` 委托 `.setting-slider` |
| `wheel` | **v1.7**：`js/saves.js : on.slideChange → opts.onPass` → `mountSaveWheel` |
| `save` | **v1.7**：`index.html : switchSlot()` 切档落盘后 + `advanceNode()` 自动存档后（不挂 `save()` 函数体，防止配置持久化机枪式触发） |

---

## 21. 诊断与自检（v1.8 新增）

APK 里没有控制台、网址也由外壳决定，所以「出问题时玩家能自己说清楚」是硬需求。
v1.8 把这件事做成了一个面板：**设置 › 诊断中心**（另外两个入口：进入前报告底部
「查看全部自检项」、存档面板的灰色失败占位牌）。

### 21.1 8 项自检

| # | id | 名称 | 数据源 | 通过时的一句话 |
|---|---|---|---|---|
| 1 | `scripts` | 脚本加载 | `window.*` 直读（8 个必备） | 必需脚本 8/8 已加载 |
| 2 | `stories` | 故事注册 | `SAVE_SLOTS` / `STORY_SLOTS` / `LIST_ISSUES` / 注册表 | N 个故事全部注册（记忆 a · 故事 b） |
| 3 | `saves` | 存档兼容 | `localStorage` 枚举 + `orphanSaves()` + `nightingale.migrate.v18` | N 个存档，字段完整，无孤儿 |
| 4 | `audio` | 音效链路 | `NGSfx.diag()` | 已解锁（running），增益 0.64，本故事定制 22 事件 |
| 5 | `assets` | 素材缺失 | `NGSfx.diag().bgmUrls` + `NGSfx.probeBgm()` | BGM 引用 2 个，全部可播（2/2）；<br>主故事未配 BGM：当前故事无 BGM 配置（设计如此，不影响剧情） |
| 6 | `theme` | 主题完整性 | `resolveTheme()` + `CFG.themes` | 主题『夜』字段齐全（6 色 + 排版 + 背景） |
| 7 | `perf` | 性能开关 | `devicePixelRatio` / `MO.reduce` / `bgOff` / tsParticles 粒子计数 | DPR 1.5（Canvas 封顶），tsParticles 粒子 7 个（阈值 ≤44）；<br>Canvas 星 220 + 尘 46 + 萤火 0 个（自有绘制，不计入粒子阈值） |
| 8 | `storage` | 存储 | 写 1 字节即删 + 占用估算 | 可用，占用 128KB，47 个键 |

> **第 5 项有两种「通过」**：配了 BGM 且全部可播 → `BGM 引用 2 个，全部可播（2/2）`；
> 本故事设计上就不带 BGM（主故事即如此）→ `当前故事无 BGM 配置（设计如此，不影响剧情）`。
> 后者是**通过**，不是 🟡 警告 —— 只有「写了 `bgm` 但 `music/bgm/` 里缺文件」才 warn（code `BGM_MISSING`）。
>
> **第 7 项只数 tsParticles**：通过时的一句话写成 `DPR 1.5（Canvas 封顶），tsParticles 粒子 7 个，动效全开`；
> 细节区分行列 `tsParticles 粒子：7 个（阈值 ≤44，主题配置 12）` 与
> `Canvas 星 220 + 尘 46 + 萤火 0 个（自有绘制，不计入粒子阈值）`。
> 星点 / 浮尘 / 萤火画在 `#bg` 上，属引擎自有绘制，数量再大也不进这项阈值（未挂载 / 关层 / 减弱动态时 tsParticles 计 0，不报警）。

### 21.2 三级分层（打扰策略）

| level | 含义 | 打扰 |
|---|---|---|
| `block` 阻断 | 玩不下去 / 故事打不开 / 进度不保 | 才走「进入前报告」；占位牌可见 |
| `warn` 警告 | 影响体验但不挡路（BGM 引用缺失 / 迁移未完成） | 只在面板内标记，不弹 toast |
| `info` 提示 | 引擎自我说明（探测未命中 / 清单缺失 / 主题回退） | 只进折叠细节 |

> 总状态由**同一份数据**算出，不会出现「总状态绿但某项红」。
> 计数统一走 `diagCounts(rep)`：以 `issues` 为基准（同一 `code` 只计一次），再把「检查项自身是 🟡 却没带 issue」的补进 warn；
> 顶部状态灯、复制文本、设置行那盏小灯三处同源，所以不会再出现「总状态警告却写 0 警告」。

### 21.3 一键复制（纯文本契约）

```
【夜莺 · 诊断报告】
时间 2026-01-01 21:04:11   协议 file:   UA …
总状态 警告（7/8 通过，1 警告，0 提示）
故事 8 个（记忆 5 · 故事 3） · 清单 v1.8
[通过] 脚本加载 —— 必需脚本 8/8 已加载
…
—— 运行环境 ——
链接 / 故事 / 当前牌位 / 本地存储 / 运行环境 / 视口 / UA
```

- `\n` 换行，无 HTML、无 ANSI 色；缺失字段写 `—`，不省略行
- 总长度 ≤120 行（超出截断并写「…另有 N 条」）
- 无 `navigator.clipboard`（`file://` 常见）→ 弹只读 `<textarea>`（自动全选），**不静默失败**

### 21.4 与故事作者的关系

- 你自己的故事出问题时，诊断中心第 2 项会指名到文件 + 给可直接抄的修正行
- 灰色失败占位牌点一下就跳到对应条目，不用翻控制台
- 想临时验证：把 `music/bgm/1.mp3` 改名 → 第 5 项立刻变 🟡 并指名文件

### 21.5 音效配置与 BGM（v1.8 现状）

| 项 | 现状 |
|---|---|
| 音效配置 | 8 份（`storymusic1~5` + `storymusic_stoy1~3`），规律与 §20 一致 |
| 音色 | 61 个（6 家族：key/bell/air/glass/low/swell） |
| 事件 | 28 个（v1.7 的 23 + `toggle/tab/slider/wheel/save`） |
| BGM | 8 首 mp3（44.1k / 单声道 / 96kbps / ≈−18 LUFS / 单首 ≤700KB、合计 ≤6MB） |
| 剧情段 | `bgm.game`（loop）+ `bgm.ending`（loop:false + fade）；`title` 故意不写 |
| 缺省回退 | 见 `music/README.md` 的「6 条缺省回退」 |

---

## 22. 重读与记忆褪色（v1.9 新增）

> 同一句话，你读它第二遍，它会变重；第三遍，它自己划上一道线。
> 这一步**没有滑杆、没有演示页、没有新设置分组** —— 三档本身就是它在正文里的落地形态。

### 22.1 `readCount` 数据结构

存档根上新加一个键（只加不改，其余字段语义一律照旧）：

```json
"readCount": { "night7/wake": 2, "night7/door": 1 }
```

| 项 | 规定 |
|---|---|
| key | `夜id/节点id`（与 `visited` 的「节点 id」不同：这里**带夜**，不同夜的同名节点互不干扰） |
| value | 整数 1–9；`1` = 读过一遍，`2` = 第二遍 …… |
| 何时 +1 | **只有真的进入一个新节点时**。由 `render()` 里的 `updateReadCount()` 负责 |
| 何时不 +1 | 同一节点的重渲染一律不涨：改设置、切主题、开合面板、转屏、`rebuildPanel()`、回到标题再回来以外的任何重绘 |
| 上限 | 9。第 3 档封顶之后，再读多少遍也还是第 3 档（数值仍会停在 9，不会溢出） |
| 离开节点 | 引擎用模块级 `lastCountKey` 记住「上一次计过数的节点 key」；回到标题屏时清空 —— 所以「出去再回来」算又读了一遍 |
| 落盘 | 每次 +1 立刻 `save()`；刷新 / 杀进程后仍然记得 |

### 22.2 三档规则（正文怎么变）

渲染时按当前节点的次数给 `.text-flow` 写一个 `data-reread`：

| 第几遍 | `data-reread` | 正文表现 |
|---|---|---|
| 第 1 遍 | **不写** | 原样（与 v1.8 完全一致） |
| 第 2 遍 | `"2"` | 每个字 `.tw{font-weight:500}`；中文标点 `.tw.punct{filter:opacity(.4)}` —— 字变重，标点先淡 |
| 第 3 遍及以上 | `"3"` | `.tw{font-weight:600}`；`.tw.punct{filter:opacity(0)}` —— 标点不见了；整段 `p` 多一道淡金下划线（`rgba(216,184,122,.35)`，`text-underline-offset:6px`） |

- 过渡 **0.6s**，只作用在 `font-weight` / `filter` 上
- **只动 `filter`，不动 `opacity`**：`.tw` 的初始态是 `opacity:0`，靠 `.tw.on` 的动画点亮；碰 `opacity` 会把打字机的逐字显现弄坏
- 中文标点表（`CN_PUNCT`）：`，。！？；：、…—「」『』（）`。半角标点（`, . ! ?`）不参与 —— 英文 / 数字段落不会被这一步弄花
- 两个打字后端（TypeIt / 原生 `makeTyper`）产出的 `.tw` DOM 同形，标点都带 `punct`，观感一致

> 语义：**记忆在褪色，但句子记住了你。** 字越读越重是「你」留下的痕迹，
> 标点先淡、先消失是「它」正在被磨掉的部分。第 3 遍的下划线不是强调，是划痕。

### 22.3 `settings.rereadFx` 开关

| 项 | 规定 |
|---|---|
| 键 | `settings.rereadFx`（布尔） |
| 默认 | `true`（新存档 `freshState()` 写 `true`；老存档由 `ensureState()` 补 `true`） |
| 玩家入口 | 设置 › **阅 读** › 一行「记 忆 褪 色」（`data-act="toggle-reread"`，默认展开即可见） |
| 关掉的效果 | 渲染时**不写** `data-reread` —— 正文永远停在「第一次读」的样子；`readCount` 仍然照常累加（不清零），再打开就接着原来的档位 |
| 即时生效 | 切换时只改 `.text-flow` 的属性并把面板重绘，**不重渲染正文**（不打断打字、也不会多算一次阅读） |
| 音效 | 已登记进 `quietActs` 与 `TOGGLE_ACTS`，响的是 `toggle`，不叠通用 `click`（B7.3 不叠加规则） |

### 22.4 旧存档兼容

- 老存档没有 `readCount` → `ensureState()` 补 `{}`，所有节点按「第一次读」渲染，**零报错、零行为变化**
- 老存档没有 `settings.rereadFx` → 补 `true`（等于「作者没关过」）
- 值读坏了（负数 / `NaN` / 非对象 / `null`）→ 整条丢弃或回落空对象，不会把正文染错
- 跨故事残留（`readCount` 里留着当前故事没有的夜 id）→ 启动时清掉
- 存档结构只**新增** `readCount` 与 `settings.rereadFx` 两个键，既有字段的语义一个都没改

### 22.5 作者怎么关掉它

按「关得有多彻底」分三档，都只改默认值，不用动逻辑：

| 想达到 | 改哪里 |
|---|---|
| 玩家可以自己关（现状） | 什么都不用做：`settings.rereadFx` 默认 `true` |
| 默认关掉、但玩家还能打开 | `ensureState()` 里的 `state.settings.rereadFx = true` 改成 `false`；`freshState()` 里 `rereadFx: true` 改成 `false` |
| 彻底不给这个功能 | 上一条 + 删掉 `settingsHTML()` 里 `readInner` 的「记 忆 褪 色」那一整段 `div.setting-row`（`data-act="toggle-reread"`） |

> 推荐用第二种：故事需要「干净的第一人称」，但玩家也许想留着这层。
> 第三种适合短篇合集 —— 每个节点本来就只会读一次，这层永远不出现。

### 22.6 自检清单（作者视角）

- [ ] 从标题进正文，第一遍读：正文没有任何加粗 / 标点异常（`data-reread` 没写）
- [ ] 回到标题，再进同一节点：字略重、标点变淡
- [ ] 第三次进同一节点：标点消失、整段有一道很淡的下划线
- [ ] 在正文里打开设置再关掉：档位不变（重渲染不涨次数）
- [ ] 刷新页面再进同一节点：档位还在（`readCount` 已落盘）
- [ ] 设置里关掉「记 忆 褪 色」：正文立刻回到第一遍的样子
