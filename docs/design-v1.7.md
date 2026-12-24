# 《夜莺》文字冒险引擎 · 增量设计 v1.7（design-v1.7）

| 项 | 内容 |
|---|---|
| 版本 | v1.7（设计文档；对应 `js/sfx.js` 升 `1.7.0`、`js/motion.js` 升 `1.1.0`） |
| 撰写 | 高见远（Gao）· 架构师 |
| 上游输入 | `docs/prd-v1.7.md`（许清楚 · 产品）+ 主理人齐活林（Qi）对 PRD §8 全部 5 项待确认事项的裁决 |
| 服务对象 | 工程师寇豆码（施工图；行级锚点基于 v1.7 分析快照，**以实际代码为准**） |
| Language | 简体中文 |
| 技术栈 | HTML + 原生 JS 内联脚本 + GSAP + Swiper 11 + tsParticles；**无构建、无框架、无 npm**，`file://` 与 APK 离线可开 |
| 硬边界 | 只产出设计，不改任何代码文件与 PRD；既有架构（GSAP 时间线/单一帧源、音效四级优先级、`patchNode` 原地更新、`html.has-gsap` CSS 契约、Swiper 实例获取方式）全部沿用不重写 |

---

## 0. 总览：v1.7 改动地图

**一句话**：修 2 个已确认 bug（轮盘错位 / 轮盘切档无音效）+ 修 1 个已批准的大小写 bug（BUG-03）+ 把设置面板从平铺长列表改为「摘要栏 + 7 折叠头」+ 补 5 个界面事件与 12 个音色 + 背景三层漂移错峰 / rain 粒子 / 结局星尘 + 4 份文档升版。

| 工单 | 主题 | 负责文件 | 优先级 |
|---|---|---|---|
| T1 | 基础设施：BUG-03 文件重命名 + 预加载 + 版本头注 | `index.html`、`music/Storymusic2~5.js`（重命名）、`storymusic1.js`（删）、`music/README.md`、`js/sfx.js`、`js/sfx-presets.js` | P0 |
| T2 | 音效层扩量（49→61 音色 / 23→28 事件）+ BUG-05 试听竞态 | `js/sfx.js`、`js/sfx-presets.js`、`docs/story-spec.md` | P1 |
| T3 | 存档轮盘修复（BUG-01/02/04）+ 音效调用规范化 + 5 新事件接线 | `js/saves.js`、`index.html`、`docs/story-spec.md` | P0/P1 |
| T4 | 设置面板折叠分栏 + 滑杆即时化 + 折叠动效/按下反馈接口 | `index.html`、`css/panels.css`、`js/motion.js` | P1 |
| T5 | 背景动效增强（rain/互质周期/A5 星尘）+ 降级 + 文档收尾 | `js/motion.js`、`css/saves.css`、`docs/motion-spec.md`、`docs/bug.js` | P1/P2 |

主理人裁决落点（本设计的强制输入）：

| # | 裁决 | 落在本设计哪里 |
|---|---|---|
| 1 | R3「支持滑动操作」= 滑杆即时生效（input 事件、不 rebuildPanel）+ 面板正常滚动 + GSAP 展开收起顺滑 + **不做转盘/拖拽排序/左右滑切分区** | B4 全文；B7 非目标重申 |
| 2 | 扩量批准：音色 ≥60（新增 ≥11）、事件 ≥28（新增 5 个全做）；`wheel` 与 `slot` 双事件保留不合并 | B2（12 个新音色 → 61）、B3（5 个新事件 → 28） |
| 3 | 通用摘要栏字段固定：主题 / 音效方案 / 总音量 / 打字速度 | B4.2 摘要栏（`data-sum` 四项） |
| 4 | BUG-03 批准：`Storymusic2~5.js` → 小写；预加载区补 5 行；删根目录游离 `storymusic1.js` | T1 |
| 5 | A5 结局星尘留在 v1.7，标记 P2 | B5.4 + T5 |

---

# Part A · 系统设计

## A1. 实现方案（难点 → 选型 → 架构模式）

### A1.1 核心技术难点与对策

| # | 难点 | 根因（读码结论） | 对策 |
|---|---|---|---|
| 1 | **轮盘相邻卡与居中卡几乎完全重叠，视觉上只看得见 1 张**（BUG-01） | `js/saves.js:281-282` creativeEffect `prev:{translate:[0,'-4%',-150]}` / `next:{translate:[0,'4%',-150]}`：百分比基数是 slide 自身高度（`--sw-card-h: clamp(146px,20vh,184px)`），4% 仅 5.8–7.4px，按 Swiper creative 公式 `translateY = -swiperSlideOffset + config×|progress|`，相邻卡位移不足一卡高，全叠在居中卡上 | 改 `'100%'` / `'-100%'`（一张卡高，随 clamp 自适应）；主理人已在最小实验页验证：相邻卡上下各露一张、方向正确、rewind 正常。**其余参数（rotate ±42° / opacity .45 / scale .9 / limitProgress 3）一律不动** |
| 2 | **loop + creativeEffect 下 Swiper 不生成克隆节点，靠 `loopDestroy` 自检兜底是死代码风险** | `js/saves.js:322-329` 自检块在 loop 被静默降级时才救场；实测该配置 slides=6 无克隆，`canLoop=true` 走的是 loop 分支但实际无 loop 行为 | 简化为 `loop:false` + `rewind:true`（slides≥2 时两个方向都翻得动），**整块删除 320–329 行 loopDestroy 自检**（PRD 明令） |
| 3 | **轮盘切换存档无音效**（BUG-02） | `data-act="switch-slot"` 全项目仅剩 quietActs 与 case 两处（按钮已不在任何面板 HTML，是死代码）；唯一活路径 `mountSaveWheel → onSwitch → switchSlot`（`index.html:4950-4957`）不响 `sfx('slot')` | 在 `mountSaveWheel` 的 `onSwitch` 成功回调补 `sfx('slot')`（恰好一记，不叠通用点击）；删除 `case 'switch-slot'` 死代码块与 `quietActs` 中的 `'switch-slot'` |
| 4 | **设置面板折叠化与 `patchNode` 原地更新机制共存** | `rebuildPanel()`（`index.html:4975-4999`）用 `patchNode` 逐节点比对保滚动/焦点；折叠态若只存在 DOM class 上会被补丁抹掉 | 折叠态提升为模块级状态对象 `SET_FOLDS`（不进存档），`settingsHTML()` 按它渲染 `hidden` / `aria-expanded`，`patchNode` 自动同步属性 → 折叠态天然保持；补丁后追加 `applyFoldStates()` 杀掉补丁期间残留的折叠动画并归位（B4.4） |
| 5 | **GSAP 高度动画与 CSS transition「双管」** | `.btn/.chip` 自带 `transition: … transform .45s`（`index.html:116/290`）；motion-spec §3 规则 1 禁止同一属性被两边同时管 | 折叠体 `.set-fold-body` 的 height/opacity 全部交给 GSAP（`MO.foldSection`），该元素 CSS 只写 `overflow:hidden`、**绝不写 transition**；进入动画前 `lockTr`、结束 `freeTr` + `clearProps`；箭头旋转是**另一个元素**，走纯 CSS（不违反规则 1） |
| 6 | **音效扩量不能破坏 5 套旧方案的听感** | 四级优先级里方案只覆盖「音色」；旧方案没写新事件 → 落到内置默认（`js/sfx.js:614` `DEFAULT_EVENTS[name] || {tone:'tap',gain:.7}`） | 新事件只加 `DEFAULT_EVENTS` + `EVENT_META` 两行 + 调用点；`js/sfx-presets.js` 5 套**内容零改动**，仅在头注写明「新事件缺省 = 用内置默认」规则 |
| 7 | **背景三层漂移同步「眨眼」** | 雾/极光/辉光三条循环互不相关但周期成倍（默认 50s/60s/7.5s → 全周期 100/120/15，两两有公因子），会周期性同相 | 默认周期改为**两两互质**：雾 47.5s（全周期 95=5·19）、极光 61.5s（全周期 123=3·41）、辉光呼吸 7s（全周期 14=2·7）；最小公倍 ≈ 163,590s（≈45.4h），单次游戏时长内绝不共振（B5.2） |
| 8 | **`previewPack` 4 秒恢复与试听窗口内切方案的竞态**（BUG-05） | `js/sfx.js:1033` 无条件 `S.user.pack = keep`；玩家试听窗口内用键盘 1–9 切方案（`index.html:5712-5722`）会被恢复定时器覆盖回旧值 | 加**代次令牌**：每次调用 `++seq`，恢复前 `my !== seq` 即作废；并保留「仅当当前仍等于 want 才还原」双保险（B2.4） |

### A1.2 框架与库选型（全部沿用，零新增）

| 层 | 选型 | 理由 |
|---|---|---|
| 动效编排 | GSAP 3.13 + CustomEase（本地 `js/vendor/`） | 时间线可中途打断、`gsap.context` 整组回滚、`gsap.ticker` 作全站唯一帧源；v1.7 新增动效全部走既有曲线（`ngSoft`）与既有帧源 |
| 轮盘 | Swiper 11 creativeEffect（本地） | 既有实现只修参数不改架构；实例获取继续用 `document.getElementById('s3').swiper` 同款约定（实际轮盘经 `NGSaves.instance` 暴露） |
| 粒子 | tsParticles 2.12 full bundle（本地） | 主题一个 `preset` 即用；A5 星尘复用同库的 `emitters`（本地 bundle 已含 emitter 插件），不手写 Canvas |
| 音效 | 纯 WebAudio 合成（`js/sfx.js`） | 零素材可用；扩量 = TONES 加行，`catalog()` 与「逐项音效」面板自动可见（既有机制） |
| 构建 | **无** | file:// / APK 离线可开是硬约束 |

**架构模式**：沿用既有三层——`index.html`（何时动/何时响）→ `js/motion.js` / `js/sfx.js`（怎么动/怎么响，各自一个门面 `MO.*` / `sfx()`）；v1.7 不引入新分层、新状态管理、新事件总线。设置折叠态是**面板实例级 UI 状态**（与既有 `sfxOpenEv` / `sfxShowAll` 同规格，不写存档）。

---

## A2. 文件清单（v1.7 全部涉及文件）

