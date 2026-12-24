# 《夜莺》文字冒险引擎 · 增量设计 v1.8（design-v1.8）

| 项 | 内容 |
|---|---|
| 版本 | v1.8（增量设计；对应 `js/sfx.js` 1.8.0、`js/motion.js` 1.2.0、`stories.list.js` 清单版本 `1.8`） |
| 撰写 | 高见远（Gao）· 架构师 |
| 上游输入 | `docs/prd-v1.8.md`（许清楚 · 产品，588 行 / 88 条验收）+ 主理人齐活林（Qi）6 条**已批准裁决** |
| 服务对象 | 工程师寇豆码（施工图；行号锚点基于本轮实际读码快照，**以实际代码为准**） |
| Language | 简体中文 |
| 技术栈 | HTML + 内联 JS 引擎 + GSAP 3.13 / Swiper 11 / tsParticles 2.12 / TypeIt（全部本地 `js/vendor/`）；**无构建、无 npm、无新库**；`file://` 与 APK 离线可开 |
| 硬边界 | 只产出设计，不改代码；不破既有架构（四级音效优先级、单一帧源、`patchNode` 原地更新、`html.has-gsap` 契约、Swiper 轮盘、`SAVE_PREFIX` 语义）；不做存档导出导入 |

---

## 0. 总览

### 0.1 一句话

v1.8 = **把「内容可托管」做成真的**（清单 JS 为主 + 序号探测兜底 + 槽位 id 稳定化与一次性迁移），再把「可读懂 / 可守住」补齐：成就页重设计、七页统一视觉、背景六项增强、诊断中心、8 份音效 + 8 首原创 BGM、夜地图与阅读统计。

### 0.2 裁决落实对照（6 条必须逐条对齐）

| # | 裁决 | 设计落点 | 工单 |
|---|---|---|---|
| 1 | 加载机制 = **JS 清单为主**（`stories.list.js`，archive/memory 两组，每项 `name/file/path`），主文件先取清单再逐条加载；**序号探测降级为兜底**；两者都失败进诊断中心；`tools/scan.py` 一键生成 | §B2 全文（尤其 B2.2 降级链、B2.4 `strict` 规则）、T1 | T1 |
| 2 | **A 方案迁移**：`story1~5.js → memory/`、`stoy1~3.js → archive/`；注册 key / config / 预加载 / 清单同步改；**必须与槽位 id 稳定化同批**：id 改 basename 哈希 + `nightingale.migrate.v18`（旧→新映射，不删旧键） | §B2.6、§B2.7、T1 | T1 |
| 3 | 命名规则：目录内固定前缀 + 连续序号（`memory/storyN.js`、`archive/stoyN.js`），容忍 1 个断号 | §B2.4（M=2）、§B10.1 | T1 |
| 4 | **BGM 红线**：mp3 单声道 96kbps、≤700KB/首、8 首 ≤6MB；程序合成原创 ambient | §B7.1–B7.3、`tools/make_bgm.py` | T4 |
| 5 | 成就扩展：可选字段 `rarity/series/hidden/hint` + 状态键 `S.achievementAt`/`S.achievementNew`，只加不改 | §B3.1、§B3.2 | T2 |
| 6 | R7 取舍：**做 N1 + N2**；**不做存档导出导入**；N4 只做「朗读时静音打字音 + 语速」；N5 推迟 | §B8、T5（N4 见 §B8.3） | T5 |

### 0.3 改动地图（R → 落点 → 工单）

| 需求 | 关键落点 | 工单 | 优先级 |
|---|---|---|---|
| R1 目录扫描加载 | `stories.list.js`(新)、`tools/scan.py`(新)、`index.html` 加载层（L939–1110 / L1798–1862）、8 个故事文件第 1 行、`nightingale.config.js` L24–48、预加载区 L748–758 | T1 | **P0** |
| R2 成就页 | `achievementsHTML()` L4038、`css/panels.css`、`config.achievements` L382、`ensureState` L1271、`checkAchievements` L2100 | T2 | **P0** |
| R3 七页统一 | `cluesHTML` L3920 / `logHTML` L4012 / `memoriesHTML` L3961 / `nightsHTML` L4065 / `gameMenuHTML` L3732 / `savesHTML` L4241 / `settingsHTML` L4535 + `css/panels.css` + `css/saves.css` | T2 | P1 |
| R4 背景增强 | 星空 IIFE L5928–6095、`js/motion.js` §6（L606–989）、内联 CSS L42–62 | T3 | P1（B5 P0） |
| R5 诊断中心 | `reportHTML` L3570 一带重写 + 新面板 + `js/sfx.js` `diag()`、`docs/bug.js` | T4 | **P0** |
| R6 音效 + BGM | `music/storymusic1~5.js`、`music/storymusic_stoy1~3.js`(新)、`music/bgm/*.mp3`(新)、`tools/make_bgm.py`(新)、预加载 L742–746 | T4 | P1 |
| R7 N1 夜地图 | `nightsHTML` L4065 + 新面板 `mapHTML()`、SVG | T5 | P1 |
| R7 N2 阅读统计 | `freshState` L1886、`ensureState` L1271、`render` L3145、`go` L1998、新面板 `statsHTML()` | T5 | P1 |

### 0.4 交付物

| 文件 | 说明 |
|---|---|
| `docs/design-v1.8.md` | 本文档（唯一权威） |
| `docs/class-diagram-v1.8.mermaid` / `docs/sequence-diagram-v1.8.mermaid` | 从 §A3 / §A4 抽取。**v1.7 的 `class-diagram.mermaid` / `sequence-diagram.mermaid` 原样保留**（服务于 `design-v1.7.md` §A3/§A4 的历史追溯），v1.8 用带版本号的新文件名并列共存 |

---

# Part A · 系统设计

## A1. 实现方案

### A1.1 核心技术难点与对策

| # | 难点 | 读码结论（事实） | 对策 |
|---|---|---|---|
| 1 | **「自动扫描」在 `file://` 下不可能枚举目录** | 无 Directory API；`index.html:964` 的 `loadStoryScript()` 一律拼 `?t=`，`file://` 下带查询串的 `script.src` 在部分 WebView 直接 `onerror`（`docs/bug.js` 根因 1 已记同一现象） | 清单 JS（静态 `<script>` + 动态无 query 两种通道）+ 序号探测（无 query 优先，`file://` 只走无 query）+ 诊断中心兜底。见 §B2 |
| 2 | **文件一移目录，`id: 'story_' + hashString(file)` 全变 → 旧存档集体成孤儿** | `index.html:1077/1089` 用**含目录的路径**取哈希 | id 改 `hashString(basename)`；一次性映射迁移（独立键 `nightingale.migrate.v18`，不删旧键）。见 §B2.6 |
| 3 | **两份清单（`config.stories` / `config.storyFiles`）+ 注册表 + 静态预加载 + 探测，四方数据源要合并去重** | `discoverStories()` L1064 只吃 config 列表；`storyFromRegistry()` L955 只认 key 精确匹配 | 引入唯一解析入口 `resolveStorySlots()`：候选集 = 清单 ∪ config 补充 ∪ 探测 → 按 `normalizePath` 与 **slotId** 双重去重（目录版胜出）。见 §B2.2/§B2.7 |
| 4 | **「丢个文件、不改代码就出牌」与「manifest 为完整列表」互相矛盾** | PRD §2.3 要求清单存在即跳过探测；验收又要求新增 `story6.js` 刷新即出牌 | 清单声明 `strict`（默认 `false`）：非严格模式下探测**只补清单未覆盖的序号**（从 `maxDeclared+1` 续探，M=2）。既满足「零改码加文件」，又满足「manifest 只列 2 条就只出 2 张」。见 §B2.2 决策 D-1 |
| 5 | **成就信息过薄且会剧透** | `achievementsHTML()` L4049 现状：**未解锁时也渲染 `a.desc`**（一行 9 条平铺，无进度、无分类、无时间） | 5 层信息架构 + 卡片网格 + 详情浮层；**未解锁不输出 name/desc 文本节点**（防看源码剧透），人话解锁条件由 `unlock` 派生。见 §B3 |
| 6 | **七页样式分散在三份 CSS + 内联 `<style>`，无令牌层** | `css/panels.css` 168 行、`css/saves.css` 242 行、`css/title.css` 172 行、`index.html` 内联 L13–668 | **不新增 CSS 文件**（PRD R3 硬约束）：令牌与工具类追加在 `css/panels.css` 顶部（它最后加载，天然压住内联）。见 §B4 |
| 7 | **背景「一眼假」：单层均匀星点 + 无纹理雾 + 三色系糊在一起** | 星空 `index.html:5977-5987` 单层 `depth=random`，半径线性；雾是纯 radial-gradient（`L42-47`）；雾/极光/辉光颜色写死在主题里 | B1 三层视差 + B1b 幂律；B4 雾噪点；B3 主题派生色；B5 暗角升级；B6 2s 转场。**全部落在同一 Canvas + 同一 `gsap.ticker`**，零新增 rAF。见 §B5 |
| 8 | **诊断不可读**：`reportHTML()` L3570 压 6 行文本 + 一大段 `<pre>` | 现状只有「原因 6 条 + 明细 pre」，无分级、无自检项、无复制 | 结构化诊断中心（3 级 × 8 项 × 人话原因 + 折叠细节 + 一键复制 + 原地重跑）。见 §B6 |
| 9 | **BGM 从未响过**：`music/bgm/` 空，3 份配置引用 `1.wav/2.wav`，2 份被注释 | `js/sfx.js:780-838` `bgmItem/startBgm` 只认 `url/volume/loop/fade`（**无 rate**）；`absUrl()` 以 `S.dir`（`./music/`）为基 | 8 首程序合成 mp3（48s 级）+ 5 份配置 `.wav→.mp3` + 4/5 号解除注释 + `storymusic3` 改独立曲；结局变体零新增文件（同 url 换 volume/fade/loop）。见 §B7 |
| 10 | **8 份音效「各有各的声音」但不能改引擎** | `mergeStoryEvent()`（`js/sfx.js:622`）已支持每事件 `tone/gain/rate/throttle/delay/url`；`playTone(name, gain, rate)`（L473）已支持 rate（0.4–2.5，同时缩放 f/f2 与 dur） | **配置即数据**：8 份 `music/*.js` 纯数据改造，`js/sfx.js` 只需增 `diag()` / `probeBgm()` / BGM `lastError` 记录，不动播放链路。见 §B7.1 |
| 11 | **夜地图缺「边」的显式记录** | `ns.visited` 有节点计数（`freshNight` L1922）；边完全可由 `night.nodes[].choices[].to` **静态推导**，无需补数据 | 纯 SVG + BFS 分层布局，只读渲染；只有「当前节点」一个 GSAP 目标。见 §B8.1 |
| 12 | **阅读统计不能污染存档语义** | `S` 已有 `_log`（120 条上限）、`_memoryAt`、`_lastSave`；`ensureState()` 是唯一补齐入口 | 新增 `S.stats`（只加字段，`ensureState` 兜底），采集点 3 处，聚合口径写死。见 §B8.2 |

### A1.2 选型（全部沿用，零新增）

| 层 | 选型 | 理由 |
|---|---|---|
| 动效 | GSAP 3.13 + CustomEase（`js/vendor/`） | 可中断时间线、`clearProps` 归还、`gsap.ticker` 全站唯一帧源；v1.8 新动效全部走既有曲线 `ngSoft/ngRise/ngMuse` |
| 清单加载 | 原生 `<script>` + `Promise` | `file://` 下唯一可靠通道（fetch 被 CORS 挡、目录枚举不存在）；无需引入加载库 |
| 图（夜地图） | **手写 SVG**（`viewBox` 自适应） | 节点 ≤120，无需图库；Canvas 反而要自己处理点击命中与缩放。零依赖是硬约束 |
| 环形进度（成就） | SVG `stroke-dasharray` | 一个属性搞定，可被 GSAP 逐帧插值；不引图表库 |
| BGM 生成 | **离线** Python（numpy + scipy）+ ffmpeg/libmp3lame | 沙箱已验证可用；产物入库 → 运行时零依赖、零版权风险 |
| 音频播放 | 既有 `new Audio()`（`js/sfx.js:802`） | 不用 `fetch`+`decodeAudioData`：`file://` 下 fetch 必挂（与 `docs/bug.js` 根因 1 同源） |
| 构建 | **无** | 硬约束 |

**架构模式**：仍是三层——`index.html`（何时动 / 何时响 / 何时加载）→ `js/motion.js`（怎么动）、`js/sfx.js`（怎么响）、`js/saves.js`（轮盘）、**新增 `stories.list.js`（纯数据）**。v1.8 不引入新分层、不引入事件总线。

---

## A2. 文件清单（v1.8 全量涉及）

| 文件 | 动作 | 工单 |
|---|---|---|
| `stories.list.js` | **新增**（清单数据，唯一内容源） | T1 |
| `tools/scan.py` | **新增**（扫描目录 → 生成/校验清单） | T1 |
| `tools/make_bgm.py` / `tools/encode_bgm.sh` | **新增**（BGM 合成与编码，离线工具，不进 APK） | T4 |
| `memory/story1~5.js` | **移动 + 改第 1 行注册 key**（只改这一行） | T1 |
| `archive/stoy1~3.js` | **移动 + 改第 1 行注册 key** | T1 |
| `index.html` | 改（加载层 / 迁移 / 成就页 / 七页 / 诊断中心 / 星空 / 新面板 / 事件分发 / 预加载区） | T1–T5 |
| `nightingale.config.js` | 改（`stories`/`storyFiles` 路径 + 注释；成就 4 个可选字段示例；`background.fireflies` 说明注释） | T1/T2 |
| `js/sfx.js` | 改（`version`→1.8.0、`diag()`、`probeBgm()`、BGM `lastError`） | T4 |
| `js/motion.js` | 改（`version`→1.2.0、B1–B6 接口、`pointer()`、`crossFadeFog()`、`sceneShift()`、`achFlip()`、`ringFill()`、`popIn/popOut`、`mapPulse()`） | T3 |
| `js/saves.js` | 改（`cardHTML` 支持失败占位牌；`fireSwitch` 支持 `onIssue`） | T2 |
| `css/panels.css` | 改（**顶部**追加令牌 + 工具类；成就页 / 诊断 / 地图 / 统计 / 七页统一块） | T2/T3 |
| `css/saves.css` | 改（`.save-card.is-broken`、`.save-broken__hint`） | T2 |
| `css/title.css` | 改（dock 三项换行与最小宽度） | T2 |
| `music/storymusic1~5.js` | 改（音色/参数微调、补 5 事件、`.wav→.mp3`、4/5 号解除注释、3 号改独立曲） | T4 |
| `music/storymusic_stoy1~3.js` | **新增**（3 份故事音效） | T4 |
| `music/bgm/1~5.mp3`、`stoy1~3.mp3` | **新增**（8 首，入库） | T4 |
| `music/README.md` | 改（8 份对照表、BGM 规格与红线、回退规则） | T4 |
| `docs/story-spec.md` | 改（§0.5 目录布局与自动扫描、§7 成就扩展、§20 音效 8 份、**新增 §21 诊断与自检**） | T1/T2/T4 |
| `docs/motion-spec.md` | 改（v1.2：B1–B6 参数表、§7 性能契约增补、§8 降级表、§9 新 API） | T3 |
| `docs/bug.js` | 改（追加 BUG-LOAD-02 / BUG-BGM-01 / BUG-DIAG-01 / BUG-ACH-01） | T4/T5 |
| `docs/design-v1.8.md`（本文）/ `docs/class-diagram-v1.8.mermaid` / `docs/sequence-diagram-v1.8.mermaid` | **新增**（v1.7 的两份 `.mermaid` 保留不动） | — |

---

## A3. 数据结构与接口（classDiagram）

```mermaid
classDiagram
    class StoryList {
        +string version = "1.8"
        +string generatedAt
        +string generator
        +boolean strict
        +object groups
        +object dirs
    }
    class ListDir {
        +string prefix
        +ListEntry[] files
    }
    class ListEntry {
        +string name
        +string file
        +string path
        +number order
        +string group
        +string theme
        +string bgm
    }
    class StorySlot {
        +string id
        +string name
        +string desc
        +string storyFile
        +string group
        +number order
        +string source
        +string status
        +string issueCode
    }
    class ListLoader {
        +boolean ok
        +object raw
        +loadStatic()
        +loadDynamic()
        +normalize()
        +itemsOf(group)
    }
    class SlotResolver {
        +StorySlot[] memory
        +StorySlot[] story
        +ListIssue[] issues
        +resolve()
        +probeDir(dirCfg)
        +probeOne(dirCfg, n)
        +loadPool(paths, limit)
        +dedupe(slots)
    }
    class SlotMigrator {
        +string key = "nightingale.migrate.v18"
        +migrate(slots)
        +legacyIdsOf(slot)
        +remapCurrentSlot(map)
    }
    class ListIssue {
        +string code
        +string level
        +string group
        +string path
        +string title
        +string reason
        +string fix
        +object detail
    }
    class AchView {
        +string filter
        +string sort
        +string openId
        +apply()
        +achViewOf(a)
        +achHow(a)
    }
    class DiagCenter {
        +object last
        +object checks
        +run()
        +render()
        +copyOne(id)
        +copyAll()
        +levelOf(issues)
    }
    class DiagCheck {
        +string id
        +string name
        +run(env) DiagItem
    }
    class NGSfx {
        +string version = "1.8.0"
        +diag()
        +probeBgm(urls)
        +info()
        +load(storyFile)
        +bgm(scene)
        +musicFileOf(storyFile)
    }
    class NGMotion {
        +string version = "1.2.0"
        +pointer()
        +crossFadeFog(layers, animate)
        +sceneShift(opts)
        +achFlip(card, done)
        +ringFill(el, pct)
        +popIn(el, done)
        +popOut(el, done)
        +mapPulse(el)
        +setBackground(bg, opts)
    }
    class NightGraph {
        +object cols
        +object edges
        +build(night, ns)
        +svg()
    }
    class ReadingStats {
        +object stats
        +tick(kind, n)
        +timeTick()
        +aggregate(scope)
    }
    class EngineInline {
        +resolveStorySlots()
        +boot()
        +achievementsHTML()
        +diagHTML()
        +mapHTML()
        +statsHTML()
        +PANEL_BUILDERS
        +onAct()
    }

    StoryList --> ListDir
    ListDir --> ListEntry
    ListLoader ..> StoryList : normalize/itemsOf
    SlotResolver --> ListLoader : 读清单
    SlotResolver --> StorySlot : 产出
    SlotResolver --> ListIssue : 产出
    SlotMigrator --> StorySlot : 迁移 id
    EngineInline --> SlotResolver : boot 调用
    EngineInline --> SlotMigrator : boot 调用
    EngineInline --> NGSfx : sfx() 门面
    EngineInline --> NGMotion : MO.* 门面
    EngineInline --> AchView : 筛选/排序
    EngineInline --> DiagCenter : 三个入口
    DiagCenter --> DiagCheck : 8 项
    DiagCenter ..> NGSfx : diag()/probeBgm()
    EngineInline --> NightGraph
    EngineInline --> ReadingStats
```

### A3.1 关键 schema（JSON，逐字可抄）

**`stories.list.js`**（§B2.1 有完整说明）

```js
window.NIGHTINGALE_LIST = {
  version: '1.8',
  generatedAt: '2026-01-01T00:00:00+08:00',
  generator: 'tools/scan.py',
  strict: false,
  groups: {
    memory: {
      prefix: 'story',
      files: [
        { name: '抑郁生活的一天', file: 'story1.js', path: './memory/story1.js', order: 1, bgm: '1' },
        { name: '上学的一天',     file: 'story2.js', path: './memory/story2.js', order: 2, bgm: '2' }
      ]
    },
    archive: {
      prefix: 'stoy',
      files: [
        { name: '睡眠药店', file: 'stoy1.js', path: './archive/stoy1.js', order: 1, bgm: 'stoy1' }
      ]
    }
  }
};
```

**`S.stats`**（阅读统计，只加字段）

```js
{
  firstAt: 1767200000000,
  lastAt:  1767286400000,
  ms:      3720000,          // 前台阅读毫秒
  chars:   48210,            // 累计渲染字符数
  nodes:   612,              // 进入节点次数
  choices: 74,               // 做出选择次数
  byHour:  { '0':120000, '23':540000, ... },   // 24 格，毫秒
  byNight: { night7: { ms:1200000, nodes:210 }, ... },
  byDay:   { '2026-01-01': { ms: 900000, chars: 12000 }, ... }   // ≤400 天
}
```

**`ListIssue`**（清单/加载问题，进诊断中心）

```js
{ code:'STORY_KEY_MISMATCH', level:'block', group:'archive',
  path:'./archive/stoy2.js', title:'《暗夜行》没加载出来',
  reason:'第 1 行注册名写成了 ./story2.js，与实际路径不一致',
  fix:"把 archive/stoy2.js 第 1 行改成 ['./archive/stoy2.js']",
  detail:{ expect:'./archive/stoy2.js', got:'./story2.js', at:1767286400000 } }
```

---

## A4. 程序调用流程

### A4.1 启动：清单加载 → 逐条加载 → 迁移 → 进游戏

```mermaid
sequenceDiagram
    actor U as 玩家
    participant H as index.html boot()
    participant L as ListLoader
    participant R as SlotResolver
    participant M as SlotMigrator
    participant SFX as NGSfx
    participant DIAG as DiagCenter

    U->>H: 打开 index.html
    H->>H: 静态 <script> 已注入 nightingale.config.js + 8 个故事 + stories.list.js
    H->>L: loadManifest()（注册表命中则 0 成本）
    alt 清单缺失（file:// 动态再试一次无 query）
        L-->>H: null + issues.push(LIST_ABSENT, info)
    end
    H->>R: resolveStorySlots()
    R->>R: 候选集 = 清单条目 ∪ config 补充
    R->>R: loadPool(paths, 并发 4)，逐条 loadStoryScript(file,{noQuery:true})
    alt 条目 404 / 注册 key 不匹配
        R->>R: probeOne(dir, n) 补探该序号
        R->>R: issues.push(STORY_MISSING | STORY_KEY_MISMATCH, warn/block)
    end
    alt 该组候选集为空
        R->>R: probeDir(dir)（M=2 断号容忍，总预算 3000ms）
    end
    R->>R: dedupe()（normalizePath + slotId 双键；目录版胜出）
    R-->>H: { memory[], story[], issues[] }
    H->>M: migrateSlotIds(allSlots)
    M->>M: 扫 localStorage 全部 nightingale.save.*
    M->>M: 旧键 → 新键（备份 *.migrated.v17，不删旧键）
    M-->>H: { ok, mapped, orphans, failed }
    H->>H: currentSlotId 依据新 id 重新解析（CURRENT_SLOT_KEY 重写）
    H->>SFX: load(storyFile)（musicFileOf 按 basename 映射）
    H->>H: switchSlot(currentSlotId, {silent:true})
    H->>DIAG: run()（阻断级才弹进入前报告）
    H->>U: 标题屏（loading 淡出）
```

### A4.2 成就解锁 → 成就页呈现

