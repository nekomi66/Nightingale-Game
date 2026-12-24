# 故事音效 · `music/storymusicN.js`

## v3.9 快读（BGM 钢琴化）

> **v3.9 · 混音钢琴 BGM**：十首 BGM 全部改用 `music/piano/` 的 17 个真实钢琴采样
> 程序合成（`tools/make_bgm_piano.py`），立体声 44.1k / 128kbps。
> 音乐设计（和声进行 + 夜莺动机 + 变奏）与 v2 完全一致，换的是音色与空间：
> 低音偏左、高音偏右，左右不相关的「厅堂」混响 —— 对应游戏内「B · 厅堂」混音。
> v2 的单声道旧曲备份在 `music/bgm-legacy/`（回滚：解压覆盖即可）。
> **新故事怎么配 BGM、怎么让 AI 接着写：见 `docs/新故事创作与音乐合成指南-v3.9.md`。**

| 项 | v3.9 现状 |
|---|---|
| 背景音乐 | **10 首 mp3**（`music/bgm/1~6.mp3` + `stoy1~3.mp3` + `main.mp3`），44.1k **立体声** 128kbps |
| 音源 | `music/piano/` 17 个 Salamander Grand Piano 采样（CC BY 3.0），≤1.5 半音内变速 |
| 体积红线 | 单首 ≤ 850KB，合计 ≤ 8MB（当前 **7.3MB**；v2 单声道 96k 为 5.5MB） |
| 响度 | −18 LUFS（BS.1770 立体声），真峰 ≤ −3.2dBFS |
| 立体声 | 宽度 0.36–0.62（侧/中能量比）；bass −0.45 / lead +0.32 / 和弦内按音高展开 |
| 生成方式 | `python3 tools/make_bgm_piano.py --all && bash tools/encode_bgm_piano.sh` |
| 无缝循环 | 接缝样本差 < 0.014（左右各自），首尾 50ms RMS 差 < 0.15 |

## v3 快读

> **v3.7 · 钢琴方案**：新增第 0 套「钢 琴」（默认）。17 个真实钢琴采样放在
> `music/piano/`，`file://` 下走内嵌包，28 个事件全部由钢琴表达；每个故事按标题
> 选调（小调 / 多利亚 / 大调 / 五声）。旧版 9 套合成音色原样保留，设置里分两栏。
> 采样许可与重建方式见 `music/piano/README.md`。

## v2 快读

> **v2（BGM 整体重制）**：《夜莺》十首 BGM 全部重写（和声进行 + 夜莺主导动机 + 新音色库 +
> 早期反射混响 + 总线混音），并新增第 10 首《月夜归人》`bgm/6.mp3`；游戏内 BGM 音量整体 +1.6dB。
> 设计与逐首说明见 `docs/audio/bgm-v2-design.md` / `bgm-v2-changelog.md`。
> （v2 的合成器 `tools/make_bgm.py` 与编码脚本 `tools/encode_bgm.sh` 原样保留，
> 钢琴版 import 它的全部音乐设计 —— 两套可随时对照或回退。）

| 项 | 现状（v2） |
|---|---|
| 音效配置 | **10 份**（`storymusic1~6` + `storymusic_stoy1~3` + `storymusic_main`），规律不变 |
| 背景音乐 | **10 首 mp3**（`music/bgm/1~6.mp3` + `stoy1~3.mp3` + `main.mp3`），44.1k 单声道 96kbps |
| 体积红线 | 单首 ≤ 700KB，合计 ≤ 6MB（当前 **5.5MB**，最大单首 606KB） |
| 响度 | ≈ −18 LUFS，峰值 ≤ −3 dBFS（`tools/encode_bgm.sh --verify` 自检） |
| 生成方式 | `python3 tools/make_bgm.py --all && bash tools/encode_bgm.sh`（离线程序合成，零版权风险） |
| 剧情段 | 每个故事 `bgm.game`（loop）+ `bgm.ending`（loop:false，带 fade）；`title` 仅主故事写（框架故事的「封面雨声」），memory/archive 故意不写 |
| 诊断 | 设置 › 诊断中心 第 4/5 项会报「音频链路」与「素材缺失」（`NGSfx.diag()` / `probeBgm()`） |

