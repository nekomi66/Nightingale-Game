# 《夜莺》故事引擎 · AI 创作规范 v5.0（AI 版）

> **这份文档是写给 AI 的。** 它假定读者没有人类的时间去「意会」，所以每一条规则都是
> 可执行判据：能照做的写 ✅，不能照做的写 ❌，不允许「大概可以」。
>
> - 引擎版本：v5.0（`js/` 模块化 + `js/ng.manifest.js` 清单加载；`?legacy=1` 走 ES5 旧内核产物）
> - 音乐现状：**钢琴为默认方案**（17 个真实采样、close / hall 两套混音），10 首 BGM 全部由钢琴采样合成
> - 双语现状：**引擎原生支持中英双语**（第 10 章）。故事写中文；英文是独立的覆盖层，
>   按路径替换文本，不复制、不改写中文原件
> - 故事总数：12 篇（主故事 1 + 记忆 6 + 档案 5）
> - 旧版单文件规范（v1.9）见 `docs/story-spec.md`（历史存档，字段口径以本文为准）
> - 本文替代 `docs/story-spec-ai-v4.0.md`；v4.0 只作历史参考，不要再照它执行

**目录**

1. 这份文档怎么用
2. ⚡ 铁律（12 条，压倒一切）
3. 产出物与加载机制
4. 故事文件字段全集
5. 节点 · 选项 · 条件全集
6. 文本与排版白名单
7. 创作质量标准（怎样算「像《夜莺》」）
8. 背景绘制规范（三层）
9. 玩家可调项（作者不要写的部分）
10. 中英双语（写中文，英文走覆盖层）
11. 音效配置规范（`storymusicN.js`）
12. 用内置钢琴音频自动合成 BGM
13. 提示词模板（整段复制即用）
14. 交付前自检清单
15. 常见错误速查

---

## 1. 这份文档怎么用

1. **先读第 2 章铁律，再读别的。** 铁律与后文任何冲突，以铁律为准。
2. 你要产出的是一个 `.js` 纯数据文件；格式约束看第 3–6 章，质量标准看第 7 章。
3. 若任务包含音乐：第 11 章（事件音效）+ 第 12 章（BGM 合成）。
4. 若任务要求出英文版：**只写第 10 章的译文分片**，不要往故事文件里塞英文。
   英文是覆盖层，中文原件必须保持原样；两边顺序错一条，整篇英文都不会生成。
5. 交付前必须跑第 14 章自检清单，并把结果附在输出末尾（见第 13 章模板 D）。
6. 拿不准的字段名、事件名、调式名，**回到本文表格抄**，不要凭记忆编。

---

## 2. ⚡ 铁律（12 条，压倒一切）

**以下 12 条压倒本文档其它一切描述。违反任何一条 = 返工重写。**

| # | 铁律 |
|---|---|
| 1 | 产出物 = **一个** `.js` 文件（扩展名必须 `.js`，绝不能 `.gs` / `.txt` / `.js.txt`），命名 `storyN.js` 或 `stoyN.js` |
| 2 | 文件第 1 行必须原样复制，只把 `N` 换成数字，不增删引号或 `./`：<br>`(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES \|\| {})['./storyN.js'] = {`<br>最后一行必须是 `};` |
| 3 | `meta` / `settings` / `memories` / `achievements` / `nights` 五个顶层字段**必须全部出现**（`achievements` 允许 `[]`，其余不可省） |
| 4 | **纯数据文件**：不得有函数调用、DOM、localStorage、setTimeout、网络请求、`console.*` 等任何副作用；字符串一律单引号；UTF-8；中文文本用全角标点。**英文不许写进故事文件**——要英文就走第 10 章的覆盖层 |
| 5 | 每个结局节点的 `ending: 'end_xx'` 必须能在本文件 `memories` 里找到同名 `id`；每个选项的 `to` 必须指向**同一夜内**已定义的节点 |
| 6 | 结局节点**没有** `choices`；非结局节点**必须**有 `choices` |
| 7 | 每个 `gainClue` 的 key 必须在本文件 `clues` 里定义过（`name` + `desc`） |
| 8 | `features.clock` 默认 `false`。只有故事明确需要时间感才写 `true`，且**必须同时写 `clockTime: 'XX:XX'`**（与开场文本一致） |
| 9 | 高亮只允许一种写法：`'<span class="hl">重点句</span>'`；全篇 10–16 处，每节点最多 1 处 |
| 10 | 段落类型只允许 3 种：普通字符串、`{ type: 'echo', content: '...' }`、`{ type: 'whisper', content: '...' }` |
| 11 | 不得使用 Markdown 语法（`**` `*` `#` `-` 不会被渲染，会原样显示）；不得出现 `<b>` `<i>` `<br>` 等标签；不得出现字符串 `</script>` |
| 12 | 自拟主题 id **不得占用**引擎主题包 `sakura` / `moss` / `dusk` / `ember`（同名会被当成有意覆盖，通常不是你要的） |

> **交付时**：按第 14 章自检清单逐条核对，把核对结果附在输出末尾。

---

## 3. 产出物与加载机制

### 3.1 文件放哪、叫什么

```
memory/storyN.js          ← 「记忆」面板的故事（6 个现存）
archive/stoyN.js          ← 「故事」面板的故事（5 个现存：stoy1–stoy5）
nightingale.config.js     ← 主故事（恒为第一张牌，不进清单）
music/storymusicN.js      ← 与故事同名的音效配置（见第 11 章）
stories.list.js           ← 内容清单（tools/scan.py 生成，可手写）
tools/i18n/en/            ← 英文译文分片（第 10 章）
```

- 槽位 id = `story_` + `hashString(文件名)`，**与目录无关**——文件搬家不丢存档。
- **前缀不能混**：`memory/` 只认 `storyN.js`，`archive/` 只认 `stoyN.js`（少一个 `r`，是历史拼写，不是笔误，别去「修正」它）。
  前缀写错（如 `archive/story7.js`）不会报错，只会被 `scan.py` 跳过并打一条警告，牌位就不出现。
- 引擎按「清单 → 序号续探 → 主配置补充 → 根目录直探」的顺序发现故事；
  忘了跑 `scan.py` 也不会丢牌（会从 `max(已声明序号)+1` 起续探）。
- **增删文件的正确姿势**（v5.0 已没有「`index.html` 预加载区」）：
  1. 把文件放进 `memory/` 或 `archive/`，命名必须符合 `storyN.js` / `stoyN.js`；
  2. 跑 `python3 tools/scan.py`，它会重写 `stories.list.js`（含 `nameEn` 英文书名）；
  3. 到 `js/ng.manifest.js` 的 `data` 组补一行 `"./memory/storyN.js"`。
     这步是**首屏预加载**：不补也能跑（引擎会按清单动态加载），但补上更快、离线更稳。
- 音效配置同理：`music/storymusicN.js` 也要在 `js/ng.manifest.js` 的 `data` 组登记。
- 只写中文、不做英文：完全合法。切到英文时这篇会原样显示中文，诊断中心会标一条提示。

### 3.2 三种加载方式（引擎按序尝试，取第一个成功的）

| 顺序 | 方式 | 适用 |
|---|---|---|
| 1 | `window.NIGHTINGALE_STORIES` 注册表 | **推荐**，任何环境都行 |
| 2 | 动态插 `<script>` 加载 | `file://` 可用 |
| 3 | `fetch` 沙箱执行 | 仅 http 且服务器支持 `?t=` 时 |

> `file://` 打开 / 打包 APK 时 `fetch` 一定不可用 → **必须用注册式写法**；
> 首屏要快就把文件登记进 `js/ng.manifest.js` 的 `data` 组，引擎启动时并行加载。

### 3.3 注册式写法（唯一推荐）

```js
(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story7.js'] = {
  meta: { ... },
  nights: [ ... ]
};
```

> 路径字符串必须和清单 / `ng.manifest.js` 里的写法**完全一致**（含 `./`）。
> 禁止给非主故事写 `window.NIGHTINGALE_CONFIG = {...}`（会顶掉主配置）。

### 3.4 引擎文件地图（v5.0，改东西时用）

```
index.html                  外壳：面板骨架、根变量、少量门面函数（已无故事预加载区）
js/ng.manifest.js           模块与预加载清单（data 组 = 故事 / 音效 / 清单）
js/boot/loader.js           加载器（script.async=false 按序执行）
js/core/                    地基：存档/主题/时钟/数值/迁移/渲染
js/text/                    打字引擎（TypeIt + 原生双后端）、震动
js/view/                    渲染层（标题/正文/结局/面板）
js/panels/                  各面板（设置/线索/成就/存档/诊断/夜地图/性能/导览）
  └ 15-gallery.js           v5.0 作品导览时间线（读 meta / 主题色，只读不写）
js/app/                     事件总线与动作分发
js/sfx.js                   音效门面（80 音色、方案、空间总线）
js/sfx-piano.js             钢琴引擎（17 采样、立体声、close / hall 双混音）
js/sfx-presets.js           11 套音效方案
js/motion.js                GSAP 动效层 + 粒子预设（mobile / cinema 双路线）
js/i18n/                    双语引擎 + 英文覆盖层（第 10 章）
js/legacy/**                ES5 旧内核产物（构建生成，勿手改）
music/piano/                17 个钢琴采样 + 三片内嵌采样包（close / hall / 备用）
tools/                      scan.py / make_bgm_piano.py / encode_bgm_piano.sh
tools/i18n/                 zh.json / en 分片 / build-stories.mjs（第 10 章）
```