```mermaid
sequenceDiagram
    actor U as 玩家
    participant G as go()
    participant C as checkAchievements()
    participant S as S（存档）
    participant P as achievementsHTML()
    participant MO as NGMotion

    U->>G: 点选项 / 到达结局
    G->>C: checkAchievements()
    C->>S: S.achievements.push(id)
    C->>S: S.achievementAt[id] = Date.now()
    C->>S: S.achievementNew.push(id)
    C->>U: showToast('成就解锁 · …') + sfx('achievement')（各恰好一次）
    U->>P: 打开成就页（togglePanel）
    P->>P: 读 ACH_VIEW（filter/sort）+ 派生 rarity/series
    P->>P: 计算 newIds（S.achievementNew 快照）
    P-->>U: L1 环 / L2 筛选 / L3 时间线 / L4 分组 / L5 网格
    P->>MO: ringFill(环, pct)
    P->>MO: achFlip(卡片)（新解锁卡，600ms）
    P->>S: 800ms 后 S.achievementNew = []（角标只亮一次）
    U->>P: 点 Chip「未解锁」
    P->>P: applyAchView()：只切 class/hidden，不重建 DOM、保滚动
```

### A4.3 诊断中心：重跑 + 复制

```mermaid
sequenceDiagram
    actor U as 玩家
    participant P as diagHTML()
    participant D as DiagCenter
    participant S as NGSfx
    participant M as NGMotion
    participant T as NGTrace(可选)

    U->>P: 设置 › 系统 › 诊断中心（或报告底部「查看全部自检项」）
    P->>D: run()
    D->>D: 8 项自检（全部不依赖 debug.js）
    D->>S: diag() / probeBgm(urls)（仅素材项）
    D->>M: version / gsap / reduce
    D->>T: digest()（可选；缺席跳过）
    D-->>P: { at, overall, checks[8], issues[] }
    P-->>U: 总状态灯 + 8 行结论 + 问题列表（失败默认展开）+ 折叠细节
    U->>P: 点「重新自检」
    P->>D: run()
    D-->>P: 新结果（原地替换列表节点，≤800ms，不刷新页面）
    U->>P: 点「复制全部」
    P->>P: 纯文本模板（§B6.4）
    alt navigator.clipboard 不可用
        P-->>U: 只读 textarea（自动全选）+「长按复制」
    end
```

### A4.4 BGM 起播与缺失回退

```mermaid
sequenceDiagram
    participant E as render()
    participant F as storyBgm(scene)
    participant S as NGSfx.bgm()
    participant A as Audio 元素
    participant D as DiagCenter

    E->>F: view==='game' → storyBgm('game')
    F->>S: NGSfx.bgm('game')
    S->>S: bgmItem('game') → { url, volume, loop, fade }
    alt 未解锁（移动端首手势前）
        S->>S: BGM.pending = 'game'
    else 已解锁
        S->>A: new Audio(url); loop; play(); fadeTo(target, fade)
        alt 文件 404 / 解码失败
            A-->>S: el.error.code = 4
            S->>S: BGM.lastError = { url, code, at }
            Note over S: 该场景静音，不借用其他场景曲
            D->>S: 诊断第 5 项读 lastError/probeBgm → 🟡 指名文件与故事
        end
    end
    E->>F: 进入结局 → storyBgm('ending')
    F->>S: NGSfx.bgm('ending')（同 url / 更高 volume / 更长 fade / loop:false）
    S->>A: stopBgm() 再起（不叠加两首）
```

---

## A5. 暂无法单方面决定的事项

见 **§B11 待明确事项**（3 条：BGM 循环接缝判据、主故事不入清单、`file://` 下素材探测方式）。

---

# Part B · 详细设计（施工图）

## B1. 文件级改动清单（逐文件 · 行级锚点）

> 行号为**本轮实际读码**快照（`index.html` 6110 行 / `js/sfx.js` 1102 行 / `js/motion.js` 1256 行 / `js/saves.js` 387 行 / `css/panels.css` 168 行）。工程师以实际代码为准，「约」表示可能 ±20 行偏移。

### B1.1 `index.html`（6110 行）

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L42–62 背景层 CSS | `.fog::after` 加噪点纹理（B4）；`.vignette` 升级为「顶部微光 + 四角压暗」双渐变（B5） | T3 |
| 2 | L676–685 背景层 DOM | **不动**（`#fogLayer2` 由 `js/motion.js` 按需动态创建，避免改 DOM 骨架） | T3 |
| 3 | L735–746 音效配置预加载 | storymusic1–5 后**补 3 行** `storymusic_stoy1~3.js`；注释改「8 份」 | T4 |
| 4 | L748–758 故事预加载 | 5 行改 `./memory/storyN.js`、3 行改 `./archive/stoyN.js`；**上方新增一行** `<script src="./stories.list.js" data-optional="1"></script>`（`data-optional` 防 debug.js 把缺失清单当资源错误上报） | T1 |
| 5 | L772–802 常量区 | 新增 `LIST_FILE`、`LIST_REG`、`SCAN_DIRS`、`SCAN_LIMIT`、`LIST_ISSUES`、`MIGRATE_KEY`、`DIAG_STATE`、`ACH_VIEW`、`MAP_VIEW`（详见各节） | T1/T2/T5 |
| 6 | L794 `noteEntryIssue(reason, detail)` | 扩展为 `noteEntryIssue(reason, detail, opts)`：`opts.code/level/hint` 可选；内部同时写入 `DIAG_STATE.issues`（旧调用零改动） | T4 |
| 7 | L939–945 `hashString` 之后 | 新增 `basenameOf(p)` / `slotIdOf(file)`（§B2.6） | T1 |
| 8 | L955–961 `storyFromRegistry` | 不变（清单/探测都复用它） | — |
| 9 | L964–1017 `loadStoryScript(file)` | 签名改 `loadStoryScript(file, opts)`；`opts.noQuery` → **不拼 `?t=`**；`opts.timeout`（默认 4000）；`opts.optional` → 给 `<script>` 打 `data-optional="1"`；`onerror` 返回 `{ok:false, reason:'onerror'}` 语义由调用方判定 | T1 |
| 10 | L1019–1059 `fetchStoryConfig(file)` | 签名改 `(file, opts)`；`opts.noQuery` 时**先试无 query 的 `<script>`**，`file:` 协议下跳过 fetch 分支 | T1 |
| 11 | L1064–1110 `discoverStories(fileList)` | **保留但降级**为「按给定路径列表加载」的内部工具（`resolveStorySlots` 复用其循环体）；`id` 生成改 `slotIdOf(file)`；`label` 判定保留 | T1 |
| 12 | L1077 / L1089 `id: 'story_' + hashString(file)` | 两处都改 `slotIdOf(file)`（**槽位 id 稳定化**） | T1 |
| 13 | L1110 之后 | 新增 **§加载器**：`loadManifest / normalizeManifest / itemsOf / probeDir / probeOne / loadPool / resolveStorySlots / recSlotIssues`（§B2） | T1 |
| 14 | L1115 之后（存档读写旁） | 新增 `migrateSlotIds / legacyIdsOf / remapCurrentSlot`（§B2.6） | T1 |
| 15 | L1176 `slotSave/slotLoad` 区 | 不变（`SAVE_PREFIX` 语义不动） | — |
| 16 | L1186–1268 `switchSlot` | 目标故事缺失时：`noteEntryIssue(..., {code:'STORY_UNLOADABLE', level:'block'})` 并**不改当前档**（现状已是 return，仅补结构化上报） | T1 |
| 17 | L1271–1400 `ensureState` | 末尾补齐：`achievementAt`（对象）、`achievementNew`（数组，过滤掉未解锁 id）、`stats`（§B8.2），均为「缺了就补」，旧存档零影响 | T2/T5 |
| 18 | L1798–1862 `boot` | 三段式：① `loadManifest()`（静态已注入则直接读注册表）② `resolveStorySlots()` 逐条加载（loading 文案带进度 `3/8`）③ 迁移 ④ 兜底：`SAVE_SLOTS` 仍为空 → 旧布局根目录直探 → 仍为空才走原「没有可用的故事」错误页 | T1 |
| 19 | L1886–1919 `freshState` | 新增 `achievementAt: {}`、`achievementNew: []`、`stats: freshStats()` | T2/T5 |
| 20 | L1998–2079 `go()` | ① `statsTick('choice')`；② 结局/新夜分支触发 B6 转场 `MO.sceneShift(...)`；③ 其余不动（`sfx('save')` 已在 L2064） | T3/T5 |
| 21 | L2100–2126 `checkAchievements` | 解锁时追加 `S.achievementAt[a.id] = Date.now()`、`S.achievementNew.push(a.id)`；`showToast` / `sfx` 次数不变 | T2 |
| 22 | L3145–3260 `render()` | ① `statTick('node', 字数)`（game 分支）；② `MO.setScene({tint, decor, shift})` 传 `shift`；③ 面板注册新增 `map/stats/diag` | T3/T5 |
| 23 | L3160–3177 / L3234–3241 面板插入 | 增加 `if (panel === 'map') …`、`'stats'`、`'diag'` 三行（两处分支） | T5/T4 |
| 24 | L3337–3402 `titleHTML` dock | 新增一枚 `<button class="dock-btn" data-act="stats">${ICON('book')}手 记</button>`（放在「回忆」之后） | T5 |
| 25 | L3483–3641 报告层 | `reportHTML()` **重写**为「总状态 + 前 3 条人话 + 查看全部自检项 + 已知晓」；`showEntryReportPanel` 增「跳诊断」路径；新增 `diagHTML/runDiagnostics/renderDiagList/copyDiagOne/copyDiagAll`（§B6） | T4 |
| 26 | L3732–3795 `gameMenuHTML` | 收集组磁贴文案统一（§B4.3）；**不加**地图入口（入口在夜面板） | T2 |
| 27 | L3920–3959 `cluesHTML` | 加「所属夜」meta 行；长文 `max-height` + 展开；空态改 `.ng-empty`（两行：为什么空 + 怎么做） | T2 |
| 28 | L3961–4007 `memoriesHTML` | 未获得条目改「卡片背面」（与塔罗牌同族）；进度走 `.panel-progress` | T2 |
| 29 | L4012–4036 `logHTML` | 加 1px 竖线时间轴；当前节点高亮 `--gold`；空态改 `.ng-empty` | T2 |
| 30 | L4038–4063 `achievementsHTML` | **整函数重写**（§B3） | T2 |
| 31 | L4065–4089 `nightsHTML` | 已解锁加「进入」箭头；未解锁加锁形剪影；**面板头右侧新增** `<button class="icon-btn" data-act="map">走 过 的 路</button>` | T2/T5 |
| 32 | L4092–4240 `archiveCards/storyCards` | ① 为 `status !== 'ok'` 的槽位生成**灰色失败占位牌**（`kind:'slot'` + `broken:true` + `issueCode`）；② 卡片新增 `broken/issue` 两个字段（其余字段不变） | T2 |
| 33 | L4241–4279 `savesHTML` | 空态文案改成「把文件放进 `memory/` 或 `archive/` 即可 · 或运行 `python3 tools/scan.py`」；footer 补一句「灰色牌 = 该文件没加载成功」 | T2 |
| 34 | L4535–4930 `settingsHTML` | `sysInner` 里「检 测 报 告」行**下方**新增一行「诊 断 中 心」（`data-act="diag"`，含状态灯摘要 `<b data-diag-state>`）；其余结构不动 | T4 |
| 35 | L5025–5029 `PANEL_BUILDERS` | 增 `diag: diagHTML, map: mapHTML, stats: statsHTML` | T4/T5 |
| 36 | L5094–5125 `mountSaveWheel` | options 增 `onIssue: code => openDiag(code)`；`onSwitch/onPass/isCurrent` 不动 | T2 |
| 37 | L5233–5345 `onAct` 分发 | `quietActs` 增 `diag/map/stats/ach-open/ach-close/ach-filter/ach-sort/diag-copy-*/diag-rerun/diag-more/map-back`；新增 case 组（§B3.3 / §B6.5 / §B8.1） | T2/T4/T5 |
| 38 | L5561–5654 `document input` 监听 | 末尾追加「朗读时静音打字音」短路所需的状态同步（N4 另一半见 §B8.3） | T5 |
| 39 | L5928–6095 星空 IIFE | 三层结构 + 幂律半径/亮度 + 萤火数组 + 指针视差 + `sceneDim` 因子（§B5） | T3 |
| 40 | L6097–6103 `applyTheme` 包装 | 保留 `rebuildStars()`；追加「主题色 → 萤火颜色 / 派生背景色」刷新 | T3 |

### B1.2 `js/motion.js`（1256 行）

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L2 头注 / L50 `API.version` | `1.1.0` → `1.2.0`；头注补 v1.8 变更（B1–B6 / 6 个新 API） | T3 |
| 2 | L615–625 `layerOpacity` | 不变（复用为交叉淡入的原子操作） | — |
| 3 | L628–657 `bgFog` | ① `c.derived`（外部派生色）优先；② 渐变变化且 `animate` → 走 `crossFadeFog()`（双雾层交叉淡入，1.2s）；③ 噪点层反向位移 tween（`::after` 由 CSS 承担，motion 只给它 `--noise-shift` 变量做 240s yoyo） | T3 |
| 4 | L660–692 `bgAurora` | 主题色变化时走 `filter: hue-rotate() saturate()` 2s 过渡再落新渐变（避免双 blur 层同时合成） | T3 |
| 5 | L696–733 `bgGlow` | 派生色落地（`c.color` 缺省时用 `c.derivedColor`） | T3 |
| 6 | L750–793 `PARTICLE_PRESETS` | **不动**（`fireflies` 仍供主题直接声明；B2 走 Canvas，见 §B5.4） | — |
| 7 | L917–957 `bgParallax` | 分层系数（fog .35 / aurora .5 / glow .6 / fx .8）；新增归一化指针缓存 `pt = {x,y}`；`parallaxOff` 清零 | T3 |
| 8 | L960–989 `applyBackground` | 接受 `opts.theme`（派生色来源）；`bgFog/bgAurora/bgGlow` 传 `derived` | T3 |
| 9 | L989 之后 | **新增 §10 · v1.8 接口**：`API.pointer()`、`API.crossFadeFog()`、`API.sceneShift()`、`API.achFlip()`、`API.ringFill()`、`API.popIn/popOut()`、`API.mapPulse()`（§B5.3/§B3.4） | T3 |
| 10 | L1107–1140 `foldSection/foldReset` | 不变（v1.7 机制沿用） | — |

### B1.3 `js/sfx.js`（1102 行）

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L1–58 头注 | `v1.7` → `v1.8`；补「BGM 8 首 mp3」「diag()/probeBgm()」「lastError」三条 | T4 |
| 2 | L724 `const BGM = {...}` | 增 `lastError:null` | T4 |
| 3 | L801–823 `startBgm` | ① `el.addEventListener('error', …)` 记录 `BGM.lastError = { url, code, at }`；② `play()` 的 reject 也记一条（解锁/编码问题可区分） | T4 |
| 4 | L987–1005 `info()` | 增 `bgmVolume / effectiveGain`（既有字段全部保留，供设置面板与诊断共用） | T4 |
| 5 | L1005 之后 | **新增** `diag()`（§B6.2 第 4 项数据源）与 `probeBgm(urls)`（第 5 项；带 session 级缓存，单 url 1500ms 超时） | T4 |
| 6 | L1079–1102 `window.NGSfx` | 导出 `diag` / `probeBgm`；`version` → `'1.8.0'` | T4 |
| 7 | L175–300 `TONES` / L430 `DEFAULT_EVENTS` | **零改动**（8 份配置只用既有 61 音色；`rate/delay/gain/throttle` 已在 `mergeStoryEvent` 支持，**不要新增字段**） | — |

### B1.4 `js/saves.js`（387 行）

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L12–18 头注 options | 增 `onIssue(issueCode)` 说明 | T2 |
| 2 | L52–94 `cardHTML` | `c.broken` → 追加 `is-broken` class + `data-issue="1"` + 卡面「未 加 载 · 点 此 看 原 因」一行（`c.brokenReason`） | T2 |
| 3 | L192–206 `fireSwitch` | `kind==='slot'` 且 `card.dataset.issue` → 调 `opts.onIssue(card.dataset.issue)`，**不**走 onSwitch（不切档） | T2 |
| 4 | 其余（L235–354 `mount`） | **零改动**（轮盘参数、creativeEffect、键盘、pointerdown 兜底全部保持 v1.7 状态） | — |

### B1.5 `nightingale.config.js`（1323 行）

| # | 位置 | 改动 | 工单 |
|---|---|---|---|
| 1 | L24–31 `stories` | 改为 `['./nightingale.config.js','./memory/story1.js' … './memory/story5.js']`；注释改「**目录扫描已自动发现以下文件；此处只用于补充目录之外的位置**」 | T1 |
| 2 | L44–48 `storyFiles` | 改为 `['./archive/stoy1.js','./archive/stoy2.js','./archive/stoy3.js']`；注释同步 | T1 |
| 3 | L60–70 `archives` | 注释里的示例路径改 `./memory/story3.js`（仅注释） | T1 |
| 4 | L382–412 `achievements` | **只加字段不改 id**：给 3 条加示例（1 条 `rarity:'legend' + series:'结局'`、1 条 `hidden:true + hint:'在某个电话亭前站很久'`、1 条保持不变），用于验收 §B3 | T2 |
| 5 | L101–131 `themes.night.background` | 追加**注释**（`// fireflies: { enabled:true, count:6 },`），**默认不开**，避免改既有观感 | T3 |
| 6 | 其余（nights / clues / memories / settings） | **零改动**（R8：不新增剧情内容） | — |

### B1.6 `css/*.css`

| 文件 | 位置 | 改动 | 工单 |
|---|---|---|---|
| `css/panels.css` | **文件顶部**（L1 之前） | 新增「v1.8 设计令牌 + 工具类」块（§B4.1）：`--sp-*`、`--ng-card-*`、`--ng-focus-*`、`.ng-card`、`.ng-empty`、`.ng-scroll`、`.ng-divider`、`.ng-meta`、`.ng-focus` | T2 |
| `css/panels.css` | 文件末尾 | 追加：成就页（`.ach-*`）、诊断中心（`.diag-*`）、夜地图（`.map-*`）、统计（`.stat-*`）、七页统一覆盖（§B4.2）、reduced-motion 块（§B4.4） | T2/T3/T5 |
| `css/saves.css` | 末尾 | `.save-card.is-broken{…}` + `.save-card__broken{…}`（灰、虚线、`cursor:pointer`） | T2 |
| `css/title.css` | L1 之后（dock 段） | `.title-dock{flex-wrap:wrap;row-gap:10px}`；`.dock-btn{min-width:calc(50% - 6px)}`（新增第 7 枚按钮后不挤） | T2 |

### B1.7 8 个故事/记忆文件

| 文件 | 改动 | 工单 |
|---|---|---|
| `memory/story1~5.js` | **物理移动** + 第 1 行注册 key 改 `['./memory/storyN.js']`；文件其余内容**一个字节都不动** | T1 |
| `archive/stoy1~3.js` | **物理移动** + 第 1 行改 `['./archive/stoyN.js']`；其余不动 | T1 |

### B1.8 `music/*`

| 文件 | 改动 | 工单 |
|---|---|---|
| `music/storymusic1.js` | 事件表微调（去奖励感铃音，§B7.1-1）+ `bgm.game.url` `bgm/1.wav`→`bgm/1.mp3` + **新增 `bgm.ending`** | T4 |
| `music/storymusic2.js` | 补 `toggle/tab/slider/wheel/save` 5 事件 + `.wav→.mp3` + ending 音量 | T4 |
| `music/storymusic3.js` | `bgm/1.wav` → **`bgm/3.mp3`**（独立曲）+ 补 5 事件 | T4 |
| `music/storymusic4.js` | **解除 `bgm` 注释** 并改 `.mp3` + 补 5 事件 | T4 |
| `music/storymusic5.js` | **解除 `bgm` 注释** 并改 `.mp3` + 补 5 事件 | T4 |
| `music/storymusic_stoy1~3.js` | **新建**（3 份，格式同 storymusic1） | T4 |
| `music/storymusic_main.js` | **新建**（BUG-BGM-01 修复：主故事三场景无 BGM 的缺证；含 `bgm.title`，框架故事封面雨声） | T6-FIX-02 |
| `music/bgm/1~5.mp3`、`stoy1~3.mp3` | **新增**（8 首，§B7.2 参数） | T4 |
| `music/bgm/main.mp3` | **新增**（第 9 首，§B7.2 参数；`make_bgm.py` TRACKS 增补 `main`，CLI 不变） | T6-FIX-02 |

---

## B2. 清单加载器设计（R1 核心）

### B2.1 `stories.list.js` —— schema 与示例

**文件位置**：**根目录**（`./stories.list.js`）。理由：`index.html` 静态引用写死相对路径，放根目录和其它入口同层，`file://` / APK assets 都不需要额外配置。

**完整 schema**

| 字段 | 类型 | 必需 | 缺省 | 说明 |
|---|---|---|---|---|
| `version` | string | ✅ | — | 清单版本，引擎只做**提示**不做硬校验（不等于 `'1.8'` 时诊断记 `info`） |
| `generatedAt` | string(ISO) | 否 | `''` | `scan.py` 自动写；诊断中心显示 |
| `generator` | string | 否 | `'manual'` | `tools/scan.py` 或 `manual` |
| `strict` | boolean | 否 | `false` | `true` = 清单即完整列表（跳过探测）；`false` = 探测只补「清单未覆盖的序号」（§B2.2 D-1） |
| `groups` | object | ✅ | — | `{ memory: ListDir, archive: ListDir }`；**键名固定**这两组 |
| `groups.<g>.prefix` | string | 否 | `memory→'story'`、`archive→'stoy'` | 与 `SCAN_DIRS` 冲突时以 `SCAN_DIRS` 为准，并记 `warn` |
| `groups.<g>.files` | ListEntry[] | ✅ | `[]` | 顺序即 `order` 的兜底 |
| `entry.name` | string | ✅ | — | 卡片标题（`scan.py` 从故事文件 `meta.title` 抓取，失败则用文件名去扩展名） |
| `entry.file` | string | ✅ | — | 纯文件名（含 `.js`），用于**槽位 id** 与音效映射（`musicFileOf`） |
| `entry.path` | string | ✅ | — | 加载路径，必须 `./` 开头且与 `file` 同基名（校验规则见下） |
| `entry.order` | number | 否 | 数组下标+1 | 稳定排序用；**不参与探测** |
| `entry.theme` | string | 否 | `''` | 预留：进故事前预设主题（本轮**不消费**，仅透传诊断展示） |
| `entry.bgm` | string | 否 | `''` | 预留：期望的 BGM 文件名（诊断第 5 项对照用，本轮不覆盖配置） |
| `dirs`（可选别名） | object | 否 | — | 兼容手写 `dirs:{memory:{...}}` 老写法：`normalizeManifest` 会把 `dirs` 合并进 `groups` |

**完整示例（即 `scan.py` 的产物形态）**