| 文件 | 动作 | 工单 |
|---|---|---|
| `index.html` | 改（预加载区 / settingsHTML / sfxSectionHTML / 滑杆 input / onAct 分发 / mountSaveWheel / save 落盘点 / 内联 CSS 微调） | T1/T3/T4 |
| `js/sfx.js` | 改（头注 / TONES +12 / DEFAULT_EVENTS +5 / EVENT_META +5 / previewPack 代次令牌 / version） | T1/T2 |
| `js/sfx-presets.js` | 改（头注 v1.0→v1.1 + 新事件缺省规则；5 套方案内容零改动） | T1/T2 |
| `js/saves.js` | 改（creativeEffect ±100%、loop/rewind 简化、删 loopDestroy、删 is-active、onPass 回调、脚注文案） | T3 |
| `js/motion.js` | 改（头注/version、rain preset、互质周期、foldSection/foldReset/press/pressAuto/endingDust） | T4/T5 |
| `css/panels.css` | 改（追加折叠分栏样式块 + 触控热区放大 + reduced-motion） | T4 |
| `css/saves.css` | 改（`is-moving` 滑动中去模糊降级） | T5 |
| `music/Storymusic2.js` → `music/storymusic2.js` | **重命名**（小写） | T1 |
| `music/Storymusic3.js` → `music/storymusic3.js` | **重命名** | T1 |
| `music/Storymusic4.js` → `music/storymusic4.js` | **重命名** | T1 |
| `music/Storymusic5.js` → `music/storymusic5.js` | **重命名** | T1 |
| `storymusic1.js`（根目录游离副本） | **删除**（与 `music/storymusic1.js` 内容不一致，已核实 diff 不同） | T1 |
| `music/README.md` | 改（文件名全小写规则 / §2 事件表 +5 / §9 缺省规则 / §10 音色数 / §11 注意事项） | T1 |
| `docs/story-spec.md` | 改（§20.1 文件对应表 / §20.3 事件全表 +5 / §20.7 坑 +2 / **新增 §20.8 音效调用规范**） | T2/T3 |
| `docs/motion-spec.md` | 改（v1.0→v1.1：API 表 / 动效清单 / preset 表 / 降级表 / 互质周期） | T5 |
| `docs/bug.js` | 改（追加 BUG-01~05 记录） | T5 |
| `docs/design-v1.7.md` | **新增**（本文档） | — |
| `docs/sequence-diagram.mermaid` / `docs/class-diagram.mermaid` | **新增**（从本文档抽取） | — |

---

## A3. 数据结构与接口（classDiagram）

```mermaid
classDiagram
    class ToneSpec {
        +string fam
        +string label
        +string osc
        +number f
        +number f2
        +number dur
        +number gain
        +number attack
        +boolean noise
        +FilterSpec filter
        +number partial
        +number partialGain
    }
    class FilterSpec {
        +string type
        +number f
        +number f2
        +number q
    }
    class EventSpec {
        +string tone
        +number gain
        +number throttle
    }
    class NGSfx {
        +string version = "1.7.0"
        +object TONES
        +object DEFAULT_EVENTS
        +array EVENT_META
        +object TONE_FAMS
        +play(name, opts)
        +previewEvent(name)
        +previewTone(tone, gain)
        +previewPack(id)
        +catalog()
        +eventTone(name)
        +eventGain(name)
        +setUser(o)
        +info()
        +tones()
        +events()
        +load(storyFile)
        +musicFileOf(storyFile)
    }
    class SfxPresets {
        +object NG_SFX_PACKS
        +array NG_SFX_PACK_ORDER
    }
    class NGSaves {
        +html(cards, tab)
        +mount(root, options)
        +destroy()
        +sync()
        +instance
    }
    class SaveWheelOptions {
        +onSwitch(slotId)
        +onPass(realIndex)
        +isCurrent(slotId)
        +toast(msg)
        +vibrate(kind)
    }
    class NGMotion {
        +string version = "1.1.0"
        +boolean gsap
        +boolean reduce
        +foldSection(body, open, done)
        +foldReset(body, open)
        +press(el)
        +endingDust()
        +setBackground(bg, opts)
        +refreshBackground(opts)
        +ticker(fn)
        +veil(fn, opts)
        +enterEnding(scope)
    }
    class EngineInline {
        +sfx(name, opts)
        +syncSfx()
        +tickSfx(ch)
        +settingsHTML()
        +sfxSectionHTML()
        +mountSaveWheel()
        +rebuildPanel(opts)
        +patchNode(oldNode, newNode)
        +applyFoldStates()
        +syncSummaryBits()
        +save()
        +switchSlot(slotId, opts)
        +SET_FOLDS
    }
    class SaveCard {
        +string slotId
        +string title
        +boolean active
        +boolean missing
    }

    NGSfx --> ToneSpec : TONES 表
    NGSfx --> EventSpec : DEFAULT_EVENTS 表
    NGSfx ..> SfxPresets : packTable()/currentPack()
    EngineInline --> NGSfx : sfx() 门面唯一入口
    EngineInline --> NGSaves : mount/destroy + 回调
    EngineInline --> NGMotion : MO.* 门面
    NGSaves ..> SaveWheelOptions : onSwitch/onPass 回调
    NGSaves --> SaveCard : cardHTML() 渲染
    EngineInline --> SaveCard : archiveCards()
```

---

## A4. 程序调用流程（sequenceDiagram）

### A4.1 设置分栏主流程（打开 → 折叠展开 → 滑杆即时生效 → 切主题 rebuildPanel 后折叠态保持）

```mermaid
sequenceDiagram
    actor U as 玩家
    participant APP as #app（index.html 内联）
    participant HTML as settingsHTML()
    participant SFX as sfx() → NGSfx
    participant MO as NGMotion
    participant SAVES as NGSaves

    U->>APP: 点「设置」（data-act=settings）
    APP->>SFX: sfx('panelOpen')
    APP->>HTML: settingsHTML()（按 SET_FOLDS 渲染）
    HTML-->>APP: 摘要栏 + 7 折叠头（默认全部收起）
    APP->>MO: MO.enterPanel(el,'settings')
    U->>APP: 点「音效」折叠头（data-act=settings-fold）
    APP->>SFX: sfx('tab')
    APP->>APP: SET_FOLDS.sfx = true；aria-expanded=true
    APP->>MO: MO.foldSection(body, true)
    MO-->>APP: GSAP height 0→自然高 + opacity，0.4s ngSoft；可反向打断；结束 clearProps
    U->>APP: 按下 sfxRange 滑杆（pointerdown）
    APP->>SFX: sfx('slider')（落手一记，节流 200ms）
    U->>APP: input 事件（拖动）
    APP->>APP: settings.sfxVolume = v/100；syncSummaryBits() 同步摘要栏/折叠头文字
    APP->>SFX: syncSfx()（音量即时生效；全程不 rebuildPanel、不换 DOM 节点）
    U->>APP: 点主题色板（data-act=pick-theme）
    APP->>SFX: sfx('theme')
    APP->>APP: applyTheme(animate:true) + rebuildPanel()
    APP->>SAVES: NGSaves.destroy()（设置面板无轮盘，空转无害）
    APP->>APP: patchNode(old, fresh) 原地更新（hidden/aria-expanded 同步）
    APP->>APP: applyFoldStates()：杀残留折叠动画 + 按 SET_FOLDS 归位 + syncSummaryBits()
    APP->>MO: MO.morphVars(颜色逐帧插值)
    Note over APP: 折叠态来自模块级 SET_FOLDS，与 DOM 解耦 → rebuildPanel 后不弹开
```

### A4.2 存档轮盘流程（BUG-01/02 修复 + wheel/save/slot 三事件分工）

```mermaid
sequenceDiagram
    actor U as 玩家
    participant P as 存档面板
    participant S as js/saves.js
    participant I as index.html
    participant SFX as NGSfx

    U->>P: 上滑 / 滚轮 / ↑↓ 键
    S->>S: Swiper creativeEffect（prev -100% / next 100%）单步切换一张
    S->>S: slideChange → sync() 页码 + vibrate('tick') 轻震
    S->>I: opts.onPass(realIndex)（v1.7 新增回调）
    I->>SFX: sfx('wheel')（gain .28，节流 110ms；与轻震同步）
    U->>S: 点击居中卡（press.active 且未拖动）
    S->>S: fireSwitch → 非当前档 → vibrate('strong')
    S->>I: opts.onSwitch(slotId)
    I->>I: switchSlot()：保存当前进度（slotSave）
    I->>SFX: sfx('save')（落盘一记；与 slot 错开时刻）
    I->>I: 读目标档 → render() → mountSaveWheel() 重挂载
    I->>SFX: sfx('slot')（确认载入，恰好一记；不叠通用点击）
    Note over S,I: 拒绝分支（陈列格 / 已是当前档）：只 toast + 轻震，静默不响
```

---

## A5. 暂无法单方面决定的事项

见 **B8 待明确事项**（共 3 条：`save` 事件调用点口径、A5「不新建 Canvas」的解释、BUG-04/05 是否随 v1.7 必修）。

---

# Part B · 详细设计（施工图）

## B1. 文件级改动清单（逐文件 · 行级锚点）

> 行号为 v1.7 分析快照，工程师以实际代码为准；「约 Lxxx」表示位置可能有偏移。

### B1.1 `index.html`（约 5918 行；改动最集中）

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L735-738 音效配置预加载区 | 在 `<script src="./music/storymusic1.js"></script>` 后补 5 行 `storymusic2~5.js`（全小写）；注释补「文件名必须全小写（大小写敏感环境会 404）」 | T1 |
| 2 | L4262-4263 `sfxOpenEv/sfxShowAll` 旁 | 新增 `SET_FOLDS` / `SET_FOLD_META` 两个常量（B4.3） | T4 |
| 3 | L4266 `SFX_MAIN_EVENTS` | 追加 `'toggle','tab'`（10 → 12 项；「只看常用的 N 项」按钮文字自动跟着变） | T3 |
| 4 | L4288-4452 `sfxSectionHTML()` | 去掉开头 `<div class="setting-sub">音 效</div>`（折叠头即标题）；其余原样，返回值改为塞进 `sfx` 折叠体 | T4 |
| 5 | L4454-4781 `settingsHTML()` | **重构为「摘要栏 + 7 折叠头」两层结构**（B4.1 草案）；删除 6 个 `<div class="setting-sub">` 小标题（画面/文字/阅读/触感/系统/存档）；每区包 `fold()` 助手产出的头 + 体 | T4 |
| 6 | L4945-4970 `mountSaveWheel()` | `onSwitch` 成功回调补 `sfx('slot')`；options 增 `onPass: () => sfx('wheel')` | T3 |
| 7 | L4975-5015 `rebuildPanel()` | 两条出口（patch 路径 / 全量重建路径）在 `mountSaveWheel()` 后追加 `applyFoldStates()` | T4 |
| 8 | L5091-5102 `quietActs` + 分发 | 删 `'switch-slot':1`；新增 `TOGGLE_ACTS` / `TAB_ACTS` 两个集合与分发分支（B3.3）；`quietActs` 增 `'settings-fold':1` 并把 `toggle-vibrate/toggle-tts/toggle-auto/toggle-follow/toggle-bg/toggle-sfx-all` 纳入（改由 toggle 音接管，不再响通用 click） | T3 |
| 9 | L5174-5182 `case 'toggle-sfx'` | **不进 TOGGLE_ACTS**（开启时的 `memory` 示范音已承担反馈；关闭瞬间音效层已静音，toggle 音不可闻，避免双音叠加）——仅加注释说明 | T3 |
| 10 | L5200-5206 `case 'sfx-tone-open'` 旁 | 新增 `case 'settings-fold'`（B4.4 草案） | T4 |
| 11 | L5276-5284 `case 'sfx-check'` | 改为 `NGSfx.previewPack(NGSfx.currentPack())` 一行（B3.4）；删 4 行裸 `sfx(...,{gain:1/at:...})` | T3 |
| 12 | L5500-5514 `case 'switch-slot'` | **整块删除**（死代码） | T3 |
| 13 | L5516-5522 `case 'archive-tab'` | case 体不动；`tab` 音由顶部 `TAB_ACTS` 分发统一发（B3.3） | T3 |
| 14 | L5561-5654 `document 'input'` 监听 | ① `speedRange` / `sfxRange` 分支末尾调 `syncSummaryBits()`（折叠后摘要栏/折叠头文字同步）；② 新增 `sumSpeedRange` / `sumSfxRange` 两个同源分支（常用区滑杆，B4.3）；③ `bgmRange` 分支同样同步摘要栏；**9 类滑杆继续走 input 即时通道，零 rebuildPanel**（现状核对结论见 B4.5） | T4 |
| 15 | L5654 后（input 监听之后） | 新增 `pointerdown` 委托：命中 `.setting-slider` → `sfx('slider')`（落手一记，松手不补；含逐项音效滑杆） | T3 |
| 16 | L1173-1177 `switchSlot()`「保存当前进度」块之后 | 补 `sfx('save')`（切档落盘；与随后 `onSwitch` 的 `slot` 音错开时刻） | T3 |
| 17 | L2037-2050 `advanceNode()` 尾部（`save()` 之后） | 补 `sfx('save')`（自动存档落盘；注意**不**放在 `save()` 函数体内——设置类/滑杆的 `save()` 是配置持久化，会随拖动机器枪般触发，见 B8-1） | T3 |
| 18 | L282-296 内联 CSS（`.setting-row/.setting-slider/.chip`） | `.setting-slider` 触控热区从 2px 轨道放大到 24px 命中区（轨道用 `::-webkit-slider-runnable-track` 画，视觉不变）；`.chip` 加 `min-height:40px` | T4 |
| 19 | L4249 存档面板 footer 文案 | 「上 下 滑 动 / 滚 轮 转 动 轮 盘 ， 点 击 居 中 的 卡 片 载 入 存 档 。」→「上 下 滑 动 / 滚 轮 / ↑↓ 键 转 动 轮 盘 ， 点 击 居 中 的 卡 片 载 入 存 档 。」（与 saves.js 脚注对齐，文案不撒谎） | T3 |