---

## 4. 故事文件字段全集

七个顶层字段（旧版 6 个 + `defaultTheme`；`themes` 可省但强烈建议写）：

| 字段 | 必需 | 一句话 |
|---|---|---|
| `meta` | ✅ | 标题、副标题、标题大字（第 4.1 节） |
| `defaultTheme` | 建议 | 默认主题 id；不写 = 沿用玩家上次选的 |
| `themes` | 建议 | 主题库 = 背景绘制配置（第 8 章） |
| `settings` | ✅ | 打字机兜底参数 + 功能开关（第 4.4 节） |
| `clues` | 建议 | 线索表（空对象 `{}` 也行） |
| `memories` | ✅ | 结局表（第 4.6 节） |
| `achievements` | ✅ | 成就表，可为 `[]`（第 4.7 节） |
| `nights` | ✅ | 夜/章节数组，至少 1 个（第 5 章） |

### 4.1 `meta`

```js
meta: {
  title: '末班车',            // 存档名 + document.title，4–6 字
  tagline: '第三夜 · 青雾',    // 存档卡片副标题
  subtitle: '末 班 之 前',     // 标题屏小字（建议逐字加空格）
  hint: '站台的风比地面冷',     // 标题屏一句引子
  titleChars: ['末', '班']     // 标题屏大字（逐字入场）。省略则用 title.split('')
}
```

### 4.2 `defaultTheme` 与 `themes`

- `defaultTheme` 指向 `themes` 里的一个 id；**≥2 个主题**时设置里才出现色板。
- 引擎主题包 `sakura`（樱）/ `moss`（苔）/ `dusk`（霞）/ `ember`（炭）会**自动并进每个故事**
  （同名 id 时故事优先，不覆盖）。想要樱花粉这类通用色**不必自己写**。
- `themes` 的完整字段（colors / titleGradient / typography / ui / background）见第 8 章。

### 4.3 顶层字段速查（引擎怎么用它们）

| 字段 | 谁读它 |
|---|---|
| `meta.title` | 存档槽名、`document.title`、记忆卡默认标题 |
| `meta.titleChars` | 标题屏逐字入场动画 |
| `defaultTheme` | 首次进入时的主题 |
| `themes` | 「设置 › 主题」色板、`applyTheme()` |
| `settings.typewriter` | 打字参数**兜底默认值**（玩家选了方案就被覆盖，见第 9 章） |
| `clues` | `cluesHTML()` 线索面板 |
| `memories` | 结局页、回忆面板、存档摘要 |
| `achievements` | 成就面板、解锁 toast |
| `nights` | 全部剧情 |

### 4.4 `settings`

```js
settings: {
  typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
  hotspotDuration: 3600,        // 热点文字停留毫秒
  features: {
    clock: false,               // 右侧时钟挂件。默认 false！需要时间感才 true
    clockTime: '23:47',         // 仅 clock:true 时生效；与开场文本一致
    statsBar: true,             // 顶部「记忆 / 羁绊」数值条
    hotspots: true,             // 闪烁可点热点
    achievements: true          // 成就系统
  }
}
```

**`features` 五个开关**

| 开关 | 默认 | 说明 |
|---|---|---|
| `clock` | **`false`** | 不写这个键 = 关。**必须显式写 `true` 才会显示**——这是为了防止 AI 一上来挂无意义的 `00:00` |
| `clockTime` | `'00:00'` | 自定义时钟下方数字。**节点级也支持**：节点写 `clockTime: '23:55'` 会在进入该节点时把时钟拨到剧情时刻（`js/view/07-render-title.js` 的「节点对时」）——想做「随剧情推进的时间」就用它，不用改引擎 |
| `statsBar` | `true` | `false` 不显示顶部数值（本来也只在本夜数值 > 0 时出现） |
| `hotspots` | `true` | `false` 不生成 hotspots 定义的闪烁点 |
| `achievements` | `true` | `false` 关闭成就检测，标题页不显示「成就」入口 |

> **作者不要写** `typingPreset` / `vibrateStyle` / `bgOff` / `bgIntensity` / `space` / `sfxPack`
> 等——那些是玩家的项，引擎会自动补齐。完整清单见第 9 章。

### 4.5 `clues`

```js
clues: {
  alarm: { name: '响着的闹钟', desc: '七点零五。你没有接第二次。' }
}
```

- 节点用 `gainClue: 'alarm'` 获得；`cluesHTML` 面板展示 `name` + `desc`。
- 5–7 条为宜；线索名 2–6 字，desc 一句话，**不剧透**。

### 4.6 `memories`（结局）

```js
memories: [
  { id: 'end_sleep', no: '03', name: '睡着', symbol: '☾', color: '#b0a8c8',
    epilogue: '你关灯的那一刻，觉得今天也不算太糟。' }
]
```

| 字段 | 说明 |
|---|---|
| `id` | 必须与某个 `node.ending` 的值完全一致 |
| `no` | 结局页 "E N D 0X"（两位字符串） |
| `symbol` | 结局页大符号 + 回忆列表符号（一个字符） |
| `color` | 结局专属色：结局页 `--ec` + 回忆列表符号色 + 同色辉光 |
| `epilogue` | 结局页尾注，一句话收束，**不解释主题** |

> 未解锁时只显示 `？ ？ ？`，所以 `name` 不要写成剧透句。
> 颜色建议按情绪从冷到暖排布，同一故事内不重复色相。

### 4.7 `achievements`

```js
achievements: [
  { id: 'ach_pill', name: '按时吃药', desc: '今天你做的第一件事。', symbol: '◦', color: '#9fd3c7',
    unlock: { type: 'flag', flag: 'tookPill' } }
]
```

| 字段 | 必需 | 说明 |
|---|---|---|
| `id` | ✅ | 全局唯一，建议 `ach_` 前缀 |
| `name` / `desc` | ✅ | 未解锁时不进 DOM（防剧透，见下） |
| `symbol` | 建议 | 成就列表符号，缺省 `✦` |
| `color` | 建议 | 列表符号色 + 解锁 toast 边框/文字色；缺省回退主题 accent |
| `unlock` | ✅ | 解锁条件（第 5.3 节类型全集） |
| `rarity` | 可选 | `'common' \| 'rare' \| 'legend'` → 卡片角标 1/2/3 个菱形。缺省派生：`ending → rare`、`memoryAll → legend`、其余 `common` |
| `series` | 可选 | 分组标题。缺省派生：`ending/memoryAll → 结局`、`cluesCount/allClues → 探索`、其余 `旅程` |
| `hidden` | 可选 | `true` = 未解锁时只显示剪影 + `？ ？ ？` + 谜面 |
| `hint` | 可选 | `hidden` 成就未解锁时的谜面（替代 `desc`） |

> **防剧透硬规则**：未解锁条目的 `name` / `desc` / `symbol` **不得写进 DOM**
> （只输出 `？ ？ ？`；`hidden` 才给 `hint`）。详情浮层同样只给「怎么解锁」与谜面。

---

## 5. 节点 · 选项 · 条件全集

### 5.1 `nights[]`

```js
nights: [{
  id: 'day1',                 // 夜 id（存档 visited/readCount 用它）
  order: 1,                   // 排序
  name: '第一天 · 灰',        // 夜列表显示名
  desc: '昨天也是这样过去的。', // 夜列表副标题
  startNode: 'wake',          // 入口节点（必须存在）
  unlock: { type: 'always' }, // 解锁条件
  sceneTint: { wake: 'radial-gradient(...)' },   // 按节点的全屏色调（第 8 章）
  decor:     { wash: '<g ...>...</g>' },         // 按节点的 SVG 线条装饰（第 8 章）
  hotspots:  { wake: [ { x:'50%', y:'32%', text:'窗帘缝里有一条光。' } ] },
  nodes: { /* 见 5.2 */ }
}]
```

### 5.2 节点字段

```js
nodeId: {
  text: [ ... ],              // 段落数组（字符串 或 对象，见第 6 章）
  choices: [ ... ],           // 有 choices 则不是结局
  ending: 'end_sleep',        // 有 ending 则是结局节点（id 必须存在于 memories）
  gainClue: 'pill',           // 进入即获得
  gainMemory: 2, gainBond: 1, // 进入即加：记忆 / 羁绊（上限 99）
  setFlag: 'tookPill',        // 进入即置旗
  clockTime: '23:55'          // 可选：进入该节点把时钟拨到剧情时刻
}
```

| 字段 | 说明 |
|---|---|
| `text` | 4–8 段；每段 ≤ 2 句 |
| `choices` | 结局节点**禁止**有；非结局节点**必须**有 |
| `ending` | 与 `memories[].id` 对应 |
| `gainClue` | 单个 key（不是数组） |
| `gainMemory` | 普通节点 +1，关键 +2，结局前重大 +3 |
| `gainBond` | 仅在与他人产生真实连接的节点 +1 |
| `setFlag` | 单个旗名 |
| `clockTime` | 节点级对时（自 v4.0 起支持，见 4.4） |