### 10 份对照表

| 故事 | 文件 | 音色家族 | `volume` | BGM |
|---|---|---|---|---|
| 夜莺（主故事 · 框架故事） | `storymusic_main.js` | 纸 / 木头 / 极轻（比 story1 再收一档） | .82 | `bgm/main.mp3`（夜雨 · 独立曲） |
| 抑郁生活的一天 | `storymusic1.js` | 纸 / 木头 / 极轻 | .85 | `bgm/1.mp3` |
| 上学的一天 | `storymusic2.js` | 铃 / 粉笔 / 走廊混响 | .88 | `bgm/2.mp3` |
| 末班车 | `storymusic3.js` | 金属 / 玻璃 / 远处铁轨 | .86 | `bgm/3.mp3`（独立曲） |
| 被遗忘的世界 | `storymusic4.js` | 空 / 回声 / 风 | .84 | `bgm/4.mp3` |
| 少了一样 | `storymusic5.js` | 瓷 / 纸箱 / 胶带 | .86 | `bgm/5.mp3` |
| 睡眠药店 | `storymusic_stoy1.js` | 玻璃 / 金属 / 低语 | .88 | `bgm/stoy1.mp3` |
| 暗夜行 | `storymusic_stoy2.js` | 风 / 引擎 / 翅 | .90 | `bgm/stoy2.mp3` |
| 杯底 | `storymusic_stoy3.js` | 瓷 / 水 / 茶馆 | .88 | `bgm/stoy3.mp3` |
| **月夜归人** | `storymusic6.js` | 木 / 玻璃 / 八音盒 | .86 | `bgm/6.mp3`（走路 · 60BPM） |

### 6 条缺省回退（与 `js/sfx.js` 一一对应）

| 情况 | 行为 | 玩家可见 |
|---|---|---|
| 没有 `storymusic_*.js` | 配置 = null，用内置合成音色 | 设置里显示「内 置 合 成 音 色」 |
| 配置里没写某个事件 | 保留内置默认（`mergeStoryEvent` 不改） | 听感无变化 |
| 引用的 mp3 不存在 | `el.error` → 记 `BGM.lastError`，该场景**静音**（绝不借用别的曲子） | 诊断第 5 项 🟡 指名文件 |
| 有 `game` 没 `title` | `bgm('title')` → 停曲 | 标题屏静音（与 v1.7 一致） |
| 玩家关掉音效 | `bgm()` 首行 `!S.user.on` → 全部停 | 设置里「已 关 闭」 |
| 移动端首次手势前 | `BGM.pending` 记住场景，首次点击补起播 | 点一下就响 |

### 无缝循环的验收口径（B11-1）

- 源 WAV 接缝样本差 ≤ 0.0004（`tools/make_bgm.py` 每次生成都会打印）
- 解码后首尾 30ms 的 RMS 接近（无静音断层）；MP3 编码器在**头部**有约 26ms 的 warm-up
  平滑，靠「持续 drone 铺底」掩盖 —— 判据是**连听 3 个循环无可辨咔哒**
- 测法：`bash tools/encode_bgm.sh --verify`（体积 / 声道 / 码率 / 响度）；
  循环试听建议直接进游戏，正文停留 ≥2 分钟

---

> 引擎：`js/sfx.js`（音效层）+ `js/sfx-presets.js`（玩家可选的整套方案）+ `index.html`（事件触发点）
> 文档版本：v1.8 · 与 `docs/story-spec.md` §20 同步

一句话：**故事文件不用改**。每个故事可以在 `music/` 下放一份同名音效配置，
引擎在加载故事**之前**先把它读进来；没有这个文件就用内置合成音色（开箱即响）。

---

## 0. 文件对应关系