```js
/* =========================================================
   《夜莺》· 故事与记忆清单（v1.8）
   stories.list.js
   ---------------------------------------------------------
   本文件由 `python3 tools/scan.py` 自动生成，也可手写。
   引擎加载顺序：本清单 → 逐条加载 → 序号探测（兜底）→ 诊断中心
   · 增删文件后请重新运行 scan.py（APK 打包前必须跑）
   · strict:false（默认）= 清单之后仍会续探「未覆盖的序号」，
     所以新增 memory/story6.js 即使忘了跑 scan.py 也能出牌
   ========================================================= */
window.NIGHTINGALE_LIST = {
  version: '1.8',
  generatedAt: '2026-01-01T10:00:00+08:00',
  generator: 'tools/scan.py',
  strict: false,
  groups: {
    memory: {
      prefix: 'story',
      files: [
        { name: '抑郁生活的一天', file: 'story1.js', path: './memory/story1.js', order: 1, theme: '', bgm: '1' },
        { name: '上学的一天',     file: 'story2.js', path: './memory/story2.js', order: 2, theme: '', bgm: '2' },
        { name: '末班车',         file: 'story3.js', path: './memory/story3.js', order: 3, theme: '', bgm: '3' },
        { name: '被遗忘的世界',   file: 'story4.js', path: './memory/story4.js', order: 4, theme: '', bgm: '4' },
        { name: '少了一样',       file: 'story5.js', path: './memory/story5.js', order: 5, theme: '', bgm: '5' }
      ]
    },
    archive: {
      prefix: 'stoy',
      files: [
        { name: '睡眠药店', file: 'stoy1.js', path: './archive/stoy1.js', order: 1, theme: '', bgm: 'stoy1' },
        { name: '暗夜行',   file: 'stoy2.js', path: './archive/stoy2.js', order: 2, theme: '', bgm: 'stoy2' },
        { name: '杯底',     file: 'stoy3.js', path: './archive/stoy3.js', order: 3, theme: '', bgm: 'stoy3' }
      ]
    }
  }
};
```

**`normalizeManifest(raw)` 校验规则（6 条，全部只记 `info/warn`，绝不抛错）**

| # | 规则 | 不满足时 |
|---|---|---|
| 1 | `raw` 是对象且 `groups`（或 `dirs`）是对象 | 视为「清单无效」→ `LIST_INVALID(warn)`，整体退回探测 |
| 2 | 每项 `file` 匹配 `^(story|stoy)\d+\.js$`（本组前缀） | `LIST_NAMING(warn)`，**仍然加载**（清单是作者显式意图），但提示「探测永远找不到这个文件」 |
| 3 | `path` 以 `./` 开头、`basenameOf(path) === file` | `LIST_PATH(warn)`，改用 `dir + file` 纠正后加载 |
| 4 | `path` 所在目录与组一致（`memory→./memory/`、`archive→./archive/`） | `LIST_DIR_MISMATCH(warn)`，按清单路径加载（作者可能故意放别处） |
| 5 | 同组内 `file` 不重复、`path` 不重复 | 后者忽略 + `LIST_DUP(warn)` |
| 6 | `version !== '1.8'` | `LIST_VERSION(info)`（不阻断） |

### B2.2 加载顺序与失败降级链（唯一权威）

**决策 D-1（必须实现）**：清单 `strict:false`（默认）时，**清单不是「完整列表」而是「优先列表 + 序号上限提示」**。逐条加载后，探测从 `max(已声明序号) + 1` 开始续探（M=2 停止）。理由：

- PRD 验收「新增 `memory/story6.js` → 刷新即出第 6 张牌，不改 config / 不改 index.html」只有在「探测续探」下才成立；
- PRD 验收「`manifest` 只列 `story2/story5` → 只出 2 张牌」同样成立（续探起点 = 6，`story3/4` 不会被发现）；
- `strict:true` 时完全按 PRD §2.3「以清单为完整列表，跳过探测」执行；`scan.py --strict` 可产出这种清单（打包前推荐）。

**降级链（自上而下，命中即止）**

```mermaid
graph TD
    A["① 清单出牌<br/>stories.list.js → 逐条 loadStoryScript(noQuery)"] -->|"清单存在且条目加载成功"| OK["槽位就绪"]
    A -->|"清单缺失/无效"| C
    A -->|"某条目 404 / key 不匹配 / 内容坏"| B["② 单序号补探 probeOne(dir, n)"]
    B -->|命中| OK
    B -->|未命中| DIAG["③ 记 ListIssue（block/warn）→ 灰色占位牌 + 诊断中心"]
    C["④ 序号探测 probeDir(dir)<br/>M=2 断号容忍 / 上限 99 / 总预算 3000ms"] -->|命中| OK
    C -->|空| D["⑤ config.stories / config.storyFiles 作为补充清单"]
    D -->|有内容| A2["回到 ① 的逐条加载路径"]
    D -->|空| E["⑥ 根目录直探 ./storyN.js / ./stoyN.js（纯旧包兜底）"]
    E -->|空| DIAG
```

**精确顺序表**

| 序 | 来源 | 条件 | 处理 |
|---|---|---|---|
| 1 | `stories.list.js`（静态 `<script>` 已注入） | 恒成立 | 读 `window.NIGHTINGALE_LIST`，`normalizeManifest` |
| 2 | `stories.list.js`（动态 `<script>`，`file:` 无 query / `http:` 带 `?t=`） | 静态未命中 | 加载成功后回到 1；失败 → `LIST_ABSENT(info)`，**不弹 toast、不 console.error**（`data-optional="1"`） |
| 3 | 清单条目逐条加载 | 清单有效 | `loadPool(items, 4)`（并发 4，见 §B2.4） |
| 4 | `config.stories` / `config.storyFiles` | 恒成立 | 作为**补充项**并入候选集（去重后）；主故事 `./nightingale.config.js` 恒为首项 |
| 5 | 单序号补探 | 某清单条目失败 | `probeOne(dir, order)`；命中则替换该条的状态 |
| 6 | 目录序号探测 | 该组候选集为空，或 `strict:false` 需续探 | `probeDir(dir, { from: maxDeclared+1 })` |
| 7 | 根目录直探 | ①–⑥ 全部为空 | `probeDir` 但目录前缀为空（`./storyN.js` / `./stoyN.js`） |
| 8 | 全部失败 | — | 加载屏错误页（沿用 L1811「故事文件未找到」文案，补一句「或运行 tools/scan.py」）+ 诊断中心 `LIST_ALL_EMPTY(block)` |

**去重（双键）**

```js
// 1) 同一路径（normalizePath 后）只留一张
// 2) 同一 slotId（basename 哈希）只留一张 —— 这是「根目录 + 目录同名」唯一正确判据
// 胜出规则：source 优先级 manifest > config > probe > root；同级时「带目录的路径」胜出
// 落败方记一条 info：'./story1.js 与 ./memory/story1.js 同时存在，已采用目录版本'
```

### B2.3 `file://` 无 query 兜底（必须做，否则扫描等于失效）

现有 `loadStoryScript()`（L964）**无条件**拼 `?t=`：`s.src = file + (file.indexOf('?')===-1?'?t=':'&t=') + Date.now()`。在 `file://` 与部分 WebView 下带查询串的 `script.src` 直接 `onerror`。

**改造后签名与行为**

```js
/* 返回 { ok:boolean, cfg:object|null, reason:'registry'|'script'|'fetch'|'onerror'|'timeout' } */
function loadStoryScript(file, opts) {
  opts = opts || {};
  const noQuery  = opts.noQuery === true;
  const timeout  = Number.isFinite(Number(opts.timeout)) ? Number(opts.timeout) : 4000;
  const src      = noQuery ? file
                 : file + (file.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now();
  // …既有 onload/onerror/注册表比对逻辑一行不改（L967–L1006）…
  const s = document.createElement('script');
  s.src = src;
  if (opts.optional) s.setAttribute('data-optional', '1');   // debug.js 只记流水
  // 新增：超时兜底（原来是无限等）
  const timer = setTimeout(() => { try { settle(null, 'timeout'); } catch(e){} }, timeout);
}
```

**协议分派表**

| 协议 | ① 注册表 | ② 无 query `<script>` | ③ 带 `?t=` `<script>` | ④ `fetch` |
|---|---|---|---|---|
| `file:` | ✅ 先查 | ✅ **唯一通道** | ❌ **跳过**（已知会 `onerror`） | ❌ 跳过（CORS 必败） |
| `http(s):` | ✅ 先查 | ✅ 先试 | ✅ 再试（防缓存） | ✅ 最后试 |

`fetchStoryConfig(file, opts)` 同步改造：`opts.noQuery` → 第一步就走无 query；`file:` 下**删掉** L1039 的 fetch 循环（改为直接 `return null` 并记 `reason:'file-protocol'`）。

### B2.4 探测算法（写清边界）

```js
const SCAN_DIRS = [
  { group:'memory',  dir:'./memory/',  prefix:'story', label:'记忆' },
  { group:'archive', dir:'./archive/', prefix:'stoy',  label:'故事' }
];
const SCAN_LIMIT = {
  start: 1,          // 起始序号
  max: 99,           // 硬上限（超出记 info）
  missStop: 2,       // 连续未命中阈值 M=2 → 容忍 1 个断号
  probeTimeout: 1200,// 单个探测超时（超时按未命中，但记 warn）
  budget: 3000       // 单次 resolveStorySlots 的探测总预算
};
```

| 参数 | 取值 | 说明 |
|---|---|---|
| 探测路径 | `<dir><prefix>N.js`（例 `./memory/story3.js`） | 目录前缀来自 `SCAN_DIRS`（一处维护） |
| 起始序号 | 清单 `maxDeclared+1`，无清单则 `1` | 见 D-1 |
| 硬上限 | 99 | 到 99 停，记 `SCAN_LIMIT_REACHED(info)` |
| 连续未命中 M | **2** | `story1/3/5` 全可达；`story1/4` 只出 `story1` |
| 单探测超时 | 1200ms | 超时 = 未命中 + `SCAN_TIMEOUT(warn)`，**不是静默 404** |
| 总预算 | 3000ms | 超预算立即中止，已命中的照常登记 + `SCAN_BUDGET(warn)`：建议改用清单 |
| 并发 | 探测**串行**（预算可控）；加载**并发 4** | `loadPool(paths, 4)` |

**探测方式（每序号按序尝试）**：① 注册表 → ② `<script>` 无 query → ③ `<script>` 带 `?t=`（仅 http(s)）→ ④ `fetch`（仅 http(s)）。

**404 静默边界（PRD §2.4 硬要求）**

| 情形 | toast | console.error | 进入前报告 | 诊断中心 | 存档面板 |
|---|---|---|---|---|---|
| 探测未命中 | ❌ | ❌ | ❌ | ✅ 1 条**聚合** `info`：「探测未命中 3 个序号：4、5、7」 | ❌ |
| 条目声明了但 404 | ❌ | ❌ | ❌ | ✅ `warn`，指名文件 + 修正建议 | ✅ 灰色占位牌 |
| 命中但内容坏 / key 错 / 缺 `meta.nights` | ❌ | ⚠️ 仅 1 条（`console.warn`，与现状 L987 一致） | ❌ | ✅ `block` | ✅ 灰色占位牌 |
| 空目录 | ❌ | ❌ | ❌ | ✅ `info` | ✅ 空态引导卡 |

### B2.5 清单条目失效的检测与呈现（6 类）

| code | 触发条件 | level | 人话标题 | 人话原因 + 修法 | 呈现 |
|---|---|---|---|---|---|
| `LIST_ABSENT` | 静态+动态都拿不到清单 | info | 「没读到故事清单」 | 「不影响游玩，引擎改用序号探测。建议运行 `python3 tools/scan.py` 生成清单」 | 诊断第 2 项折叠细节 |
| `LIST_INVALID` | 清单结构不合法 | warn | 「故事清单格式不对」 | 「清单没有被识别，已退回序号探测。请用 `scan.py` 重新生成」 | 同上 |
| `LIST_NAMING` | `file` 不符合 `^(story|stoy)\d+\.js$` | warn | 「《X》命名不合规范」 | 「`memory/Story1.js` 应为 `story1.js`；探测永远找不到它（清单里写了才能加载）」 | 占位牌可点（仍可加载） |
| `STORY_MISSING` | 清单/config 声明了，但三通道全失败 | **block** | 「《X》没加载出来」 | 「文件不在 `<path>`，或第 1 行注册名写错。点『复制』把信息发给开发者」 | **灰色占位牌**「未加载 · 点此看原因」→ 直达诊断 |
| `STORY_KEY_MISMATCH` | 加载后有「唯一一个新 key」但 ≠ 路径 | **block** | 「《X》的注册名写错了」 | 「第 1 行写成了 `['./story2.js']`，实际路径是 `./archive/stoy2.js`」+ `fix` 行可直接抄 | 灰色占位牌 |
| `STORY_DUP_TITLE` | 两个不同文件 `meta.title` 相同 | warn | 「两个故事同名」 | 「《睡眠药店》出现了 2 次，卡片会重名；请改其中一份的 `meta.title`」 | 诊断列表 + 两张牌都保留（第二张 note 标「重名」） |

**灰色占位牌的数据流**：`resolveStorySlots()` 产出 `slot.status !== 'ok'` → `archiveCards()/storyCards()` 生成 `{ kind:'slot', slotId, broken:true, issueCode, brokenReason, title }` → `js/saves.js cardHTML` 渲染 `is-broken` → 点击 → `opts.onIssue(issueCode)` → `openDiag(issueCode)`（打开诊断中心并滚动到该条）。

### B2.6 槽位 id 稳定化 + 迁移算法

**id 规则（唯一）**

```js
function basenameOf(p){
  return String(p == null ? '' : p).replace(/[?#].*$/, '').replace(/^.*\//, '');
}
function slotIdOf(file){
  return 'story_' + hashString(basenameOf(file));   // 'story1.js' → 与目录无关
}
```

**为什么必须与迁移同批**：`index.html:1077/1089` 原来用**含目录的完整路径**取哈希。文件从 `./story1.js` 移到 `./memory/story1.js` 后 id 变化 → `slotLoad(新id)` 返回 `null` → 玩家看到「故事都在，但进度全空」。这是本轮**最大回归风险**。

**迁移算法（幂等 · 部分失败可恢复 · 不删旧键）**

```js
const MIGRATE_KEY = 'nightingale.migrate.v18';

/* 旧 id 候选：旧规则 hashString(完整路径)，路径可能写成 3 种形态 */
function legacyIdsOf(slot){
  const base = basenameOf(slot.storyFile);
  const out  = new Set();
  ['./' + base, './memory/' + base, './archive/' + base, base].forEach(p => {
    const id = 'story_' + hashString(p);
    if (id !== slot.id) out.add(id);
  });
  return out;
}

async function migrateSlotIds(slots){
  let done = null;
  try { done = localStorage.getItem(MIGRATE_KEY); } catch(e){ return { ok:false, reason:'storage' }; }
  if (done) return { ok:true, skipped:true, at:Number(done) || 0 };   // 幂等：只跑一次

  /* 1) 枚举一次 localStorage（O(n)，只读） */
  const keys = [];
  try { for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); }
  catch(e){ return { ok:false, reason:'storage' }; }

  const saves = keys.filter(k => k && k.indexOf(SAVE_PREFIX) === 0 && k.indexOf('.migrated.v17') < 0);

  /* 2) 建映射：旧键 → 新键 */
  const plan = [];
  slots.forEach(slot => {
    legacyIdsOf(slot).forEach(oldId => {
      const from = SAVE_PREFIX + oldId;
      if (saves.indexOf(from) >= 0) plan.push({ from, to: SAVE_PREFIX + slot.id, slotId: slot.id });
    });
  });

  /* 3) 逐条迁移：先备份（仅复制，不删原键）→ 再写新键 */
  const failed = [];
  plan.forEach(({ from, to }) => {
    try {
      const rawFrom = localStorage.getItem(from);
      if (!rawFrom) return;
      const backup = from + '.migrated.v17';
      if (!localStorage.getItem(backup)) localStorage.setItem(backup, rawFrom);

      const a = safeParse(rawFrom);
      const b = safeParse(localStorage.getItem(to));
      // 两键都在 → 取 _lastSave 更新的那份，另一份已备份
      const keep = (b && a && (Number(b._lastSave)||0) > (Number(a._lastSave)||0)) ? b : a;
      localStorage.setItem(to, JSON.stringify(keep || a || {}));
      /* 关键：不 removeItem(from) —— 保留一版便于回滚（PRD §2.6 硬要求） */
    } catch(e){ failed.push(from); }
  });

  /* 4) currentSlotId 改指新 id（只改值，不改键名） */
  try {
    const cur = localStorage.getItem(CURRENT_SLOT_KEY);
    if (cur){
      const hit = plan.find(p => p.from === SAVE_PREFIX + cur);
      if (hit) localStorage.setItem(CURRENT_SLOT_KEY, hit.slotId);
    }
  } catch(e){}

  /* 5) 成功才落标记；失败保持原样，下次启动重试（上限 3 次防死循环） */
  if (!failed.length){
    try { localStorage.setItem(MIGRATE_KEY, String(Date.now())); } catch(e){}
    return { ok:true, mapped:plan.length, failed:[] };
  }
  const tries = Number(localStorage.getItem(MIGRATE_KEY + '.tries') || 0) + 1;
  try { localStorage.setItem(MIGRATE_KEY + '.tries', String(tries)); } catch(e){}
  if (tries >= 3) { try { localStorage.setItem(MIGRATE_KEY, 'partial:' + Date.now()); } catch(e){} }
  return { ok:false, mapped:plan.length - failed.length, failed, tries };
}
```

**孤儿判定与处置**（进诊断第 3 项）

```js
/* 孤儿 = 键里存在，但 id 对不上任何槽位 */
const orphanIds = saves.map(k => k.slice(SAVE_PREFIX.length))
                       .filter(id => !allSlots.some(s => s.id === id));
// 处置：① 报告里列出（大小 + _lastSave）② 提供「删除这个孤儿存档」（显式 confirm）
// 注意：不做「按文件名重新挂载」（无法可靠推断，且易误挂到别的故事）
```

### B2.7 三方兼容矩阵（根目录文件 + config 清单 + 新清单）

| 场景 | 目录文件 | `config` 清单 | `stories.list.js` | 期望结果 |
|---|---|---|---|---|
| 全目录（新标准） | ✅ 8 个在 `memory`/`archive` | ✅ 新路径 | ✅ 8 条 | 8 张牌，各 1 张，`source=manifest` |
| 全根目录（旧包未迁移） | ✅ 8 个在根 | ✅ 旧路径 | ❌ 缺失 | 8 张牌（探测 + config 补充），`LIST_ABSENT(info)` |
| 混合：`memory/story1.js` + 根目录 `story2~5.js` | 混合 | 新旧混写 | 只列 story1 | 5 张牌，无重复（双键去重，目录版胜出） |
| 同名双份：`./story1.js` + `./memory/story1.js` | ✅✅ | 旧路径 | 新路径 | **1 张牌**（目录版），1 条 `info` |
| 只有 config 清单、目录空 | ❌ | ✅ | ❌ | 按清单逐个探测，命中即出牌；全失败 → 占位牌 + `block` |
| 清单只列 2 条（`story2/story5`） | ✅ 5 个 | ✅ 全 5 | ✅ 2 条 | **只出 2 张牌**（续探起点 6，`story3/4` 不被发现） |
| 清单 8 条 + 新增 `story6.js` 未跑 scan.py | ✅ 6+ | ✅ 5 | ✅ 5 条 | **6 张牌**（续探 6 命中） |
| `strict:true` + 清单 2 条 | ✅ 5 个 | ✅ 5 | ✅ 2 条 strict | 只出 2 张（跳过探测） |
| 断号 `story1/3/5`（清单也列 3 条） | ✅ 3 个 | ✅ 3 | ✅ 3 | 3 张（M=2 容忍；清单直接命中） |
| 断 2 格 `story1/4`，无清单 | ✅ 2 个 | ❌ | ❌ | **只有 `story1`**（2、3 连续未命中即停） |
| 命名不规范 `memory/Story1.js` | ✅（名字错） | ❌ | ❌ | 探测不命中 → 0 张 + `LIST_NAMING`/`STORY_MISSING(warn)`，文案指明「应为 story1.js」 |
| `archive/story1.js`（写错前缀） | ✅ | ❌ | ❌ | `warn`：「`archive/story1.js` 应命名为 `stoy1.js`」 |
| `file://` 双击 | ✅ | ✅ | ✅ | 全部正常（静态预加载 + 无 query 探测） |
| 旧存档（v1.7 localStorage） | — | — | — | 迁移后挂在**同一故事**下，逐项一致 |

### B2.8 加载期 UI 与耗时预算

| 阶段 | loading 文案 | 预算 |
|---|---|---|
| 读清单 | `正 在 读 取 清 单` | ≤50ms（静态已注入 → 0ms） |
| 逐条加载 | `正 在 加 载 故 事 3 / 8` | ≤1200ms（并发 4，`file://` 本地读盘） |
| 序号探测（仅兜底） | `正 在 扫 描 目 录` | ≤3000ms（硬预算） |
| 迁移 | 无文案（<30ms） | ≤60ms |
| **合计** | — | **首屏可交互 ≤ v1.7 + 200ms**（PRD 验收） |

---

## B3. 成就页设计（R2）

### B3.1 数据扩展（只加不改 · 旧存档无感）

**成就定义侧（`config.achievements[]`，4 个可选字段）**

| 字段 | 类型 | 缺省派生 | 说明 |
|---|---|---|---|
| `rarity` | `'common'\|'rare'\|'legend'` | `ending → rare`、`memoryAll → legend`、其余 → `common` | 卡片角标 1/2/3 个菱形 |
| `series` | string | `ending/memoryAll → '结局'`、`cluesCount/allClues → '探索'`、其余 → `'旅程'` | 分组标题 |
| `hidden` | boolean | `false` | 未解锁时显示剪影 + `？？？` + 谜面 |
| `hint` | string | `''` | 隐藏成就未解锁时替代 `desc` |

```js
const ACH_RARITY = { ending:'rare', memoryAll:'legend' };
const ACH_SERIES = { ending:'结局', memoryAll:'结局', cluesCount:'探索', allClues:'探索' };
const RARITY = {
  common: { pips:1, name:'常见', color:'var(--ink-dim)' },
  rare:   { pips:2, name:'稀有', color:'#b898c8' },
  legend: { pips:3, name:'传说', color:'var(--gold)' }
};
function achViewOf(a){
  const u = a.unlock || {};
  return {
    rarity: a.rarity || ACH_RARITY[u.type] || 'common',
    series: a.series || ACH_SERIES[u.type] || '旅程',
    hidden: a.hidden === true,
    hint:   a.hint || ''
  };
}
```

**状态侧（`S`，2 个新键，读取必须容错）**

| 键 | 类型 | 缺省 | 写入点 |
|---|---|---|---|
| `S.achievementAt` | `{ [id]: 时间戳 }` | `{}`（`ensureState` 补） | `checkAchievements()` 解锁瞬间 |
| `S.achievementNew` | `string[]` | `[]`（`ensureState` 补；并过滤掉未解锁 id） | 解锁时 push；打开成就页 800ms 后清空 |

> 旧存档（无这两键）：不报错、不空白、9 条照常显示、时间显示「时 间 未 知」；**首次解锁只写新条目，不回填、不推测**。

### B3.2 渲染结构（L1–L5）