### 5.3 选项字段

```js
choices: [
  { text: '就着冷水吞下去', to: 'wash' },
  { text: '放在掌心，发呆', to: 'pill_stare' },
  { text: '说一句话给自己听', to: 'talk', require: ['pill', 'phone'] },   // 缺线索 → 锁定项
  { text: '定一个明天的闹钟', to: 'set_alarm', when: { memoryMin: 8 } },   // 条件不符 → 不显示
  { text: '开门，出去', to: 'out_choice', setFlag: 'wentOut',
    gainClue: 'light', gainMemory: 1, gainBond: 1 }                       // 选择即结算
]
```

| 字段 | 说明 |
|---|---|
| `text` | 选项文案，5–14 字；**不用标点结尾** |
| `to` | 必须指向**本夜**已定义节点（错字 = 点了没反应） |
| `require` | 线索数组；缺则渲染为「还 缺 少 什 么」锁定项 |
| `when` | 条件对象；不满足则**不显示**该选项 |
| `setFlag` / `gainClue` / `gainMemory` / `gainBond` | 选择即结算（与节点级同义） |

### 5.4 解锁条件 `unlock.type` 全集

| 位置 | 可用 `type` |
|---|---|
| `nights[].unlock` | `always`、`ending`(id)、`memoryAll`(ids)、`achievement`(id) |
| `achievements[].unlock` | `flag`(flag)、`ending`(id)、`night`(id)、`allClues`、`cluesCount`(count)、`memoryMin`(value)、`bondMin`(value)、`memoryAll`(ids)、`condition`(when) |

### 5.5 条件对象 `when` 全集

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

- 可写在选项上（不满足 → 不显示），也可写在段落对象上（不满足 → 该段不显示）。

---

## 6. 文本与排版白名单

### 6.1 段落两种写法

```js
text: [
  '闹钟响了。',                                            // ① 普通段落
  { type: 'echo',    content: '白天那么长，你还得再听一遍。' },  // ② 回响/尾注
  { type: 'whisper', content: '——你昨晚是打算早起的。' },       // ③ 自语/画外音
  { when: { flags: ['tookPill'] }, content: '嘴里还有药片的苦味。' }  // ④ 条件段
]
```

| `type` | 效果 | 用途 |
|---|---|---|
| 省略或 `p` | 正文 `--ink` | 叙述 |
| `echo` | 斜体 + 深重点色 + 左侧竖线 | 回响、尾注、记忆闪回 |
| `whisper` | 小字 + 次要色 + 宽字距 | 自语、画外音、时间提示 |

### 6.2 行内标注白名单（唯一允许的四个）

| 目的 | 唯一正确写法 | 渲染效果 |
|---|---|---|
| 重点句 / 重点词 | `<span class="hl">文字</span>` | 主题重点色 + 辉光 |
| 弱化、旁白小字 | `<span class="dim">文字</span>` | 次要文字色 |
| 换段 | 数组里**再加一个字符串** | — |

**禁止使用**：`<b>` `<strong>` `<i>` `<em>` `<u>` `<mark>` `<font>` `<a>` `<img>` `<p>` `<div>` `<br>`、
Markdown 的 `**` / `*` / `---`、装饰性 emoji、以及常规使用 `<span style="color:...">`。

原因：引擎 CSS 只定义 `hl` / `dim` / `echo` / `whisper` 四种样式；打字机只对 `<span>` 做栈式补全，
其它标签既没有样式，还可能在逐字显示时被拆开而错乱。

### 6.3 标点与符号约定

- 对话用 `「」`；破折号 / 省略号用 `——` `……`；不用感叹号。
- 引号「」『』固定 110ms、`——` 与 `……` 固定 200ms（不由打字参数控制）。
- 标签页文字（`开 始` / `存 档` / `设 置`）由引擎生成，故事里只需写内容。
- 关键转折句单独成段，并加 `hl`。

---

## 7. 创作质量标准（怎样算「像《夜莺》」）

> 格式合格 ≠ 好故事。这一章是**质量标准**：引擎能跑的故事很多，像《夜莺》的很少。
> 判据全部可检查——写完对照 7.6 的评分表。

### 7.1 文体：写动作与物，不写情绪结论

- 第二人称「你」，短句，白描。
- 情绪由**具体物件**承载：药瓶、三条未读、便利店门口的十分钟、镜子上的雾、窗帘缝里的光。

| ✅ 像 | ❌ 不像 |
|---|---|
| `你躺着没动，听它响完一整分钟。` | `你感到无比悲伤和绝望。` |
| `你把手机反扣在桌上，屏幕朝下，像扣住一只虫子。` | `你的内心充满了孤独感。` |
| `「没上车？」` `「嗯。」你说。` | `你犹豫了一下，最终还是决定了。` |

- 允许留白：用 `……`、`——` 收尾，不用感叹号。
- 一段只推进一件事；不强塞比喻（一个节点最多一个比喻）。

### 7.2 结构：3 个选择点，每 3–4 节点汇合一次

```
早晨起床        （选择点 1：起来 / 赖床）
  ↓
白天            （选择点 2：出门 / 不出门 → 各 2–3 个走向）
  ↓
傍晚            （汇合点：怎么走都回到这里）
  ↓
夜晚            （选择点 3：睡 / 刷手机 / 对自己说一句话）
  ↓
结局            （4–6 个，含 1–2 个隐藏）
```

- 分支像树但**定期合流**，避免指数膨胀。
- 允许小回环（`sit → lie → sit`）：引擎记录 `visited`，可用 `visitsMin` 写「反复赖床」的专属文本。
- **每个选择点至少留一个「什么都不做」的选项**——这是本作主题的核心动作。
- 节点数：单夜 15–30（推荐 18–24）；每节点 4–8 段。

### 7.3 节奏：一个节点一次「事件」

- 每个节点只发生**一件小事**（一个动作、一句话、一个发现），不要一个节点塞三件事。
- 相邻节点的文本长度应有起伏：紧要处短（2–3 段），舒缓处长（6–8 段）。
- `whisper` 全 night 3–6 处：放在时间提示、内心闪回、环境异样处，不要每节点都来一条。
- `echo` 全 night 2–4 处：只放真正「回响」的句子（别人的话在自己脑里又响一次）。

### 7.4 选项设计：每个选项都要「想点一下」

- 选项文案是**动作**，不是态度：`就着冷水吞下去` ✅ / `勇敢面对` ❌。
- 三个选项之间要有真实的张力（做 / 不做 / 换一种做法），不要一个是明显正确答案。
- 至少一个选项通向「更安静的那条路」。
- 锁定项（`require`）文案不要剧透缺什么线索，只显示「还 缺 少 什 么」。

### 7.5 结局设计

| 类型 | 到达方式 | 标题长度 |
|---|---|---|
| 主结局 | 常规路径 | 2–4 字（`睡着`） |
| 反向结局 | 放弃 / 沉溺路径 | 2–4 字（`一整天`） |
| 隐藏结局 A | 线索门槛 `require: ['pill','phone']` | 2–4 字（`一句话`） |
| 隐藏结局 B | 数值门槛 `when: { memoryMin: 8 }` | 2–4 字（`明天`） |

- `epilogue` 一句话收束，**不解释主题**（不写「这就是生活啊」）。
- 结局 `no` 连续两位；`symbol` 一个字符，彼此不重复。
- 每个结局的 `color` 色相互不重复，且与主题 accent 有色相差。

### 7.6 数值与配比

| 项 | 约定 |
|---|---|
| `gainMemory` | 普通 +1，关键 +2，结局前重大 +3；上限 99 |
| `gainBond` | 仅真实连接节点 +1 |
| 隐藏结局门槛 | `when: { memoryMin: 8 }` 左右 |
| 线索总数 | 5–7 条 |
| 成就总数 | 5–8 条，覆盖 `flag` / `cluesCount` / `ending` / `memoryAll` 四类 |
| 每夜结局 | 4–6 个（含 1–2 个隐藏） |
| `hl` 总数 | 全 night 10–16 处，每节点 ≤ 1 处 |

### 7.7 自评表（交付前逐项打分，≥ 8 项为「像」）

| # | 检查项 | ⭐ |
|---|---|---|
| 1 | 全文找不到一句「情绪结论」（不写「你感到X」） | ☐ |
| 2 | 每个选择点都有「什么都不做」的选项 | ☐ |
| 3 | 选项文案全是动作，没有抽象态度词 | ☐ |
| 4 | 3 个选择点、每 3–4 节点有一次汇合 | ☐ |
| 5 | 每个节点只发生一件小事 | ☐ |
| 6 | `whisper` 3–6 处、`echo` 2–4 处，没有滥用 | ☐ |
| 7 | `hl` 只打在转折句 / 回答句 / 收尾句上 | ☐ |
| 8 | 隐藏结局靠 `require` 或 `when` 实现，不是运气 | ☐ |
| 9 | 结局标题 2–4 字、epilogue 不解释主题 | ☐ |
| 10 | 重读第二遍仍然想读（不是信息堆砌） | ☐ |

---