| 故事文件 | 音效配置 |
|---|---|
| `./story1.js` | `./music/storymusic1.js` |
| `./story2.js` | `./music/storymusic2.js` |
| `./stoy3.js` | `./music/storymusic_stoy3.js` |
| `./nightingale.config.js`（主故事） | `./music/storymusic_main.js` |

- 规律：`storyN.js` → `music/storymusicN.js`；其它文件名 → `music/storymusic_<文件名>.js`。
- 想更省事：`index.html` 里有静态预加载（story1–5 已挂齐），新增音效文件后在那里补一行（`file://` / APK 最稳）：
  ```html
  <script src="./music/storymusic1.js"></script>
  ```
  漏了静态预加载也不要紧：引擎切故事时会用 `NGSfx.load()` 动态补拉（`musicFileOf()` 同款路径），只是 `file://` / APK 下多一次探测。`storymusic_main.js`（v1.8 修复 BUG-BGM-01 时补）目前就走的动态加载路径；下轮动 `index.html` 时顺手挂上即可。
- 同名配置**不存在 = 正常情况**，不报错、不影响剧情。
- **文件名必须全小写**（v1.7）：引擎按小写规律生成路径（`js/sfx.js` 的 `musicFileOf()`）；大小写敏感环境（Linux 静态服务器 / APK assets）下大写文件名会 404，而 404 是**静默**的 —— 不报错、没提示，只是悄悄退回内置合成音色。历史上 `Storymusic2~5.js`（大写 S）就这样静默失效过，现已统一为小写。

---

## 1. 最小可运行模板

```js
(window.NIGHTINGALE_MUSIC = window.NIGHTINGALE_MUSIC || {})['./music/storymusic9.js'] = {
  meta: { name: '新故事 · 音效' },       // 设置面板里显示的名字（可选）
  volume: 0.9,                          // 这份配置的总音量（乘在玩家音量之上）

  events: {
    type: { tone: 'tick', gain: 0.4, throttle: 70 },   // 打字
    clue: { tone: 'chime' },                           // 得到线索
    ending: 'none'                                     // 这个事件不响
  }

  /* bgm: { game: { url: 'bgm/room.mp3', volume: 0.3 } }    // 可选 */
};
```

- 第 1 行原样复制，**只把 `storymusic9` 换成你的文件名**。
- 文件里只有这一条赋值表达式（纯数据）；不要写函数、`import`、网络请求。

---

## 2. 事件全表（不写 = 用默认音色）

| 事件 | 什么时候响 | 默认音色 |
|---|---|---|
| `type` | 逐字输出（每字，节流 52ms） | `tick` |
| `punct` | 句末 `。！？` | `tap` |
| `comma` | 顿逗 `，、；：` / `—…` | `tick` |
| `para` | 一段打完 | `air` |
| `choices` | 选项浮现 | `paper` |
| `choice` | 选了一个选项 | `knock` |
| `clue` | 得到线索 | `chime` |
| `memory` | 记忆 + | `chime2` |
| `bond` | 羁绊 + | `chime3` |
| `achievement` | 成就解锁 | `bell` |
| `night` | 解锁新的夜 | `bell2` |
| `hotspot` | 点了热点 | `glass` |
| `panelOpen` | 打开面板（线索 / 设置 / 存档…） | `air` |
| `panelClose` | 关闭面板 | `air2` |
| `ending` | 进入结局页 | `swell` |
| `start` | 开始 / 继续 / 切换夜 | `swell2` |
| `title` | 回到标题屏 | `air2` |
| `skip` | 点屏幕跳过打字 | `tick` |
| `click` | 通用按钮（未单独配音的） | `tap` |
| `theme` | 换主题 | `chime` |
| `slot` | 切换存档 | `paper` |
| `clock` | 时钟脉冲（文本里出现 `clockTime`） | `pulse` |
| `error` | 红色提示（加载失败 / 存档不匹配） | `thud` |
| `toggle` | 开关类按钮：音效 / BGM / 震动 / 朗读…（节流 120ms） | `lever` |
| `tab` | 切分页：存档分页 / 设置分区折叠头（节流 150ms） | `paper2` |
| `slider` | 按下滑杆（节流 200ms；松手不补） | `dot` |
| `wheel` | 存档轮盘转过一张（节流 110ms，极轻，与轻震同步） | `dot` |
| `save` | 进度落盘：切换存档 / 自动存档写盘（节流 200ms） | `air2` |