### B1.2 `js/saves.js`

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L12-16 头注 options 文档 | 增补 `onPass(realIndex)` 回调说明 | T3 |
| 2 | L109 `html()` 脚注 | 「滚 轮 · 拖 动 · 滑 动 切 换」→「滑 动 · 滚 轮 · ↑↓ 键 切 换」（保留键盘支持，文案与真实交互集对齐） | T3 |
| 3 | L144-147 `sync()` | 删 `is-active` class 切换循环（BUG-04：CSS 无 `.save-card.is-active` 规则，激活样式实际由 `.swiper-slide-active .save-card` 承担；`data-real` 属性保留在 HTML 中不动） | T3 |
| 4 | L262-275 挂载参数 | `loop: canLoop` / `loopAdditionalSlides: 0` / `rewind: !canLoop` → **`loop: false` + `rewind: true`**；`canLoop` 变量删除 | T3 |
| 5 | L281-282 creativeEffect | `prev.translate` → `[0,'-100%',-150]`；`next.translate` → `[0,'100%',-150]`；rotate/opacity/scale/limitProgress 不动 | T3 |
| 6 | L308-312 `on.slideChange` | `vibrate('tick')` 后增 `if (opts.onPass) { try { opts.onPass(real); } catch(e){} }`（与轻震同点、同步） | T3 |
| 7 | L320-329 loopDestroy 自检块 | **整块删除**（含注释） | T3 |

### B1.3 `js/sfx.js`

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L1-30 头注 | `v1.6` → `v1.7`；「49 个内置音色（分 6 个家族）」→「61 个」；「23 个事件」→「28 个」；新增 v1.7 变更 bullet（5 新事件 / 12 新音色 / previewPack 代次令牌） | T1/T2 |
| 2 | L278 `TONES` 收尾 `};` 前 | 追加 12 行新音色（B2.2 完整注册表） | T2 |
| 3 | L321 `DEFAULT_EVENTS` 收尾前 | 追加 5 行新事件（B3.1） | T2 |
| 4 | L364 `EVENT_META` 收尾 `];` 前 | 追加 5 行事件目录（B3.2） | T2 |
| 5 | L1025-1034 `previewPack()` | 加代次令牌（B2.4），修 BUG-05 | T2 |
| 6 | L1037 `version: '1.6.0'` | → `'1.7.0'` | T1 |

### B1.4 `js/sfx-presets.js`

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L2 头注版本 | `v1.0` → `v1.1` | T1 |
| 2 | L23-28 头注事件清单 | 「事件名共 23 个」→ 28 个，列出新增 5 个（toggle/tab/slider/wheel/save）；**写明缺省规则：旧方案没写的新事件 = 用内置默认（js/sfx.js §3），5 套既有方案听感零变化** | T2 |
| 3 | L47-251 五套方案 | **内容零改动**（验收锚点：旧 23 事件听感不变） | — |

### B1.5 `js/motion.js`

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L2 头注 / L39 `API.version` | `v1.0` → `v1.1`；`'1.0.0'` → `'1.1.0'` | T4/T5 |
| 2 | L624 `bgFog` | `num(c.duration, 50)` → `num(c.duration, 47.5)`（全周期 95s） | T5 |
| 3 | L657 `bgAurora` | `num(c.duration, 60)` → `num(c.duration, 61.5)`（全周期 123s） | T5 |
| 4 | L711 `bgGlow` 呼吸 | `duration: 7.5` → `duration: 7`（全周期 14s） | T5 |
| 5 | L730-767 `PARTICLE_PRESETS` | 追加 `rain`（B5.3，参数与 motion-spec §9.1 示例逐字一致） | T5 |
| 6 | L245-294 `enterEnding()` | 时间线末尾（acts 入场后）追加 `API.endingDust()` 调用（B5.4） | T5 |
| 7 | L1072 之后（API.ticker 之后）新增「§9 界面微动效」 | `API.foldSection` / `API.foldReset` / `API.press` / `API.endingDust` + `pressAuto()` 自启动委托（B5.1/B5.4 代码草案） | T4/T5 |

### B1.6 `css/panels.css`（现 111 行；追加不重写）

| # | 位置 | 改动 | 工单 |
|---|---|---|---|
| 1 | 文件末尾追加「设置面板 · 折叠分栏」块 | `.set-summary` / `.set-fold`（≥44px 整行可点）/ `.set-fold-body`（只 overflow:hidden，**无 transition**）/ 箭头旋转（纯 CSS）/ 触控热区放大 / reduced-motion（B4.6 草案） | T4 |

### B1.7 `css/saves.css`

| # | 位置（约） | 改动 | 工单 |
|---|---|---|---|
| 1 | L146-150 `.is-moving` 块 | 追加 `.save-wheel.is-moving .swiper-slide:not(.swiper-slide-active) .save-card{filter:brightness(.55)}`——滑动中**去模糊只压暗**（低端机 blur(4px) 逐帧掉帧的降级路径，视觉语义不变） | T5 |

### B1.8 文档四份 + 重命名/删除

| 文件 | 章节 | 改动 | 工单 |
|---|---|---|---|
| `music/Storymusic2~5.js` | — | `git mv` 重命名为小写 `storymusic2~5.js`（4 个文件；文件内注册 key 已是 `./music/storymusicN.js` 小写，**内容不动**） | T1 |
| `storymusic1.js`（根目录） | — | 删除（与 `music/storymusic1.js` 内容不一致的游离副本，已核实） | T1 |
| `music/README.md` | §0 文件对应关系 / §2 事件全表 / §9 方案 / §10 新增音色 / §11 注意事项 | ① 写明「文件名必须全小写，大小写敏感环境 404 会静默退回内置音色」；② §2 补 5 新事件行；③ §9 补「新事件缺省规则」；④ §10 音色数 49→61、新家族登记说明；⑤ §11 补「文件名全小写」「调用只走 sfx()」 | T1/T2 |
| `docs/story-spec.md` | §20.1 / §20.3 / §20.7 / 新增 §20.8 | ① 文件对应表补：全小写规则、story2–5 需预加载、根目录游离副本已删；② 事件全表 +5 行；③ 坑 +2（大小写敏感环境静默失效 / 新事件不写进旧方案=用默认）；④ **新增 §20.8 音效调用规范**（门面 + 试听 API + 28 事件调用清单，B3.5） | T2/T3 |
| `docs/motion-spec.md` | 头注 / §4 / §5 / §6.2 / §7 / §8 / §9.1 | v1.0→v1.1：API 表补 `foldSection/foldReset/press/endingDust`；动效清单补「设置分区折叠 0.4s ngSoft」「按钮按下反馈 60ms 按下 + 110ms 回弹」；preset 表补 `rain`；§7 补互质周期（95/123/14）；§8 降级表补折叠动画 reduced-motion 行为与轮盘滑动去模糊；§9.1 rain 标注「已内置」 | T5 |
| `docs/bug.js` | 追加 | 按既有 `NIGHTINGALE_BUGFIX_LOG` 格式追加 BUG-01/02/03/04/05 五条（B6/T5 给条目骨架） | T5 |

---

## B2. 新音色完整注册表（12 个 → 49+12 = **61** ≥ 60 ✓）

### B2.1 家族归属总览

| 方向（PRD R5.1） | 新音色 | 家族 `fam` | 中文 `label` | 高频可用（dur < .08） |
|---|---|---|---|---|
| 木石细分 | `castanet` 响板 / `pebble` 卵石 / `slate` 石板 / `muyu` 木鱼 | `key` 敲击 | 响板/卵石/石板/木鱼 | ✅ castanet(.04) pebble(.05) slate(.07) muyu(.075) |
| 金属细分 | `windbell` 风铃 / `clapper` 铃舌 / `brass` 铜片 | `bell` 铃钟 | 风铃/铃舌/铜片 | —（均为有尾音的音色，不用于逐字） |
| 纸张细分 | `xuan` 宣纸 / `waxpaper` 蜡纸 | `air` 气流 | 宣纸/蜡纸 | — |
| 水声细分 | `stream` 溪水 / `surge` 潮涌 / `splash` 水花 | `glass` 玻璃 | 溪水/潮涌/水花 | ✅ splash(.075) |

> 全部归入既有 6 家族，**不新增家族**（`TONE_FAMS` 不动，设置面板分组顺序不变）。

### B2.2 `TONES` 追加行（插在 `js/sfx.js` L278 的 `};` 之前，逐字可抄）