## 8. 背景绘制规范（三层）

背景 = **主题静态底**（`themes[].background`）+ **每节点环境色**（`sceneTint`）+
**每节点 SVG 线稿**（`decor`）。三层都是纯数据，改不用动引擎。

### 8.1 第一层：`themes[].background`（跟随主题切换）

```js
background: {
  parallax: 0.6,                                  // 可选：视差深度 0–2，不写 = 关
  stars: { enabled: true, count: 220, color: [232,220,192], speed: 1,
           shootingStars: true, shootingInterval: [9000,15000] },
  dust:  { enabled: true, count: 46, color: [232,224,200], size: 1.6, speed: 0.45 },
  fog:   { enabled: true, animationDuration: 50,
           layers: [ { x:'24%', y:'18%', color:'rgba(90,110,190,.14)', size:'42%' } ] },
  aurora:{ enabled: true, duration: 75, opacity: 0.42,
           colors: ['rgba(90,140,220,.16)','rgba(140,110,210,.13)','rgba(80,180,190,.11)'] },
  particles: { enabled: true, preset: 'snow', count: 40 },
  glow:  { enabled: true, x: '50%', y: '106%', color: 'rgba(232,201,154,.20)', size: '62%' },
  grain:{ enabled: true, opacity: 0.04 },
  vignette: { enabled: true, strength: 0.82 }
}
```

**层字段表**

| 层 | 字段 |
|---|---|
| `stars` | `enabled, count, color:[r,g,b], speed, shootingStars, shootingInterval:[min,max]` |
| `dust` | `enabled, count, color:[r,g,b], size, speed` |
| `fog` | `enabled, animationDuration, opacity, layers:[{x,y,color,size}]` |
| `aurora` | `enabled, duration, opacity, colors:['rgba(...)',…]` |
| `particles` | `enabled, preset, count, color, size:[min,max], opacity:[min,max], speed:[min,max], direction, glow` |
| `glow` | `enabled, x, y, color, size, opacity` |
| `grain` | `enabled, opacity`（建议 0.03–0.06） |
| `vignette` | `enabled, strength` |
| `parallax` | 数字 0–2（不写 = 关；只在有鼠标设备生效） |

**`particles.preset` 白名单（7 个）**

| preset | 观感 | 引擎内置色 |
|---|---|---|
| `snow` | 白点缓落带冷光 | 白 / 冷蓝 |
| `petals` | 小方片翻滚下落（落樱） | 粉 |
| `embers` | 橙点缓缓上升（余烬） | 橙 |
| `fireflies` | 几乎不动、明灭（萤火） | 黄绿 |
| `motes` | 慢轻几乎看不见（浮尘，最省电） | 米白 |
| `ash` | 暗色小片上升（灰烬） | 暗红 |
| `rain` | 细快直落（雨丝） | 青 |

> 写错 preset 会静默退回 `motes`。`count` 建议 ≤ 44（诊断中心按这个阈值报警）。

**规则与坑**

- `enabled: false` = 关；**新层不写 = 不显示**；`stars / fog / vignette` 不写仍按默认渲染（向后兼容）。
- `color` 是 `[r,g,b]` 数字数组；`fog.layers[].color` / `aurora.colors[]` / `glow.color` 是 `rgba(...)` 字符串。
- `opacity` 是层基准浓度，引擎还会乘玩家「设置 › 光影」的整体浓淡（`bgIntensity`）与逐层开关。
- 低端机只留 `stars + fog + vignette`（或再加一层 count ≤ 20 的 particles）；
  不要同时开满 `aurora + grain + particles` 三层。
- 引擎尊重系统「减弱动态效果」：`prefers-reduced-motion` 下全部环境层静止。

### 8.2 配色纪律（六个色 Token）

```js
colors: {
  bg:         '#0b0b0d',              // 页面底色
  ink:        '#c4c4c8',              // 正文
  inkDim:     '#6c6c72',              // 次要文字（与 bg 对比度 ≥ 3:1）
  accent:     '#a8a8b0',              // 重点色：hl / 成就符号 / 结局符号 / 按钮 / toast
  accentDeep: '#74747c',              // 胶囊式弱重点（echo）
  line:       'rgba(168,168,176,.14)' // 分割线
}
```

- **`accent` 决定「有没有颜色感」**：灰白 accent → 全站成就/重点字显灰；想要颜色就用有彩度的
  （暖金 `#d8c294`、雨青 `#9ac8e0`、荧光青 `#9fd8b8`）。
- `accent` 必须是 `#rrggbb` 十六进制——引擎会派生 6 档同色透明变量
  `--accent-a04 / a06 / a10 / a14 / a22 / a35`（选项底色、hover 光晕都吃它们）；
  写 `rgba(...)` 时派生变量不更新。
- 自写 CSS 不要写死 `rgba(232,201,154,…)`（那是"夜"的旧金，换主题不跟随）。
- 标题渐变：`titleGradient: ['#dcdce2', '#a8a8b0', '#74747c']`（亮 → 中 → 深）。
- 排版三件套：`typography: { fontFamily:'"Noto Serif SC","Songti SC",serif', fontSizeBase:'17px', lineHeight:2.05, letterSpacing:'.05em' }`。
- `ui: { borderRadius: 2 }`（0–5，方角显冷、圆角显柔）。

### 8.3 第二层：`nights[].sceneTint`（每节点的环境色）

```js
sceneTint: {
  wake:  'radial-gradient(120% 90% at 50% 30%, rgba(60,70,110,.22), transparent 70%)',
  night: 'radial-gradient(120% 90% at 50% 80%, rgba(20,30,50,.34), transparent 72%)'
}
```

- 键 = 节点 id；值 = 一条 CSS 径向渐变字符串，**全屏罩在背景之上**。
- 纪律：一个夜 2–4 个色位就够（开场 / 转场 / 结局各一）；浓度 0.15–0.35，不要盖过正文对比度。

### 8.4 第三层：`nights[].decor`（SVG 线稿）

```js
decor: {
  wash: '<g stroke="currentColor" stroke-width="0.4" fill="none" opacity="0.5">'
      + '<path d="M20 70 Q50 60 80 70" /></g>'
}
```

**SVG 铁律**

1. 只写 `<g>...</g>` 片段，**不要**写 `<svg>` 外壳——引擎会包上 `viewBox="0 0 100 100"`。
2. 坐标 0–100；线条颜色用 `currentColor`（跟随主题 accent）。
3. **只描边不填充**（`fill="none"`）；`stroke-width` 建议 0.3–0.6。
4. 元素 ≤ 6 个，路径 ≤ 3 条——它是「窗帘缝的一条光」这种暗示，不是插画。
5. 位置参考：`y > 55` 是地面/桌面区，`y < 30` 是天上；重要元素避开正文区（`y 30–55` 少放）。

### 8.5 `hotspots`（可点亮的闪烁点）

```js
hotspots: {
  wake: [ { x: '50%', y: '32%', text: '窗帘缝里有一条光。' } ]
}
```

- `x` / `y` 是百分比；`text` 是点亮后浮现的一句话（≤ 20 字）。
- 每节点 ≤ 2 个；`features.hotspots: false` 时不生成。

---

## 9. 玩家可调项（作者不要写的部分）

这些字段引擎会自动补齐/迁移，**故事文件里写它们没有意义**（写错还会干扰玩家设置）：

| 键 | 归属 | 说明 |
|---|---|---|
| `settings.typingPreset` | 玩家 | 打字方案 4 种：`instant` 即显 / `brisk` 轻快 / `standard` 标准（默认）/ `immersive` 沉浸 |
| `settings.baseDelay` | 玩家 | 文字速度滑杆微调（0 = 即显，合法值） |
| `settings.vibrateStyle` | 玩家 | 震动 5 种：`light` / `tap`（默认）/ `steady` / `heavy` / `double` |
| `settings.typingEngine` / `twEffect` / `cursorStyle` / `pageLines` / `pageMode` / `autoFollow` / `followAt` / `followSpeed` / `choicesDock` / `readScale` / `readLine` | 玩家 | 阅读与打字全部可调（默认值由引擎补齐） |
| `settings.bgOff` / `bgIntensity` | 玩家 | 光影逐层开关 + 整体浓淡 |
| `settings.sfx` / `sfxVolume` / `sfxPack` / `sfxTone` / `sfxGain` / `space` | 玩家 | 音效开关/音量/方案/逐项/空间感 |
| `settings.bgmOn` / `bgmVolume` | 玩家 | BGM 独立开关与音量 |
| `settings.themeId` | 玩家 | 当前主题 |
| `settings.rereadFx` | 玩家 | 「记 忆 褪 色」开关（默认 true） |
| `settings.choiceStyle` / `immersive` / `lamp` / `smoothScroll` | 玩家 | 选项外观（九套，v4.8）、沉浸阅读、提灯、平滑滚动 |
| `settings.tts` / `ttsMuteType` / `autoAdvance` / `autoSpeed` | 玩家 | 朗读开关/静音范围、自动阅读与速度 |
| `html[data-font]` / `[data-glass]` / `[data-flow]` / `[data-render]` | 玩家 | 字体组合、玻璃档位、流光档位、渲染路线（`mobile` / `cinema`）；存 localStorage，**不是** `settings` 字段 |
| `readCount`（存档根） | 引擎 | 重读计数：`{ '夜id/节点id': 次数 }`，第 2 遍字重标点淡、第 3 遍标点消失加淡金下划线 |