```html
<div class="panel ach-panel">
  <div class="panel-inner">
    <div class="panel-head">
      <h2>{ICON award}成 就</h2>
      <button class="icon-btn" data-act="close-panel">关 闭{ICON x}</button>
    </div>

    <!-- L1 总进度 -->
    <div class="ach-hero">
      <svg class="ach-ring" viewBox="0 0 84 84" aria-hidden="true">
        <circle class="ach-ring__bg" cx="42" cy="42" r="36"/>
        <circle class="ach-ring__fg" cx="42" cy="42" r="36" style="--p:{pct}"/>
      </svg>
      <div class="ach-hero__txt">
        <b class="ach-hero__num">{got} / {total}</b>
        <span class="ach-hero__tip">{还差 2 条就全了 | 全部收齐}</span>
      </div>
    </div>

    <!-- L2 筛选 + 排序（两行 chip，绝不换行溢出） -->
    <div class="ach-tools">
      <div class="ach-chips" role="group" aria-label="筛选">
        <button class="chip" data-act="ach-filter" data-f="all"     aria-pressed="true">全 部</button>
        <button class="chip" data-act="ach-filter" data-f="got"     aria-pressed="false">已 解 锁</button>
        <button class="chip" data-act="ach-filter" data-f="locked"  aria-pressed="false">未 解 锁</button>
      </div>
      <div class="ach-chips ach-chips--sort" role="group" aria-label="排序">
        <button class="chip" data-act="ach-sort" data-s="default" aria-pressed="true">默 认</button>
        <button class="chip" data-act="ach-sort" data-s="rarity"  aria-pressed="false">稀 有 度</button>
        <button class="chip" data-act="ach-sort" data-s="recent"  aria-pressed="false">最 近 解 锁</button>
      </div>
    </div>

    <!-- L3 最近解锁（≤3 条时间线） -->
    <div class="ach-recent">
      <div class="ach-recent__item"><i></i><span class="sym">✦</span><b>拨出去</b><em>3 天前</em></div>
    </div>

    <!-- L4 系列分组 + L5 卡片网格 -->
    <section class="ach-group" data-series="探索">
      <h3 class="ach-group__head"><span>探 索</span><b>2 / 3</b></h3>
      <div class="ach-grid">
        <button class="ach-card" data-act="ach-open" data-id="ach_rain" style="--i:0">
          <span class="ach-medal" style="--c:#9ac8e0"><i class="ach-medal__glow"></i>☂</span>
          <span class="ach-card__name">听雨的人</span>
          <span class="ach-card__desc">你听过整夜的雨。</span>
          <span class="ach-card__pips" aria-label="稀有度 常见"><i></i></span>
        </button>
        <button class="ach-card lock" data-act="ach-open" data-id="ach_letter" style="--i:1">
          <span class="ach-medal"><i class="ach-medal__glow"></i>·</span>
          <span class="ach-card__name">？ ？ ？</span>
          <span class="ach-card__desc"></span>
          <span class="ach-card__pips" hidden></span>
        </button>
      </div>
    </section>

    <!-- 详情浮层（默认 hidden；内部滚动，不带动外层） -->
    <div class="ach-detail" hidden>
      <div class="ach-detail__mask" data-act="ach-close"></div>
      <div class="ach-detail__card" role="dialog" aria-modal="true" aria-labelledby="achDtName">
        <span class="ach-medal ach-medal--lg"></span>
        <h3 id="achDtName"></h3>
        <p class="ach-detail__desc"></p>
        <dl class="ach-detail__meta">
          <div><dt>怎 么 解 锁</dt><dd class="ach-detail__how"></dd></div>
          <div><dt>稀 有 度</dt><dd class="ach-detail__rarity"></dd></div>
          <div><dt>系 列</dt><dd class="ach-detail__series"></dd></div>
          <div><dt>解 锁 时 间</dt><dd class="ach-detail__at"></dd></div>
        </dl>
        <button class="btn small" data-act="ach-close">关 闭</button>
      </div>
    </div>
  </div>
</div>
```

**关键 CSS（`css/panels.css` 末尾）**

```css
.ach-hero{display:flex;align-items:center;gap:18px;margin:0 0 var(--sp-5);padding:18px 20px;
  border:1px solid var(--line);border-radius:var(--radius);background:var(--accent-a04)}
.ach-ring{flex:none;width:84px;height:84px}
.ach-ring__bg{fill:none;stroke:rgba(255,255,255,.07);stroke-width:3}
.ach-ring__fg{fill:none;stroke:var(--gold);stroke-width:3;stroke-linecap:round;
  transform:rotate(-90deg);transform-origin:50% 50%;
  stroke-dasharray:226.19;stroke-dashoffset:calc(226.19 - 226.19 * var(--p, 0) / 100)}
.ach-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--sp-3)}
@media (max-width:420px){.ach-grid{grid-template-columns:repeat(2,1fr)}}
.ach-medal{position:relative;display:grid;place-items:center;width:72px;height:72px;margin:0 auto 10px;
  border-radius:50%;font-size:28px;line-height:1;
  background:radial-gradient(circle at 34% 30%, var(--accent-a22), var(--accent-a04) 62%, transparent);
  border:1px solid var(--line);color:var(--gold);text-shadow:0 0 20px var(--c, var(--gold));
  box-shadow:inset 0 0 22px rgba(255,255,255,.05)}
.ach-card.lock .ach-medal{background:rgba(255,255,255,.04);border:1px dashed var(--line);
  color:var(--ink-dim);text-shadow:none;box-shadow:none;opacity:.9}
.ach-card.lock .ach-card__name,.ach-card.lock .ach-card__desc{color:var(--ink-dim);opacity:.55}
.ach-card.is-hide{display:none}
```

### B3.3 筛选 / 排序 / 浮层（**不整页重建**）

```js
/* 面板实例级 UI 状态：不进存档（与 SET_FOLDS / sfxOpenEv 同规格） */
const ACH_VIEW = { filter:'all', sort:'default', openId:null };

function applyAchView(){
  const root = panelEl(); if (!root) return;
  const cards = [...root.querySelectorAll('.ach-card')];
  cards.forEach(card => {
    const got = !card.classList.contains('lock');
    const show = ACH_VIEW.filter === 'all' || (ACH_VIEW.filter === 'got') === got;
    card.classList.toggle('is-hide', !show);
  });
  /* 系列块：块内全隐 → 整块隐藏；否则更新计数 */
  root.querySelectorAll('.ach-group').forEach(g => {
    const all = [...g.querySelectorAll('.ach-card')];
    const vis = all.filter(c => !c.classList.contains('is-hide'));
    g.hidden = vis.length === 0;
    const gotN = all.filter(c => !c.classList.contains('lock')).length;
    const b = g.querySelector('.ach-group__head b');
    if (b) b.textContent = gotN + ' / ' + all.length;
  });
  /* 排序：只移动节点（appendChild），不重建；scrollTop 不变 */
  if (ACH_VIEW.sort !== 'default') reorderAchCards(root);
  /* 空筛选提示 */
  const anyVis = !!root.querySelector('.ach-card:not(.is-hide)');
  const tip = root.querySelector('.ach-none');
  if (tip) tip.hidden = anyVis;
}
```

| 交互 | 行为 | 音效 |
|---|---|---|
| 点筛选 Chip | 切 `ACH_VIEW.filter` → `applyAchView()`；**保留滚动位置** | `sfx('tab')` |
| 点排序 Chip | 切 `ACH_VIEW.sort` → 重排 DOM（稳定排序：稀有度 legend>rare>common；最近解锁按 `achievementAt` 降序、无时间排最后） | `sfx('tab')` |
| 点已解锁卡片 | 打开浮层（`MO.popIn`）；内容从 `CFG` 现算（`achViewOf` + `achHow`） | `sfx('panelOpen')`，**不叠**通用 click |
| 点未解锁卡片 | 只轻微抖动 + `sfx('error', {gain:.25})`；**不揭示内容**（隐藏成就只给谜面） | 见左 |
| `Esc` / 点遮罩 | 关浮层（`MO.popOut`） | `sfx('panelClose')` |
| 键盘 | `Tab` 可达每张卡，`Enter` 等同点击；`:focus-visible` 2px accent + 2px offset | — |

**人话解锁条件（5 种 `unlock.type` + 4 种补充）**

```js
function achHow(a){
  const u = a.unlock || {};
  switch (u.type){
    case 'flag':       return '在故事里做出某个选择';
    case 'ending':     return '抵达结局「' + memName(u.id) + '」';
    case 'night':      return '解锁「' + nightName(u.id) + '」并走进去';
    case 'cluesCount': return '在一次旅程中收集 ' + (u.count || 0) + ' 条线索';
    case 'allClues':   return '收齐本夜全部线索';
    case 'memoryMin':  return '记忆累积到 ' + (u.value || 0);
    case 'bondMin':    return '羁绊累积到 ' + (u.value || 0);
    case 'memoryAll':  return '点亮全部 ' + ((u.ids || []).length) + ' 个结局';
    case 'condition':  return '满足一组剧情条件';
    default:           return '继续读下去 · 它会在某个时刻亮起来';
  }
}
```

### B3.4 解锁动画时间线（接 `MO`）

| 场景 | 元素 | 动效 | 时长 / 曲线 |
|---|---|---|---|
| 打开成就页 · 环形进度 | `.ach-ring__fg` | `stroke-dashoffset` 从 226.19 → 目标（`MO.ringFill`） | 700ms `ngSoft`，只跑一次 |
| 打开成就页 · 卡片入场 | `.ach-card` | `opacity 0→1` + `y 10→0`，`--i` 错峰 **60ms**，**最多 12 个目标** | 550ms `ngSoft` |
| **新解锁卡**（在本页时） | `.ach-card` + `.ach-medal::after` | 剪影 → 奖章：`filter: grayscale(1) brightness(.6) → none`、`scale .96→1`、`opacity .6→1`；同时一次扫光（`::after` `opacity 0→.55→0`，只动 opacity） | 600ms `ngSoft`，可被中断 |
| 「新」角标 | `.ach-card__new` | `opacity` 呼吸 **≤3 次即停**（CSS `animation-iteration-count:3`） | 每轮 1.1s |
| 卡片悬浮 | `.ach-card` | `border-color` 提亮 + `translateY(-1px)`（CSS transition ≤120ms，GSAP 不碰） | 120ms |
| 浮层 | `.ach-detail__card` | `MO.popIn`：`opacity 0→1` + `scale .97→1` + `y 8→0` | 320ms `ngRise` |

```js
/* js/motion.js §10 新增 */
API.ringFill = function (el, pct) {
  if (!el) return;
  const C = 226.19, to = C - C * Math.max(0, Math.min(100, pct)) / 100;
  if (!G || REDUCE) { el.style.strokeDashoffset = String(to); return; }
  G.fromTo(el, { strokeDashoffset: C }, { strokeDashoffset: to, duration: dur(0.7), ease: E.soft });
};

API.achFlip = function (card, done) {
  if (!card) { if (done) done(); return; }
  if (!G || REDUCE)                              // 降级：直落终态
    { card.classList.remove('lock'); if (done) done(); return; }
  const medal = card.querySelector('.ach-medal');
  const tl = G.timeline({ onComplete: function () {
    try { G.set([card, medal], { clearProps: 'transform,filter,opacity' }); } catch (e) {}
    if (done) done();
  } });
  tl.to(card,  { duration:.01, onStart: function (){ card.classList.remove('lock'); } })
    .fromTo(medal, { filter:'grayscale(1) brightness(.6)', scale:.96, opacity:.6 },
                   { filter:'grayscale(0) brightness(1)',  scale:1,   opacity:1, duration: dur(.6), ease: E.soft }, 0)
    .fromTo(medal, { '--sweep': 0 }, { '--sweep': 1, duration: dur(.6), ease: E.soft }, 0);  // 扫光由 CSS var → ::after opacity
};
```

`reduced-motion` / 无 GSAP：`achFlip` 直接摘 `lock` class；`ringFill` 直接落终态；扫光与呼吸由媒体查询关掉。

### B3.5 空态、隐藏成就与防剧透

| 情形 | 呈现 |
|---|---|
| 无成就（`CFG.achievements` 空） | `.ng-empty`：「成 就 还 没 准 备 好」+「检查 `nightingale.config.js` 的 `achievements` 段」 |
| 全部解锁 | 环形 100% + 「全 部 收 齐」+ 顶部一行「你把这个故事读完了」 |
| 筛选后为空 | `.ach-none`：「这 个 筛 选 下 没 有 条 目」+「切 回『全 部』看 看」 |
| 未解锁（普通） | 剪影 + `？ ？ ？` + **`desc` 不输出到 DOM**（现状 L4049 会输出，属剧透缺陷） |
| 未解锁（`hidden:true`） | 剪影 + `？ ？ ？` + **谜面**（`hint`，无则「它 藏 在 某 个 地 方」） |
| 已解锁（`hidden`） | 与普通一致，完整显示 |

> **防剧透硬规则**：`achievementsHTML()` 里对未解锁条目**不得**拼接 `a.name` / `a.desc` / `a.symbol` 的真实值；浮层内容对未解锁条目也只输出 `achHow()` 与谜面。

### B3.6 响应式与降级

| 断点 | 网格 | 奖章 | 说明 |
|---|---|---|---|
| ≤360px | 2 列 | 56px | 卡片 `padding 12px`；名称 11px |
| 361–420px | 2 列 | 68px | 默认移动端 |
| >420px | 3 列 | 72px | 桌面 / 平板 |

`prefers-reduced-motion: reduce`：无扫光、无呼吸、「新」角标只显示不闪、无翻卡（直落终态）、环形直接到值。`html:not(.has-gsap)`：入场走既有 `fadeUp` keyframes（`--i` × 60ms，CSS `animation-delay`）。

---

## B4. 七页统一视觉体系（R3）

### B4.1 设计令牌（`css/panels.css` **顶部**追加；不新增 CSS 文件）

```css
/* =========================================================
   v1.8 · 视觉令牌与工具类（七页统一）
   —— 本文件最后加载（index.html L670-672），所以这里的 :root
      会压住内联 <style> 与 title.css 的同名变量。
   ========================================================= */
:root{
  /* 间距：8pt 栅格（4/8/12/16/24/32）+ 区块 28 */
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-6:24px; --sp-7:28px; --sp-8:32px;
  --ng-gap-block:28px; --ng-gap-item:12px;

  /* 卡片 */
  --ng-card-bg:var(--accent-a04); --ng-card-line:var(--line);
  --ng-card-radius:var(--radius); --ng-card-pad:16px 20px;
  --ng-card-hover:120ms;

  /* 标题 / 副标题 */
  --ng-title-track:.4em;            /* 两字标题字距 */
  --ng-tip-size:11px; --ng-tip-lh:1.8; --ng-tip-ink:var(--ink-dim);

  /* 空态 */
  --ng-empty-size:12.5px; --ng-empty-ink:var(--ink-dim);

  /* 焦点 */
  --ng-focus:2px solid var(--gold); --ng-focus-offset:2px;

  /* 滚动 */
  --ng-scroll-mask:linear-gradient(to bottom, transparent 0, #000 4%, #000 96%, transparent 100%);

  /* 动效 */
  --ng-stagger:60ms; --ng-enter:550ms;
}

/* —— 卡片 —— */
.ng-card{background:var(--ng-card-bg);border:1px solid var(--ng-card-line);
  border-radius:var(--ng-card-radius);padding:var(--ng-card-pad);
  transition:border-color var(--ng-card-hover) ease,background var(--ng-card-hover) ease}
.ng-card:hover{border-color:var(--accent-a35);background:var(--accent-a06)}
.ng-card:active{transform:scale(.985)}          /* 纯 CSS，短促；GSAP press 不接管此三属性 */

/* —— 空态（必须两行：为什么空 + 怎么做）—— */
.ng-empty{display:flex;flex-direction:column;align-items:center;gap:10px;
  padding:64px 20px;text-align:center;letter-spacing:.16em;color:var(--ng-empty-ink)}
.ng-empty b{font-size:var(--ng-empty-size);font-weight:400;opacity:.85}
.ng-empty span{font-size:10.5px;line-height:1.9;opacity:.55}

/* —— 面板滚动：上下渐隐 + 不带动页面 + 隐藏滚动条 —— */
.panel{overscroll-behavior:contain;scrollbar-width:none;
  -webkit-mask-image:var(--ng-scroll-mask);mask-image:var(--ng-scroll-mask)}
.panel::-webkit-scrollbar{width:0;height:0}

/* —— 焦点态 —— */
.panel :focus-visible,.dock-btn:focus-visible,.btn:focus-visible,.chip:focus-visible{
  outline:var(--ng-focus);outline-offset:var(--ng-focus-offset)}

/* —— 小工具 —— */
.ng-divider{height:1px;background:var(--line);margin:var(--ng-gap-block) 0;border:0}
.ng-meta{font-size:9.5px;letter-spacing:.24em;color:var(--ink-dim);opacity:.6}
.ng-list-item{border-bottom:1px solid rgba(255,255,255,.04);
  animation:fadeUp var(--ng-enter) ease both;
  animation-delay:calc(var(--i, 0) * var(--ng-stagger))}
```

> **写入 `--i` 的规则**：引擎侧一律 `Math.min(i, 12)`，保证同屏 GSAP / CSS 错峰目标 **≤12**（PRD R2 性能红线）。CSS 侧不需要 `min()`。

### B4.2 七页 × 8 项落点表（QA 当 checklist 逐格勾）

| # | 维度 | 统一规范（实现要点） | 线索 | 回看 | 回忆 | 夜晚 | 菜单 | 存档 | 设置 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 标题层级 | `.panel-head` 图标 + 两字标题（`letter-spacing:var(--ng-title-track)`）+ 右侧关闭；副标题 `.panel-tip`（`--ng-tip-*`） | 已有，补 tip | 已有 | 已有 | 补 tip | 已有 | 已有 | 已有 |
| 2 | 卡片 | `.ng-card`（圆角 = 主题 `ui.borderRadius`；hover ≤120ms；`active` scale .985） | 线索条目套 `.ng-card` | 段落块套 | 结局条目套 | 夜条目套 | 磁贴对齐 `.ng-card` | 轮盘卡不动（`.save-card` 自成体系） | 折叠行套 |
| 3 | 空态 | `.ng-empty` 两行文案 | 改 | 改 | 改 | 新增（无夜时） | — | 改 | — |
| 4 | 滚动 | `.panel` 上下 4%/96% mask + `overscroll-behavior:contain` + 隐藏滚动条 | 全页统一（一处 CSS 生效） | 同 | 同 | 同 | 同 | 同 | 同 |
| 5 | 间距 | `--ng-gap-block:28`、`--ng-gap-item:12`、8pt 栅格 | 逐项套 | 同 | 同 | 同 | 同 | 同 | 同 |
| 6 | 焦点态 | `:focus-visible` 2px accent + 2px offset；DOM 顺序 = 视觉顺序 | 全页统一 | 同 | 同 | 同 | 同 | 同 | 同 |
| 7 | 进度/计数 | `.panel-progress`（`<b>` 金色；条形 2px；增长 ≤200ms） | 已有（改名 `.clue-progress`→`.panel-progress`） | — | 已有 | 新增「已解锁 n/m」 | — | 卡面 bar 保留 | — |
| 8 | 入场 | `--i` 错峰 60ms、单次 `fadeUp`；`reduced-motion` 直落；`has-gsap` 两态等价 | 同 | 同 | 同 | 同 | 同 | 同 | — |

### B4.3 逐页特有改动（只列「这一页特有」）

| 页面 | 改动 | 锚点 | 理由 |
|---|---|---|---|
| 线索 | 每条加「所属夜」meta（`.ng-meta`，当前夜名）；`desc` 超 3 行进 `max-height:4.6em` + 点「展 开」；进度条改名 `.panel-progress` | `cluesHTML` L3920 | 线索一多就糊成一团 |
| 回看 | 段落间 1px 竖线时间轴（`.log-item::before`）；当前节点（`night:node` 与 `S._logKey` 同）高亮 `--gold` | `logHTML` L4012 | 找不到「我刚读到哪」 |
| 回忆 | 未获得条目改「卡片背面」：`.end-item.lock` 用 45° 斜纹 + 圆角 + 虚线环（与塔罗牌同族） | `memoriesHTML` L3961 | 与「收集」气质一致 |
| 夜晚 | 已解锁加 `chevron-right`；未解锁加 `lock` 图标剪影（虚线环） | `nightsHTML` L4065 | 三处「未解锁」视觉语言统一 |
| 菜单 | 三组之间 `.ng-divider`；磁贴数字 `align-items:flex-start` 右上；底部 `.panel-note` 固定一行（`position:sticky;bottom:0`） | `gameMenuHTML` L3732 | 三组现在挤在一起 |
| 存档 | tab 选中态下划线滑动（`transform:scaleX`，≤200ms）；卡面 `note` 与 `tagline` 字号/透明度拉开；**新增灰色失败占位牌样式** | `savesHTML` L4241 + `css/saves.css` | tab 只有颜色差；失败要可见 |
| 设置 | 折叠头摘要与展开内容左对齐同基线（`padding-left` 统一 2px）；滑杆轨道 2px 内阴影 | `settingsHTML` L4535 | 折叠后视觉跳动 |

### B4.4 入场与性能（七页共用）

| 项 | 规则 |
|---|---|
| 入场实现 | 有 GSAP → `MO.enterList(scope, sel)`（既有），`--i` 由引擎写 `Math.min(i,12)`；无 GSAP → CSS `fadeUp` + `animation-delay:calc(var(--i)*60ms)` |
| 同屏目标 | **≤12 个**；超出部分直接落终态（不参与错峰） |
| 只动属性 | `opacity / transform / filter`；禁用 `height/top/left` 过渡（折叠动画是既有受控例外） |
| reduced-motion | `.ng-list-item{animation:none}`、`.ng-card:active{transform:none}`、所有 `transition-duration:.001ms` |
| 零回归 | 七页既有操作（点线索 / 展开结局 / 切 tab / 载入存档 / 折叠设置）行为不变 —— 只改样式与容器 class，不改事件与数据流 |

---

## B5. 背景增强设计（R4 · B1–B6）

### B5.1 层拓扑与帧源（不新增 rAF）

```
z 序（自下而上）
 #bg (Canvas, DPR≤1.5)        ← 星空三层 + 浮尘 + 萤火 + 流星   帧源：MO.ticker（gsap.ticker）
   └ B1 三层视差 / B1b 幂律 / B2 萤火（8 个）
 .fog  #fogLayer  (+ ::after 噪点)  ┐
 .fog  #fogLayer2（按需动态创建）    ├ GSAP 时间线（transform / opacity）
 .aurora #auroraLayer               │
 .glow   #glowLayer                 ┘
 .grain / .vignette (静态层)     ← 只调 opacity 与背景串
 .scene-tint / .decor-layer      ← B6 2s 色调过渡
 #fx (tsParticles)               ← 主题声明粒子时才有
 #app
```

**单一帧源不变**：星空仍挂 `MO.ticker`（`index.html:6088`）；雾/极光/辉光是 GSAP 时间线；B2 萤火**画在同一 Canvas 里**，因此**不新增 rAF、不新增 Canvas**。

### B5.2 B1 三层视差星空（参数 + 算法）

**分层参数（写进星空 IIFE 顶部常量）**