> 全部事件都是**可选**的。只想让结局有声音？那就只写 `ending`，其余留空自动用默认。

> **v1.7 缺省规则**：`js/sfx-presets.js` 里的旧方案若没写上面 5 个新事件
> （`toggle` / `tab` / `slider` / `wheel` / `save`），这些事件自动用**内置默认**
> 的音色与参数 —— 老方案的听感**零变化**，只是设置面板里多出 5 行可单独调的项目。

---

## 3. 一个事件怎么写

```js
events: {
  type: 'tap',                          // ① 只换音色
  clue: 'sounds/chime.wav',             // ② 直接给文件（相对 music/）
  choice: { tone: 'knock', gain: 0.8 },  // ③ 对象：音色 + 参数
  ending: { file: 'sounds/swell.wav', gain: 1, rate: 0.9, fallback: true },
  clock: 'none'                         // ④ 关掉这个事件
}
```

| 字段 | 默认 | 说明 |
|---|---|---|
| `tone` | — | 内置音色名，见 §4 |
| `file` / `url` / `src` | — | 音频路径；相对 `music/` 目录，也可写 `./` `../` `/` `http(s)://` |
| `gain` | 事件默认 | 这个事件自身的音量 0–1（还会乘玩家音量与 `volume`） |
| `throttle` | 事件默认 | 毫秒；同一事件的最小间隔（打字类务必写，否则会糊） |
| `rate` | `1` | 播放速率 / 音高倍率（0.5–2；合成音也会跟着变高变低） |
| `delay` | `0` | 延迟多少毫秒再响 |
| `fallback` | `true` | 文件播不了（缺失 / 被拦）时是否退回默认音色；`false` = 宁可不响 |

**同时写 `tone` 和 `file`** 时：优先放文件，文件失败再退回 `tone`。

---

## 4. 内置音色（不需要任何素材）

| 音色 | 听感 |
|---|---|
| `tick` | 针尖一记，最轻（打字） |
| `tap` | 指甲轻叩桌面（点击 / 标点） |
| `knock` | 木头一响（选择） |
| `chime` / `chime2` / `chime3` | 三档高度的铃（线索 / 记忆 / 羁绊） |
| `bell` / `bell2` | 钟（成就 / 解锁新夜） |
| `air` / `air2` | 一小口气流（段落 / 面板 / 回标题） |
| `paper` | 纸页翻动（选项浮现 / 切存档） |
| `glass` | 玻璃细响（热点） |
| `pulse` | 低缓脉冲（时钟） |
| `thud` | 低沉一记（出错 / 锁定） |
| `swell` / `swell2` | 缓慢上扬（结局 / 起幕） |

> v1.7 起内置音色共 **61 个**（分 6 个家族：敲击 / 铃钟 / 气流 / 玻璃 / 低频 / 起落；
> v1.7 新增 12 个：`castanet` / `pebble` / `slate` / `muyu` / `windbell` / `clapper` /
> `brass` / `xuan` / `waxpaper` / `stream` / `surge` / `splash`），
> 完整清单见 `js/sfx.js` §2 的 `TONES`，或打开
> **设置 › 音效 › 逐项音效 › 换音色** 一边点一边听。上表只是最常用的那些。

换成自己的素材：把 `type.mp3` 放进 `music/sounds/`，然后 `type: { file: 'sounds/type.mp3' }`。

---

## 5. 素材路径规则