> 故事里唯一该写的只有 `settings.typewriter`（兜底）与 `settings.features`（功能开关）。
> 引擎「减弱动态效果」时全部入场动画落终态、环境层静止，作者无需处理。
> v5.0 的手机 / 电脑双渲染路线由玩家和引擎决定，故事文件里**不要**写任何 `data-render` 相关内容。

---

## 10. 中英双语（写中文，英文走覆盖层）

### 10.1 原理：一份中文原件 + 一层英文覆盖

引擎没有「双语故事文件」这种格式。故事文件里**只有中文**，英文是另一条独立的覆盖层：

```
故事文件（中文原件）
   └─ 运行时读入
        ├─ 中文：直接用
        └─ 英文：深拷贝一份原件 → 按「字段路径 → 英文」逐条覆盖 → 得到英文版
```

- 中文原件**永远保留在内存里**，切回中文不用重新加载，也不会被英文污染。
- 覆盖是**按路径精确替换**，不是整篇替换：没写进覆盖表的字段原样保留中文。
- 因此译文里**不要**写结构、不要写节点 id、不要写数值——只写那句文本。

### 10.2 六个文件，各管一段

| 文件 | 谁维护 | 作用 |
|---|---|---|
| `memory/storyN.js` / `archive/stoyN.js` | 作者 | 中文原件，唯一的故事内容来源 |
| `tools/i18n/zh.json` | `extract-zh.mjs` 生成 | 原文索引表：`{ 故事路径: [ [[字段路径...], '中文'], … ] }`，**顺序就是译文顺序** |
| `tools/i18n/en/<story>.partN.js` | 译者 / AI | 英文译文数组，长度必须与 zh.json 该故事条数**完全相等** |
| `tools/i18n/build-stories.mjs` | 工具 | 生成器：校验长度 → 写出覆盖层 + 英文书名表 |
| `js/i18n/en-US.stories.js` | **不要手改** | 生成产物：`window.NG_LOCALE_STORIES['en-US']` 覆盖层 |
| `js/i18n/stories.en.json` | **不要手改** | 生成产物：清单用的英文书名（`nameEn`） |

运行时由 `js/i18n/i18n.js` 负责：读覆盖层、`setPath()` 写进深拷贝、`localizeStory()` 返回当前语言版本。

### 10.3 覆盖范围：翻什么、不翻什么

**会翻（zh.json 只收这些）**

| 位置 | 字段 |
|---|---|
| `meta` | `title` / `tagline` / `subtitle` / `hint` / `titleChars[]` |
| `themes` | 每个主题的 `name`（只翻显示名，配色不动） |
| `clues` | 每条线索的 `name` / `desc` |
| `memories` | 每个结局的 `name` / `symbol` / `epilogue` |
| `achievements` | 每个成就的 `name` / `desc` / `symbol` / `series` / `hint` |
| `nights` | 每夜的 `name` / `desc` |
| `hotspots` | 每个热点的 `text` |
| `nodes` | `text[]`（含 `echo` / `whisper` 的 `content`） |
| `choices` | 每个选项的 `text` |

**不翻**

- 节点 id、线索 key、结局 id、成就 id、主题 id
- 颜色（`accent` / `color` / `rgba`）、数值（`gainMemory` / `threshold`）、开关
- `background` 的层参数、`sceneTint`、`decor` 的 SVG
- 纯标点（`……`）、纯数字、纯英文：zh.json 直接不收（只收含中文的字符串）

### 10.4 译文分片怎么写

一个分片就是一个**按顺序排好的字符串数组**，文件名 `<story>.partN.js`（N 从 1 开始，可切多片）：

```js
// story7 · part1
module.exports = [
  'Nightingale',                       // meta.title
  'Night VII · Listening to Rain',     // meta.tagline
  'Some love can only be remembered',  // meta.subtitle
  'Nothing is ever whole',             // meta.hint
  'Nightingale',                       // meta.titleChars（整词，见下）
  '',                                  // meta.titleChars 第二字：空串 = 不译
  'Night',                             // themes[].name
  // ……
];
```

**五条硬规则**

1. **长度必须相等**。译文 `N` 条、zh.json 该故事 `M` 条，`N !== M` 时生成器直接报错、**整篇不生成**（不会生成半套）。
2. **顺序就是 zh.json 的顺序**，不能按自己的语感重排。差一条，后面全部错位。
3. **空串 `''` = 明确不译**（保留中文）。不要用 `null`、不要省略。
4. **`titleChars` 特殊**：中文是逐字数组，英文只取**第一条**做整词替换；第二条及以后一律写 `''`。
   例如 `'Nightingale'` + `''`，绝不能拆成 `'N'` `'i'` `'g'`……
5. **保留行内标签**：中文里的 `<span class="hl">…</span>` 在译文里要保留且成对闭合，只翻标签里的字。
   `echo` / `whisper` 的段落只翻 `content`，`type` 不动。

> 英文标点用英文习惯（`'` `"` `—` `…`），不要用中文全角标点；但 `「」` 这类在英文里改成 `"`。
> 字符串用单引号；内部单引号转义 `\'`。

### 10.5 新增一篇双语的完整流程

以 `memory/story7.js` 出英文为例，**顺序不能颠倒**：

```bash
# 1) 先写好中文原件，确认能跑
#    memory/story7.js（注册 key = './memory/story7.js'）

# 2) 提取原文索引（会打印这一篇有多少条）
node tools/i18n/extract-zh.mjs memory/story7.js
#   · memory/story7.js: 312 条（新增）

# 3) 按这 312 条的顺序写译文分片
#    tools/i18n/en/story7.part1.js → module.exports = [ … 恰好 312 条 … ]

# 4) 在生成器的 KEY 表里登记（漏了这一步，这篇永远不会生成）
#    tools/i18n/build-stories.mjs
#    'memory/story7.js': 'memory/story7.js',

# 5) 生成覆盖层 + 英文书名表
node tools/i18n/build-stories.mjs
#   · memory/story7.js: 310 条覆盖 / 原文 312 条
#   ✓ 已写入 js/i18n/en-US.stories.js（13 个故事）

# 6) 重新扫描清单，把英文书名写进 nameEn
python3 tools/scan.py

# 7) 验证：切英文，看标题 / 首段 / 热点 / 结局
```

> `extract-zh.mjs` 只重写你点名的那一篇，其他故事原样保留。
> 不带参数则扫描全部（主故事 + `memory/story*.js` + `archive/stoy*.js`）。

### 10.6 只写中文、不做英文

完全合法，也是默认状态：

- 不写译文分片 → 生成器报 `未翻译（中文原样）`，跳过这一篇；
- 玩家切英文时，这一篇显示中文，其它篇正常英文；
- 诊断中心会记一条「有故事没有英文覆盖」，不影响运行。

**不要**为了「看起来完整」把中文复制进译文数组——那会让英文版出现中文，比缺翻译更明显。

### 10.7 常见坑

| # | 现象 | 原因 / 修法 |
|---|---|---|
| 1 | 生成器报「译文 N 条 ≠ 原文 M 条」 | 分片少/多一条；按 `extract-zh.mjs` 打印的条数补/删 |
| 2 | 生成成功但英文全文错位 | 分片顺序与 zh.json 不一致；重新按顺序对一遍 |
| 3 | 某篇怎么都不生成 | `build-stories.mjs` 的 `KEY` 漏了这篇；补映射 |
| 4 | 标题变成 `N i g h t i n g a l e` | `titleChars` 被逐字拆开；只写整词 + 空串 |
| 5 | 英文里出现中文标点 | 译文用了 `，。「」`；换成英文标点 |
| 6 | 改了 `en-US.stories.js` 下次又变回去 | 它是生成产物；改分片，不要改产物 |
| 7 | 切英文后热点还是中文 | 分片里漏了 `hotspots[].text` 对应位置；查 zh.json 的 `hotspots` 段 |
| 8 | `zh.json` 报语法错 | 手工编辑留下尾逗号或漏括号；跑 `extract-zh.mjs` 重新生成最稳 |

### 10.8 验收

切到英文后逐项看一遍：

- [ ] 标题屏大字是**整词**，不是逐字母
- [ ] 副标题、引子、夜列表名是英文
- [ ] 正文首段、`echo` / `whisper` 段落是英文，`hl` 高亮仍在
- [ ] 选项文案是英文，动作感仍在（不是直译腔）
- [ ] 线索名/描述、结局名/尾声、成就名/描述是英文
- [ ] 热点文字是英文（最容易漏的一处）
- [ ] 主题名是英文（设置里的色板）
- [ ] 切回中文，一切恢复原样（中文原件没被覆盖）

---

## 11. 音效配置规范（`music/storymusicN.js`）

音效是**独立配置**，与故事文件同名，引擎在加载故事**之前**读它。
没有这个文件 = 用当前音效方案的默认音色。**故事文件不用改一行。**

### 11.1 文件对应关系