```js
    /* ---- v1.7 新增：木石细分（key）---- */
    castanet: { fam:'key', label:'响板',  noise:true, dur:.040, gain:.09, attack:.001,
                filter:{ type:'bandpass', f:2600, f2:1700, q:1.7 } },
    pebble:    { fam:'key', label:'卵石',  osc:'sine',     f:540,  f2:400,  dur:.050, gain:.09, attack:.001 },
    slate:     { fam:'key', label:'石板',  osc:'triangle', f:320,  f2:240,  dur:.070, gain:.11, attack:.002 },
    muyu:      { fam:'key', label:'木鱼',  osc:'sine',     f:880,  f2:620,  dur:.075, gain:.12, attack:.002 },

    /* ---- v1.7 新增：金属细分（bell）---- */
    windbell:  { fam:'bell', label:'风铃', osc:'sine',     f:1568, f2:2093, dur:.50, gain:.055, attack:.004, partial:2.4, partialGain:.20 },
    clapper:   { fam:'bell', label:'铃舌', osc:'sine',     f:760,  f2:700,  dur:.24, gain:.09,  attack:.003, partial:1.5, partialGain:.16 },
    brass:     { fam:'bell', label:'铜片', osc:'triangle', f:1318, f2:1318, dur:.34, gain:.07,  attack:.002, partial:3.2, partialGain:.22 },

    /* ---- v1.7 新增：纸张细分（air）---- */
    xuan:      { fam:'air', label:'宣纸',  noise:true, dur:.120, gain:.045, attack:.003, filter:{ type:'highpass', f:2700, q:.5 } },
    waxpaper:  { fam:'air', label:'蜡纸',  noise:true, dur:.100, gain:.05,  attack:.002, filter:{ type:'bandpass', f:1900, f2:2500, q:1.2 } },

    /* ---- v1.7 新增：水声细分（glass）---- */
    stream:    { fam:'glass', label:'溪水', noise:true, dur:.550, gain:.04, attack:.060, filter:{ type:'bandpass', f:900,  f2:1700, q:.8 } },
    surge:     { fam:'glass', label:'潮涌', noise:true, dur:.900, gain:.05, attack:.180, filter:{ type:'bandpass', f:380,  f2:940,  q:.6 } },
    splash:    { fam:'glass', label:'水花', noise:true, dur:.075, gain:.055, attack:.001, filter:{ type:'bandpass', f:1400, f2:2600, q:1.0 } },
```

**设计说明**：
- 字段完全遵循既有 `playTone()`（`js/sfx.js:438`）支持集：`osc+f/f2` 滑音 或 `noise+filter`；`dur/gain/attack`；bell 家族用 `partial/partialGain` 叠正弦泛音出金属感。无新字段、无新合成路径。
- `castanet`（2600→1700Hz 带通噪声）与 `pebble`（540→400Hz 短正弦）专为高频事件预留；`splash` 为上升滤波噪声，作水声里的短兵。
- `stream`/`surge` 用长 `attack`（.06/.18）出「渐起」的水流感，与 `rain`（既有，.02 attack）区分。
- 加行即生效：`NGSfx.catalog()` 按 `fam` 自动分组，「逐项音效」面板与 5 套方案的音色下拉自动可见（既有机制，PRD 要求验收它仍然成立）。

---

## B3. 新事件完整注册表（5 个 → 23+5 = **28** ≥ 28 ✓）

### B3.1 `DEFAULT_EVENTS` 追加（插在 `js/sfx.js` L321 的 `};` 之前）

```js
    /* v1.7 新增：界面交互 5 件套。
       节流红线：toggle/tab/slider/save ≤ 200ms，wheel ≤ 120ms（PRD R5.1） */
    toggle:      { tone:'lever',  gain:.60, throttle:120 },   // 开关类操作（音效/BGM/震动/朗读/自动跟随/光影层/逐项展开）
    tab:         { tone:'paper2', gain:.55, throttle:150 },   // 切 tab / 设置分区折叠头展开收起
    slider:      { tone:'dot',    gain:.40, throttle:200 },   // 滑杆落手一记（松手不补）
    wheel:       { tone:'dot',    gain:.28, throttle:110 },   // 轮盘「经过」一张卡（极轻；确认切换仍是 slot）
    save:        { tone:'air2',   gain:.35, throttle:200 }    // 进度落盘（切档保存 + 自动存档）
```

默认音色全部采用 PRD R5.1 建议方向（toggle→`lever`、tab→`paper2`、slider→`dot`、wheel→`dot`、save→`air2`）；`wheel` 默认 gain `.28 ≤ .3` 满足 PRD「极轻」要求；节流值全部落在红线内。

### B3.2 `EVENT_META` 追加（插在 `js/sfx.js` L364 的 `];` 之前）

```js
    { id:'toggle',      group:'界面', label:'开关切换',   hint:'开关类按钮：音效 / BGM / 震动 / 朗读…' },
    { id:'tab',         group:'界面', label:'切换分页',   hint:'存档分页 / 设置分区折叠头' },
    { id:'slider',      group:'界面', label:'滑杆落手',   hint:'按下滑杆时一记，松手不补' },
    { id:'wheel',       group:'界面', label:'轮盘经过',   hint:'存档轮盘转过一张（极轻，与轻震同步）' },
    { id:'save',        group:'起落', label:'进度落盘',   hint:'切换存档 / 自动存档写盘' },
```

### B3.3 精确调用点（三处注册之三：`index.html` 真实挂点）

**(a) `toggle`** —— `index.html` `app.addEventListener('click')` 分发处（约 L5091-5102），在 `quietActs` 之后新增两个集合并改分发：

```js
  /* v1.7：开关类 / 分页类动作自有专属音，从通用 click 里摘出来 */
  const TOGGLE_ACTS = {
    'toggle-bgm':1, 'toggle-vibrate':1, 'toggle-tts':1, 'toggle-auto':1,
    'toggle-follow':1, 'toggle-bg':1, 'toggle-sfx-all':1
    /* 不含 'toggle-sfx'：开启时的 memory 示范音已承担反馈，
       关闭瞬间音效层已静音（toggle 音不可闻），避免双音叠加 */
  };
  const TAB_ACTS = { 'archive-tab':1, 'settings-fold':1 };
  if (act === 'go') sfx('choice');
  else if (TOGGLE_ACTS[act]) sfx('toggle');
  else if (TAB_ACTS[act]) sfx('tab');
  else if (!quietActs[act]) sfx('click');
```
（`quietActs` 同步删 `'switch-slot':1`、增 `'settings-fold':1`、补入上表 7 个 toggle act。）

**(b) `tab`** —— 两处：① `case 'archive-tab'`（L5516，分发处 TAB_ACTS 自动覆盖，case 体不动）；② `case 'settings-fold'`（T4 新增 case，同样走 TAB_ACTS）。

**(c) `slider`** —— `index.html` input 监听之后（约 L5654）新增 document 级委托：

```js
/* 滑杆「落手一记」：按下即响、松手不补；节流交给 sfx 层（200ms）。
   覆盖全部 .setting-slider（含逐项音效的 data-sfxgain 滑杆）。 */
document.addEventListener('pointerdown', e => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('setting-slider')) sfx('slider');
}, { passive: true });
```

**(d) `wheel`** —— `js/saves.js` `on.slideChange`（L308-312）调 `opts.onPass(real)` → `index.html` `mountSaveWheel()` options：

```js
      /* v1.7：轮盘「经过」一张卡 = 一记极轻的 wheel（与 vibrate('tick') 同点）；
         「确认载入」仍是 onSwitch 里的 slot，两个事件分工不合并 */
      onPass: function (){ sfx('wheel'); },
```

**(e) `save`** —— 两个真实落盘点（**不挂 `save()` 函数体**，原因见 B8-1）：
1. `index.html` `switchSlot()` 「保存当前进度」块之后（约 L1177）：切档落盘；
2. `index.html` `advanceNode()` 尾部 `save()` 之后（约 L2039）：自动存档落盘。

### B3.4 `case 'sfx-check'` 改造（BUG-02 第二部分）

```js
    case 'sfx-check': {
      /* 试听四连：点击 → 线索 → 成就 → 幕布（v1.7：复用既有试听 API）。
         previewPack 的排程表就是这四记（0/240/560/980ms）；
         id 传「当前方案」= 不换方案只排程 —— 听感与旧写法一致，
         且 previewPack 内部会清零节流，连点也能重听。 */
      try {
        if (window.NGSfx && NGSfx.previewPack && NGSfx.currentPack) {
          NGSfx.previewPack(NGSfx.currentPack());
        }
      } catch(e){}
      showToast('音效试听 · 音量 ' + Math.round(sfxVolume() * 100) + '%', '☾');
      break;
    }
```
删除原 4 行 `sfx('click',{gain:1})` + `sfx('clue',{at:240})` …（裸调 + 手写排程，PRD 明令删除）。

### B3.5 `docs/story-spec.md` §20.8 音效调用规范（28 事件调用清单，T3 交付）

| 事件 | 调用位置（文件 : 函数 : 场景） |
|---|---|
| `type` | `index.html : tickSfx()` ← typer 每字（L892） |
| `punct` | `index.html : tickSfx()` ← 句末 `。！？`（L890） |
| `comma` | `index.html : tickSfx()` ← 顿逗（L891） |
| `para` | `index.html : typer` 段落结束回调（L2384 / 即显分支 L2869 / TypeIt 完成 L2936） |
| `skip` | `index.html : app click`（L5079）/ hotspot body click（L5658）/ keydown 空格回车（L5727） |
| `choices` | `index.html : buildChoices()` 后（L3872） |
| `choice` | `index.html : onAct` 分发 `act==='go'`（L5101） |
| `clue` / `memory` / `bond` | `index.html : advanceNode()` 结算（L2047-2049，错开 120ms） |
| `achievement` | `index.html : checkAchievements()`（L2096） |
| `night` | `index.html : checkNightUnlocks()`（L2113） |
| `hotspot` | `index.html : body click .hotspot`（L5672） |
| `panelOpen` | `index.html : togglePanel()`（L5054） |
| `panelClose` | `index.html : closePanel()`（L5020） |
| `click` | `index.html : onAct` 默认分支（L5102） |
| `theme` | `index.html : case 'pick-theme'`（L5409） |
| `title` | `index.html : case 'title'`（L5146） |
| `start` | `index.html : case 'start'/'continue'`（L5108/5134）/ `case 'pick-night'`（L5395） |
| `ending` | `index.html : advanceNode()` 结局分支（L2050，`at:80`） |
| `clock` | `index.html : pulseClock()`（L4865） |
| `error` | `index.html : showToast()`  symbol==='✕'（L2131） |
| `slot` | **v1.7**：`index.html : mountSaveWheel → onSwitch` 成功回调（旧 `switch-slot` 死代码已删） |
| `toggle` | **v1.7**：`index.html : onAct` 顶部 `TOGGLE_ACTS` 分发（B3.3a） |
| `tab` | **v1.7**：`index.html : case 'archive-tab'` + `case 'settings-fold'`（经 `TAB_ACTS`） |
| `slider` | **v1.7**：`index.html : pointerdown` 委托 `.setting-slider`（B3.3c） |
| `wheel` | **v1.7**：`js/saves.js : on.slideChange → opts.onPass` → `mountSaveWheel`（B3.3d） |
| `save` | **v1.7**：`index.html : switchSlot()` 落盘后 + `advanceNode()` 自动存档后（B3.3e） |

> 规范化红线（写进 §20.8）：① 一切交互音效只走 `sfx(name, opts)` 门面（门面体内的 `NGSfx.play` 调用除外）；② 一切试听只走 `NGSfx.previewEvent / previewTone / previewPack`；③ 同一交互不叠两个音（`quietActs` 机制）；④ 新交互先查本表再加事件，不允许临时造私有事件名。