| 层 | 数量占比 | 半径（CSS px，含幂律） | 亮度 alpha | 视差系数 | 自漂移倍率 | 绘制顺序 |
|---|---|---|---|---|---|---|
| `far` | 55% | `0.35 + 0.9 * pow(rand, 2.4)` → 多数 0.35–0.55 | 0.16–0.32 | **0.30** | ×0.55 | 先（最底） |
| `mid` | 32% | `0.55 + 1.1 * pow(rand, 2.2)` → 多数 0.55–0.80 | 0.28–0.58 | **0.70** | ×1.00 | 中 |
| `near` | 13% | `0.95 + 1.3 * pow(rand, 2.0)` → 0.95–1.60 | 0.55–0.95 | **1.20** | ×1.45 | 后（最上） |

```js
const STAR_LAYERS = [
  { id:'far',  share:.55, rBase:.35, rSpan:.90, rPow:2.4, aMin:.16, aMax:.32, px:.30, spd:.55 },
  { id:'mid',  share:.32, rBase:.55, rSpan:1.10, rPow:2.2, aMin:.28, aMax:.58, px:.70, spd:1.00 },
  { id:'near', share:.13, rBase:.95, rSpan:1.30, rPow:2.0, aMin:.55, aMax:.95, px:1.20, spd:1.45 }
];

/* buildStars(): 每颗星带 layer 索引与 layer 内系数 */
const q = Math.random();
const r = (L.rBase + L.rSpan * Math.pow(q, L.rPow)) * DPR;   // B1b 幂律
const a = L.aMin + (L.aMax - L.aMin) * Math.pow(q, 1.6);

/* tick(): 视差偏移只加在「绘制坐标」上，不改 s.x/s.y（避免边界抖动累积） */
const pt = MO.pointer();                       // {x,y} ∈ [-1,1]，无指针设备恒 0
const ox = pt.x * 14 * L.px * DPR, oy = pt.y * 10 * L.px * DPR;
ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);

/* 指针归一化：复用 motion.js 已有的单一 pointermove 监听 */
API.pointer = function () { return parallaxOn ? pt : { x:0, y:0 }; };
```

**启用条件**：`background.parallax > 0` **且** `matchMedia('(hover:hover) and (pointer:fine)')` **且** `!REDUCE`（沿用 `bgParallax()` L932–935 判定）。触屏零成本（`pointer()` 恒 `{0,0}`，乘法不产生位移）。

### B5.3 B1b 星点分布改造（幂律）

同一段代码即完成：`r` 与 `a` 都用 `pow(rand, k)`（k = 2.0–2.4）→ 80% 星点落在最小档，形成「少数亮星 + 大量微尘」的天文感。`shootingStars` 概率与间隔（`shootingInterval [9000,15000]`）**不变**。

### B5.4 B2 萤火（≤8，画布内实现）

**为什么不用第二个 tsParticles 容器**：`#fx` 已经在跑自己的循环；再开一个容器 = 第二条独立循环 + 第二次 `detectRetina` 初始化，违反「单一帧源」的收益。8 个点在同一个 Canvas 里画是零成本。

```js
/* 由主题 background.fireflies 开启：true | { enabled:true, count:6, color:[r,g,b] } */
function buildFlies(){
  const f = (themeBackground().fireflies);
  const on = !!(f === true || (f && f.enabled));
  flies = [];
  if (!on) return;
  const n = Math.min(8, Math.max(3, Number((f && f.count) || 6)));
  const accent = hexToRgb(((CFG.themes[currentThemeId] || {}).colors || {}).accent || '#e8c99a');
  for (let i = 0; i < n; i++){
    flies.push({
      x: Math.random() * W, y: Math.random() * H,
      r: (1.1 + Math.random() * 1.4) * DPR,
      phase: Math.random() * Math.PI * 2,
      period: 3000 + Math.random() * 3000,        // 呼吸 3–6s（错峰）
      ampX: (6 + Math.random() * 14) * DPR,
      ampY: (4 + Math.random() * 10) * DPR,
      drift: (0.02 + Math.random() * 0.05) * DPR,
      base: 0.30 + Math.random() * 0.30,
      color: (f && f.color) ? f.color : accent
    });
  }
}
/* tick() 内：position = 原点 + sin 漂移；alpha = base*(0.35 + 0.65*(0.5+0.5*sin(2πt/period+phase))) */
```

| 约束 | 值 |
|---|---|
| 数量 | ≤8（`Math.min(8, …)`） |
| 颜色 | 缺省取主题 `colors.accent`（暖色）；`fireflies.color` 可覆盖 |
| 呼吸 | 周期 3000–6000ms **各 fly 独立相位**（错峰） |
| 开关 | 主题 `background.fireflies` 为真才建；关掉后立即 `flies = []`（`rebuildStars()` 触发） |
| reduced-motion | 建 8 个静态点、alpha 取 `base`、不呼吸（`if (REDUCE) alpha = base`） |

### B5.5 B3 主题联动色调（派生 + 交叉淡入）

**派生算法**（HSL 旋转 ±18°、饱和度 ×0.6）

```js
function deriveBgTint(accentHex){
  const [h, s] = hexToHsl(accentHex || '#e8c99a');
  const S = Math.max(16, s * 0.60), L = 58;
  const rgba = (hh, ss, ll, a) => hslToRgba(((hh % 360) + 360) % 360, ss, ll, a);
  return {
    fog: [ { x:'24%', y:'18%', size:'42%', color: rgba(h - 18, S,        L,     .13) },
           { x:'76%', y:'72%', size:'48%', color: rgba(h + 10, S * 0.90, L + 4, .11) },
           { x:'50%', y:'110%',size:'55%', color: rgba(h + 2,  S * 0.80, L - 6, .13) } ],
    aurora: [ rgba(h + 18, S * 0.80, L,     .15),
              rgba(h + 34, S * 0.70, L + 6, .12),
              rgba(h - 12, S * 0.75, L + 2, .10) ],
    glow: rgba(h, S * 0.90, L, .20)
  };
}
```

**生效条件（严格按 PRD B3）**：仅在主题 **没有显式给出**对应字段时派生：

| 层 | 用派生值的条件 | 否则 |
|---|---|---|
| fog | `!fog.layers || !fog.layers.length` | 用主题 `fog.layers` |
| aurora | `!aurora.colors` | 用主题 `aurora.colors` |
| glow | `!glow.color` | 用主题 `glow.color` |

**切换过渡（1.2s 交叉淡入，不重建 Canvas）**

| 层 | 做法 | 原因 |
|---|---|---|
| fog | **双雾层交叉淡入**：`#fogLayer2` 按需创建（同 `.fog` class，`z-index:1`）；把新渐变写到「空闲层」，空闲层 `opacity 0→目标`、在用层 `目标→0`，1.2s 后交换角色 | 纯渐变层合成成本低，交叉淡入不会闪烁 |
| aurora | **单层 `filter` 过渡**：`hue-rotate(0→Δ) saturate(1→1.06)` 2s，过渡结束后写新渐变并 `clearProps` | 极光带 34px blur，双 blur 层同时合成太贵 |
| glow | 直接 `G.to(el,{opacity})` + 换 `background`（辉光本身就是单色径向） | 单层单色，肉眼无可察跳变 |

**验收锚点**：切 5 个主题，`document.getElementById('bg')` 的**元素身份不变**（`===` 比对），`#fx` 不重建。

### B5.6 B4 雾的流动噪声

```css
/* index.html 内联 CSS，追加在 .fog 规则之后 */
.fog::after{
  content:'';position:absolute;inset:-10%;pointer-events:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
  background-size:180px 180px;
  opacity:calc(.35 * var(--fog-noise, 1));
  transform:translate3d(0,0,0);
  mix-blend-mode:overlay;
}
```

| 项 | 值 |
|---|---|
| 噪声源 | 内联 SVG `feTurbulence`（无外部文件、无网络请求） |
| 平铺尺寸 | 180×180（视觉上分辨不出重复） |
| 浓淡 | `opacity: .35 × --fog-noise`（由 `grain.enabled` 与 `bgIntensity` 共同决定，motion.js 写变量） |
| 流动 | `::after` 只做 `transform`：GSAP 240s `yoyo`，位移 `-3% → +3%`（≈ 雾主漂移 47.5s 的 0.02–0.04 倍速），方向与雾**相反** |
| 关闭条件 | `grain.enabled === false` → `--fog-noise:0`（降级为纯渐变，不报错） |
| 性能 | 一个合成层（`::after`），只动 `transform`，`will-change:transform` |

### B5.7 B5 暗角升级（P0）

**现状已有** `.vignette`（`index.html:54-55` + `background.vignette.strength` + motion.js L966–971 写内联串）——v1.8 是**升级**而非新增：

```css
/* index.html L54-55 替换 */
.vignette{position:fixed;inset:0;z-index:3;pointer-events:none;
  background:
    radial-gradient(ellipse 120% 60% at 50% -8%, rgba(255,255,255,.055), transparent 62%),
    radial-gradient(ellipse at center, transparent 26%, rgba(0,0,0,var(--vignette-strength)) 100%);
  mix-blend-mode:normal}
```

**motion.js L967–971 同步改写**（写入双渐变串 + 保留 `--vignette-strength`）：

```js
const st = Math.max(.62, Math.min(.95, num(bg.vignette.strength, .82)));  // 下限保护正文对比度
el.style.setProperty('--vignette-strength', String(st));
el.style.background =
  'radial-gradient(ellipse 120% 60% at 50% -8%, rgba(255,255,255,.055), transparent 62%),' +
  'radial-gradient(ellipse at center, transparent 26%, rgba(0,0,0,' + st + ') 100%)';
```

| 红线 | 依据 |
|---|---|
| 强度下限 **0.62** | 保证正文对比度仍 ≥ 4.5:1（QA 用取色器实测四角最暗处与 `--ink` 的对比） |
| 静态层 | 不参与逐帧、不写 `will-change` |
| 顶部微光 ≤ 0.055 | 只做「收束感」，不改变文字对比 |

### B5.8 B6 换夜 / 结局 2s 转场

```js
/* motion.js §10 */
API.sceneShift = function (opts) {
  opts = opts || {};
  const sec = num(opts.seconds, 2);
  const tintEl = byId('tint');
  if (!G || REDUCE) {                       // 降级：直落
    if (tintEl && opts.tint !== undefined) { tintEl.style.background = opts.tint || ''; tintEl.classList.toggle('on', !!opts.tint); }
    return;
  }
  const hue = Math.max(-6, Math.min(6, num(opts.hue, 0)));   // PRD：≤6°
  const layers = [byId('fogLayer'), byId('auroraLayer')].filter(Boolean);
  const tl = G.timeline({ onComplete: function () {
    layers.forEach(el => { try { G.set(el, { clearProps: 'filter' }); } catch (e) {} });
  } });
  if (tintEl && opts.tint !== undefined){
    tl.to(tintEl, { opacity: opts.tint ? .55 : 0, duration: dur(sec), ease: E.soft }, 0);
    if (opts.tint) tl.call(() => { tintEl.style.background = opts.tint; tintEl.classList.add('on'); }, null, 0);
  }
  if (hue) layers.forEach(el => tl.to(el, { filter: 'hue-rotate(' + hue + 'deg) saturate(1.05)', duration: dur(sec), ease: E.soft }, 0));
  /* 近层星点压暗 20%：由一个全局因子控制，Canvas 每帧乘一次（不重建星点） */
  window.__ngStarDim = 0.8;
  tl.call(() => { window.__ngStarDim = 1; }, null, sec);
};
```

**接入点**

| 时机 | 调用 | `hue` 取法 |
|---|---|---|
| 进入新夜（`go()` 里 `toId === night.startNode` 或 `case 'pick-night'`） | `MO.sceneShift({ tint: <该夜首个 sceneTint>, seconds: 2, hue: ±4 })` | 由 night.id 顺序差决定符号（前进 +4 / 回退 −4） |
| 进入结局（`render()` 的 ending 分支，`MO.setScene` 之后） | `MO.sceneShift({ tint: 当前 tint, seconds: 2, hue: −6 })` | 结局一律向下（冷） |
| 换主题 | **不走** sceneShift（走 B3 的 1.2s 交叉淡入） | — |

`render()` L3191 现有 `MO.setScene({tint, decor})` 保持不变（管场景色调淡入淡出）；B6 是**额外**的一次 2s 整体色调移动，两者不冲突（`setScene` 管 `.scene-tint`，`sceneShift` 管 tint 强度 + fog/aurora 的 hue + 星点压暗）。

### B5.9 性能预算与降级矩阵

| 项 | 预算 | 实测方法 |
|---|---|---|
| 新增 rAF | **0** | `grep -c requestAnimationFrame` 不增加（除既有兜底） |
| Canvas 数量 | 1（`#bg`）+ 1（`#fx`，主题声明粒子时才有） | `document.querySelectorAll('canvas').length` |
| DPR | ≤1.5（`index.html:5933` 不动） | 控制台读 Canvas 尺寸 / viewport |
| 星点总数 | 与原 `stars.count` 相同（只分层，不加量） | `stars.length` 不变 |
| 萤火 | ≤8 | `flies.length` |
| tsParticles 粒子 | ≤44（仅 `#fx`）；`#bg` 星点/浮尘/萤火为自有绘制，不计入 | 检查项 7 读 `container.particles.count` |
| 合成层 | fog 2（过渡期）/ aurora 1 / glow 1 / grain 1 / vignette 1 | DevTools Layers |
| 逐帧属性 | `transform / opacity / filter` | DevTools Paint flashing |
| 拖浓淡滑杆 | 零重建（不重撒星 / 不重建时间线 / 不重建粒子） | `rebuildStars` 打点计数 = 0，`#fx` 元素身份不变 |
| 低端机 | 关极光/颗粒/粒子 + 浓淡 50%：60s 平均帧率 **不劣于 v1.7（±2fps）** | 同机同页对比 |

> v1.8-r2 实现修订（2026-10-24）：诊断第 7 项只统计 tsParticles 粒子 —— 与 story-spec §21 / motion-spec §7 第 9 条同口径

**降级矩阵**

| 能力 | 正常 | `reduced-motion` | 无 GSAP | 低端机（设置关层） |
|---|---|---|---|---|
| B1 视差 | 三层 0.3/0.7/1.2× | 静止（`pointer()` 恒 0） | 静止（`parallaxOn=false`） | `parallax:0` → 静止 |
| B1b 幂律 | 生效 | 生效（静态一帧） | 生效 | 生效 |
| B2 萤火 | 呼吸 3–6s | 静态点亮 | 静态点亮（CSS 无关） | 主题关闭 → 不建 |
| B3 派生色 | 交叉淡入 1.2s | 直接换色（无过渡） | 直接换色 | 仍生效（静态配色） |
| B4 雾噪点 | 240s 反向漂移 | 静止纹理 | 静止纹理 | `grain:false` → 不显示 |
| B5 暗角 | 双渐变 | 同（静态） | 同 | 强度不变（成本为零） |
| B6 转场 | 2s | 直落 | 直落（`API.sceneShift` 早退） | 2s（仅 tint + hue） |

---

## B6. 诊断中心设计（R5）

### B6.1 入口与面板结构

**三个入口（同一面板 `panel === 'diag'`）**

| 入口 | 位置 | 锚点 |
|---|---|---|
| ① 常驻 | 设置 › 系统 › **「诊 断 中 心」** 行（状态灯摘要 `data-diag-state`） | `settingsHTML` `sysInner` L4863 之后 |
| ② 报告底部 | 进入前检测报告 → 「查 看 全 部 自 检 项」（保留原「已 知 晓」） | `reportHTML` L3570 |
| ③ 占位牌 | 存档面板灰色牌 → `onIssue(code)` → 直达该条 | `js/saves.js` + `mountSaveWheel` |

```html
<div class="panel diag-panel">
  <div class="panel-inner">
    <div class="panel-head">
      <h2>{ICON alert-circle}诊 断 中 心</h2>
      <button class="icon-btn" data-act="close-panel">关 闭{ICON x}</button>
    </div>

    <!-- 顶部总状态 -->
    <div class="diag-hero diag-hero--warn">
      <span class="diag-lamp"></span>
      <div class="diag-hero__txt">
        <b>2 条警告，不影响游玩</b>
        <span class="ng-meta" data-diag-at>自检于 21:04:11</span>
      </div>
      <button class="chip" data-act="diag-rerun">重 新 自 检</button>
    </div>

    <!-- 8 项自检 -->
    <div class="diag-list" data-diag-list>
      <details class="diag-item diag-item--ok" open>
        <summary><span class="diag-lamp"></span><b>脚本加载</b><em>必需脚本 8/8 已加载</em></summary>
        <pre class="diag-detail">…</pre>
      </details>
      <!-- 失败项默认 open -->
    </div>

    <!-- 问题列表（阻断 > 警告 > 提示） -->
    <h3 class="diag-sec">问 题</h3>
    <div class="diag-issues">
      <article class="diag-issue diag-issue--warn" data-code="BGM_MISSING">
        <h4>《末班车》没有背景音乐</h4>
        <p>故事引用了 <code>bgm/3.mp3</code>，但 <code>music/bgm/</code> 里没有这个文件 —— 不影响剧情。</p>
        <details><summary>技 术 细 节</summary><pre>…</pre></details>
        <button class="chip" data-act="diag-copy-one" data-code="BGM_MISSING">复 制 这 条</button>
      </article>
    </div>

    <!-- 底部操作 -->
    <div class="diag-foot">
      <button class="btn small" data-act="diag-copy-all">复 制 全 部 报 告</button>
      <button class="btn small ghost" data-act="diag-env">查 看 运 行 环 境</button>
    </div>
  </div>
</div>
```

### B6.2 8 项自检（方法 + 数据源 + 三态文案）

| # | id / 名称 | 检查什么（实现） | 数据来源 | 🟢 通过示例 | 🔴/🟡 失败示例（人话） |
|---|---|---|---|---|---|
| 1 | `scripts` 脚本加载 | 逐个探测 8 个必备：`NIGHTINGALE_CONFIG`、`NGMotion`、`NGSfx`、`NG_SFX_PACKS`、`NGSaves`、`gsap`、`Swiper`、`tsParticles` | `window.*` 直读 | 「必需脚本 8/8 已加载」 | 「动效库（GSAP）没加载，动画会退化为无动画。检查 `js/vendor/` 是否被打进 APK」 |
| 2 | `stories` 故事注册 | ① 槽位总数 ② 每个槽位 `status` ③ `LIST_ISSUES` ④ 注册表 key 与路径一致性 ⑤ `meta.nights` 完整性 | `SAVE_SLOTS/STORY_SLOTS` + `LIST_ISSUES` + `window.NIGHTINGALE_STORIES` | 「8 个故事全部注册（记忆 5 · 故事 3）」 | 「《暗夜行》注册名写成了 `./story2.js`，实际路径 `./archive/stoy2.js`」 |
| 3 | `saves` 存档兼容 | ① 枚举 `nightingale.save.*` ② 每个 parse + 必填字段（`nights/settings/achievements`）③ 孤儿（id 无对应槽位）④ 迁移标记 `nightingale.migrate.v18` | `localStorage` + `ensureState` 的字段清单 | 「3 个存档，字段完整，无孤儿，迁移已完成」 | 「有 2 个存档属于已改名的故事，已备份但未挂载」 |
| 4 | `audio` 音效链路 | ① `AudioContext.state` ② `S.unlocked` ③ 玩家音量/开关 ④ 当前方案名与定制事件数 ⑤ **有效增益** = `volume × cfgVolume × event.gain` ⑥ BGM `scene/readyState/error` | `NGSfx.diag()`（$B1.3-5） | 「已解锁（running），增益 0.64，本故事定制 22 事件，BGM 就绪」 | 「浏览器还没收到第一次点击，音频被策略挂起（suspended）。点一下屏幕即可」 |
| 5 | `assets` 素材缺失 | ① 遍历当前故事 `cfg.bgm` 的 url ② 用 `NGSfx.probeBgm(urls)` 探测（`new Audio(); preload='metadata'`，1500ms 超时，session 缓存）③ 8 份音效配置是否就位 | `NGSfx.diag().bgm` + `probeBgm` + `musicFileOf` | 「BGM 引用 2 个，全部可播（2/2）」 | 「故事引用了 `bgm/3.mp3`，但 `music/bgm/` 里没有这个文件 → 该故事没有背景音乐（不影响剧情）」 |
| 6 | `theme` 主题完整性 | 必需字段：`colors.bg/ink/inkDim/accent/accentDeep/line`、`typography.fontFamily`、`background`；缺哪个 → 回退到 `CFG.defaultTheme` | `resolveTheme(currentThemeId)` + `CFG.themes` | 「主题『夜』字段齐全（6 色 + 排版 + 背景）」 | 「主题『青雾』缺少 `colors.line`，已回退到默认主题的线色」 |
| 7 | `perf` 性能开关 | DPR / `reduced-motion` / 层开关（极光·颗粒·粒子）/ 浓淡值 / tsParticles 粒子计数（`container.particles.count`，取不到按 0 不报警）；Canvas 星/尘/萤火仅作说明行 / 是否低端机路径 | `window.devicePixelRatio`、`MO.reduce`、`S.settings.bgOff`、`bgIntensity()`、`themeBackground()`、`ngTspParticleCount()` | 「DPR 1.5（已封顶），tsParticles 粒子 7 个，动效全开」 | 「tsParticles 粒子 52 个（超过 44）+ 极光 + 颗粒全开，低端机可能掉帧。关掉极光与粒子」 |
| 8 | `storage` 存储 | ① 可用性（写 1 字节即删）② 占用估算（Σ key+value 长度 ×2）③ 键数量 ④ 配额异常捕获 | `localStorage` | 「可用，占用 128KB / 约 5MB，47 个键」 | 「localStorage 不可用（隐私模式 / 配额已满），本次进度不会保存」 |

> v1.8-r2 实现修订（2026-10-24）：诊断第 7 项只统计 tsParticles 粒子 —— 与 story-spec §21 / motion-spec §7 第 9 条同口径

**统一产出结构**

```js
{
  at: 1767286400000,
  overall: 'ok' | 'warn' | 'block',
  checks: [ { id:'scripts', level:'ok', name:'脚本加载', summary:'必需脚本 8/8 已加载', detail:[ 'GSAP 3.13', 'Swiper 11', … ] } ],
  issues: [ ListIssue & { source:'engine'|'list'|'diag' } ]
}
```

### B6.3 分级规则与「人话」映射

**三级定义**

| level | 定义 | 打扰策略 |
|---|---|---|
| `block` 阻断 | 会导致「玩不下去 / 故事打不开 / 进度不保」 | 才走**进入前报告**弹层；占位牌可见 |
| `warn` 警告 | 影响体验但不挡路（缺 BGM / 某层降级 / 迁移未完成） | 只在面板内标记，**不弹 toast、不打断游戏** |
| `info` 提示 | 引擎的自我说明（探测未命中 / 清单缺失 / 主题回退） | 只进折叠细节；**不弹任何东西** |

**总状态合成**：`issues.some(block) → block`；否则 `some(warn) → warn`；否则 `ok`。**不得出现「总状态绿但某项红」**（`overall` 由 `checks` 与 `issues` **同一份数据**算出）。

**人话原因映射表（`HUMAN` 常量，16 条）**