| 故事文件 | 音效配置 |
|---|---|
| `memory/story1.js` | `music/storymusic1.js` |
| `memory/story3.js` | `music/storymusic3.js` |
| `archive/stoy1.js` | `music/storymusic_stoy1.js` |
| `nightingale.config.js`（主故事） | `music/storymusic_main.js` |

- 规律：`storyN.js` → `storymusicN.js`；其它名字 → `storymusic_<文件名>.js`。
- 注册 key 必须与路径一致：`['./music/storymusic1.js']`。
- `file://` / APK 更稳的做法：在 `js/ng.manifest.js` 的 `data` 组补一行
  `"./music/storymusic1.js"`。不补也能跑（引擎会按同名规则动态加载），补上首屏更快。
- 音效文件缺失 / 写错 / 素材 404 → **静默用默认音色**，不影响剧情。

### 11.2 最小模板

```js
(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic7.js'] = {
  meta: { name: '新故事 · 音效' },
  volume: 0.9,                       // 本配置总音量（乘在玩家音量之上）

  events: {
    type:  { tone: 'tick', gain: 0.4, throttle: 70 },
    clue:  'piano',                  // ① 音色名 / 'piano' = 钢琴 / 'none' = 关
    ending: { tone: 'swell', gain: 0.8 }
  },

  bgm: {
    title:  { url: 'bgm/7.mp3', volume: 0.19, loop: true,  fade: 2.0 },
    game:   { url: 'bgm/7.mp3', volume: 0.23, loop: true,  fade: 2.2 },
    ending: { url: 'bgm/7.mp3', volume: 0.30, loop: false, fade: 3.4 }
  }
};
```

### 11.3 一个事件的四种写法

```js
events: {
  type:  'tap',                                  // ① 只换音色
  clue:  'piano',                                // ② 钢琴方案的关键字
  choice:{ tone: 'knock', gain: 0.8 },           // ③ 对象：音色 + 参数
  clock: 'none'                                  // ④ 关掉这个事件
}
```

| 字段 | 默认 | 说明 |
|---|---|---|
| `tone` | — | 内置音色名（80 个，见 `js/sfx.js` 的 `TONES`）；`'piano'` = 用钢琴采样发这个事件 |
| `file` / `url` / `src` | — | 音频路径，**相对 `music/` 目录**；也可写 `./` `../` `/` `http(s)://` |
| `gain` | 事件默认 | 0–1 |
| `throttle` | 事件默认 | 毫秒，同事件最小间隔（打字类 ≥ 40，建议 52–90） |
| `rate` | 1 | 播放速率 / 音高倍率 |
| `delay` | 0 | 延迟毫秒 |
| `fallback` | true | 文件播不了时是否退回默认音色 |

> 同时写 `tone` 和 `file`：优先文件，失败退回 `tone`。
> 目录别名（可选）：`files: { type: 'sounds/type.wav' }` 之后事件里可写 `{ file: 'type' }`。

### 11.4 事件全表（28 个；不写 = 用当前方案默认）

| 事件 | 触发时机 | 默认音色 |
|---|---|---|
| `type` | 逐字输出（自带 52ms 节流） | `tick` |
| `punct` | 句末 `。！？` | `tap` |
| `comma` | 顿逗 `，、；：` / `—…` | `tick` |
| `para` | 一段打完 | `air` |
| `choices` | 选项浮现 | `paper` |
| `choice` | 选了一个选项 | `knock` |
| `clue` | 得到线索 | `chime` |
| `memory` | 记忆 +1 | `chime2` |
| `bond` | 羁绊 +1 | `chime3` |
| `achievement` | 成就解锁 | `bell` |
| `night` | 解锁新的夜 | `bell2` |
| `hotspot` | 点了热点 | `glass` |
| `panelOpen` | 打开面板 | `air` |
| `panelClose` | 关闭面板 | `air2` |
| `ending` | 进入结局页 | `swell` |
| `start` | 开始 / 继续 / 切换夜 | `swell2` |
| `title` | 回到标题屏 | `air2` |
| `skip` | 点屏幕跳过打字 | `tick` |
| `click` | 通用按钮 | `tap` |
| `theme` | 换主题 | `chime` |
| `slot` | 切换存档 | `paper` |
| `clock` | 时钟脉冲 | `pulse` |
| `error` | 红色提示 | `thud` |
| `toggle` | 开关类操作 | `lever` |
| `tab` | 切 tab / 折叠头 | `paper2` |
| `slider` | 按下滑杆（节流 200ms） | `dot` |
| `wheel` | 存档轮盘转过一张 | `dot` |
| `save` | 进度落盘 | `air2` |

### 11.5 BGM 场景表

- 场景只有三个：`title`（标题屏）/ `game`（剧情中）/ `ending`（结局）。
- 不写 `bgm` = 完全没有 BGM；**只写 `game` 也完全正常**（`title` 静默是设计，不是 bug）。
- 字段：`url`（相对 `music/`）、`volume`（0–1）、`loop`、`fade`（秒）。
- 玩家关掉音效 → BGM 一起停；移动端等第一次点击后接上。

### 11.6 音量算法与坑

**最终音量 = 玩家音量 × 配置 `volume` × 事件 `gain`** —— 整个故事想更安静，只改 `volume` 一处。

| # | 现象 | 原因 / 修法 |
|---|---|---|
| 1 | 换了配置没生效 | 注册 key 与路径不一致；或缓存 → 强刷 |
| 2 | 打字声糊成一片 | `type.throttle` 太小；建议 52–90ms |
| 3 | 素材不响 | 路径基准是 `music/`；文件名**必须全小写**（大小写敏感环境 404 且无提示） |
| 4 | 手机上没声音 | 需要一次用户手势（引擎已自动等）；另查系统静音 |
| 5 | 声音太吵 | 先降 `volume`，再降各事件 `gain`，最后才 `'none'` |
| 6 | 用钢琴发事件不响 | `music/piano/` 缺失，或玩家把方案切到旧版合成音色 |

---

## 12. 用内置钢琴音频自动合成 BGM

引擎自带**离线钢琴 BGM 合成器**：以 `music/piano/` 的 17 个真实采样为音源，
按故事的调式与和声自动生成立体声 BGM（wav → mp3）。**不需要任何音频素材版权风险。**

### 12.1 素材：17 个采样点

实际文件在 `music/piano/`，按四个「锚点音」跨八度取：

| 锚点 | 采样 | 用途 |
|---|---|---|
| C | `C2 C3 C4 C5 C6` | 白键锚点，低音贝斯到高音装饰都靠它 |
| A | `A2 A3 A4 A5` | 白键锚点，旋律主力区 |
| D♯ | `Ds2 Ds3 Ds4 Ds5` | 黑键锚点，补半音 |
| F♯ | `Fs2 Fs3 Fs4 Fs5` | 黑键锚点，补半音 |

- 许可：Salamander Grand Piano V3（CC BY 3.0），重建方式见 `music/piano/README.md`。
- 每个音按半音距离用 playbackRate 变调（≤ 1.5 半音），17 个点覆盖全键盘。
- 采样另有三个内嵌 JS 包（`piano-samples.js` / `-b.js` / `-c.js`）：分别是 close、hall 两套混音
  和备用片。引擎按当前混音选包，`file://` / APK 下不依赖网络。
- 音效层的「钢琴」用的是同一批采样，但混音是 `close` / `hall` 两套（`js/sfx-piano.js` 顶部
  `MIX` 表）：close 干、近、逐字清楚；hall 宽、润、尾音长。BGM 合成器的空间参数是另一套，
  见 12.5。

### 12.2 音乐是怎么「自动」长出来的

`tools/make_bgm_piano.py` 的 `PTrack` 类把六个声部混在一条时间轴上：

| 声部 | 总线 | 做什么 |
|---|---|---|
| 和弦床（pad） | pad | 和声进行（每小节一组，决定情绪底色） |
| 贝斯（bass） | bass | 根音，低八度，短促 |
| 旋律（lead） | lead | 主导动机 + 变奏（`augment` 增值 / `retro` 逆行 / 移区） |
| 装饰（fx） | fx | 风噪、玻璃音、水滴等氛围 |
| 混响（wet） | wet | 左右不相关的「厅堂」尾巴 |
| 声像（pan） | 各总线 | 低音偏左 −0.45、旋律偏右 +0.32、和弦内按音高展开 |

**四条混音铁律**（违反任何一条，循环会有「噗」或听起来像浴室）：

1. 事件**不要压在循环点上**（重的起音离接缝至少 1 拍）。
2. 随机噪声层的**尾巴折回开头**（2ms 对齐），否则样本级跳变。
3. 湿声比 0.3–0.6；超过 0.7 旋律发糊。
4. 响度统一 −18 LUFS、峰值 ≤ −3 dBFS（`--check` 自检会报）。

### 12.3 给新故事配 BGM：三条路

| 路 | 适合 | 做法 |
|---|---|---|
| **A · 借用现成曲** | 新故事与现有某首气质相投 | `storymusic7.js` 里直接 `url: 'bgm/3.mp3'`（零成本，最稳） |
| **B · 新写一首** | 要专属气质 | 在 `make_bgm_piano.py` 抄一个 `build_xx(tk)` 骨架改：和声进行 + 动机 + 声部增益 |
| **C · 让 AI 只做音乐决策** | 有想法但不会写音频代码 | 用第 13 章模板 C：AI 只输出「调式 + 和声进行 + 动机 + 声像」参数表，人把参数填进模板 |