---

## B4. 设置分栏结构设计（R3）

### B4.1 HTML 结构草案（`settingsHTML()` 重构后）

```html
<div class="panel">
  <div class="panel-inner">
    <div class="panel-head">…不变…</div>

    <!-- ① 通用摘要栏（裁决 3：字段固定四项） -->
    <button type="button" class="set-summary" data-act="settings-fold" data-fold="summary"
            aria-expanded="false">
      <span class="set-sum-ico"><!ICON sun-moon></span>
      <span class="set-sum-main">
        <b class="set-sum-title">常 用 设 置</b>
        <span class="set-sum-vals">
          <span>主题<b data-sum="theme">夜 航</b></span>
          <span>音效<b data-sum="pack">墨 与 纸</b></span>
          <span>音量<b data-sum="volume">80%</b></span>
          <span>速度<b data-sum="speed">62%</b></span>
        </span>
      </span>
      <span class="set-fold-arrow"><!ICON chevron-right></span>
    </button>
    <div class="set-fold-body" data-fold-body="summary" hidden>
      <!-- 常用详细设置 = 摘要四项的直接控件（复用同 data-act，状态同源） -->
      …主题色板行 / 文字速度行（sumSpeedRange）/ 音效总开关+音量行（sumSfxRange）/ 音效方案行…
    </div>

    <!-- ② 七个分区折叠头（整行可点，≥44px） -->
    <button type="button" class="set-fold" data-act="settings-fold" data-fold="screen" aria-expanded="false">
      <span class="set-fold-ico"><!ICON palette></span>
      <span class="set-fold-name">画 面</span>
      <b class="set-fold-val">夜 航 · 100%</b>
      <span class="set-fold-arrow"><!ICON chevron-right></span>
    </button>
    <div class="set-fold-body" data-fold-body="screen" hidden>…原画面区各行…</div>

    <!-- text / read / sfx / feel / sys / save 同构（图标见 SET_FOLD_META） -->
  </div>
</div>
```

`settingsHTML()` 内的 `fold()` 助手（分区头 + 体一次性产出）：

```js
  const fold = (id, val, inner) => `
    <button type="button" class="set-fold" data-act="settings-fold" data-fold="${id}"
      aria-expanded="${SET_FOLDS[id] ? 'true' : 'false'}">
      <span class="set-fold-ico">${ICON(SET_FOLD_META[id].icon)}</span>
      <span class="set-fold-name">${SET_FOLD_META[id].name}</span>
      <b class="set-fold-val">${val}</b>
      <span class="set-fold-arrow">${ICON('chevron-right')}</span>
    </button>
    <div class="set-fold-body" data-fold-body="${id}"${SET_FOLDS[id] ? '' : ' hidden'}>${inner}</div>`;
```

分区内容搬运图（原 `settingsHTML()` 行段 → 新折叠体，内容原样、只换容器）：

| 折叠体 | 内容（原样搬入，删各自 `.setting-sub` 小标题） |
|---|---|
| `summary` 常用 | 主题色板（`swatchesHTML` 内 row）+ 文字速度（`sumSpeedRange`）+ 音效总开关/总音量（`sumSfxRange`）+ 音效方案（`packHTML`） |
| `screen` 画面 | 主题色板 row + 光影层 row（`toggle-bg` chips + `bgRange` + `reset-bg`） |
| `text` 文字 | 打字方案 + 文字速度（`speedRange`，`pk.instant` 时无此行）+ 输出引擎 + 逐字动效 + 光标 |
| `read` 阅读 | 每屏行数 + 翻页方式 + 自动跟随（`followAtRange`/`followSpeedRange`）+ 选项栏 + 阅读字号 + 阅读行距 + 自动前进 |
| `sfx` 音效 | `sfxSectionHTML()` 整体（总开关/音量 + 方案 + 逐项 + BGM + 试听/复位） |
| `feel` 触感 | 打字震动 + 震动方式 |
| `sys` 系统 | 朗读 + 震动自检 + 检测报告 |
| `save` 存档 | 当前夜 + 重置当前存档 |

**id 冲突处理**：常用区两根滑杆改用 `id="sumSpeedRange"` / `id="sumSfxRange"`（与 `speedRange` / `sfxRange` 同源逻辑、label 更新走各自 `.setting-row`），input 监听加两个同源分支（B1.1-14）。其余常用控件（色板/开关/方案卡）无 id，可安全重复渲染。

### B4.2 摘要栏四项字段的数据来源（裁决 3，固定）

| 字段 | `data-sum` | 数据来源（`settingsHTML()` 既有计算的复用） |
|---|---|---|
| 主题 | `theme` | `(resolveTheme(currentThemeId) \|\| {}).name \|\| currentThemeId` |
| 音效方案 | `pack` | `sfxPacks().find(p => p.id === NGSfx.currentPack())?.name \|\| '内 置 默 认'` |
| 总音量 | `volume` | `S.settings.sfx === false ? '已 关 闭' : Math.round(sfxVolume()*100) + '%'` |
| 打字速度 | `speed` | `speedPct + '%'`（即 `settingsHTML()` 里由 `baseDelay` 换算的 `speedPct`；`pk.instant` 时显示方案名） |

折叠头摘要值（`.set-fold-val`）来源：`screen` = `主题名 · 浓淡%`；`text` = `方案名 · 速度%`；`read` = `每屏行数 · 字号%`；`sfx` = `音量% · 方案名`；`feel` = `开/关 · 震动方式名`；`sys` = `朗读 开/关/不支持`；`save` = `currentNightCfg().name`。

### B4.3 JS 草案：状态对象 + 摘要同步

```js
/* =========================================================
   设置面板 · 折叠分栏状态（v1.7）
   —— 纯面板 UI 状态，不进存档（与 sfxOpenEv / sfxShowAll 同规格）；
      rebuildPanel / patchNode 之后靠它恢复，不会全部弹开。
   ========================================================= */
const SET_FOLDS = {
  summary: false, screen: false, text: false, read: false,
  sfx: false, feel: false, sys: false, save: false
};
const SET_FOLD_META = {
  summary: { icon:'sun-moon', name:'常 用 设 置' },
  screen:  { icon:'palette',   name:'画 面' },
  text:    { icon:'type',      name:'文 字' },
  read:    { icon:'gauge',     name:'阅 读' },
  sfx:     { icon:'volume-2',  name:'音 效' },
  feel:    { icon:'vibrate',   name:'触 感' },
  sys:     { icon:'info',      name:'系 统' },
  save:    { icon:'bookmark',  name:'存 档' }
};

/* 摘要栏 / 折叠头摘要文字：滑杆即时通道（不重建面板）时手工同步这几处文本。
   rebuildPanel 路径由 HTML 重渲染自然覆盖，无需调用。 */
function syncSummaryBits(){
  const root = panelEl(); if (!root) return;
  const pk  = TYPING_PRESETS[typingPreset()];
  const raw = (S.settings.baseDelay !== undefined && S.settings.baseDelay !== null)
    ? Number(S.settings.baseDelay) : pk.baseDelay;
  const slider = Math.min(100, Math.max(15, Number.isFinite(raw) ? Math.round(raw) : 45));
  const speedPct = Math.round((1 - (slider - 15) / 85) * 100);
  const vol = Math.round(sfxVolume() * 100);
  const packName = (window.NGSfx && NGSfx.currentPack)
    ? ((sfxPacks().find(p => p.id === NGSfx.currentPack()) || {}).name || '内 置 默 认') : '内 置 默 认';
  const set = (sel, txt) => { const el = root.querySelector(sel); if (el) el.textContent = txt; };
  set('[data-sum="theme"]',  (resolveTheme(currentThemeId) || {}).name || currentThemeId);
  set('[data-sum="pack"]',   packName);
  set('[data-sum="volume"]', (S.settings.sfx === false) ? '已 关 闭' : vol + '%');
  set('[data-sum="speed"]',  pk.instant ? pk.name : speedPct + '%');
  set('[data-fold-val="sfx"]', ((S.settings.sfx === false) ? '已 关 闭' : vol + '%') + ' · ' + packName);
}
```

### B4.4 JS 草案：展开/收起 case + rebuildPanel 后折叠态保持

```js
    case 'settings-fold': {
      const id = el.dataset.fold || '';
      if (!(id in SET_FOLDS)) break;
      SET_FOLDS[id] = !SET_FOLDS[id];
      el.setAttribute('aria-expanded', SET_FOLDS[id] ? 'true' : 'false');
      const root = panelEl();
      const body = root && root.querySelector('[data-fold-body="' + id + '"]');
      MO.foldSection(body, SET_FOLDS[id]);   // GSAP height+opacity，0.4s ngSoft，可打断
      break;
    }
```

```js
/* rebuildPanel() 两条出口（patch 路径 / 全量重建路径）在 mountSaveWheel() 之后统一调用：
   补丁期间若有折叠动画在飞（内联 height 会被 patchNode 的 style 属性同步打乱），
   这里杀掉残留 tween、清内联、按 SET_FOLDS 重新落 hidden，保证「重建后不弹开」。 */
function applyFoldStates(){
  const root = panelEl(); if (!root) return;
  root.querySelectorAll('[data-fold-body]').forEach(function (body) {
    const id = body.getAttribute('data-fold-body');
    if (!(id in SET_FOLDS)) return;
    MO.foldReset(body, !!SET_FOLDS[id]);
  });
  syncSummaryBits();
}
```

### B4.5 9 类滑杆「即时生效」清单（裁决 1(i)）

**现状核对结论（重要）**：读码确认 v1.6 基线里 9 类滑杆**已全部**走 `document 'input'` 监听（`index.html:5561-5654`）即时通道，**均不触发 `rebuildPanel()`**——PRD §4「现在多数走 rebuildPanel()」的描述相对当前代码已过期。v1.7 的增量是「核对 + 适配折叠结构 + 补落手音」，不是重写：

| 滑杆 id | 写入 | 即时通道现状 | v1.7 增量 |
|---|---|---|---|
| `speedRange` | `settings.baseDelay` | ✅ input + label 同步 + `save()` | 分支末尾 `syncSummaryBits()`；折叠后在 `text` 体内，`closest('.setting-row')` 仍有效 |
| `bgRange` | `settings.bgIntensity` | ✅ input + `previewBackground()`（100ms 节流，只改浓度不重建——A3(c) 既有） | 无代码增量；T5 做零重建计时验收 |
| `sfxRange` | `settings.sfxVolume` | ✅ input + `syncSfx()` | 分支末尾 `syncSummaryBits()` |
| `bgmRange` | `settings.bgmVolume` | ✅ input + `syncSfx()` | 分支末尾 `syncSummaryBits()` |
| `linesRange` | `settings.pageLines` | ✅ input + `previewReading()` | 无 |
| `followAtRange` | `settings.followAt` | ✅ input + `previewReading()`（`.pair span` 更新） | 无 |
| `followSpeedRange` | `settings.followSpeed` | ✅ input + `previewReading()` | 无 |
| `readScaleRange` | `settings.readScale` | ✅ input + `previewReading()` | 无 |
| `readLineRange` | `settings.readLine` | ✅ input + `previewReading()` | 无 |
| （`data-sfxgain` 逐项音效滑杆） | `settings.sfxGain[ev]` | ✅ input 不重建（`.sfx-ev-pct` 更新）——PRD 点名的基准写法 | 纳入 `slider` 落手音（同类 class） |