| code | level | 人话标题（≤18 字） | 人话原因（≤40 字） | 动作建议 |
|---|---|---|---|---|
| `SCRIPT_MISSING` | block | 「音效层没加载」 | 「`js/sfx.js` 不在包里。检查 `js/` 是否齐全」 | 检查 `js/` |
| `GSAP_MISSING` | warn | 「动效库没加载」 | 「动画会退化为无动画，剧情照常」 | 检查 `js/vendor/` |
| `LIST_ABSENT` | info | 「没读到故事清单」 | 「不影响游玩，已改用序号探测」 | 跑 `tools/scan.py` |
| `LIST_INVALID` | warn | 「故事清单格式不对」 | 「已退回序号探测，请重新生成清单」 | 跑 `tools/scan.py` |
| `LIST_NAMING` | warn | 「《X》命名不合规范」 | 「`Story1.js` 应为 `story1.js`，探测找不到它」 | 改名 |
| `STORY_MISSING` | block | 「《X》没加载出来」 | 「文件不在该路径，或第 1 行注册名写错」 | 复制报告给开发者 |
| `STORY_KEY_MISMATCH` | block | 「《X》的注册名写错了」 | 「第 1 行与实际路径不一致，按提示那行改」 | 改第 1 行 |
| `STORY_DUP_TITLE` | warn | 「两个故事同名」 | 「卡片会重名，改其中一份的 `meta.title`」 | 改名 |
| `STORY_UNLOADABLE` | block | 「《X》打不开」 | 「加载失败，已保留原存档不动」 | 复制报告 |
| `MIGRATE_PARTIAL` | warn | 「旧存档迁移没做完」 | 「部分存档仍挂在旧名下，下次启动会再试」 | 重启一次 |
| `ORPHAN_SAVE` | warn | 「有存档挂了空档」 | 「2 个存档不对应任何故事，已备份未删除」 | 面板内可删 |
| `BGM_MISSING` | warn | 「《X》没有背景音乐」 | 「引用的 mp3 不存在，该场景静音（不影响剧情）」 | 补齐文件 |
| `AUDIO_SUSPENDED` | info | 「音频等待第一次点击」 | 「点一下屏幕就会响」 | 点屏幕 |
| `AUDIO_LOCKED` | warn | 「浏览器把声音挡住了」 | 「iOS 需在设置里允许自动播放，或先点屏幕」 | 点屏幕 |
| `THEME_FALLBACK` | info | 「主题少了个颜色」 | 「《青雾》缺 `colors.line`，已用默认主题」 | 补字段 |
| `STORAGE_UNAVAILABLE` | block | 「进度存不下来」 | 「localStorage 不可用（隐私模式 / 配额满）」 | 换普通窗口 |

### B6.4 一键复制格式（纯文本 · 稳定契约）

```
【夜莺 · 诊断报告】
时间 2026-01-01 21:04:11   协议 file:   UA Mozilla/5.0 (Linux; Android 13) …
总状态 警告（7/8 通过，1 警告，0 提示）
故事 8 个（记忆 5 · 故事 3） · 清单 v1.8（strict:false，2026-01-01 生成）

[通过] 脚本加载 —— 必需脚本 8/8 已加载
[通过] 故事注册 —— 8 个故事全部注册（记忆 5 · 故事 3）
[通过] 存档兼容 —— 3 个存档，字段完整，无孤儿
[通过] 音效链路 —— 已解锁，增益 0.64，定制 22 事件
[警告] 素材缺失 —— BGM 缺失
  原因：故事引用了 bgm/3.mp3，music/bgm/ 下没有该文件
  细节：story=./memory/story3.js  url=./music/bgm/3.mp3  readyState=0  error=4
[通过] 主题完整性 —— 主题『夜』字段齐全
[通过] 性能开关 —— DPR 1.5（已封顶），tsParticles 粒子 7 个（阈值 ≤44）；Canvas 星 220 + 尘 46 + 萤火 0 个（自有绘制，不计入）
[通过] 存储 —— 可用，占用 128KB / 47 键

—— 运行环境 ——
链接      file:///android_asset/nightingale.html
故事      ./memory/story1.js · 抑郁生活的一天
当前牌位  抑郁生活的一天
本地存储  可用
运行环境  webcat 未注入 · 动效 GSAP · 追踪 debug.js
视口      1080×2400 · DPR 3
UA        …
```

> v1.8-r2 实现修订（2026-10-24）：诊断第 7 项只统计 tsParticles 粒子 —— 与 story-spec §21 / motion-spec §7 第 9 条同口径

| 规则 | 说明 |
|---|---|
| 编码 | `\n` 换行（不用 `\r\n`）；无 HTML、无 ANSI 色 |
| 顺序 | 8 项固定顺序；问题按 `block > warn > info`，同级按发生时间 |
| 占位 | 缺失字段写 `—`，不省略行（保持结构稳定，便于开发者比对） |
| 长度 | 单条问题 ≤ 6 行；总报告 ≤ 120 行（超出截断并写「…另有 N 条」） |
| 降级 | 无 `navigator.clipboard` → 弹只读 `<textarea>`（自动全选）+「长按复制」，**不静默失败** |

### B6.5 实时重跑（不刷新、不重建状态）

```js
async function rerunDiagnostics(){
  const t0 = performance.now();
  const next = await diagRun();                 // 8 项全跑（同步 + 1 个异步素材项）
  DIAG_STATE.last = next;                        // 只替换数据
  const host = panelEl() && panelEl().querySelector('[data-diag-list]');
  if (host){                                     // 只换列表 + 状态灯 + 时间戳
    host.innerHTML = diagListHTML(next);
    patchNode(panelEl().querySelector('.diag-hero'), elFromHTML(diagHeroHTML(next)));
  }
  DIAG_STATE.lastMs = Math.round(performance.now() - t0);   // 目标 ≤800ms（通常 <50ms）
}
```

| 保证 | 做法 |
|---|---|
| 不刷新页面 | 纯 DOM 局部替换 |
| 不重建游戏状态 | 不碰 `S / CFG / 面板栈` |
| 结果带新时间戳 | `data-diag-at` 文本更新 |
| ≤800ms | 8 项均本地读取；唯一异步（素材探测）走 session 缓存，二次重跑为 0ms |
| 音效 | 面板开一次 `sfx('panelOpen')`，关一次 `sfx('panelClose')`，重跑**不响** |

### B6.6 与 `noteEntryIssue` / `debug.js` / `docs/bug.js` 的关系

| 对象 | v1.8 后的定位 | 兼容保证 |
|---|---|---|
| `noteEntryIssue(reason, detail, opts)` | **统一入口**：既进 `entryIssues`（进游戏前弹层）又进 `DIAG_STATE.issues`（诊断中心）。`opts.code/level/hint` 可选 | 旧调用（1–2 个参数）行为不变；已有 6 处调用全部零改动 |
| `debug.js` / `NGTrace` | **仍然完全可选**：删掉它 8 项自检照跑（自检**不**调用 `NGTrace`，只在存在时读 `digest()` 补「最近 3 条时间线」） | 无 `debug.js` 时 `window.NGTrace` 为 `undefined`，所有读取都 `if (window.NGTrace)` 保护 |
| `NGTrace` 时间线 | 每条可带 `level`（`blocker/warn/info`）与 `hint`（人话）——**可选字段**，旧调用不传不报错 | `debug.js` 的 `push()` 增 2 个可选形参 |
| `docs/bug.js` | 追加 4 条：`BUG-LOAD-02`（槽位 id 随路径漂移）、`BUG-BGM-01`（`music/bgm/` 为空）、`BUG-DIAG-01`（报告不可读）、`BUG-ACH-01`（未解锁泄露 `desc`） | 沿用 `NIGHTINGALE_BUGFIX_LOG` 结构：现象 / 根因 / 修法 / 验收 |
| 进入前报告 | **保留**，但只承载 `block` 级 + 一条「查看全部自检项」；`warn/info` 不再弹 | PRD §6.4「不打扰原则」 |

---

## B7. 音效与 BGM（R6）

### B7.1 8 份音效配置（逐份 · 事件 → 音色 → gain → throttle）

> 全部为**纯数据**改动；引擎已支持每事件 `tone / gain / rate / throttle / delay`（`js/sfx.js:622 mergeStoryEvent`），**不需要改播放链路**。`rate` 会同时缩放频率与时长（`playTone` L473–480），用于同音色的「质感微调」。

**共通红线（8 份逐条自检）**

- [ ] 覆盖高频 8 类：`type / punct / comma / para / choices / choice / clue / ending`，`volume` 显式写明
- [ ] 新 5 事件（`toggle/tab/slider/wheel/save`）可省，但**写了就必须与本故事同族音色**
- [ ] `volume` 落在 **0.80–0.92**；单事件 `gain ≤ .8`；`type.throttle ≥ 70`
- [ ] 同一故事内**不出现两把完全不同的金属铃**（`chime*` 与 `bell*` 二选一，或明确分工「线索」vs「成就」）

#### ① `music/storymusic1.js` · 抑郁生活的一天 —— 纸 / 木头 / 极轻（`volume .85`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .30 | 75 | — | 铅笔尖（保留 v1.7） |
| `punct` | `tap` | .45 | 120 | — | 指甲轻叩 |
| `comma` | `tick` | .22 | 100 | — | — |
| `para` | `waxpaper` | .30 | 800 | .96 | 一口气（改用蜡纸，比 `air` 更「纸」） |
| `choices` | `paper` | .50 | 200 | — | 纸页轻翻 |
| `choice` | `knock` | .65 | — | **.92** | 闷木（更沉） |
| `clue` | `chime2` | .50 | 150 | — | **去掉 `chime3`**，不制造奖励感 |
| `memory` | `chime2` | .48 | 150 | .98 | 与 clue 同族 |
| `bond` | `chime2` | .46 | 200 | .95 | 三条收获同一把铃（听感统一） |
| `achievement` | `bell` | .42 | 300 | — | 克制 |
| `night` | `bell2` | .46 | 300 | — | — |
| `hotspot` | `glass` | .42 | 100 | — | 玻璃细响 |
| `clock` | `pulse` | .40 | 900 | — | — |
| `ending` | `swell` | .70 | — | **.94** | 更沉 |
| `start` | `swell2` | .55 | — | — | — |
| `title` | `air2` | .40 | — | — | — |
| `skip` | `tick` | .28 | 120 | — | — |
| `click` | `tap` | .32 | 80 | — | — |
| `error` | `thud` | .60 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .40 | 150 | — | — |
| `theme` | `chime` | .40 | 200 | — | — |
| `slot` | `paper` | .40 | 150 | — | — |
| `toggle` | `lever` | .50 | 120 | — | 木石族 |
| `tab` | `paper2` | .48 | 150 | — | — |
| `slider` | `dot` | .35 | 200 | — | — |
| `wheel` | `dot` | .26 | 110 | — | — |
| `save` | `air2` | .32 | 200 | — | — |

#### ② `music/storymusic2.js` · 上学的一天 —— 铃 / 粉笔 / 走廊混响（`volume .88`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .34 | 70 | **1.06** | 粉笔，更脆 |
| `punct` | `tap` | .46 | 120 | — | — |
| `comma` | `tick` | .24 | 100 | — | — |
| `para` | `xuan` | .32 | 780 | — | 宣纸（干净） |
| `choices` | `paper2` | .52 | 200 | — | 书页 |
| `choice` | `knock` | .70 | — | 1.00 | 课桌闷响 |
| `clue` | `chime` | .55 | 150 | — | 清铃 |
| `memory` | `chime2` | .52 | 150 | — | — |
| `bond` | `chime3` | .50 | 150 | — | — |
| `night` | `bell2` | **.62** | 300 | — | **全故事最响的一记**（打铃） |
| `achievement` | `bell` | .46 | 300 | — | — |
| `hotspot` | `glass` | .50 | 100 | — | 窗玻璃 |
| `clock` | `pulse` | .45 | 900 | — | — |
| `ending` | `swell` | .70 | — | **1.04** | 唯一「亮」的结局（略上扬） |
| `start` | `swell2` | .56 | — | — | — |
| `title` | `air2` | .40 | — | — | — |
| `skip` | `tick` | .28 | 120 | — | — |
| `click` | `tap` | .34 | 80 | — | — |
| `error` | `thud` | .62 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .40 | 150 | — | — |
| `theme` | `chime` | .42 | 200 | — | — |
| `slot` | `paper` | .40 | 150 | — | — |
| `toggle` | `lever` | .52 | 120 | — | — |
| `tab` | `paper2` | .50 | 150 | — | — |
| `slider` | `dot` | .36 | 200 | — | — |
| `wheel` | `dot` | .27 | 110 | — | — |
| `save` | `air2` | .34 | 200 | — | — |

#### ③ `music/storymusic3.js` · 末班车 —— 金属 / 玻璃 / 远处铁轨（`volume .86`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .26 | 85 | — | 几乎只是气音 |
| `punct` | `glass` | .30 | 140 | — | 短玻璃 |
| `comma` | `tick` | .20 | 110 | — | — |
| `para` | `air2` | .34 | 760 | — | — |
| `choices` | `paper` | .50 | 200 | — | — |
| `choice` | `knock` | .70 | — | **.88** | 车门（低、重） |
| `clue` | `chime` | .58 | 150 | **.96** | 长尾风铃 |
| `memory` | `chime2` | .50 | 150 | — | — |
| `bond` | `chime3` | .48 | 150 | — | — |
| `hotspot` | `glass` | .55 | 100 | — | — |
| `clock` | `pulse` | .50 | **900** | — | 时刻表 |
| `night` | `bell2` | .48 | 300 | — | — |
| `achievement` | `bell` | .46 | 300 | — | — |
| `ending` | `swell` | .75 | — | **.90** | 长尾 |
| `start` | `swell2` | .55 | — | — | — |
| `title` | `air2` | .40 | — | — | — |
| `skip` | `tick` | .26 | 120 | — | — |
| `click` | `tap` | .34 | 80 | — | — |
| `error` | `thud` | .64 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .40 | 150 | — | — |
| `theme` | `chime` | .42 | 200 | — | — |
| `slot` | `paper` | .40 | 150 | — | — |
| `toggle` | `clapper` | .48 | 120 | — | 金属同族（铃舌） |
| `tab` | `paper2` | .48 | 150 | — | — |
| `slider` | `dot` | .34 | 200 | — | — |
| `wheel` | `dot` | .26 | 110 | — | — |
| `save` | `air2` | .34 | 200 | — | — |

#### ④ `music/storymusic4.js` · 被遗忘的世界 —— 空 / 回声 / 风（`volume .84`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `air` | .22 | 90 | — | 气声 |
| `punct` | `air2` | .30 | 140 | — | — |
| `comma` | `air` | .18 | 110 | — | — |
| `para` | `wind` | .34 | 800 | — | 风（长起音） |
| `choices` | `air` | .35 | 220 | — | — |
| `choice` | `thud` | .50 | — | **.90** | 远处闷响 |
| `clue` | `chime` | .55 | 150 | **.96** | 带长尾 |
| `memory` | `shimmer` | .50 | 200 | — | 微光（空灵） |
| `bond` | `chime3` | .46 | 150 | — | — |
| `hotspot` | `air2` | .34 | 100 | — | — |
| `night` | `bell3` | .44 | 300 | — | 远处的钟 |
| `achievement` | `bowl` | .44 | 300 | — | 钵（不用金属铃） |
| `ending` | `swell2` | .70 | — | — | 冷、不上扬 |
| `start` | `veil` | .50 | — | — | 帷幕（噪声版） |
| `title` | `air2` | .38 | — | — | — |
| `skip` | `air` | .24 | 120 | — | — |
| `click` | `air2` | .30 | 80 | — | — |
| `error` | `low` | .55 | 300 | — | 低频（不用 thud 的「实体感」） |
| `panelOpen/Close` | `veil` / `air2` | .38 | 150 | — | — |
| `theme` | `shimmer` | .38 | 200 | — | — |
| `slot` | `air` | .34 | 150 | — | — |
| `toggle` | `lever` | .46 | 120 | — | — |
| `tab` | `xuan` | .46 | 150 | — | — |
| `slider` | `dot` | .30 | 200 | — | — |
| `wheel` | `dot` | .24 | 110 | — | — |
| `save` | `hiss` | .26 | 200 | — | 磁带嘶声（最轻） |

> **本故事禁用 `glass` / `bell` / `bell2`**（太「实体」，破坏「几乎没有实体声」的设定）。

#### ⑤ `music/storymusic5.js` · 少了一样 —— 瓷 / 纸箱 / 胶带（`volume .86`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .30 | 78 | — | — |
| `punct` | `tap` | .40 | 120 | — | — |
| `comma` | `tick` | .22 | 100 | — | — |
| `para` | `waxpaper` | .30 | 800 | — | 胶带/纸 |
| `choices` | `paper` | .48 | 200 | — | 纸箱 |
| `choice` | `knock` | .62 | — | **.95** | 纸箱闷 |
| `clue` | `chime2` | .50 | 150 | — | — |
| `memory` | `chime2` | .48 | 160 | — | — |
| `bond` | `chime3` | .46 | 200 | — | — |
| `hotspot` | `glass` | .50 | 100 | **1.10** | 瓷器 |
| `night` | `bell2` | .50 | 300 | — | — |
| `achievement` | `bell` | .44 | 300 | — | — |
| `ending` | `swell` | **.58** | — | **.96** | **最安静的一个结局**（配一记 `hotspot` 瓷器轻碰） |
| `start` | `swell2` | .50 | — | — | — |
| `title` | `air2` | .38 | — | — | — |
| `skip` | `tick` | .26 | 120 | — | — |
| `click` | `tap` | .30 | 80 | — | — |
| `error` | `thud` | .58 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .38 | 150 | — | — |
| `theme` | `chime` | .40 | 200 | — | — |
| `slot` | `paper` | .38 | 150 | — | — |
| `toggle` | `lever` | .48 | 120 | — | — |
| `tab` | `waxpaper` | .44 | 150 | — | — |
| `slider` | `dot` | .32 | 200 | — | — |
| `wheel` | `dot` | .25 | 110 | — | — |
| `save` | `air2` | .30 | 200 | — | — |

#### ⑥ `music/storymusic_stoy1.js` · 睡眠药店 —— 玻璃 / 金属 / 低语（**新建**，`volume .88`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .32 | 80 | — | 干 |
| `punct` | `tap` | .45 | 120 | — | — |
| `comma` | `tick` | .24 | 100 | — | — |
| `para` | `paper2` | .34 | 780 | — | 药单纸 |
| `choices` | `paper2` | .50 | 200 | — | — |
| `choice` | `glass` | .62 | — | — | 药瓶轻碰 |
| `clue` | `chime` | .58 | 150 | **1.08** | 玻璃铃 |
| `memory` | `chime2` | .52 | 150 | — | — |
| `bond` | `chime3` | .50 | 150 | — | — |
| `hotspot` | `glass` | .52 | 100 | — | — |
| `night` | `bell2` | .55 | 300 | — | 远处门铃 |
| `clock` | `pulse` | .45 | 900 | — | 营业时间 |
| `achievement` | `bell` | .46 | 300 | — | — |
| `ending` | `swell` | .72 | — | **.92** | 小空间、收着 |
| `start` | `swell2` | .54 | — | — | — |
| `title` | `air2` | .40 | — | — | — |
| `skip` | `tick` | .28 | 120 | — | — |
| `click` | `tap` | .32 | 80 | — | — |
| `error` | `thud` | .62 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .40 | 150 | — | — |
| `theme` | `chime` | .42 | 200 | — | — |
| `slot` | `paper` | .40 | 150 | — | — |
| `toggle` | `lever` | .52 | 120 | — | — |
| `tab` | `paper2` | .48 | 150 | — | — |
| `slider` | `dot` | .34 | 200 | — | — |
| `wheel` | `dot` | .26 | 110 | — | — |
| `save` | `air2` | .34 | 200 | — | — |

#### ⑦ `music/storymusic_stoy2.js` · 暗夜行 —— 风 / 引擎 / 翅（**新建**，`volume .90`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `air` | .26 | **70** | **.92** | 风掠过字 |
| `punct` | `air2` | .34 | 130 | — | — |
| `comma` | `air` | .20 | 100 | — | — |
| `para` | `wind` | .38 | 760 | — | 最强的风 |
| `choices` | `paper` | .42 | 200 | — | — |
| `choice` | `thud` | .55 | — | **1.05** | 脚步 |
| `clue` | `chime` | .56 | 150 | — | — |
| `memory` | `chime2` | .50 | 150 | — | — |
| `bond` | `low` | .44 | 220 | — | 低频（速度感） |
| `hotspot` | `glass` | .45 | 100 | — | — |
| `night` | `bell2` | .52 | 300 | — | — |
| `clock` | `pulse` | .44 | 900 | — | — |
| `achievement` | `bell` | .48 | 300 | — | — |
| `ending` | `swell` | .75 | — | **1.02** | 唯一「向上」的收尾 |
| `start` | `swell2` | .58 | — | — | — |
| `title` | `air2` | .40 | — | — | — |
| `skip` | `air` | .24 | 120 | — | — |
| `click` | `tap` | .32 | 80 | — | — |
| `error` | `thud` | .64 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .40 | 150 | — | — |
| `theme` | `chime` | .42 | 200 | — | — |
| `slot` | `paper` | .40 | 150 | — | — |
| `toggle` | `lever` | .52 | 120 | — | — |
| `tab` | `paper2` | .46 | 150 | — | — |
| `slider` | `dot` | .34 | 200 | — | — |
| `wheel` | `dot` | .27 | 110 | — | — |
| `save` | `air2` | .34 | 200 | — | — |

#### ⑧ `music/storymusic_stoy3.js` · 杯底 —— 瓷 / 水 / 茶馆（**新建**，`volume .88`）

| 事件 | 音色 | gain | throttle | rate | 说明 |
|---|---|---|---|---|---|
| `type` | `tick` | .28 | 82 | **1.12** | 清脆 |
| `punct` | `tap` | .42 | 120 | **1.15** | 瓷 |
| `comma` | `tick` | .22 | 100 | — | — |
| `para` | `xuan` | .32 | 780 | — | — |
| `choices` | `paper` | .44 | 200 | — | — |
| `choice` | `knock` | .60 | — | **1.10** | 瓷底 |
| `clue` | `chime2` | .52 | 150 | — | — |
| `memory` | `shimmer` | .48 | 200 | — | 水光 |
| `bond` | `chime3` | .46 | 180 | — | — |
| `hotspot` | `glass` | .50 | 100 | **1.20** | 水 |
| `night` | `bell2` | .50 | 300 | — | — |
| `achievement` | `bowl` | .46 | 300 | — | 钵（茶馆感） |
| `ending` | `swell2` | .65 | — | — | — |
| `start` | `swell2` | .52 | — | — | — |
| `title` | `air2` | .38 | — | — | — |
| `skip` | `tick` | .26 | 120 | — | — |
| `click` | `tap` | .30 | 80 | — | — |
| `error` | `thud` | .60 | 300 | — | — |
| `panelOpen/Close` | `air` / `air2` | .38 | 150 | — | — |
| `theme` | `chime` | .40 | 200 | — | — |
| `slot` | `paper` | .38 | 150 | — | — |
| `toggle` | `lever` | .50 | 120 | — | — |
| `tab` | `xuan` | .46 | 150 | — | — |
| `slider` | `dot` | .32 | 200 | — | — |
| `wheel` | `dot` | .25 | 110 | — | — |
| `save` | `air2` | .32 | 200 | — | — |

### B7.2 BGM 合成方案（离线程序合成 · 无版权风险）