**气质对照表（借用时用）**

| 想要的感觉 | 借哪首 | 为什么 |
|---|---|---|
| 深夜孤独、城市边缘 | `3.mp3` 末班车 | 小调 + 慢半拍铁轨 |
| 温柔回忆、褪色 | `4.mp3` 被遗忘的世界 | 小调九和弦 + 宽混响 |
| 主故事的雨夜 | `main.mp3` | 夜莺动机 + 自然小调 |
| 睡前的安静 | `stoy1.mp3` 睡眠药店 | 极简织体 |

### 12.4 命令与产物

```bash
# ① 合成（WAV，44.1k 立体声，自带自检报告：接缝 / 宽度 / LUFS / 峰值）
python3 tools/make_bgm_piano.py main          # 单首
python3 tools/make_bgm_piano.py --all         # 全部 10 首
python3 tools/make_bgm_piano.py --check       # 只自检已产出的 wav

# ② 编码（44.1k 立体声 128kbps mp3；首次运行自动把旧曲备份到 music/bgm-legacy/）
bash tools/encode_bgm_piano.sh
```

产物落在 `music/bgm/`；`storymusicN.js` 的 `bgm.url` **不用改**（文件名沿用旧编号）。

### 12.5 混音参数手册（调「你在哪儿听它」）

`PTrack.finish(space=(秒数, 预延迟, 湿声比, 阻尼))`：

| 参数 | 作用 | 常用值 |
|---|---|---|
| `space[0]` | 混响尾巴秒数 | 2.5（干）– 4.5（大厅） |
| `space[1]` | 预延迟 | 0.02–0.04 |
| `space[2]` | 湿声比 | 0.30–0.60 |
| `space[3]` | 阻尼（高频衰减） | 0.30–0.50 |

`PTrack.add(音频, 起始秒, 声像, 增益)`：声像 −1 全左 → +1 全右。

**声像纪律**：低音区偏左、高音区偏右（和真实坐在琴前听到的一样）；
同一和弦内按音高从 −0.4 排到 +0.4；氛围层（风噪）居中或极宽。

---

## 13. 提示词模板（整段复制即用）

### 13.1 模板 A · 写一个新故事

```
你要为《夜莺》文字冒险引擎写一个故事文件。严格按 docs/story-spec-ai-v5.0.md 执行：
先读「⚡ 铁律」（12 条，压倒一切），再读第 4–7 章（字段全集 + 创作质量标准）。

【任务】
- 产出：memory/story<N>.js 一个文件，纯 JavaScript 数据，UTF-8，单引号字符串
- 第一行（只把 N 换成数字，其余逐字符一致）：
  (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story<N>.js'] = {
- 最后一行：};

【故事要求】
- 标题：<名字>（4-6 字，存档槽名）
- 基调：<一句话，如"深夜便利店，孤独但温柔">
- 结构：1 个 night，18-24 个节点，3 个选择点，4-5 个结局（其中 1 个用 require 或 when 做隐藏）
- 文体：第二人称短句白描，写动作与物，不写情绪结论（对照第 7.1 的好/坏表）
- 视觉：自拟 2 个主题（默认 + 备选），配色贴合剧情；结局/成就各配专属 color，色相互不重复
  · 引擎主题包 sakura/moss/dusk/ember 会自动合并，不要占用这四个 id
  · background 至少写 stars + fog + vignette 三层；可选 particles（preset 从 7 个白名单里选，count ≤ 44）

【时钟规则】
- features.clock 默认 false；仅当主题需要时间感才 true，且必须同写 clockTime
- clockTime 必须与开场文本中出现的时间一致
- 想表现"时间随剧情推进"：在节点上写 clockTime（引擎已支持节点对时），不要写 00:00

【文本规则】
- 重点标注只许 <span class="hl">…</span>，全篇 10-16 处，每节点最多 1 处，只圈转折句/回答句/收尾句
- 段落类型只许：普通字符串 / {type:'echo',content} / {type:'whisper',content}
- 禁止 Markdown、<b><i><br>、emoji、<span style="color:...">
- whisper 全篇 3-6 处，echo 2-4 处；每节点只发生一件小事；每段 ≤ 2 句

【数据规则】
- 线索 5-7 条（clues 先定义，节点才能 gainClue）
- 成就 5-8 条，unlock 类型至少覆盖 flag / cluesCount / ending / memoryAll
- 结局 4-6 个（含 1-2 隐藏），各写 no/name/symbol/color/epilogue
- 结局节点无 choices；非结局节点必须有 choices；所有 to 指向本夜已定义节点
- 3 个选择点、每 3-4 节点汇合一次；每个选择点至少一个"什么都不做"的选项

【英文版（仅当任务明确要求）】
- 绝对不要在 story<N>.js 里写英文字段；故事文件只有中文
- 先跑 node tools/i18n/extract-zh.mjs memory/story<N>.js，记下它打印的条数 M
- 产出 tools/i18n/en/story<N>.part1.js：module.exports = [ … 恰好 M 条 … ]，顺序与 zh.json 一致
- titleChars 只写整词（如 'Residual'）+ 一条空串；不要拆成字母
- 在 tools/i18n/build-stories.mjs 的 KEY 表补 'memory/story<N>.js' 映射
- 依次跑：node tools/i18n/build-stories.mjs → python3 tools/scan.py
- 只写中文也完全合法；任务没要求英文就不要产出译文分片

【交付】
1. 先输出完整 story<N>.js
2. 再输出第 14 章自检清单的逐条核对结果（每项 ✅/❌）
3. 再输出第 7.7 创作质量自评表（10 项，标 ⭐ 数）
4. 若含英文版：附译文分片 + 生成器输出（覆盖条数 / 原文字数）
5. 有任何 ❌ 或 ⭐ < 6，自行修正后再交
```

### 13.2 模板 B · 给新故事写音乐配置

```
你要为《夜莺》的一个新故事写音效配置文件。严格按 docs/story-spec-ai-v5.0.md 第 11 章执行。

【任务】
- 产出：music/storymusic<N>.js（与故事文件同名）
- 第一行（只改文件名）：
  (window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic<N>.js'] = {
- 纯数据：无函数、无 import、无 DOM；单引号字符串

【内容要求】
- meta.name = 故事标题 + " · 音效"
- volume：整体比默认略安静写 0.85-0.92（默认 1.0 偏响）
- events：至少定制 6-10 个事件；type 必须写 {tone:'piano', gain:0.28-0.35, throttle:70-85}
  · 钢琴方案是默认（17 个真实采样，按故事调式自动变调）
  · 想让某个事件保持旧合成音色，写具体音色名（如 {tone:'chime'}）
  · 想关掉某个事件写 'none'
- bgm：按下面场景表写（url 用现有曲子时直接借，见第 12.3 气质对照表）：
  · title: { url:'bgm/<曲目>.mp3', volume:0.19, loop:true, fade:2.0 }
  · game:  { url:'bgm/<曲目>.mp3', volume:0.23, loop:true, fade:2.2 }
  · ending:{ url:'bgm/<曲目>.mp3', volume:0.30, loop:false, fade:3.4 }
  · 只写 game 也完全正常（title 静默是设计）

【检查】
- 每个事件名都在第 11.4 的 28 个事件全表里（不要自造事件名）
- bgm.url 的文件确实存在于 music/bgm/（文件名全小写）
- 交付时附：本配置相对默认音色改了哪些事件、为什么
```

### 13.3 模板 C · 设计一首新 BGM（AI 只做音乐决策）

```
你要为《夜莺》设计一首新 BGM 的音乐参数。引擎用 music/piano/ 的 17 个真实钢琴采样
离线合成（tools/make_bgm_piano.py），你只负责音乐决策，不写音频代码。

【输入】
- 故事基调：<一句话>
- 情绪曲线：<如"压抑 → 松动 → 一句温暖">
- 时长目标：40-55 秒（无缝循环）

【你要输出（一张参数表）】
1. 调式：minor / dorian / major / penta 之一，主音（如 D）
2. 和声进行：8-14 组，每组 = (根音, 和弦性质, 拍数)；
   和弦性质从 min9 / maj7 / maj9 / add9 / min7 / 7sus4 / maj / min 里选
3. 主导动机：6-10 个音的音高序列（相对主音的半音数，如 [0,3,7,10,7,3]），
   出现在第几小节、重复几次、每次做哪种变奏（augment 增值 / retro 逆行 / 移高八度）
4. 声部增益：pad / bass / lead / fx 四个总线各 0-1
5. 声像：低音 -0.45、旋律 +0.32 是基准；你要不要更宽或更窄，为什么
6. 空间：space=(尾巴秒数, 预延迟, 湿声比, 阻尼) 四元组
7. 氛围层：要不要风噪/玻璃音/水滴，各多少音量

【约束（混音铁律，违反会返工）】
- 事件不要压在循环点上（重音离接缝至少 1 拍）
- 湿声比 0.30-0.60；旋律 gain ≤ 0.28
- 响度统一 -18 LUFS、峰值 ≤ -3 dBFS（合成器自检会报）
- 同一故事的 BGM 之间要有可辨识差异（和声进行或动机至少换一个）

【交付】
- 参数表 + 每项的 1-2 句设计理由（为什么这个进行配这个故事）
- 然后由人把参数填进 make_bgm_piano.py 的 build_xx(tk) 骨架
```