验收方式（写进工单）：拖动任一滑杆期间，控制台对 `rebuildPanel` 打点计数为 0，且滑杆 DOM 节点身份（`===`）不变；数值与摘要栏文字同步。

### B4.6 CSS 草案（`css/panels.css` 末尾追加）

```css
/* =========================================================
   设置面板 · 折叠分栏（v1.7）
   —— 折叠头整行可点（≥44px 触控）；GSAP 只动 .set-fold-body 的
      height/opacity（js/motion.js foldSection），本文件绝不给
      .set-fold-body 写 transition（motion-spec §3 规则 1）；
      箭头旋转是另一个元素，走纯 CSS，两者互不打架。
   ========================================================= */
.set-summary,.set-fold{
  display:flex;align-items:center;gap:12px;width:100%;
  min-height:44px;                              /* 触控目标 ≥44px */
  padding:12px 2px;margin:0;
  background:none;border:0;border-bottom:1px solid var(--line);
  color:var(--ink-dim);font-family:inherit;font-size:12.5px;
  letter-spacing:.2em;text-align:left;cursor:pointer;
  -webkit-appearance:none;appearance:none;
  transition:color .3s ease,border-color .3s ease;   /* 不含 transform：press 归 GSAP */
}
.set-summary:hover,.set-fold:hover{color:var(--ink)}
.set-summary{
  border:1px solid var(--line);border-radius:var(--radius-sm);
  background:var(--accent-a04);padding:14px 16px;margin:0 0 10px;
}
.set-sum-ico,.set-fold-ico{flex:none;color:var(--gold);opacity:.85;font-size:15px}
.set-sum-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px}
.set-sum-title{color:var(--ink);font-weight:400;letter-spacing:.3em}
.set-sum-vals{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:10px;letter-spacing:.14em;opacity:.85}
.set-sum-vals b{color:var(--gold);font-weight:400;margin-left:5px}
.set-fold-name{flex:1;min-width:0}
.set-fold-val{max-width:46%;color:var(--gold);font-weight:400;font-size:10.5px;
  letter-spacing:.12em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.set-fold-arrow{flex:none;color:var(--gold);opacity:.7;font-size:13px;
  transition:transform .3s cubic-bezier(.2,.9,.3,1)}        /* 纯 CSS，GSAP 不碰箭头 */
.set-summary[aria-expanded="true"] .set-fold-arrow,
.set-fold[aria-expanded="true"] .set-fold-arrow{transform:rotate(90deg)}

/* 折叠体：高度动画由 GSAP 逐帧写；这里只负责裁剪，绝不写 transition */
.set-fold-body{overflow:hidden}
.set-fold-body[hidden]{display:none}            /* 兜底（老浏览器 / 无 GSAP 直落） */

/* 触控热区放大（R3「更容易点击」） */
.chip{min-height:40px;display:inline-flex;align-items:center;justify-content:center}
.sfx-mini{min-height:34px}
.btn.small{min-height:38px}
.archive-tab{min-height:44px}

@media (prefers-reduced-motion:reduce){
  .set-fold-arrow{transition-duration:.001ms}
}
```

配套 `index.html` 内联 CSS 微调（L285-287，滑杆命中区放大、视觉不变）：

```css
  .setting-slider{width:100%;-webkit-appearance:none;appearance:none;height:24px;background:transparent;outline:none;cursor:pointer}
  .setting-slider::-webkit-slider-runnable-track{height:2px;border-radius:1px;background:rgba(255,255,255,.08)}
  .setting-slider::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:var(--gold);cursor:pointer;box-shadow:0 0 12px var(--gold);margin-top:-6px}
  .setting-slider::-moz-range-track{height:2px;border-radius:1px;background:rgba(255,255,255,.08)}
  .setting-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--gold);border:none;box-shadow:0 0 12px var(--gold)}
```

---

## B5. 动效增强接口设计（R4）

### B5.1 新 API 签名与实现要点（`js/motion.js`，§9 新增）

```js
  /* =========================================================
     9 · 界面微动效（v1.7）：分区折叠 / 统一按下反馈 / 结局星尘
     ========================================================= */

  /* 设置分区折叠：height + opacity，0.4s ngSoft；可被反向点击立即打断；
     结束 clearProps 归还自然高度（展开态内容变化可自适应）。
     body 用 hidden 属性表达收起态（display:none，不占布局、不进 Tab 序）。 */
  API.foldSection = function (body, open, done) {
    if (!body) { if (done) done(); return; }
    lockTr([body]);                                    // 规则 1：防 CSS transition 双管
    if (!G || REDUCE) {                                // 降级：直落终态，无位移动画
      freeTr([body]);
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
      if (done) done();
      return;
    }
    if (body.__ngFold) { try { body.__ngFold.kill(); } catch (e) {} body.__ngFold = null; }
    if (open) body.removeAttribute('hidden');
    /* scrollHeight 在动画中也能量到完整内容高（overflow 内容高度不受内联 height 限制） */
    const h = body.scrollHeight;
    body.__ngFold = G.timeline({
      onComplete: function () {
        body.__ngFold = null;
        if (!open) body.setAttribute('hidden', '');
        if (G) { try { G.set(body, { clearProps: 'height,opacity' }); } catch (e) {} }
        freeTr([body]);
        if (done) done();
      }
    }).fromTo(body,
      { height: open ? 0 : h, opacity: open ? 0 : 1 },
      { height: open ? h : 0, opacity: open ? 1 : 0, duration: dur(0.4), ease: E.soft });
  };

  /* rebuildPanel 补丁后调用：杀残留折叠动画 + 清内联 + 按状态落 hidden */
  API.foldReset = function (body, open) {
    if (!body) return;
    if (body.__ngFold) { try { body.__ngFold.kill(); } catch (e) {} body.__ngFold = null; }
    if (G) { try { G.set(body, { clearProps: 'height,opacity' }); } catch (e) {} }
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
  };

  /* 统一按钮按下反馈（A2）：按下 scale .97 + brightness 1.12（= 轻微辉光，
     只用 transform/filter，守性能契约）；60ms 按下 + 110ms 回弹（≤120ms）。
     同一元素不叠加；结束 clearProps 把 transform 还给 CSS :hover。 */
  API.press = function (el) {
    if (!el || el.disabled || el.__ngPress) return;
    if (!G || REDUCE) {                                // 降级两态视觉等价：class 方案
      el.classList.add('is-press');
      setTimeout(function () { el.classList.remove('is-press'); }, 150);
      return;
    }
    el.__ngPress = true;
    lockTr([el]);                                      // .btn/.chip 自带 transform transition
    G.timeline({ onComplete: function () {
        el.__ngPress = null;
        freeTr([el]);
        clearProps([el], 'transform,filter');
      } })
      .to(el, { scale: 0.97, filter: 'brightness(1.12)', duration: 0.06, ease: E.soft })
      .to(el, { scale: 1, filter: 'brightness(1)', duration: 0.11, ease: E.pop, clearProps: 'transform,filter' });
  };

  /* pressAuto：document 级委托一次绑定，覆盖现有与未来的同类控件
     （PRD A2 点名四类 + 折叠头 + 方案卡）。pointerdown 即按，pointerup 自然回弹。 */
  (function pressAuto(){
    const SEL = '.btn, .chip, .sfx-mini, .archive-tab, .pack-card, .set-fold, .set-summary';
    doc.addEventListener('pointerdown', function (e) {
      const el = (e.target && e.target.closest) ? e.target.closest(SEL) : null;
      if (el && !el.disabled) API.press(el);
    }, { passive: true });
  })();
```

配套降级样式（`css/panels.css` 或内联，无 GSAP 时与 press 视觉等价）：
```css
.is-press{transform:scale(.97);filter:brightness(1.12)}
html.has-gsap .is-press{transform:none;filter:none}   /* GSAP 在跑时以内联动画为准 */
```

### B5.2 背景三层漂移周期错峰（互质参数方案）

| 层 | 现默认 | v1.7 默认 | 全周期（yoyo 来回） | 分解 |
|---|---|---|---|---|
| 雾 `bgFog` | 50s | **47.5s** | 95s | 5·19 |
| 极光 `bgAurora` | 60s | **61.5s** | 123s | 3·41 |
| 辉光呼吸 `bgGlow` | 7.5s | **7s** | 14s | 2·7 |

95 / 123 / 14 **两两互质**，最小公倍 ≈ 163,590s（≈45.4 小时）——单次游戏时长内三层绝不同相，消除周期性「眨眼」。主题若自定义 `fog.duration` / `aurora.duration`，以主题值为先（文档给出建议：取保持互质的奇数半秒值，如 47.5 / 61.5 / 7）。改动只碰 3 个数字，时间线复用逻辑（`__ngDur` 比对）不变：默认值变化触发一次重建，之后照旧「参数不变不重建」。

### B5.3 rain 粒子 preset（`PARTICLE_PRESETS` 追加，与 motion-spec §9.1 示例逐字一致）

```js
    /* 雨丝：细、快、直落（v1.7；参数即 motion-spec §9.1 示例值） */
    rain: {
      shape: 'circle', color: ['#9ac8e0', '#cfe6f5'], size: [.6, 1.6], speed: [1.2, 2.6],
      dir: 'bottom', drift: { min: -2, max: 2 }, opacity: [.2, .6], glow: 4,
      spin: false, wobble: 2, twinkle: false
    }
```
主题声明方式：`background.particles: { enabled: true, preset: 'rain', count: 40 }`（可覆盖字段既有机制不变；浓淡仍只改整层 opacity，零重建）。

### B5.4 A5 结局星尘沉降（P2；接入点 = `enterEnding` 时间线末尾）