- 基准目录 = 音效配置文件所在目录（即 `music/`）。
  `file: 'sounds/type.wav'` → `music/sounds/type.wav`
  `file: './sounds/type.wav'` → 同上（`./` 原样保留，等价）
  `file: '../sfx/type.wav'` / `file: 'https://…/type.wav'` → 原样使用
- 支持浏览器能播的格式：`mp3` / `wav` / `ogg` / `m4a`（Android WebView 推荐 `mp3`）。
- 素材缺失只会在控制台留一条网络错误，**不会**卡住剧情（会自动退回默认音色）。
- 目录别名（可选）：`files: { type: 'sounds/type.wav' }` 之后事件里可写 `{ file: 'type' }`。

---

## 6. 背景音乐（可选）

```js
bgm: {
  title:  { url: 'bgm/rain.mp3',  volume: 0.30, loop: true, fade: 2 },
  game:   { url: 'bgm/room.mp3',  volume: 0.26, loop: true, fade: 2 },
  ending: { url: 'bgm/hush.mp3',  volume: 0.32, loop: true, fade: 3 }
}
```

| 字段 | 默认 | 说明 |
|---|---|---|
| `url` / `file` | — | 路径规则同 §5 |
| `volume` | `0.35` | 0–1（再乘玩家音量） |
| `loop` | `true` | 循环播放 |
| `fade` | `1.2` | 淡入秒数；切场景时淡出 0.5s |

- 场景只有三个：`title`（标题屏）/ `game`（正文）/ `ending`（结局页）。
- **不写 `bgm` = 完全没有背景音乐**（默认就是没有）。
- 移动端浏览器要求"先有一次用户点击"才能出声：引擎会等玩家第一次触摸后自动接上。
- 玩家在设置里关掉音效 → BGM 一起停。

---

## 7. 与玩家设置的关系

存档 `settings` 里有这几项（引擎自动补齐，故事作者不用管）：

| 键 | 默认 | 作用 |
|---|---|---|
| `sfx` | `true` | 音效总开关（关掉时 BGM 一起停） |
| `sfxVolume` | `0.8` | 音效总音量（设置面板可拖） |
| `sfxPack` | `'1'` | 玩家选的**音效方案**（见 §9；只影响音色，不影响音量） |
| `sfxTone` | `{}` | 玩家逐项改过的音色：`{ 事件名: 音色名 \| 'off' }` |
| `sfxGain` | `{}` | 玩家逐项调过的音量：`{ 事件名: 0–1 }` |
| `bgmOn` | `true` | 背景音乐开关 |
| `bgmVolume` | 未设置 | 背景音乐音量；**没写过 = 跟随 `sfxVolume`**（所以老存档听起来完全没变） |

最终音量：

- 音效 = **玩家音效音量 × 配置 `volume` × 事件 `gain`**（玩家的逐项音量会覆盖事件 `gain`）
- BGM  = **玩家 BGM 音量 × 曲子 `volume` × 配置 `volume`**

所以故事想要整体更安静，只改 `volume` 一处即可。

---

## 9. 玩家侧的「音效方案」（v1.6 起；v1.7 补缺省规则）

除了故事自己的 `music/storymusicN.js`，玩家还能在
**设置 › 音效 › 音效方案** 里挑一整套「已经排好的音效」：

- 数据在 `js/sfx-presets.js`（`window.NG_SFX_PACKS`），预置了 5 套：
  `墨与纸` / `老打字机` / `玻璃与铃` / `雨夜收音机` / `星野静默`。
- 面板上点卡片，或者（面板开着时）按键盘 `1`–`9` 切换，换完会自动试听四记。
- 一套方案只需要给事件写**音色名**；`gain` / `throttle` 仍用内置默认，
  所以换方案不会把「打字节流」这类调好的参数带歪。
- **v1.7 缺省规则**：旧方案没写 v1.7 新增的 5 个事件（`toggle` / `tab` /
  `slider` / `wheel` / `save`）时，这些事件用内置默认的音色与参数
  （见 §2 表末四行注）——升级不会改变任何老方案的听感。

**优先级（从高到低）**：