#### 合成器架构（`tools/make_bgm.py`）

```
[Score 数据] → [Voice 合成] → [混音总线] → [卷积混响] → [循环化] → [响度归一] → build/bgm/N.wav
      │             │                │              │             │
      │             ├ pad     (2×detuned sine/triangle + 慢 LFO 滤波)
      │             ├ pluck   (sine + exp 包络, 2–3 泛音)
      │             ├ bell    (FM: 1 : 2.76 : 5.40 非谐泛音 + 长衰减)
      │             ├ noise   (白噪 + butter 带通/高通, 用于风/雨/走廊)
      │             └ pulse   (低频正弦短包络, 铁轨/引擎)
      └ 每首曲子 = 层列表 + 单层参数 + 事件时刻表（全部用「帧数整数」表达，保证循环对齐）
```

| 模块 | 实现 | 关键参数 |
|---|---|---|
| pad | 2 个失谐正弦（±0.15Hz）+ 1 个三角波，`butter` 低通 900Hz | attack 3–8s，几乎无 LFO 幅度（`±0.02`） |
| pluck | 正弦 + `exp(-t/τ)`，τ = 0.6–1.4s，加 2 泛音（×2、×3） | 触发式，避免规律节奏 |
| bell | FM：`carrier × (1 + 0.35·sin(2.76ωt) + 0.18·sin(5.40ωt))` | 衰减 2.4–3.6s，用于「钟 / 瓷」 |
| noise | `np.random.default_rng(seed)` → `scipy.signal.butter` 带通 + 缓慢中心频率扫描 | 风 300–900Hz、雨 >3kHz、走廊 400–1200Hz |
| pulse | 正弦 60–95Hz + 指数包络（attack 8ms, decay 220ms） | 铁轨 1.2s 一次、引擎 2.0s 一次 |
| 混响 | 合成 IR：指数衰减噪声 1.2–3.2s（`np.exp(-t*k)`），`scipy.signal.fftconvolve(x, ir, 'full')[:len(x)]` | 湿声比例 0.28–0.45 |
| 高通 | `butter(2, 45/(sr/2), 'high')` | **去掉 0–40Hz 超低频**（手机扬声器放不出、只耗电） |

#### 每首曲目参数（8 首，全部 `44.1kHz / 单声道 / −18 LUFS`）

| 文件 | 故事 | 时长 L | 根音 / 调式 | 层 | 事件 | 目标体积 |
|---|---|---|---|---|---|---|
| `main.mp3` | 夜莺（主故事 · 第七夜·听雨） | **50s** | A1=55Hz（A 小调 pad：A2/C3/E3） | 夜雨噪声（1400–5200Hz）+ 房间 pad + 低频气层 | 记忆铃每 ~9s（7–11s 随机），A 小调五声；**无节拍无脉冲**（框架叙事克制） | ≈588KB |
| `1.mp3` | 抑郁生活的一天 | **48s** | A1=55Hz pad（上叠 A2/E3） | pad + pluck + 空调嗡（100Hz + 3 次谐波） | 极简单音 pluck：每 6s 一记，音高从 A 小调五声随机 | ≈576KB |
| `2.mp3` | 上学的一天 | **52s** | C3=130.8Hz | pad + 远处钟（bell）+ 走廊底噪 | 钟每 8s 一记（间隔抖动 ±1.4s） | ≈624KB |
| `3.mp3` | 末班车 | **56s** | D2=73.4Hz | 铁轨脉冲（1.2s）+ 金属泛音 + 细雨 | 脉冲严格 1.2s 网格；细雨连续 | ≈672KB |
| `4.mp3` | 被遗忘的世界 | **50s** | F2=87.3Hz | 空房间混响（IR 3.2s）+ 风噪 | 无节拍、无旋律 | ≈600KB |
| `5.mp3` | 少了一样 | **44s** | D2=73.4Hz | 低频 drone + 瓷响 | 瓷响 2 次（t≈6s、38s），间隔 ≈32s | ≈528KB |
| `stoy1.mp3` | 睡眠药店 | **46s** | G2=98Hz | 小空间混响（1.2s）+ 低语层（3 formant 噪声 + 3–4Hz 幅度调制） | 药瓶轻碰 6–8 次（随机 4–7s） | ≈552KB |
| `stoy2.mp3` | 暗夜行 | **54s** | A1=55Hz | 风声（扫频 300→900Hz）+ 低频推进（2.0s） | 推进严格 2.0s 网格（有速度感、**不开鼓**） | ≈648KB |
| `stoy3.mp3` | 杯底 | **42s** | C3=130.8Hz | 水滴 + 瓷杯轻碰 + 人声底噪（低通 500Hz，−34dB） | 水滴 5 次（随机 6–9s） | ≈504KB |

> 体积校验：96kbps = 12KB/s；最长 56s → 672KB ≤ 700KB ✅；main 50s → 588KB ✅；合计 ≈5.2MB ≤ 6MB ✅。

#### 无缝循环做法（关键）

1. **长度先定，再量化 LFO**：先选 `L`（秒），把所有 LFO / 调制频率量化成 `k / L`（k 为整数）→ 所有调制在 `t=L` 处相位归零。
2. **渲染 `L + tail`（tail = 混响长度 + 0.5s），把尾巴折回头部**：
   ```python
   y = synth(L + tail)
   n = int(L * sr)
   out = y[:n].copy()
   out[:int(tail*sr)] += y[n:n+int(tail*sr)]      # 尾音绕回开头 → 循环处无能量跳变
   ```
3. **不做首尾淡入淡出**（会产生 PRD 禁止的「静音断层」）；折回后信号本身是循环连续的。
4. **过零兜底**：若 `|out[0] - out[-1]| > 0.02`，把整段再偏移 `k` 个样本（`k ≤ 64`）使接缝处差值最小（消除 DC 台阶）。
5. **编码器 padding**：ffmpeg/libmp3lame 会在头尾留 ≤26ms 的编码延迟。本方案的每首曲子都有**持续 drone/pad 铺底**，26ms 的空隙在听感上表现为「呼吸」而非「断层」；同时用 `-write_xing 1` 写入 gapless 信息（Chrome/WebView 会据此裁掉 padding）。
6. **运行时兜底**：既有 `el.loop = true` + `ended` 事件重播（`js/sfx.js:808-815`），不再新增逻辑。

#### 响度归一与 `ffmpeg` 编码参数（逐字可执行）

```bash
# 1) 合成 → build/bgm/N.wav（float32 → 16bit PCM，无头无尾静音）
python3 tools/make_bgm.py --all

# 2) 编码（单声道 / 96kbps / 44.1k / −18 LUFS / 峰值 ≤ −3dBFS / 去超低频）
for f in build/bgm/*.wav; do
  name=$(basename "$f" .wav)
  ffmpeg -y -hide_banner -loglevel error -i "$f" \
    -af "highpass=f=45,loudnorm=I=-18:TP=-3:LRA=8,aresample=44100" \
    -ac 1 -ar 44100 -c:a libmp3lame -b:a 96k \
    -write_xing 1 -id3v2_version 0 \
    "music/bgm/${name}.mp3"
done

# 3) 体积与响度验收
ls -l music/bgm/*.mp3                      # 单文件 ≤ 700KB，合计 ≤ 6MB
for f in music/bgm/*.mp3; do
  ffmpeg -hide_banner -i "$f" -af ebur128 -f null - 2>&1 | grep -E "^ *I:|Peak:" | tail -2
done                                        # I ≈ -18 LUFS，Peak ≤ -3 dBFS
```

#### 文件命名与配置对接（**`.wav` → `.mp3` 必须同步**）

| 现状 | v1.8 |
|---|---|
| `storymusic1.js`：`bgm/1.wav`（active `game`） | `bgm/1.mp3` + **新增 `ending`** |
| `storymusic2.js`：`bgm/2.wav` | `bgm/2.mp3`（`game` + `ending` 保留） |
| `storymusic3.js`：`bgm/1.wav`（复用） | **`bgm/3.mp3`**（独立曲）+ `ending` 同 url |
| `storymusic4.js`：`bgm/4.wav`（**整块被注释**） | **解除注释** + `bgm/4.mp3` |
| `storymusic5.js`：`bgm/5.wav`（**整块被注释**） | **解除注释** + `bgm/5.mp3` |
| 无 | `storymusic_stoy1~3.js`：`bgm/stoy1~3.mp3` |
| 无（BUG-BGM-01：文件缺失，`musicFileOf()` 静默回退） | **v1.8 修复**：`storymusic_main.js`：`bgm/main.mp3`（新合成独立曲）+ `bgm.title`（框架故事封面雨声，仅主故事配置在场时响） |

配置写法（8 份统一，数值按 §B7 音量区间）：

```js
  /* 背景音乐：路径相对 music/ 目录（js/sfx.js 的 absUrl 会拼 ./music/ 前缀）
     · game   : 正文循环曲（loop:true）
     · ending : 结局变体 —— 复用同一文件，只改音量/淡入/loop（零新增文件）
     · title  : 故意不写 —— 标题屏静音，避免「一进标题就剧透场景」 */
  bgm: {
    game:   { url: 'bgm/1.mp3', volume: 0.20, loop: true,  fade: 2.2 },
    ending: { url: 'bgm/1.mp3', volume: 0.26, loop: false, fade: 3.2 }
  }
```

| 故事 | `game.volume` | `ending.volume` | `ending.fade` |
|---|---|---|---|
| main 夜莺（主故事） | .19（`title` .16） | .25 | 3.4 |
| 1 抑郁生活 | .20 | .26 | 3.2 |
| 2 上学 | .22 | .28 | 3.0 |
| 3 末班车 | .21 | .27 | 3.4 |
| 4 被遗忘 | .18 | .24 | 3.6 |
| 5 少了一样 | .20 | .26 | 3.2 |
| stoy1 睡眠药店 | .22 | .28 | 3.0 |
| stoy2 暗夜行 | .24 | .30 | 2.8 |
| stoy3 杯底 | .18 | .24 | 3.4 |

> **不可写 `rate`**：`bgmItem()` 只透传 `url/volume/loop/fade`（`js/sfx.js:780-824`），写 `rate` 不会生效（也不会报错，属静默无效）。降速/变调必须另出一首文件（体积计入红线）。

### B7.3 6 条缺省回退规则（落地方式逐条写清）

| 情况 | 行为（代码路径） | 玩家可见 |
|---|---|---|
| 无 `music/storymusic_*.js` | `NGSfx.load()` → `loadScript` 404 → `cfg = null` → `setConfig(null)`；`eventSpec()` 落 ④ 内置默认 | 设置面板显示「内 置 合 成 音 色」 |
| 配置存在但某事件没写 | `eventSpec()`：`mergeStoryEvent` 遇 `undefined` 直接 `return true`（不改 out）→ 保留 `DEFAULT_EVENTS` | 听感无变化 |
| 配置引用 `bgm/x.mp3` 但文件不存在 | `startBgm()`：`el.error` → 记 `BGM.lastError`；`stopBgm()` 不借用他曲；**该场景静音** | 诊断第 5 项 🟡 指名文件与故事 |
| 有 `bgm.game` 但无 `bgm.title` | `render()` 的 title 分支 `storyBgm('title')` → `bgmItem('title')` 为 null → `stopBgm()` | 标题屏静音（现状一致） |
| 玩家关闭音效（`S.settings.sfx=false`） | `bgm()` 首行：`!S.user.on` → `stopBgm()`，BGM 一并停 | 设置里「已 关 闭」 |
| 移动端首次手势前 | `bgm()`：`!S.unlocked → BGM.pending = scene`；`unlock()` 里补起播 | 首次点击后接上 |

---

## B8. 两个新功能设计

### B8.1 N1 · 夜地图（分支可视化）

**数据来源（零新增存储）**

| 数据 | 来源 | 说明 |
|---|---|---|
| 节点 | `Object.keys(night.nodes)` | 全量 |
| 边 | `night.nodes[from].choices[].to` | **静态推导**，无需记录；只保留 `to` 存在于 `night.nodes` 的边 |
| 起点 | `night.startNode` | BFS 根 |
| 到访 | `ns.visited[nodeId]`（次数） | 0 = 未到过 |
| 当前 | `ns.node` | 高亮环 |
| 结局 | `night.nodes[id].ending` | 节点样式（实心双环） |

**选型：手写 SVG**（不用 Canvas、不引图库）

- 点击命中：SVG 元素天然命中（`<g data-id>`），Canvas 要自己算。
- 缩放：`viewBox` + `preserveAspectRatio` 自动适配；超宽/超高走 `.map-scroll` 容器滚动。
- 文本：节点无标题（配置里没有），标签只在 tooltip 里出现。

**布局算法（BFS 分层）**

```js
function buildNightGraph(night, ns){
  const nodes = night.nodes || {};
  const adj = {}; const indeg = {};
  Object.keys(nodes).forEach(id => { adj[id] = []; indeg[id] = 0; });
  Object.keys(nodes).forEach(from => {
    (nodes[from].choices || []).forEach(c => {
      const to = c && c.to;
      if (to && nodes[to] && adj[from].indexOf(to) < 0){ adj[from].push(to); indeg[to]++; }
    });
  });
  /* BFS 求层（不可达节点单独放最后一列，避免丢失） */
  const depth = {}; const q = [night.startNode];
  depth[night.startNode] = 0;
  while (q.length){
    const cur = q.shift();
    (adj[cur] || []).forEach(to => { if (depth[to] === undefined){ depth[to] = depth[cur] + 1; q.push(to); } });
  }
  let maxD = 0; Object.keys(depth).forEach(k => { maxD = Math.max(maxD, depth[k]); });
  Object.keys(nodes).forEach(id => { if (depth[id] === undefined) depth[id] = maxD + 1; });

  /* 列内排序：按入边来源列均值，减少交叉（一步就够，不做多次迭代） */
  const cols = {};
  Object.keys(nodes).forEach(id => { (cols[depth[id]] = cols[depth[id]] || []).push(id); });
  Object.keys(cols).forEach(d => cols[d].sort((a,b) => avgParentDepth(a, adj, depth) - avgParentDepth(b, adj, depth)));

  /* 几何：列间距 78，行间距 54，边距 34 */
  const X = d => 34 + d * 78, Y = (d, i) => 34 + i * 54;
  const pos = {};
  Object.keys(cols).forEach(d => cols[d].forEach((id, i) => { pos[id] = { x: X(Number(d)), y: Y(Number(d), i) }; }));
  const w = Math.max(320, 34 + (Number(maxD) + 2) * 78);
  const h = Math.max(240, 34 + Math.max(...Object.keys(cols).map(d => cols[d].length)) * 54);

  return { pos, adj, cols, w, h, visits: ns.visited || {}, current: ns.node, endings: Object.keys(nodes).filter(id => nodes[id].ending) };
}
```

**渲染（SVG 字符串，一次性）**

```html
<div class="panel map-panel">
  <div class="panel-inner">
    <div class="panel-head">
      <h2>{ICON grip-vertical}走 过 的 路</h2>
      <button class="icon-btn" data-act="close-panel">关 闭{ICON x}</button>
    </div>
    <p class="panel-tip">{夜名} · 到过 <b>{visitedN}</b> / {totalN} 个地方 · 点节点看详情</p>
    <div class="map-scroll">
      <svg class="map-svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
        <!-- 未走过的边：虚线 + 低透明；走过的边：实线 accent -->
        <path class="map-edge" d="M…C…" /> 
        <g class="map-node is-visited" data-act="map-node" data-id="wake" transform="translate(34,34)">
          <circle r="8"/><text>3</text>
        </g>
        <g class="map-node is-current" data-act="map-node" data-id="call" transform="translate(112,88)">
          <circle class="map-node__ring" r="12"/><circle r="8"/>
        </g>
      </svg>
    </div>
    <div class="map-legend">
      <span><i class="is-visited"></i>走 过</span>
      <span><i class="is-unvisited"></i>没 走 过</span>
      <span><i class="is-ending"></i>结 局</span>
    </div>
  </div>
</div>
```

| 交互 | 行为 | 音效 |
|---|---|---|
| 点节点 | 底部浮出 tooltip：「第 7 夜 · 第 2 层 · 到过 3 次 / 没到过」+ 是否结局 | `sfx('click')` |
| 点当前节点 | tooltip + 高亮环脉冲一次 | `sfx('click')` |
| 滚动 | `.map-scroll{overflow:auto;overscroll-behavior:contain}`（大图横向/纵向滚） | — |
| 返回 | 关闭 → 若从「夜」面板进入则 `panelBack` 回「夜」 | `sfx('panelClose')` |

**性能**：节点 ≤120 时 DOM 元素 ≈ 3×；`mapPulse` 只有 1 个 GSAP 目标（`opacity` 0.35↔1，1.8s yoyo）；无逐帧 Canvas；打开一次构建一次（无订阅、无 MutationObserver）。

### B8.2 N2 · 阅读统计（手记 / 年度报告）

**采集点（3 处，全部只加一行）**

| 采集点 | 锚点 | 增量 |
|---|---|---|
| 进入正文节点（每次 `render()` 的 game/ending 分支） | L3222–3232 之后 | `nodes += 1`；`chars += 纯文本长度`；`byNight[nightId].nodes += 1` |
| 做出选择 | `go()` L2025 之后 | `choices += 1` |
| 前台时长 | `boot()` 里的 1s 定时器（与 `updateClock` 同一条 `setInterval`） | 当 `view === 'game' && !document.hidden` 时 `ms += 1000`（单 tick 封顶 1000ms，切后台立即不计） |

```js
function freshStats(){
  return { firstAt: Date.now(), lastAt: Date.now(), ms: 0, chars: 0, nodes: 0, choices: 0,
           byHour: {}, byNight: {}, byDay: {} };
}
function statTick(kind, n, nightId){
  if (!S) return;
  if (!S.stats || typeof S.stats !== 'object') S.stats = freshStats();
  const st = S.stats;
  st.lastAt = Date.now();
  if (kind === 'node'){
    st.nodes += 1;
    st.chars += Math.max(0, Number(n) || 0);
    const d = new Date(), key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    const day = st.byDay[key] || (st.byDay[key] = { ms: 0, chars: 0 });
    day.chars += Math.max(0, Number(n) || 0);
    const nb = st.byNight[nightId] || (st.byNight[nightId] = { ms: 0, nodes: 0 });
    nb.nodes += 1;
    trimByDay(st);                                    // ≤400 天：超出删最早
  } else if (kind === 'choice'){
    st.choices += 1;
  }
}
function statTimeTick(){                              // 由 1s 定时器调用
  if (!S || view !== 'game' || document.hidden) return;
  if (!S.stats) S.stats = freshStats();
  const st = S.stats, d = new Date();
  st.ms += 1000;
  const hk = String(d.getHours());
  st.byHour[hk] = (st.byHour[hk] || 0) + 1000;
  const nb = st.byNight[S.currentNight] || (st.byNight[S.currentNight] = { ms: 0, nodes: 0 });
  nb.ms += 1000;
  const dk = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const day = st.byDay[dk] || (st.byDay[dk] = { ms: 0, chars: 0 });
  day.ms += 1000;
}
```

**聚合口径（写死，避免口径漂移）**

| 指标 | 口径 |
|---|---|
| 字数 | 「渲染出的纯文本字符数」累加（含标点，去 HTML 标签）；同一节点重复进入**重复计**（符合「读了多少」的直觉） |
| 时长 | **前台活跃秒**：`view==='game'` 且 `document.hidden === false` 时每秒 +1000ms；切后台、开面板、停在标题屏**都不计**；单 tick 上限 1000ms（防节流批量补时） |
| 夜晚数 | `S.unlockedNights.length`（不是 `byNight` 的键数） |
| 结局数 | `S.seenMemories.length` |
| 最常时段 | `byHour` 取最大值的键；并列时取更晚的小时 |
| 最长一夜 | `byNight` 里 `ms` 最大的夜晚 |
| 年度回顾 | 按 `byDay` 的月份聚合（12 格），「今年」= 当前自然年，「全部」= 全部历史 |

**报告页展示（`statsHTML()`）**

```html
<div class="panel stats-panel">
  <div class="panel-inner">
    <div class="panel-head"><h2>{ICON book}手 记</h2><button class="icon-btn" data-act="close-panel">关 闭{ICON x}</button></div>

    <!-- 5 张数据卡（2 列网格） -->
    <div class="stat-grid">
      <div class="ng-card stat-card"><b>18.4 万</b><span>读 过 的 字</span></div>
      <div class="ng-card stat-card"><b>6 时 12 分</b><span>停 留 的 时 间</span></div>
      <div class="ng-card stat-card"><b>74</b><span>做 过 的 选 择</span></div>
      <div class="ng-card stat-card"><b>23 点</b><span>最 常 出 现 的 时 刻</span></div>
    </div>

    <!-- 年度回顾：12 个月条形 -->
    <h3 class="stat-sec">今 年 的 脚 印</h3>
    <div class="stat-bars">
      <div class="stat-bar"><i style="--v:.42"></i><span>1</span></div>
      <!-- … 12 格 -->
    </div>

    <p class="panel-tip">统 计 只 存 在 本 机 · 换 设 备 不 会 带 走</p>
  </div>
</div>
```

| 项 | 规范 |
|---|---|
| 条形 | `width:calc(var(--v) * 100%)`，增长 transition **≤200ms**（PRD R3 第 7 项）；`reduced-motion` 无过渡 |
| 数字 | 用既有 `formatDuration()` / `formatNum()`（新写 2 个小工具，纯函数） |
| 入口 | 标题屏 dock「手 记」（`data-act="stats"`）；菜单不放（避免收集组拥挤） |
| 空态 | 无数据 → `.ng-empty`「还 没 有 脚 印」+「读 一 会 儿，这 里 就 会 有 数 字」 |

### B8.3 N4 最小项（顺带落地，工作量 2 行 + 1 个设置项）

| 项 | 做法 |
|---|---|
| 「朗读时静音打字音」 | 设置 › 阅读 新增开关 `settings.ttsMuteType`（默认 `true`）；`tickSfx()` 首行加 `if (S.settings.ttsMuteType && speaking) return;`（`speaking` 是既有 TTS 状态变量） |
| 「语速」 | 设置 › 系统 › 朗读 新增 3 档 chip（`.8 / 1.0 / 1.2`）→ `speechSynthesis` 的 `utterance.rate`；存 `settings.ttsRate`（默认 1.0） |

---

## B9. 任务列表（T1–T5 · 有序 · 含依赖与验收）

> 粒度 = 「一次 Turn 可完成的一批文件」；每个工单内部再分 A/B/C 子批次，**同工单内的子批次可并行**（不同区域、不同文件）。

### T1 · 基础设施：清单加载器 + 目录迁移 + 槽位 id 稳定化（P0）

- **负责文件**：`stories.list.js`(新)、`tools/scan.py`(新)、`index.html`（加载层 + 常量 + 迁移）、`nightingale.config.js`（L24–70）、`memory/story1~5.js`、`archive/stoy1~3.js`（各改第 1 行）
- **子批次**
  - **A · 目录与注册 key**：建 `memory/` `archive/`；`git mv` 8 个文件；逐个改第 1 行注册 key；`index.html` L748–758 预加载改 8 行 + 新增 `stories.list.js` 一行
  - **B · 清单与工具**：写 `stories.list.js`；写 `tools/scan.py`（扫描 + 生成 + `--check` + 从故事文件抓 `meta.title`）
  - **C · 加载器与迁移**：`loadStoryScript(file, opts)` / `fetchStoryConfig(file, opts)` 改造；`slotIdOf`；`loadManifest/normalizeManifest/probeDir/probeOne/loadPool/resolveStorySlots`；`migrateSlotIds`；`boot()` 三段式；`config.stories/storyFiles` 改路径