```js
  /* 结局星尘（A5，P2）：结局落定时间线末尾一记金色粒子 burst，
     复用 tsParticles（emitters，本地 bundle 已含插件），2s 内自行消散；
     reduced-motion / 缺库 / 抛错 → 直接不播，绝不卡结局流程。 */
  API.endingDust = function () {
    if (!TS || REDUCE) return;
    if (doc.getElementById('ngDust')) return;                 // 只放一次
    const host = doc.createElement('div');
    host.id = 'ngDust';
    doc.body.appendChild(host);                               /* CSS: fixed;inset:0;pointer-events:none;z-index:60 */
    const base = {
      fullScreen: { enable: false }, fpsLimit: 60, detectRetina: false,
      background: { color: 'transparent' },
      particles: {
        number: { value: 0 },                                 /* 全靠 emitter 喷 */
        color: { value: ['#e8c99a', '#f5e3c0', '#cfd8ea'] },
        shape: { type: 'circle' },
        size: { value: { min: .8, max: 2.6 } },
        opacity: { value: { min: .2, max: .9 } },
        move: { enable: true, speed: { min: .3, max: 1.1 }, direction: 'bottom', outModes: { default: 'out' } },
        shadow: { enable: true, blur: 4, color: '#e8c99a' }
      }
    };
    /* emitter 字段 v2 数组式 / v3 对象式都试（与 bgParticles 的 tryLoad 同思路） */
    const emitter = [{ position: { x: 50, y: 30 }, rate: { delay: .05, quantity: 3 },
                       size: { width: 100, height: 0 }, life: { delay: 0, duration: 1.1, count: 1 } }];
    const kill = function () {
      try { if (c && typeof c.destroy === 'function') c.destroy(); } catch (e) {}
      if (host.parentNode) host.parentNode.removeChild(host);
    };
    let c = null;
    const fade = function () {
      if (G) G.to(host, { opacity: 0, duration: 0.7, ease: E.soft, onComplete: kill });
      else { host.style.opacity = '0'; setTimeout(kill, 700); }
    };
    const load = function (opts) {
      try { return Promise.resolve(TS.load({ id: 'ngDust', options: opts })); }
      catch (e) { return Promise.reject(e); }
    };
    load(Object.assign({}, base, { emitters: emitter }))
      .then(function (container) { c = container; if (G) G.fromTo(host, { opacity: 0 }, { opacity: 1, duration: .2 }); setTimeout(fade, 1200); })
      .catch(function () {
        load(Object.assign({}, base, { emitters: emitter[0] }))
          .then(function (container) { c = container; if (G) G.fromTo(host, { opacity: 0 }, { opacity: 1, duration: .2 }); setTimeout(fade, 1200); })
          .catch(function () { if (host.parentNode) host.parentNode.removeChild(host); });
      });
  };
```

接入点（`enterEnding` 时间线内，acts 入场之后）：
```js
      /* A5（P2）：落定之后一记星尘；reduced-motion 下 endingDust 内部直接返回 */
      tl.call(function () { API.endingDust(); }, null, 2.9);
```
时序对齐说明：`sfx('ending')`（swell 0.85s）在结局屏入口即响（`advanceNode` `at:80`）；星尘 burst 按 PRD「落定时间线末尾」落在 ≈2.9s（acts 2.6s 入场之后），1.1s 喷射 + 0.7s 淡出 ≈ 2s 内消散。若验收要求 burst 贴 swell 尾音，把 `tl.call` 位置改 0.9 即可（一行常量，文档两处时点都登记）。

配套 CSS（`css/panels.css`）：
```css
#ngDust{position:fixed;inset:0;pointer-events:none;z-index:60}
```

---

## B6. 任务列表（工单 · 按实现顺序 · 一次 Turn 一批文件）

### T1 · 基础设施：BUG-03 修复与版本头注（P0）

- **负责文件**：`index.html`（L735-738 预加载区）、`music/Storymusic2.js`→`storymusic2.js`、`music/Storymusic3.js`→`storymusic3.js`、`music/Storymusic4.js`→`storymusic4.js`、`music/Storymusic5.js`→`storymusic5.js`（重命名）、`storymusic1.js`（删除）、`music/README.md`（文件名规则/§11）、`js/sfx.js`（头注计数）、`js/sfx-presets.js`（头注版本）
- **具体动作**：
  1. `git mv`（或文件管理器重命名）4 个 `StorymusicN.js` → 小写；文件内容不动（注册 key 本就是小写）；
  2. 删除根目录游离 `storymusic1.js`；
  3. `index.html` 预加载区在 storymusic1 后补 5 行 `<script src="./music/storymusicN.js"></script>`（N=2..5），注释补「文件名必须全小写」；
  4. `js/sfx.js` / `js/sfx-presets.js` 头注版本与计数先行就位（计数按 T2 完成后的 61/28 一次写对，避免二次改动）；
  5. `music/README.md` §0/§11 写「文件名必须全小写；大小写敏感环境（Linux 静态服务器 / APK assets）404 会**静默**退回内置音色」。
- **验收点**：
  - [ ] `music/` 无大写 S 文件；根目录无 `storymusic1.js`；预加载区 6 行齐全；
  - [ ] file:// / APK / 大小写敏感静态服务器下，story1–5 加载后 `NGSfx.info().name` 各自显示配置名而非空；
  - [ ] 全项目 grep 无 `Storymusic` 大写引用残留。
- **依赖工单**：无（第一个任务 = 项目基础设施）。

### T2 · 音效层扩量与 BUG-05（P1）

- **负责文件**：`js/sfx.js`（TONES/DEFAULT_EVENTS/EVENT_META/previewPack/version）、`js/sfx-presets.js`（头注缺省规则）、`docs/story-spec.md`（§20.3 事件全表 +5 行）
- **具体动作**：
  1. `TONES` 追加 B2.2 的 12 行（逐字可抄）；
  2. `DEFAULT_EVENTS` 追加 B3.1 的 5 行；`EVENT_META` 追加 B3.2 的 5 行；
  3. `previewPack()` 加代次令牌（`++seq`，恢复前比对 `my !== seq` 即作废，并保留「当前仍等于 want 才还原」）；
  4. `version` → `'1.7.0'`；
  5. `sfx-presets.js` 头注 v1.1 + 「新事件缺省 = 内置默认」规则；5 套方案内容零改动；
  6. `docs/story-spec.md` §20.3 事件全表补 5 行（含默认音色列）。
- **验收点**：
  - [ ] `NGSfx.tones().length === 61`、`NGSfx.events().length === 28`；
  - [ ] `catalog()` 中 12 个新音色落在正确家族分组（key×4 / bell×3 / air×2 / glass×3）；
  - [ ] 高频可用新音色 `dur < .08`：castanet .04 / pebble .05 / slate .07 / splash .075 / muyu .075；
  - [ ] 新事件节流：toggle 120 / tab 150 / slider 200 / wheel 110 / save 200（ms）；
  - [ ] 5 套旧方案 23 个事件听感无变化（新事件落内置默认，可被逐项覆盖）；
  - [ ] BUG-05：试听窗口内按 1–9 切方案，4 秒后新方案不被覆盖回旧值（内存与存档一致）。
- **依赖工单**：T1（`js/sfx.js` 头注区先落位，避免同文件双任务写同一区域）。

### T3 · 存档轮盘修复与音效调用规范化（P0/P1）

- **负责文件**：`js/saves.js`、`index.html`（mountSaveWheel / onAct 分发 / sfx-check / switch-slot 删除 / SFX_MAIN_EVENTS / input 区 / save 落盘点 / footer 文案）、`docs/story-spec.md`（新增 §20.8）
- **具体动作**：
  1. `js/saves.js`：creativeEffect ±100%、`loop:false + rewind:true`、删 loopDestroy 块、删 `is-active` 切换、`slideChange` 增 `onPass`、脚注补 ↑↓；
  2. `index.html`：`mountSaveWheel` 的 `onSwitch` 补 `sfx('slot')` + options 增 `onPass → sfx('wheel')`；
  3. `onAct` 分发处按 B3.3a 引入 `TOGGLE_ACTS` / `TAB_ACTS`，`quietActs` 同步增删；
  4. `case 'sfx-check'` 改 `previewPack(currentPack())`（B3.4）；删 `case 'switch-slot'` 死代码；
  5. `SFX_MAIN_EVENTS` 追加 `toggle/tab`；
  6. `pointerdown` 委托 `.setting-slider → sfx('slider')`；
  7. `save` 两个落盘点（switchSlot 后 / advanceNode 后）；
  8. 存档面板 footer 文案补 ↑↓；
  9. `docs/story-spec.md` 新增 §20.8（B3.5 全表 + 四条规范化红线）。
- **验收点**：
  - [ ] 轮盘：居中卡完整显示、上下相邻各露一张（rotate ±42° / opacity .45 / scale .9 / 模糊变暗）；滑动中只有 transform/opacity 在动；
  - [ ] `slides=6` 无 loop 克隆；第一张向上 / 最后一张向下都绕得动；页码 01/06 与 `data-real` 不错位；
  - [ ] 单步：一次短滑/一格滚轮/一次 ↑↓ = 恰好一张卡（`slidesPerGroup:1`、`longSwipesRatio:.2`、`threshold:4` 未动）；
  - [ ] 点居中卡 / 键盘 Enter 载入成功：`sfx('slot')` 恰好一记、不叠通用点击；拒绝分支静默；
  - [ ] 每转过一张 = 一轻震 + 一记 `wheel`（gain ≤.3，节流 ≤120ms）；
  - [ ] `sfx-check` 四连听感不变；grep：业务代码无裸 `NGSfx.play(`（门面 L844 除外）、无 `sfx('click',{gain:1})`；
  - [ ] 「故事」tab 只有 1 张卡时不崩不抖、点击可载入；
  - [ ] §20.8 事件调用清单覆盖 100% `sfx(` 调用点（逐个对上行号）。
- **依赖工单**：T1、T2（新事件须先注册，调用点才有正确默认音色）。

### T4 · 设置面板折叠分栏与滑杆即时化（P1）

- **负责文件**：`index.html`（settingsHTML / sfxSectionHTML / SET_FOLDS / settings-fold case / applyFoldStates / syncSummaryBits / input 分支 / 内联 CSS）、`css/panels.css`（折叠样式块）、`js/motion.js`（foldSection / foldReset / press / pressAuto）
- **具体动作**：
  1. `js/motion.js` 新增 B5.1 的 `foldSection` / `foldReset` / `press` / `pressAuto`（含 `.is-press` 降级样式落 `css/panels.css`）；
  2. `index.html` 新增 `SET_FOLDS` / `SET_FOLD_META` / `syncSummaryBits` / `applyFoldStates`；`settingsHTML()` 按 B4.1 重构（7 折叠头 + 摘要栏；删 6 个 `.setting-sub`；`sfxSectionHTML()` 去小标题）；新增 `case 'settings-fold'`；`rebuildPanel()` 两出口挂 `applyFoldStates()`；
  3. input 区：`speedRange/sfxRange/bgmRange` 分支末尾 `syncSummaryBits()`；新增 `sumSpeedRange/sumSfxRange` 同源分支；滑杆命中区放大（内联 CSS）；
  4. `css/panels.css` 追加 B4.6 样式块。
- **验收点**：
  - [ ] 打开设置首屏：只见摘要栏 + 7 折叠头，详情全部收起；
  - [ ] 折叠头整行（图标/名称/摘要/箭头）可点、≥44px；箭头旋转 90°；摘要栏行为一致；
  - [ ] 展开/收起 ≤400ms、走 `ngSoft`、可反向点击立即打断；结束 `clearProps` 归还 `:hover`；
  - [ ] `prefers-reduced-motion: reduce` 直接显隐、无位移动画；
  - [ ] 9 类滑杆拖动全程零 `rebuildPanel()`（节点身份不变），数值与摘要文字同步；
  - [ ] `rebuildPanel()`（切主题等）后折叠态保持，不全部弹开；
  - [ ] 逐项勾验零回归：主题/光影层/打字方案/速度/输出引擎/逐字动效/光标/每屏行数/翻页方式/自动跟随/行宽/行距/音效开关/音量/方案/逐项/BGM/试听/复位/震动/TTS/系统信息/存档入口全部可用；快捷键 1–9 切方案仍生效；
  - [ ] `.btn/.chip/.sfx-mini/.archive-tab` 按下均有反馈；has-gsap 与降级两态视觉等价；无 GSAP 与 CSS transition 双管（控制台无位移动画拖影）。