### 13.4 模板 D · 修订一个已有的故事

```
下面是《夜莺》的一个故事文件（memory/story<N>.js）与规范 docs/story-spec-ai-v5.0.md。
请只做修订，不要重写。

【修订目标】<如：把第二夜的选项改得更"想点一下"；给结局 epilogue 降温>

【硬约束】
- 只改被点名的部分，其余逐字符保留（这是别人的存档，格式错一个字符就读不出）
- 顶层字段、注册 key、节点 id、ending id、clue key 一律不动
- 新文本同样遵守第 6 章白名单与第 7 章文体
- 每处改动给 1 句理由

【交付】
1. 逐处 diff（改前 → 改后 → 理由）
2. 改完跑第 14 章自检清单，输出结果
```

---

## 14. 交付前自检清单

**逐条核对，把结果附在输出末尾。任何一条 ❌ = 不许交付。**

### 格式（12 条）

- [ ] 文件扩展名是 `.js`，命名 `storyN.js` / `stoyN.js`，编码 UTF-8
- [ ] 第 1 行注册 key 与文件名完全一致（含 `./`）
- [ ] 最后一行是 `};`；全文没有 `window.NIGHTINGALE_CONFIG =`
- [ ] 全文无函数调用 / DOM / localStorage / setTimeout / 网络请求 / `console.*`
- [ ] 字符串全部单引号；中文全角标点；无 `</script>` 字符串
- [ ] `meta` / `settings` / `memories` / `achievements` / `nights` 五个顶层字段全部出现
- [ ] 每个 `ending` 的值都能在 `memories` 里找到同 `id` 项
- [ ] 每个 `choices[].to` 指向的节点都存在（含 `require` 锁定的项）
- [ ] 每个 `gainClue` 的 key 都在 `clues` 里有定义
- [ ] 每夜 `startNode` 存在；每夜至少 1 个结局可达
- [ ] 结局节点没有 `choices`；非结局节点都有 `choices`
- [ ] 自拟主题 id 未占用 `sakura` / `moss` / `dusk` / `ember`

### 文本（8 条）

- [ ] `hl` 只用了 `<span class="hl">…</span>` 一种写法，且成对闭合、不跨段落
- [ ] `hl` 总数 10–16 处，每节点 ≤ 1 处
- [ ] 段落类型只有：普通字符串 / `echo` / `whisper`（`echo` 2–4 处、`whisper` 3–6 处）
- [ ] 无 Markdown、无 `<b>` `<i>` `<br>`、无 emoji、无 `<span style="color:...">`
- [ ] 对话用 `「」`；无感叹号；关键转折句单独成段
- [ ] 每段 ≤ 2 句；每节点 4–8 段；每夜 15–30 节点
- [ ] `settings` 里没有写 `typingPreset` / `vibrateStyle` / `bgOff` / `space` 等玩家项
- [ ] `features.clock`：不需要时间感 = `false`；需要 = `true` 且带 `clockTime` 且与开场文本一致

### 视觉（6 条）

- [ ] `accent` 是 `#rrggbb` 十六进制（不是 `rgba(...)`）
- [ ] `inkDim` 与 `bg` 对比度 ≥ 3:1
- [ ] 结局 / 成就的 `color` 色相互不重复，且与主题 accent 有色相差
- [ ] `particles.preset` 在白名单 7 个之内；`count` ≤ 44
- [ ] `parallax` 只写数字（0–2），不写对象
- [ ] 没有同时开满 `aurora + grain + particles` 三层；`decor` 的 SVG 只描边、坐标 0–100、元素 ≤ 6

### 数据配比（6 条）

- [ ] 线索 5–7 条；成就 5–8 条（覆盖 flag / cluesCount / ending / memoryAll）
- [ ] 结局 4–6 个（含 1–2 隐藏：`require` 或 `when` 实现）
- [ ] 3 个选择点、每 3–4 节点汇合一次；每个选择点有「什么都不做」的选项
- [ ] 选项文案全是动作不是态度；不用标点结尾
- [ ] `gainMemory` 普通 +1 / 关键 +2 / 重大 +3；`gainBond` 只给真实连接节点
- [ ] 隐藏结局门槛 `memoryMin: 8` 左右；未解锁条目的 `name` / `desc` 不写剧透句

### 音乐（若产出含 storymusic，5 条）

- [ ] 注册 key 与路径一致（`['./music/storymusic<N>.js']`）
- [ ] 事件名全部在 28 个事件全表内；`type` 的 throttle ≥ 40
- [ ] 借用的 `bgm.url` 文件确实存在于 `music/bgm/`（全小写）
- [ ] 最终音量公式心里有数：玩家音量 × `volume` × 事件 `gain`
- [ ] 已在 `js/ng.manifest.js` 的 `data` 组登记（或确认走动态加载也能接受）

### 双语（若产出含英文，8 条）

- [ ] 故事文件里**没有**任何英文字段（英文只存在于译文分片）
- [ ] 先跑过 `node tools/i18n/extract-zh.mjs <故事文件>`，拿到了条数 M
- [ ] 译文分片长度**恰好等于** M（不是「差不多」）
- [ ] 译文顺序与 `zh.json` 完全一致（没有按语感重排）
- [ ] `meta.titleChars` 第一条是整词，第二条及以后是 `''`（没有拆成字母）
- [ ] `<span class="hl">…</span>` 在译文里保留且成对闭合
- [ ] `tools/i18n/build-stories.mjs` 的 `KEY` 表已登记这一篇
- [ ] 生成器跑了、`scan.py` 也跑了，切英文实测过标题 / 正文 / 热点 / 结局

---

## 15. 常见错误速查

| # | ❌ 错误写法 | ✅ 正确写法 | 后果 |
|---|---|---|---|
| 1 | 文件叫 `story3.gs` / `story3.js.txt` | `story3.js` | 不被当脚本加载，存档消失 |
| 2 | `['./story1.js'] = {`（复制忘改） | `['./story3.js'] = {` | 存档不出现，还顶掉被冒名的故事 |
| 3 | `features: { clock: true, ... }`（默认带开） | `clock: false`；需要才 `true` + `clockTime` | 挂着无意义的 `00:00` |
| 4 | `'**重要**的句子'` | `'<span class="hl">重要的句子</span>'` | 星号原样显示 |
| 5 | `'第一行<br>第二行'` | 拆成两个数组元素 | `<br>` 原样显示 |
| 6 | `ending: 'end_sleep'` 但 memories 里没有 | memories 必须有同 `id` 项 | 结局页空白崩溃 |
| 7 | `to: 'Wake'`（大小写错） | 与节点定义逐字符一致 | 选项点了没反应 |
| 8 | `gainClue: 'alarm'` 但 clues 里没写 | 先在 clues 定义再发放 | 线索面板空白 |
| 9 | 结局节点带 `choices` | 结局节点只有 `text` + `ending` | 结局页异常 |
| 10 | 用 `import` / `export default` | 单条赋值表达式 | 直接语法错误 |
| 11 | `to:` 指向别的夜的节点 | 同一夜内已定义节点 | 点了没反应 |
| 12 | 主题 id 叫 `sakura` | 换个名字（除非有意覆盖） | 和引擎主题包打架 |
| 13 | `accent: 'rgba(216,194,148,.9)'` | `accent: '#d8c294'` | 6 档派生透明变量不更新 |
| 14 | `particles: { preset: 'flower' }` | 白名单 7 个之一 | 静默退回 `motes` |
| 15 | `storymusic7.js` 里 `['./storymusic7.js']` | `['./music/storymusic7.js']` | 音效配置静默不生效 |
| 16 | 新故事没跑 `tools/scan.py` | 跑 scan.py，再到 `js/ng.manifest.js` 的 data 组登记 | 「记忆」面板不出现新牌 |
| 17 | 把英文直接写进 `storyN.js` 的 `meta` | 英文走 `tools/i18n/en/*.partN.js` 覆盖层 | 中文版被英文污染，切语言也回不去 |
| 18 | 译文分片比原文少一条 | 跑 `extract-zh.mjs` 对条数，补齐 | 生成器整篇拒绝，英文完全不出 |
| 19 | 新增故事没在 `build-stories.mjs` 的 `KEY` 登记 | 补一行映射 | 分片写好了也不生成 |
| 20 | `titleChars` 译文拆成 `'N','i','g'…` | 整词 + 空串 | 标题屏变成逐字母 |
| 21 | 手改 `js/i18n/en-US.stories.js` | 改分片后重跑生成器 | 下次生成被覆盖，白改 |

> **完整历史版本规范**（v1.9 单文件时代，字段口径以本文为准）见 `docs/story-spec.md`；
> 人类可读的参考手册见 `docs/story-spec-human-v4.0.md`（那份尚未同步到 v5.0，
> 遇到冲突一律以本文为准）。