- **验收点**
  - [ ] `archive/` 3 个 + `memory/` 5 个 → 存档面板「故事」3 张、「记忆」5 张，标题副标题正确
  - [ ] 新增 `memory/story6.js`（key 写对）+ 清单补一行 → 6 张牌；**不跑 scan.py 也能出第 6 张**（续探）
  - [ ] 清单只列 `story2/story5` → 只出 2 张；`strict:true` 同样只 2 张
  - [ ] 断号 `story1/3/5` 全出；断 2 格 `story1/4` 只出 `story1`
  - [ ] 改坏 `archive/stoy2.js` 第 1 行 key → 灰色占位牌 + 诊断 `block`
  - [ ] 根目录与目录同名 → 1 张牌（目录版）+ 1 条 `info`
  - [ ] 全根目录旧布局（config 恢复旧值 + 删清单）→ 一切照旧（回归 v1.7）
  - [ ] `file://` 双击：8 张牌齐全，Network 无带 `?t=` 的 script 失败
  - [ ] 旧存档快照导入 → 迁移后每张牌「记忆/线索/成就/最近保存」逐项一致；`nightingale.migrate.v18` 只写一次；旧键仍在
  - [ ] 探测未命中：无 toast、无 `console.error`、进入前报告条数不增，诊断中心仅 1 条聚合 `info`
  - [ ] 首屏可交互 ≤ v1.7 + 200ms
- **依赖**：无（首个工单）

### T2 · 成就页重设计 + 七页统一视觉（P0/P1）

- **负责文件**：`index.html`（`achievementsHTML` 重写、`cluesHTML/logHTML/memoriesHTML/nightsHTML/gameMenuHTML/savesHTML/settingsHTML` 的视觉改造、`ensureState`、`checkAchievements`、`freshState`、`archiveCards/storyCards`、`onAct` 新 case、`PANEL_BUILDERS`、`mountSaveWheel`）、`css/panels.css`（令牌 + 成就 + 七页）、`css/saves.css`、`css/title.css`、`js/saves.js`、`nightingale.config.js`（成就 4 字段示例）
- **子批次**
  - **A · 令牌与七页**：`css/panels.css` 顶部令牌块；七页套 `.ng-card/.ng-empty/.ng-list-item`；`--i` 上限 12；焦点/滚动/间距
  - **B · 成就页**：`ACH_VIEW` + `achViewOf/achHow/applyAchView`；`achievementsHTML` 重写（5 层）；浮层；`MO.ringFill/achFlip/popIn/popOut` **调用侧**（实现见 T3）
  - **C · 存档失败占位牌**：`archiveCards/storyCards` 的 `broken/issueCode`；`js/saves.js` `cardHTML/fireSwitch`；`mountSaveWheel` 的 `onIssue`
- **验收点**
  - [ ] 成就页首屏：L1 环 + L2 筛选/排序 + L3 时间线 + L4/L5 网格，无横向滚动
  - [ ] 9 条全渲染；**未解锁 DOM 不含 `name`/`desc` 原文**（`grep` 验证）
  - [ ] 3 筛选 × 3 排序 = 9 组合结果正确；切换不重建、滚动保留
  - [ ] 浮层内容与 config 一一对应；5 种 `unlock.type` + `allClues/memoryMin/bondMin/condition` 人话正确
  - [ ] `hidden:true` 未解锁 → 剪影 + 谜面；解锁后完整
  - [ ] `rarity:'legend' + series:'结局'` 分组/角标正确；未写字段按派生归组
  - [ ] 旧存档（无 `achievementAt`）→ 时间「时 间 未 知」；解锁一条后仅该条有时间
  - [ ] 解锁时 `showToast` 不变、`sfx('achievement')` 恰好一次
  - [ ] 同屏 GSAP 目标 ≤12；CLS 目测 0；`reduced-motion` 无扫光/呼吸/翻卡
  - [ ] 七页 8 项逐格勾满；320/390/768 无横向滚动/截断/重叠
  - [ ] 灰色占位牌点击 → 直达诊断对应条目；不触发切档
- **依赖**：T1（占位牌需要槽位 `status`）

### T3 · 背景增强 B1–B6 + 动效接口（P1，B5 P0）

- **负责文件**：`js/motion.js`（§6 改造 + §10 新 API）、`index.html`（星空 IIFE、内联背景 CSS、`motionBg/applyBackground` 派生色、`render()/go()` 的 `sceneShift` 接线）、`css/panels.css`（成就/地图所需的动效降级样式，与 T2 协调）
- **子批次**
  - **A · 星空**：三层 + 幂律 + 萤火 + `MO.pointer()` 视差 + `__ngStarDim`
  - **B · 层与色**：`deriveBgTint` + `crossFadeFog`（双雾层）+ aurora `filter` 过渡 + glow 派生 + 雾噪点 + 暗角双渐变
  - **C · 转场与 API**：`sceneShift` + 接线（新夜/结局）；`ringFill/achFlip/popIn/popOut/mapPulse`
- **验收点**
  - [ ] B5：四角亮度下降、中心保留；正文对比度实测 ≥4.5:1
  - [ ] B1：鼠标左右移动，近层 1.2× / 远层 0.3× 位移差异可见；`parallax:0` 完全静止
  - [ ] B1b：尺寸直方图「小点占多数」
  - [ ] B2：`fireflies:true` → ≤8 个、呼吸错相；关闭后 `flies.length === 0`
  - [ ] B3：切 5 主题，雾/极光/辉光跟随；无闪烁；`#bg` 与 `#fx` 元素身份不变
  - [ ] B4：雾有可辨缓慢纹理流；`grain:false` 不报错
  - [ ] B6：换夜/结局 2s 转场；`reduced-motion` 直落
  - [ ] 性能 8 条红线逐条实测（含「拖浓淡零重建」、粒子 ≤44、DPR≤1.5、低端机 ±2fps）
- **依赖**：无强依赖（可与 T2 并行；`js/motion.js` 只本工单改）

### T4 · 诊断中心 + 8 份音效 + 8 首 BGM（P0/P1）

- **负责文件**：`index.html`（诊断面板与 8 项自检、`noteEntryIssue` 扩展、`reportHTML` 重写、`settingsHTML` sys 行、`PANEL_BUILDERS`、`onAct` 诊断 case、预加载 3 行）、`js/sfx.js`（`diag/probeBgm/lastError/version`）、`music/storymusic1~5.js`、`music/storymusic_stoy1~3.js`(新)、`music/bgm/*.mp3`(新)、`tools/make_bgm.py` + `tools/encode_bgm.sh`(新)、`music/README.md`
- **子批次**
  - **A · 诊断中心**：`diagHTML/runDiagnostics/diagListHTML/copyDiag*`、`HUMAN` 映射、3 级合成、`js/sfx.js` 的 `diag/probeBgm`、`reportHTML` 重写、3 个入口接线
  - **B · 8 份音效**：按 §B7.1 表格逐份写（5 改 3 新）；`index.html` 预加载 3 行
  - **C · 8 首 BGM**：`tools/make_bgm.py`（合成 + 循环化 + 归一）→ `encode_bgm.sh` → 8 个 mp3；5 份配置 `.wav→.mp3`、4/5 解除注释、3 号改独立曲、8 份加 `ending`
- **验收点**
  - [ ] 3 个入口同一面板；总状态与 8 项结论一致
  - [ ] 正常环境 8 项全 🟢，每项一句可读结论（不是「OK」）
  - [ ] 5 个故障注入全部命中（重命名 `sfx.js` / 删 `1.mp3` / 改坏 key / 隐私模式 / `AudioContext` suspended）
  - [ ] 「重新自检」不刷新、不重建状态、≤800ms、时间戳更新
  - [ ] 「复制全部」符合 §B6.4；无 `navigator.clipboard` → 只读 textarea
  - [ ] 首屏不出现堆栈/路径（技术细节默认折叠）；`sfx('panelOpen')` / `('panelClose')` 各一次
  - [ ] 8 份配置全部加载：`NGSfx.info().name` 非空且两两不同；`file://` 与 APK 均生效
  - [ ] 8 首 BGM 可播（`readyState ≥ 3`，RMS > 0）；结局变体生效且有 fade、不叠曲
  - [ ] 连续听 3 个循环（≥120s）无可辨咔哒/静音断层
  - [ ] `ls -l` 单文件 ≤700KB、合计 ≤6MB；`ebur128` I ≈ −18 LUFS、Peak ≤ −3
  - [ ] 缺省回退 6 条逐条验证（尤其「BGM 缺失 = 静音而非借用」）
  - [ ] 无新增裸 `NGSfx.play(`（只走 `sfx()` 门面）
- **依赖**：T1（音效映射按 basename；BGM 按 8 个故事；素材项读槽位）

### T5 · N1 夜地图 + N2 阅读统计 + N4 最小项 + 文档收尾（P1）

- **负责文件**：`index.html`（`mapHTML/statsHTML/buildNightGraph/freshStats/statTick/statTimeTick`、`nightsHTML` 入口按钮、`titleHTML` dock、`go/render/boot` 采集点、`onAct` case）、`css/panels.css`（`.map-*` / `.stat-*`）、`docs/story-spec.md`（§0.5 / §7 / §20 / §21）、`docs/motion-spec.md`（v1.2）、`docs/bug.js`（4 条）、`music/README.md` 终校
- **子批次**
  - **A · N1 夜地图**：`buildNightGraph` + `mapHTML` + `.map-*` 样式 + 入口（夜面板头 + `onAct`）
  - **B · N2 阅读统计**：`freshStats/statTick/statTimeTick` + 3 处采集点 + `statsHTML` + dock 入口 + `ensureState` 补齐
  - **C · 文档与 N4**：4 份文档升版；N4 两个最小项（静音打字音 + 语速）
- **验收点**
  - [ ] 夜地图：走过的实线/未走过的虚线正确；到访次数显示正确；当前节点唯一高亮；≤120 节点不卡
  - [ ] 夜地图只读（不改任何 `S` 字段）；`S` 序列化前后 `JSON.stringify` 一致
  - [ ] 统计：字数/时长/选择/最常时段与手工核对一致；切后台不计时；`byDay` 上限 400
  - [ ] 旧存档打开「手记」不报错（空数据 → 空态）
  - [ ] N4：朗读中打字音静音；语速 3 档即时生效且存进 `S.settings`
  - [ ] 4 份文档口径一致：`sfx.js 1.8.0 / 61 音色 / 28 事件 / 8 份配置 / motion.js 1.2.0 / motion-spec v1.2 / story-spec v1.8 / stories.list.js v1.8 / 8 首 mp3 ≤6MB`
  - [ ] 全量回归：v1.7 的 88 条验收项抽查 20 条无回归
- **依赖**：T2（视觉令牌与面板注册）、T4（音效/诊断 id 交叉引用）

### B9.1 依赖图

```mermaid
graph LR
    T1["T1 基础设施 · 清单加载器 + 目录迁移 + id 稳定化"]
    T2["T2 成就页 + 七页统一 + 存档占位牌"]
    T3["T3 背景增强 B1–B6 + 动效接口"]
    T4["T4 诊断中心 + 8 音效 + 8 BGM"]
    T5["T5 夜地图 + 阅读统计 + 文档收尾"]

    T1 --> T2
    T1 --> T4
    T2 --> T5
    T4 --> T5
```

**依赖链概览**：`T1 → {T2, T4} → T5`（最长 3 级）；**T3 与 T1/T2 无依赖，可全程并行**，但它与 T2 都改 `css/panels.css`（T2 顶部令牌 / T3 末尾动效降级），约定：**T2 先写顶部块，T3 只追加末尾**，两处不重叠。

**并行建议**：

- 第一批并行：**T1** 与 **T3**（完全不同文件集）
- 第二批并行：**T2** 与 **T4**（T2 动 `index.html` 3900–5100 面板区；T4 动 3483–3650 报告区 + `js/sfx.js` + `music/*`）
- 串行收口：**T5**

---

## B10. 共享约定（跨工单必读）

### B10.1 命名规范

| 对象 | 规范 | 示例 |
|---|---|---|
| 新 CSS 类 | 统一前缀：工具类 `ng-`、页面块 `ach-/diag-/map-/stat-` | `.ng-card` `.ach-grid` `.diag-issue` `.map-node` `.stat-card` |
| 新 CSS 变量 | `--ng-<语义>-<档位>` | `--ng-gap-block` `--ng-card-pad` `--ng-focus` |
| 新 `data-act` | kebab-case，动词在前 | `ach-open` `ach-close` `ach-filter` `ach-sort` `diag-rerun` `diag-copy-all` `diag-copy-one` `map-node` `close-report` |
| 新 `data-*` | 全小写、语义单数 | `data-fold`（既有）`data-diag-list` `data-diag-at` `data-issue` `data-code` `data-sort` |
| 新存档字段 | 小驼峰，无前缀冲突；**只加不改** | `achievementAt` `achievementNew` `stats` `ttsRate` `ttsMuteType` |
| 新 `S.stats` 子键 | 2–8 字符 | `ms` `chars` `nodes` `byHour` `byNight` `byDay` |
| 新 MO API | 动词 + 名词小驼峰 | `ringFill` `achFlip` `popIn` `popOut` `mapPulse` `sceneShift` `crossFadeFog` `pointer` |
| 新 `ListIssue.code` | 全大写 + 下划线 | `LIST_ABSENT` `STORY_MISSING` `STORY_KEY_MISMATCH` `BGM_MISSING` |
| 清单字段 | 全小写单数 | `name` `file` `path` `order` `theme` `bgm` `strict` |
| 故事目录前缀 | `memory→story`、`archive→stoy`（**保留 `stoy` 历史拼写**） | `memory/story1.js`、`archive/stoy1.js` |
| BGM 文件 | 记忆 `N.mp3`、故事 `stoyN.mp3`、主故事 `main.mp3` | `music/bgm/3.mp3`、`music/bgm/stoy2.mp3`、`music/bgm/main.mp3` |

### B10.2 性能契约（全部继承 `docs/motion-spec.md` §7，v1.8 增量条款）

1. 只动 `transform / opacity / filter`；唯一豁免仍是 `foldSection` 的 `height`（受控、`overflow:hidden`、结束 `clearProps`）。
2. 全站单一帧源 `gsap.ticker`（`MO.ticker`）；**v1.8 零新增 rAF**，萤火画在既有 Canvas 里。
3. Canvas DPR 封顶 **1.5**；`document.hidden` 一帧不画。
4. 粒子 ≤44（含萤火 ≤8）；`fpsLimit:60`、`detectRetina:false`。
5. 时间线复用：雾/极光只在参数变化时重建；辉光只改目标浓度；拖浓淡**零重建**。
6. 入场动画同屏 GSAP 目标 **≤12**；`--i` 由引擎 `Math.min(i, 12)` 写入。
7. 动画结束 `clearProps` 归还 `transform`；换屏 `revert()`；面板/toast 有兜底计时器。
8. 背景层合成数：正常 5 层（fog / aurora / glow / grain / vignette），主题切换期 fog 临时 2 层（≤1.2s）。
9. `reduced-motion`：B1/B2/B4/B6 静止或直落；B3/B5 仍生效（静态配色）；所有过渡压到 `0.001ms`。
10. 轮盘滑动中 `is-moving` 关 `backdrop-filter`（v1.7 条款保持）。

### B10.3 降级矩阵（跨需求统一口径）

| 能力 | 正常 | `reduced-motion` | 无 GSAP | 无 tsParticles | `file://` | 低端机（关层） |
|---|---|---|---|---|---|---|
| 清单加载 | 清单 + 探测 | 同 | 同 | 同 | 无 query 通道 | 同 |
| 槽位迁移 | 一次性 | 同 | 同 | 同 | 同（localStorage 可用即可） | 同 |
| 成就页入场 | 环 + 错峰 | 直落终态 | CSS `fadeUp` | 无关 | 同 | 同 |
| B1 视差 | 三层 | 静止 | 静止 | 无关 | 同 | `parallax:0` |
| B2 萤火 | 呼吸 | 静态 | 静态 | 无关 | 同 | 主题关 |
| B3 派生色 | 交叉淡入 | 直换 | 直换 | 无关 | 同 | 仍生效 |
| B4 雾噪点 | 漂移 | 静止 | 静止 | 无关 | 同 | `grain:false` |
| B6 转场 | 2s | 直落 | 直落 | 无关 | 同 | 2s |
| 诊断中心 | 8/8 | 同（无动画） | 同 | 第 1 项标 🟡 | 素材项用 `Audio` 探测 | 同 |
| BGM | mp3 循环 | 同 | 同 | 同 | `new Audio()` 可播 | 同 |

### B10.4 文档一致性口径（改一处必须四处同步）

| 文件 | v1.7 口径 | **v1.8 口径** |
|---|---|---|
| `stories.list.js` | —（不存在） | **v1.8**（`strict:false`，memory 5 + archive 3） |
| `js/sfx.js` | 1.7.0 / 61 音色 / 28 事件 | **1.8.0 / 61 音色 / 28 事件 / 8 份配置 / 8 首 BGM** |
| `js/motion.js` | 1.1.0 | **1.2.0**（+pointer/crossFadeFog/sceneShift/achFlip/ringFill/popIn/popOut/mapPulse） |
| `docs/story-spec.md` | v1.7 | **v1.8**（+§0.5 目录布局与自动扫描 / §7 成就扩展 / §20 八份音效 / **§21 诊断与自检**） |
| `docs/motion-spec.md` | v1.1 | **v1.2**（B1–B6 参数 + §7 增补 + §8 降级 + §9 新 API） |
| `music/README.md` | v1.7 | **v1.8**（8 份对照表 / BGM 规格与体积红线 / 6 条回退） |
| `docs/bug.js` | BUG-01~05 | **+BUG-LOAD-02 / BUG-BGM-01 / BUG-DIAG-01 / BUG-ACH-01** |

### B10.5 既有机制延续（不许破）

- `patchNode` 原地更新（L5046）：诊断重跑、成就筛选都复用它，**不整页重建**。
- `html.has-gsap` CSS 契约：新样式必须同时给 `html:not(.has-gsap)` 的等价 keyframes。
- Swiper 轮盘：`loop:false + rewind:true`、creativeEffect ±100%、`onPass` 全部保持 v1.7 状态。
- 音效四级优先级（玩家自选 > 故事 > 方案 > 默认）与三条铁律（吞异常 / 节流 / 首手势解锁）不变。
- `SAVE_PREFIX` 与存档 JSON 结构语义不变；**只允许新增字段 + 一次性 id 迁移**，迁移期不删旧键。
- 交互音效只走 `sfx()` 门面；试听只走 `NGSfx.preview*`。

---

## B11. 待明确事项（3 条，请 Qi 裁决）

1. **BGM 循环接缝的验收判据**。mp3 编码器（libmp3lame）在头尾会留 ≤26ms 的编码延迟，样本级 gapless 在 `new Audio()` 下无法 100% 保证。本设计用「尾音折回头部 + 每首持续 drone/pad 铺底 + `-write_xing 1`」把接缝做到**听感不可辨**。若要求**波形级**无缝，唯一办法是把 BGM 改成 WebAudio `decodeAudioData` 播放 —— 但 `file://` 下 `fetch` 必败（与 `docs/bug.js` 根因 1 同源），等于放弃离线双击。**建议裁决：以「连续听 3 个循环无可辨咔哒」为验收判据**。
2. **主故事是否允许进清单**。本设计把 `./nightingale.config.js` 固定为「恒存在的第一项」（`DEFAULT_STORY`，不依赖清单），以免清单被删/写坏后引擎无法启动；因此 `stories.list.js` 的 `memory` 组**不含主故事**。若产品希望「清单是唯一真相（含主故事）」，则需增加「主故事缺失 → 阻断页 + 诊断」的路径。**建议裁决：主故事不入清单**。
3. **`file://` 下素材缺失的探测方式**。诊断第 5 项需要判断 `music/bgm/*.mp3` 是否存在；`file://` 无 HEAD / fetch。本设计用 `new Audio(url); preload='metadata'` 试探（会真实读取音频头，8 首合计约 8×10KB，且按 session 缓存只探一次）。若不允许任何额外 IO，则降级为「只报已知的 `readyState/error`」（对「从未进入过的故事」无法提前发现缺文件）。**建议裁决：允许 metadata 探测（仅诊断面板打开时执行一次）**。

---

## 附录：本设计与 PRD 验收标准的对应索引

| PRD 验收块 | 设计落点 | 工单 |
|---|---|---|
| R1 §2.5 兼容矩阵（14 行） | §B2.2 / §B2.7（逐行对齐） | T1 |
| R1 §2.6 id 稳定化 + 迁移（6 条） | §B2.6（算法 + 幂等 + 部分失败 + 不删旧键） | T1 |
| R1 §2.8 验收（13 条） | §B2.4 / §B2.5 / §B2.8 | T1 |
| R2 §3.3 数据扩展（4 字段 + 2 键） | §B3.1 | T2 |
| R2 §3.4/§3.5 视觉与交互 | §B3.2 / §B3.3 / §B3.4 | T2 |
| R2 §3.6 验收（10 条） | §B3.5 / §B3.6 + T2 验收点 | T2 |
| R3 §4.2 七页 × 8 项 | §B4.1（令牌）/ §B4.2（落点表） | T2 |
| R3 §4.3 逐页差异 | §B4.3（7 行） | T2 |
| R4 §5.2 B1–B6 | §B5.2–B5.8（逐项参数 + 代码） | T3 |
| R4 §5.3 性能红线（7 条） | §B5.9（预算 + 降级矩阵） | T3 |
| R5 §6.3 8 项自检 | §B6.2（方法 + 数据源 + 三态文案） | T4 |
| R5 §6.4 复制格式 | §B6.4（模板 + 5 条规则） | T4 |
| R5 §6.5 与 debug.js / bug.js 关系 | §B6.6 | T4 |
| R6 §7.2 8 份对照 | §B7.1（8 张表） | T4 |
| R6 §7.3 音色设计 | §B7.1（逐事件音色/gain/throttle/rate） | T4 |
| R6 §7.4 BGM 方案 | §B7.2（架构 + 8 首参数 + 循环 + 编码） | T4 |
| R6 §7.5 6 条回退 | §B7.3 | T4 |
| R7 N1 | §B8.1 | T5 |
| R7 N2 | §B8.2 | T5 |
| R7 N4（最小项） | §B8.3 | T5 |
| R8 非目标 | §A1.2（零新库）+ §B10.5（不许破） | 全部 |

---

*本文档为**增量**设计：只描述 v1.8 相对 v1.7 的变化。既有机制（音效四级优先级与 §20.8 调用规范、动效性能契约 §7、存档结构与 `SAVE_PREFIX` 语义、故事注册式加载、Swiper 轮盘参数、`patchNode` 原地更新）以 `docs/story-spec.md` v1.7、`docs/motion-spec.md` v1.1、`music/README.md` v1.7 为准，本轮按 §B10.4 同步升版。*