```
玩家逐项自选音色 (settings.sfxTone)
  → 玩家选的方案 (js/sfx-presets.js)      ← 只覆盖「音色」
    → 故事配置 (music/storymusicN.js 的 events)   ← 决定 gain / throttle 等参数
      → 内置默认 (js/sfx.js 的 DEFAULT_EVENTS)
```

也就是说：

- 玩家在「逐项音效」里亲手改过的事件，**永远压过**其它所有来源；
- 否则用玩家选的方案里的音色；
- **但有个例外**：故事在 `events` 里写的是**素材文件**（`file` / `url`）时，
  方案不会去覆盖它 —— 那是作者自己的声音，保留。
- 故事写的 `gain` / `throttle` / `rate` / `delay` 一律有效（方案只换音色）；
- 故事完全没提的事件，用内置默认的参数 + 玩家方案的音色。

如果某个事件想让玩家怎么换都换不掉（比如「结局必须有你自己的一段音乐」），
就在 `events` 里写**素材文件**（`file: 'sounds/ending.wav'`）——
方案会自动绕开它；玩家仍可在「逐项音效」里换成内置音色，这是留给玩家的自由。

---

## 10. 新增音色 / 新增方案（给未来的自己）

> v1.7 现状：内置音色 **61 个**（6 家族）、事件 **28 个**。
> 新增音色只加一行 `TONES`，面板「逐项音效 › 换音色」自动可见（既有机制，不用改 index.html）。

| 想做什么 | 改哪里 | 几步 |
|---|---|---|
| 加一个**内置音色** | `js/sfx.js` §2 的 `TONES` | 复制最像的一行，改 `fam`（分组，须在 `TONE_FAMS` 已登记）/ `label`（中文名）/ 频率时长；高频事件可用音色保持 `dur < .08` |
| 加一套**音效方案** | `js/sfx-presets.js` | 复制一整块，改编号 / `name` / `note` / 音色，再加进 `NG_SFX_PACK_ORDER`；没写的事件自动用内置默认（v1.7 缺省规则，见 §9） |
| 给某个故事**换音色** | `music/storymusicN.js` 的 `events` | 见 §3 |
| 加一个新的**事件** | `js/sfx.js` 的 `DEFAULT_EVENTS` + `EVENT_META`，再在 `index.html` 里喊 `sfx('新事件名')` | 3 处；新事件名先查 `docs/story-spec.md` §20.8 调用清单，不造私有名 |

`EVENT_META` 决定「设置 › 音效 › 逐项音效」里的中文名与分组；
不写进去的事件仍然会响，只是玩家在面板里看不到它、也无法单独调。

---

## 11. 注意事项

1. 音效文件必须**纯数据**：只有一条 `window.NIGHTINGALE_MUSIC` 赋值，不要写函数 / DOM / `setTimeout`。
2. 注册 key 必须等于自己的路径：`['./music/storymusic1.js']` 对应文件 `music/storymusic1.js`。
3. **文件名全小写**：大小写敏感环境（Linux 静态服务器 / APK assets）下大写文件名 404 会静默退回内置音色（见 §0）。
4. 交互音效只走 `index.html` 的 `sfx(name, opts)` 门面；试听只走 `NGSfx.previewEvent / previewTone / previewPack`。禁止裸调 `NGSfx.play` 或手写 `at:` 排程（调用清单见 `docs/story-spec.md` §20.8）。
5. 打字类事件的 `throttle` 不要小于 40ms —— 手机上一个字一个音很容易糊成噪声。
6. `prefers-reduced-motion` 不影响音效；静音/音量由玩家控制。
7. 音效层 `js/sfx.js` 整个缺失时：一切照旧，只是没有声音（不会报错）。
8. 设置面板里「音效方案」「逐项音效」「背景音乐」三块由
   `index.html` 的 `sfxSectionHTML()` 生成；名单来自 `NGSfx.catalog()` / `NGSfx.packs()`，
   所以**加音色 / 加方案都不用改 index.html**。