- **依赖工单**：T1、T2（`tab` 事件已注册；`press` 所需的 `lockTr/clearProps` 为既有工具）。

### T5 · 背景动效增强与文档收尾（P1/P2）

- **负责文件**：`js/motion.js`（rain / 互质周期 / endingDust / version）、`css/saves.css`（is-moving 去模糊）、`docs/motion-spec.md`（v1.1）、`docs/bug.js`（追加 5 条）
- **具体动作**：
  1. `PARTICLE_PRESETS` 追加 `rain`（B5.3）；
  2. 互质周期三处默认值（47.5 / 61.5 / 7）；
  3. `enterEnding` 末尾 `tl.call(endingDust, 2.9)` + `API.endingDust` 实现 + `#ngDust` CSS；
  4. `css/saves.css` `is-moving` 去模糊降级；
  5. `docs/motion-spec.md` 升 v1.1（API/清单/preset/降级表/互质周期/rain 已内置标注）；
  6. `docs/bug.js` 按既有格式追加 BUG-01~05（`NIGHTINGALE_BUGFIX_LOG` concat）。
- **验收点**：
  - [ ] 主题写 `particles:{preset:'rain'}` 即出雨丝；参数与 §9.1 一致；
  - [ ] 三层漂移周期 95/123/14（两两互质，LCM≈45h）；拖浓淡滑杆 `refreshBackground` 零重建（debug.js 或控制台计时验证：不重建星空/时间线/粒子）；
  - [ ] A5：结局落定后一记金色星尘、≈2s 内消散；reduced-motion 不播；`ending` 音效时点对齐（登记 2.9s 主时点 / 0.9s 备选）；
  - [ ] 新增动效只动 `transform/opacity/filter`；DPR 仍 ≤1.5；`document.hidden` 停帧；
  - [ ] 低端机路径（设置关极光/颗粒/粒子 + 浓淡 50%）帧率不劣于 v1.6；滑动中轮盘卡只压暗不模糊；
  - [ ] 4 份文档口径一致：音色 61 / 事件 28 / sfx.js 1.7.0 / presets 1.1 / motion.js 1.1.0 / motion-spec v1.1。
- **依赖工单**：T3（`css/saves.css` 降级与轮盘修复同属 R2 打磨，T3 后落地）、T4（`js/motion.js` 已由 T4 改写，顺序施工避免同文件冲突）。

---

## B7. 共享约定（跨工单必读）

### B7.1 命名规范

| 对象 | 规范 | 示例 |
|---|---|---|
| 新事件名 | 全小写单词，动词/名词原型，不进驼峰 | `toggle` `tab` `slider` `wheel` `save` |
| 新音色名 | 全小写字母（可含数字），不用连字符/下划线 | `castanet` `pebble` `windbell` `waxpaper` |
| 音色 `label` | 2–3 字中文，与既有风格一致 | 响板 / 风铃 / 宣纸 / 潮涌 |
| 新 `data-act` | kebab-case | `settings-fold` |
| 折叠体 id | 全小写单词 | `summary` `screen` `text` `read` `sfx` `feel` `sys` `save` |
| 摘要字段 key | `data-sum="theme/pack/volume/speed"` 四项固定 | — |
| 新 MO API | 动词+名词小驼峰 | `foldSection` `foldReset` `press` `endingDust` |

### B7.2 性能契约（新增动效全部遵守）

1. 只动 `transform / opacity / filter`，不动 `width/height/top/left`（折叠动画的 `height` 是 GSAP 在**离屏内容容器**上的受控例外：元素 `overflow:hidden`、不触发兄弟节点重排、动画结束即 `clearProps`——motion-spec §7 第 1 条的既有豁免模式）；
2. 全站单一帧源 `gsap.ticker`（`MO.ticker`）；不另起 `requestAnimationFrame`；
3. Canvas DPR 封顶 1.5（`index.html` 星空既有）；粒子 `fpsLimit:60`、`detectRetina:false`；
4. `document.hidden` 停帧（`API.wake` 既有，新容器遵守：`endingDust` 的 host 在 hidden 时由 GSAP 全局暂停一并停）；
5. `prefers-reduced-motion: reduce`：折叠直落终态、press 走 class 短反馈、endingDust 不播、雨/漂移静止（既有 `REDUCE` 链路）；
6. 时间线复用：雾/极光只在参数变化时重建；辉光只改目标浓度；拖浓淡滑杆零重建。

### B7.3 音效不叠加规则（`quietActs` 机制）

- 默认一记通用 `click`；有专属声音的动作进 `quietActs` 静默通用音；
- v1.7 起开关类走 `TOGGLE_ACTS → sfx('toggle')`、分页/折叠走 `TAB_ACTS → sfx('tab')`，这两类从通用 click 里摘除（同一交互不叠两个音）；
- `toggle-sfx` 特例：开启由 `memory` 示范音承担（关闭瞬间音效层已静音），**不**进 `TOGGLE_ACTS`；
- 试听只走 `NGSfx.previewEvent / previewTone / previewPack`；一切交互音效只走 `sfx()` 门面（门面体内的 `NGSfx.play` 除外，grep 验收按此范围）；
- 新交互先查 `docs/story-spec.md` §20.8 事件调用清单再加事件，禁止临时造私有事件名。

### B7.4 文档四份一致性口径

| 文件 | v1.6 口径 | v1.7 口径 |
|---|---|---|
| `js/sfx.js` | v1.6 / 49 音色 / 23 事件 | **1.7.0 / 61 音色 / 28 事件** |
| `js/sfx-presets.js` | v1.0（23 事件清单） | **v1.1**（28 事件清单 + 新事件缺省规则） |
| `js/motion.js` | 1.0.0 | **1.1.0**（+rain/互质周期/折叠/press/星尘） |
| `docs/story-spec.md` | v1.6 | **v1.7**（§20.1/20.3/20.7 更新 + §20.8 新增） |
| `docs/motion-spec.md` | v1.0 | **v1.1** |
| `music/README.md` | 现行 | v1.7 口径（文件名全小写 + 事件表 + 缺省规则 + 音色数 61） |
| `docs/bug.js` | BUG-STORY-LOAD-01 | + **BUG-01 / BUG-02 / BUG-03 / BUG-04 / BUG-05** |

> 任何一处数量/版本/规则变化，四处同步改；文档中代码示例必须可直接复制运行。

### B7.5 既有机制延续（不许破）

- `patchNode` 原地更新（`index.html:4897`）：结构一致只写差异属性/文本；`value` 属性对 `document.activeElement` 跳过（防拖动被顶回）；v1.7 新增的 `hidden` / `aria-expanded` 是普通属性，天然被补丁同步；
- `html.has-gsap` CSS 契约：GSAP 在跑时 CSS keyframes 让位；`html:not(.has-gsap)` 老路视觉等价；
- Swiper 实例获取约定（`document.getElementById('s3').swiper` 同款）：轮盘经 `NGSaves.instance` 暴露；
- 音效四级优先级（玩家自选 ＞ 故事 ＞ 方案 ＞ 默认）与三条铁律（吞异常 / 节流 / 首手势解锁）不变。

---

## B8. 待明确事项（需主理人确认）

1. **`save` 事件的调用点口径**。PRD R5.1 只写「保存进度（含自动存档落盘）」，未给函数。本设计定为两处真实落盘点：`switchSlot()` 保存当前进度后 + `advanceNode()` 自动存档后；**不挂 `save()` 函数体**——因为设置项/滑杆的 `save()` 是配置持久化，每次 input 都会调，挂上去会随拖动机器枪般触发（200ms 节流也压不住 5 次/秒）。若主理人要求「一切 `save()` 都响」，需接受该噪声或引入 UI/进度保存分流参数（成本 +15 处调用点），请裁决。
2. **A5「复用 tsParticles，不新建 Canvas」的解释**。本设计按「复用 tsParticles **库**（emitters 插件，本地 bundle 已含）+ 短生命周期容器（自带 canvas，2s 后 destroy）」实现；若「不新建 Canvas」被解释为零新增 canvas 元素，则需改为 CSS 关键帧粒子或并入环境层（成本更高、效果更弱），请裁决。
3. **BUG-04 / BUG-05 是否随 v1.7 必修**。主理人 5 项裁决只点名 BUG-03；PRD 将 04（`is-active` 死代码）/05（`previewPack` 竞态）列为「待查项，先核实再决定」。本设计按低风险修复纳入 T2/T3（各 1–3 行）；若要求严格只修 01/02/03，可将 T2 的代次令牌与 T3 的 `is-active` 删除降级跳过（不影响其他验收）。

---

## B9. 任务依赖图

```mermaid
graph LR
    T1["T1 基础设施 · BUG-03 重命名/预加载/头注"]
    T2["T2 音效扩量 61/28 + BUG-05"]
    T3["T3 轮盘修复 BUG-01/02/04 + 调用规范化 + 5 事件接线"]
    T4["T4 设置折叠分栏 + 滑杆即时化 + 折叠/按下接口"]
    T5["T5 背景增强 rain/互质/A5 + 降级 + 文档收尾"]

    T1 --> T2
    T1 --> T3
    T2 --> T3
    T1 --> T4
    T2 --> T4
    T3 --> T5
    T4 --> T5
```

依赖链概览：`T1 → T2 → {T3, T4} → T5`（最长链 4 级；T3 与 T4 可并行，二者同改 `index.html` 但区域不重叠——T3 动「事件分发/音效调用区（约 5000–5730）」，T4 动「面板 HTML 生成区（约 4215–4781）+ 内联 CSS」；T4 与 T5 同改 `js/motion.js`，必须 T4 先 T5 后）。

---

## 附：本设计与 PRD 验收标准的对应索引

| PRD 验收块 | 设计落点 |
|---|---|
| R1.1 BUG-01 | B1.2-4/5/7、T3-1 |
| R1.2 BUG-02 | B1.1-6/11/12、B3.3d、B3.4、T3-2/3/4 |
| R1.3 BUG-03/04/05 | B1.8/T1、B1.2-3/T3、B2.4/T2 |
| R2 轮盘打磨 | B1.1-19、B1.2-2/6、B1.7-1、T3-1、B7.2 |
| R3 设置分栏 | B4 全文、B5.1、T4 |
| R4 A1–A4 | B4.6/B5.1（A1/A2）、B5.2/B5.3 + B1.5-2/3/4/5（A3）、B7.2 + B1.7-1（A4） |
| R4 A5（P2） | B5.4、T5 |
| R5.1 扩量 | B2、B3.1/B3.2、T2 |
| R5.2 规范化 | B3.5、B7.3、T3-9 |
| R5.3 文档 | B1.3/B1.4/B1.8、B7.4、T1/T2/T5 |

*本文档为增量设计：只描述 v1.7 相对 v1.6 的变化；既有机制以 `docs/story-spec.md` v1.6、`docs/motion-spec.md` v1.0、`music/README.md` 现行版为准，本次按 B7.4 同步升版。*
