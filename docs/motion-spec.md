# 《夜莺》动效引擎 · docs/motion-spec.md v1.3

> **引擎文件**：`index.html`（决定「什么时候该动」）
> **实现文件**：`js/motion.js`（决定「怎么动」，对外只暴露 `window.NGMotion`）
> **第三方库**：`js/vendor/*.js`（全部本地文件，离线可用）
> **主题侧字段**：`docs/story-spec.md` §3.3 / §3.4
>
> **v1.1 变更**（对应《夜莺》v1.7）：API 表补 `foldSection / foldReset / press / endingDust`；动效清单补「设置分区折叠 0.4s ngSoft」「按钮按下反馈 60ms 按下 + 110ms 回弹」「结局星尘」；粒子 preset 表补 `rain`；§7 补三层漂移互质周期（95/123/14）；§8 降级表补折叠 / 按下 / 星尘的 reduced-motion 行为与轮盘滑动去模糊；§9.1 rain 标注「已内置」；新增 §9.2 折叠写法、§9.3 结局星尘时点登记。
>
> **v1.2 变更**（对应《夜莺》v1.8 · 背景增强 B1–B6）：
> · API 表补 `pointer / crossFadeFog / sceneShift / ringFill / achFlip / popIn / popOut / mapPulse`（§9.6）
> · 星空改**三层视差**（0.30 / 0.70 / 1.20×）+ **幂律半径**；萤火（≤8）画进同一个 Canvas
> · 雾改「双雾层交叉淡入」；极光改 `filter` 过渡；新增雾噪点（`--noise-shift` 240s 反向）
> · 暗角升级「顶部微光 + 四角压暗」双渐变，强度下限 0.62
> · 新增「换夜 / 结局 2s 转场」（`sceneShift`）
> · §7 补 3 条性能红线；§8 降级表补 B1–B6 的 reduced-motion 行为
> · **顺手修掉**：`bgParallax()` 只认 `{depth}`，而引擎传的是数字 → v1.7 视差实际从未开启（见 §9.6 末尾）
>
> **v1.3 变更**（对应《夜莺》v1.9d）：
> · **新增 §13**：anime.js v3.2.2 / Lenis v1.0.42 / @formkit/auto-animate v0.8.2 三个 MIT
>   库本地化引入（来源、许可证、体积、用途、降级路径、离线说明）
> · 启动动画 `#splash` 按设计稿《夜莺-启动页》整体重做（提灯 + 低语 + Canvas 星尘，
>   9s 兜底、退场即摘 DOM 停 rAF）—— **§12 的时序表已被 §13.5 取代**
> · 设置 › 阅读 新增「平 滑 滚 动」开关（`settings.smoothScroll`，默认开）

---

## 0. 一句话说清分工

```
nightingale.config.js / storyN.js   只写「长什么样」   —— 颜色、光影层、粒子层（纯数据）
index.html                          只喊「什么时候动」 —— 进标题 / 进正文 / 开面板 / 跳节点
js/motion.js                        只负责「怎么动」   —— 时间线、曲线、原子动效、粒子、降级
```

三者之间只有一层约定：`index.html` 通过 `window.NGMotion`（简写 `MO`）调用动效，**不直接碰 GSAP / tsParticles**。

---

## 1. 选型：为什么是这几个库

| 库 | 版本 | 用途 | 体积 | 为什么选它 |
|---|---|---|---|---|,
| **GSAP**（core） | 3.13 | 全部 UI 编排、时间线、过场幕布、统一帧源 | 71 KB | 行业标准；能精确控制、能中途打断（`gsap.context` 可整组回滚）；纯 DOM 项目里比 Motion 更省心 |
| **CustomEase** | 3.13 | 4 条专属曲线（`ngSoft / ngRise / ngMuse / ngCurtain`） | 7 KB | 全站手感统一，改一处曲线 = 改全站性格 |
| **SplitText** | 3.13 | 副标题、结局名、面板标题逐字浮现 | 7 KB | 3.13 起随 GSAP 免费；自带 `revert()`，拆完能还原 DOM |
| **DrawSVGPlugin** | 3.13 | `decor` 线条装饰「一笔一笔画出来」 | 4 KB | 描边动画的语义化写法，比自己算 `stroke-dashoffset` 可靠 |
| **tsParticles** | 2.12（full bundle） | 粒子层：雪 / 落樱 / 萤火 / 余烬 / 浮尘 / 灰烬 / 雨丝 | 166 KB | 主题只要写一个 `preset` 就有像样的粒子；自带销毁 / 暂停接口；结局星尘（A5）复用其 `emitters`，不手写 Canvas |

**刻意没有用的（以及原因）**

| 候选 | 不用的原因 |
|---|---|
| `Anime.js` | 能力被 GSAP 完全覆盖，同时挂两个引擎只会让体积与调度都变差；SVG 微动画用 DrawSVG 更准 |
| `Motion`（原 Framer Motion） | 优势在 React 声明式与布局动画；本作是纯 DOM + 手写渲染，GSAP 时间线更直接 |
| `Lottie` | 需要 AE 导出的 JSON 素材；手写 bodymovin JSON 一旦有偏差就是「加载成功但画不出来」，风险与收益不成正比 |
| `Vanta.js` | 依赖 three.js（约 700 KB）+ WebGL 全屏渲染，低端机上是最容易掉帧的一种背景；且 3D 场景感与本作「夜色留白」的调性不符 |
| `Radiant / Lumo.js / Pretext.js / FloodText / Movinwords` 等 | npm 上没有可稳定引用的 UMD/IIFE 产物，无法在 `file://` 与 APK 里离线使用 |
| `React Bits / Aceternity UI / Magic UI` | React 组件库，本项目是原生 DOM 引擎 |
| 图片素材站 | 本作是纯文字叙事 + Canvas/CSS 光效，不需要位图素材（也避免 APK 体积与版权问题） |

> 结论：**GSAP 做骨架，SplitText/DrawSVG 做文本与线条，tsParticles 做氛围**，其余一律用 CSS 兜底。

---

## 2. 文件与加载顺序

```html
<script src="./js/vendor/gsap.min.js"></script>
<script src="./js/vendor/CustomEase.min.js"></script>
<script src="./js/vendor/SplitText.min.js"></script>
<script src="./js/vendor/DrawSVGPlugin.min.js"></script>
<script src="./js/vendor/tsparticles.bundle.min.js"></script>
<script src="./js/motion.js"></script>          <!-- 必须在引擎内联脚本之前 -->
<!-- v1.9d · 三个外部动效库（全部本地文件，MIT；任意一个缺失只降级，不报错） -->
<script src="./js/vendor/anime.min.js"></script>
<script src="./js/vendor/lenis.min.js"></script>
<script src="./js/vendor/auto-animate.min.js"></script>
<script src="./nightingale.config.js" data-story-file="..."></script>
```

- `js/motion.js` 必须早于 `index.html` 里的内联引擎脚本，否则 `MO` 门面拿不到 `window.NGMotion`。
- 六个文件**全部是本地相对路径**：`file://` 与打包 APK 都能直读，不依赖任何 CDN。
- v1.9d 加的三个库同样是本地相对路径、普通 `<script>`，细节见 **§13**。
- 任何一个文件缺失都不会让剧情崩：`index.html` 里有一份 `MO` 空实现（见 `动效门面` 注释块），`js/motion.js` 内部每一处也都做了能力探测。

---

## 3. CSS 契约（两条路，同一套观感）

`js/motion.js` 一加载就会在 `<html>` 上打标记：

| 标记 | 含义 |
|---|---|
| `html.has-gsap` | GSAP 已就位：`index.html` 里所有老 keyframes 入场动画**全部让位**（`animation:none`），改由时间线负责 |
| `html:not(.has-gsap)` | GSAP 缺席：老 keyframes 原样生效，视觉等价（区别只是没有过场幕布、粒子和逐帧插值） |

**三条硬规则**（写新样式时必须遵守）：

1. **同一个属性不要被两边同时管**。被 GSAP 逐帧写内联样式的元素，必须同时关掉它的 CSS `transition`（否则逐帧值会被 CSS 过渡再插值一遍 → 拖影、手感发飘）。已在样式表末尾的「后置覆盖区」里统一声明。
2. **入场延时统一走 `--i`**，不要写内联 `animation-delay`：
   ```html
   <button class="choice" style="--i:2">…</button>
   ```
   ```css
   html:not(.has-gsap) .choice{animation-delay:calc(var(--i,0) * .08s)}
   ```
3. **只要 GSAP 动过 `transform`，动画结束后必须归还**（`clearProps`）。否则内联 `transform` 会压住 CSS 的 `:hover`（`.choice:hover` 的 `translateX` 就再也出不来了）。

---

## 4. API 一览（`window.NGMotion`）

`index.html` 只调用下面这些；每个方法都**可重复调用、元素缺席时静默返回、绝不抛错**。

| 分组 | 方法 | 作用 |
|---|---|---|
| 整屏 | `enterApp(kind, scope)` | `kind = 'title' \| 'game' \| 'ending'`：先回收零散 tween，再播对应整屏时间线 |
| 面板 | `enterPanel(el, kind)` / `leavePanel(el, done)` | 面板入场（幕布 + 本体上浮 + 内容错峰）/ 退场（动画完再摘 DOM） |
| 选项 | `enterChoices(box)` | 选项错峰浮现，结束后归还 hover |
| 列表 | `enterList(scope, sel)` / `enterDeck(scope)` | 普通列表 / 塔罗牌组（带 `rotateY` 翻开） |
| 场景 | `setScene({tint, decor})` | 全屏色调淡入淡出；`decor` 的 SVG 用 DrawSVG 描出来 |
| 背景 | `setBackground(cfg, {intensity, animate})` | 雾 / 极光 / 辉光 / 颗粒 / 暗角 / 粒子 全套落地（换主题用） |
| 背景 | `refreshBackground({intensity})` | 只改浓度：不重撒星、不重建时间线、不重建粒子（拖滑杆用） |
| 主题 | `morphVars(vars, seconds)` | CSS 变量逐帧插值（颜色「化」过去） |
| 微动效 | `bump(el)` `toastIn/toastOut` `clockPulse/clockShake` `hotspotLive/hotspotUse` `bubbleIn/bubbleOut` | 数值跳动 / 提示条 / 时钟 / 热点 / 气泡 |
| 界面（v1.7） | `foldSection(body, open, done)` `foldReset(body, open)` | 设置分区折叠 / 收起（height+opacity，0.4s `ngSoft`，可打断）；重建后归位（杀残留 + 清内联 + 落 `hidden`） |
| 界面（v1.7） | `press(el)` | 统一按钮按下反馈（scale .97 + brightness 1.12，60ms 按下 + 110ms 回弹）；document 级委托自启动 |
| 界面（v1.7） | `endingDust()` | 结局星尘：tsParticles emitters 一记金色粒子 burst，2s 内自行消散（只放一次） |
| 过场 | `veil(fn, opts)` | 硬切换（开始、换夜、换档、重置）的幕布；期间 `busy = true`，引擎会忽略重复点击 |
| 背景（v1.8） | `pointer()` | 归一化指针坐标 `{x,y} ∈ [-1,1]`；无视差 / reduced-motion / 触屏恒 `{0,0}` |
| 背景（v1.8） | `crossFadeFog(gradient, {opacity, seconds})` | 双雾层交叉淡入（默认 1.2s），元素身份不变 |
| 转场（v1.8） | `sceneShift({tint, seconds, hue})` | 换夜 / 结局的 2s 整体转场：tint 淡入 + 雾/极光 hue（≤6°）+ 星点压暗 20% |
| 成就（v1.8） | `ringFill(el, pct, {seconds})` | 进度环（`stroke-dashoffset`，C=226.19） |
| 成就（v1.8） | `achFlip(el, {to, seconds})` | 卡片翻面（`rotateY` 0↔180，0.62s ngMuse） |
| 弹层（v1.8） | `popIn(el, {y, scale, seconds})` / `popOut(el, opts, done)` | 浮层 / 卡面 / 提示条（320ms ngRise / 260ms ngSoft） |
| 地图（v1.8） | `mapPulse(el, opts)` | 夜地图节点脉冲（一次性，0.9s） |
| 调度 | `ticker(fn)` | 全站唯一帧源（有 GSAP 时挂在 `gsap.ticker` 上） |
| 回收 | `release()` `killOf(el)` | 换屏前回收；元素移除前摘掉它身上的 tween |

---

## 5. 动效清单（每一处：在哪、多长、什么曲线）

| 场景 | 元素 | 动效 | 时长 / 曲线 |
|---|---|---|---|
| 标题屏 | `.title-halo` | 淡入放大 → 常驻呼吸 | 1.5s `ngRise` → 6.5s 往复 |
| 标题屏 | `.title span` | 逐字上浮 + 去模糊（错峰 0.13s） | 1.2s `ngRise` |
| 标题屏 | `.subtitle` | SplitText 逐字浮现（错峰 0.028s） | 0.75s `ngSoft` |
| 标题屏 | `.menu .btn` | 整体淡入 + 按钮逐条上浮（错峰 0.075s） | 0.5s / 0.8s `ngRise` |
| 标题屏（v1.9） | `.door-btn` + `.door-slot::before` + `.title` | **按住开门**：进度 0→1 由单一 rAF 推进；标题 `filter:brightness`、外圈暖光 `opacity+scale`、1px 进度线 `scaleX`；满了 0.5s 金光一闪再走 `MO.veil` | 按住 900ms 满 / 松手 240ms 回弹 / 闪光 500ms（见 §11） |
| 标题屏（v1.9） | `.door-btn.is-nudge` | 短按回弹（3px 下压 → −1px → 0） | 0.5s `cubic-bezier(.2,.9,.3,1)` |
| 正文（v1.9） | `.text-flow[data-reread]` | **记忆褪色**：字重 400→500→600、标点 `filter:opacity(.4)`→`opacity(0)`、第 3 档加一道细下划线 | 0.6s ease（见 §11） |
| 标题屏 | `.hint` `.credits` | 最后淡入（终值就是设计值 0.5 / 0.2） | 1.4s / 1.6s |
| 正文 | `.hud` `.text-box` | 顶部轻落 + 正文容器上浮 | 0.6s / 0.55s `ngSoft` |
| 正文 | `.tw` 单字 | 只做 opacity 淡入（打字机的心跳，**不**加 blur） | 0.3s CSS |
| 正文 | `.choice` | 错峰浮现（锁定项终值 0.35） | 0.62s `ngRise` |
| 结局 | `.ending-symbol` | 缩放 + 旋转 + 去模糊 → 常驻漂浮 | 1.5s `ngMuse` → 5s 往复 |
| 结局 | `.ending-name` | SplitText 逐字落定（错峰 0.11s） | 1.35s `ngMuse` |
| 结局 | `.ending-rule` | `scaleX` 0→1 拉开 | 1.3s `ngRise` |
| 结局 | 尾注 / 进度 / 按钮 | 2.0s / 2.4s / 2.6s 依次入场 | 1s / 0.9s / 0.7s |
| 结局（v1.7） | `#ngDust` 星尘 | emitters 金色粒子 burst（1.1s 喷射 + 0.7s 淡出） | 时间线 2.9s 处一记（见 §9.3） |
| 面板 | `.panel` `.panel-inner` | 幕布 0.24s + 本体上浮（模糊只给 4px，全屏模糊太贵） | 0.6s `ngRise` |
| 面板（v1.7） | `.set-summary` `.set-fold` 折叠头 | 按下反馈（委托全站 `.btn/.chip/.sfx-mini/.archive-tab/.pack-card/.set-fold/.set-summary`） | 60ms 按下 + 110ms 回弹 |
| 设置（v1.7） | `.set-fold-body` | 分区折叠 / 展开（height+opacity，可反向点击打断） | 0.4s `ngSoft` |
| 面板 | `.clue/.end-item/.ach-item/.night-item` | 错峰 0.055s（锁定项只位移不淡入，保住灰暗态；不做模糊） | 0.55s `ngSoft` |
| 存档 | `.tarot-card` | 错峰翻开（`rotateY -14°`，透视 900；牌面大，不做模糊） | 0.7s `ngRise` |
| 过场 | `.veil` | 盖上 0.3s → 换屏 → 散开 0.55s | `ngCurtain` / `ngSoft` |
| 提示 | toast | 上浮 + 去模糊进，缩小 + 上移出 | 0.62s / 0.5s |
| 时钟 | `#clockWidget` | 脉冲（scale + 外发光）/ 被点的轻晃 | 0.42s + 1.5s 回弹 / 5 段摇晃 |
| 热点 | `.hotspot` | 常驻呼吸（1.7s 往复）+ hover 放大 1.5 | `sine.inOut` / `back.out` |
| 背景 | `.fog` | 20 万像素级柔光缓慢漂移（transform only） | 主题 `animationDuration`（默认 47.5s，全周期 95s） |
| 背景 | `.aurora` | 斜光带游移 + 微旋转 + 缩放 | 主题 `duration`（默认 61.5s，全周期 123s） |
| 背景 | `.glow` | 呼吸（终值 = `opacity × 浓淡`） | 7s 往复（全周期 14s） |
| 背景 | `#bg` 星空 / 流星 | Canvas 逐帧（星点闪烁 + 浮尘 + 流星） | 单一 rAF |
| 背景 | `#fx` 粒子 | 雪 / 落樱 / 萤火 / 余烬 / 浮尘 / 灰烬 | tsParticles 自跑 |

---

## 6. 光影层与粒子层

### 6.1 谁负责哪一层

| 层 | 渲染方式 | 谁在动 |
|---|---|---|
| `stars` `dust` | 一个 Canvas（`#bg`，DPR 封顶 1.5） | `js/motion.js` 的 `ticker` 驱动 |
| `fog` `aurora` `glow` | CSS 渐变 + GSAP 时间线 | GSAP（只动 transform / opacity） |
| `grain` `vignette` | 静态层 | 只调浓淡 |
| **`particles`** | tsParticles 独立 Canvas（`#fx`） | tsParticles（可 `pause` / `destroy`） |

### 6.2 粒子 preset

主题里只写 `background.particles.preset` 就够了：

| preset | 观感 | 默认形状 | 运动 |
|---|---|---|---|
| `snow` | 白色雪花缓落，带冷光 | 圆 | 向下 + 横向飘 |
| `petals` | 粉色小方片翻滚下落 | 方 | 向下 + 翻滚 + 自转 |
| `embers` | 橙色余烬缓缓上升，明灭 | 圆 | 向上 + 明灭 |
| `fireflies` | 萤火：几乎不动，忽明忽暗 | 圆 | 原地浮动 |
| `motes` | 浮尘：最轻、最省电的一层 | 圆 | 极度缓慢 |
| `ash` | 暗红灰烬，小片翻着往上飘 | 方 | 向上 + 翻滚 |
| `rain` | 雨丝：细、快、直落，微微摆（v1.7 内置） | 圆 | 向下 + 轻摆 |

可覆盖字段：`enabled / preset / count / color（数组或字符串）/ size[min,max] / opacity[min,max] / speed[min,max] / direction(bottom|top|none) / glow(辉光半径)`。

### 6.3 浓淡（`settings.bgIntensity`，玩家可调 30%–140%）

- 星空 / 浮尘：Canvas 每帧读一次，立即生效。
- 雾 / 极光 / 辉光 / 颗粒 / 暗角：GSAP 0.25s 过渡到新浓度（拖滑杆时 100ms 节流）。
- 粒子：**只改整层 `opacity`**，不重建 canvas —— 拖动滑杆时零重建、零 GC。
- 浓度 ≤ 8% 时粒子层直接销毁，省电。

---

## 7. 性能契约（改代码时请守住）

1. **只动 `transform` / `opacity` / `filter`**：不动 `width/height/top/left`，不触发逐帧重排。
2. **全站只有一个帧源**：`gsap.ticker`；星空 Canvas 通过 `MO.ticker` 挂上去，不另起 `requestAnimationFrame`。
3. **Canvas**：DPR 封顶 **1.5**（星点只有一两像素，DPR 2 时只是白烧千万像素）；颜色串每帧只拼一次，逐点只改 `globalAlpha`（旧写法每点分配一条 rgba 字符串，一帧几百次 GC）；`document.hidden` 时一帧都不画。
4. **合成层**：`.fog` 过扫范围收到 `inset:-15%`（原来是 -30%，显存减半）、`.aurora` 模糊从 46px 降到 34px，两者都加 `will-change`。
5. **时间线复用**：雾 / 极光的漂移只在**参数变化时**重建；辉光的呼吸只「改目标浓度」，不重建。
6. **漂移周期互质（v1.7）**：雾 47.5s / 极光 61.5s / 辉光呼吸 7s（单程），全周期 95 / 123 / 14 **两两互质**，最小公倍 ≈ 163,590s（≈45.4h）——单次游戏时长内三层绝不同相，消除周期性「眨眼」。主题自定义 `fog.duration` / `aurora.duration` 时以主题值为先，建议取保持互质的奇数半秒值（如 47.5 / 61.5 / 7）。
7. **及时归还**：入场动画在 `onComplete` 里 `clearProps`，把 `transform` 还给 CSS 的 `:hover`。
8. **及时回收**：整屏用 `gsap.context` 管理，换屏 `revert()`；热点移除前 `killOf(el)`；面板 / toast / 气泡都带**兜底计时器**，保证动效被中途回收时 DOM 仍会被摘掉、队列仍会前进。
9. **粒子数量**：tsParticles 层默认 18–44 个（`density.area` 再兜一层），`fpsLimit: 60`、`detectRetina: false`。
   「≤44」只约束 `#fx` 的 tsParticles 粒子；`#bg` 上的星点 / 浮尘 / 萤火是自有绘制，**不计入**该阈值（诊断第 7 项同口径）。
10. **折叠动画守规则 1**：`.set-fold-body` 的 height/opacity 全交 GSAP（`foldSection`），CSS 只写 `overflow:hidden`、**绝不写 transition**；进入前 `lockTr`、结束 `freeTr` + `clearProps`；箭头旋转是另一个元素走纯 CSS，两者互不打架。
11. **轮盘滑动去模糊（v1.7）**：`.save-wheel.is-moving` 时给 `.save-card` 关掉 backdrop-filter / 流光（`css/saves.css`），滑动中不做高成本合成。
12. **新增 rAF = 0（v1.8）**：B1 三层星空与 B2 萤火都画在**同一个** `#bg` Canvas 上，帧源仍是 `MO.ticker`；萤火**不新开 tsParticles 容器**。
13. **星点总数不变（v1.8）**：三层只改分布（幂律），不加量；`__ngStarDebug().total` 与 v1.7 同口径。
14. **雾噪点只动 transform（v1.8）**：`::after` 的位移由 CSS 变量 `--noise-shift` 承担（GSAP 240s 反向 yoyo，只写这一个变量），不碰其它属性。
15. **交叉淡入不新建 Canvas（v1.8）**：`#fogLayer2` 是按需创建的**同 class div**，1.2s 后自动隐藏并把渐变「落」回 `#fogLayer`；`#bg` / `#fx` 元素身份全程不变。
16. **同屏错峰 ≤12（v1.8）**：所有列表的 `--i` 由引擎写 `Math.min(i, 12)`；`.ach-card` 超出 12 的部分直接落终态。

---

## 8. 降级与无障碍

| 情况 | 行为 |
|---|---|
| GSAP 缺失 / 加载失败 | `html` 上不打 `has-gsap` → CSS keyframes 全量生效；`MO` 的每个方法都退化为「直接落终态」 |
| tsParticles 缺失 / `load` 抛错 | 只打一条 `console.warn`，粒子层不显示，其余照常；两种 `load()` 签名都会试一遍 |
| SplitText 拆不动 / 字体未就绪 | 自动退回「整段淡入」，不会留下半截 DOM |
| DrawSVG 缺失 | `decor` 改为整体淡入 |
| 某次动画抛错 | `veil()` 内部 `try/catch`，剧情流程永不中断 |
| 设置分区折叠 · reduced-motion | 不播高度动画：直接落终态（展开 = 摘 `hidden`，收起 = 落 `hidden`） |
| 按钮按下 · reduced-motion | 不播 scale/brightness 时间线，改走 `.is-press` class 短反馈（150ms 后摘） |
| 结局星尘 · reduced-motion / 缺库 / 抛错 | `endingDust()` 内部直接返回或摘掉宿主，绝不卡结局流程 |
| 轮盘滑动中 | `.save-wheel.is-moving` 关掉卡片 backdrop-filter / 流光（滑动中零高成本合成） |
| B1 视差（v1.8） | `reduced-motion` / 无 GSAP / 触屏 / `parallax:0` → `pointer()` 恒 `{0,0}`，星点与各层完全静止 |
| B2 萤火（v1.8） | `reduced-motion` → 静态点亮不呼吸；主题关闭 / 玩家关层 → `flies.length === 0`（不建、不画） |
| B3 派生色（v1.8） | 无 GSAP → 直接换色（交叉淡入退化为瞬时）；主题显式配色时**不**派生 |
| B4 雾噪点（v1.8） | `reduced-motion` / 无 GSAP → 纹理静止（`--noise-shift: 0%`）；`grain:false` → `--fog-noise: 0` |
| B6 转场（v1.8） | `reduced-motion` / 无 GSAP → `sceneShift()` 早退，tint 直落 |
| 成就页（v1.8） | `reduced-motion` → 无扫光 / 无呼吸 / 无翻卡；环形直接到值 |
| `prefers-reduced-motion: reduce` | 入场动画**不做**（直接落终态）；雾 / 极光 / 辉光 / 热点 / 呼吸 / 时钟全部静止；星空只画一帧；粒子层销毁；所有过渡时长压到 0.001ms |
| 系统设置中途改变 | 监听 `matchMedia('change')`，即时生效 |

---

## 9. 扩展指南

### 9.1 加一个粒子 preset

在 `js/motion.js` 的 `PARTICLE_PRESETS` 里加一项（形状只用 `circle` / `square`，不要用 `character` / `image` —— 前者依赖字形、后者依赖图片加载，都会在离线环境里静默失效）：

```js
rain: {
  shape: 'circle', color: ['#9ac8e0', '#cfe6f5'], size: [.6, 1.6], speed: [1.2, 2.6],
  dir: 'bottom', drift: { min: -2, max: 2 }, opacity: [.2, .6], glow: 4,
  spin: false, wobble: 2, twinkle: false
}
```

然后主题里写 `particles: { enabled: true, preset: 'rain', count: 40 }`。

> v1.7 起 `rain` 已内置（参数与上面逐字一致），主题直接声明即可。

### 9.2 设置分区折叠（foldSection）的正确写法

1. 折叠体 `.set-fold-body` 的 height/opacity 全部交给 `MO.foldSection(body, open, done)`，CSS 只写 `overflow:hidden`，**绝不写 transition**（§3 规则 1）；
2. 收起态用 `hidden` 属性表达（`display:none`，不占布局、不进 Tab 序），展开动画开始时摘、收起动画结束时落；
3. 展开前 `lockTr`、结束后 `freeTr` + `clearProps('height,opacity')`，让内容高度变化可自适应；
4. 折叠头箭头旋转是**另一个元素**（`.set-fold-arrow`）走纯 CSS，不受 GSAP 管辖；
5. 折叠态存模块级 `SET_FOLDS`（引擎侧），`rebuildPanel()` 两条出口调 `applyFoldStates()` → `MO.foldReset(body, open)` 归位（杀残留 tween + 清内联 + 落 `hidden`），保证「重建后不弹开」。

### 9.3 结局星尘（endingDust）时点登记

| 时点 | 位置 | 说明 |
|---|---|---|
| **2.9s（主）** | `enterEnding` 时间线 acts 入场（2.6s）之后 | PRD「落定时间线末尾」；1.1s 喷射 + 0.7s 淡出 ≈ 2s 内消散 |
| 0.9s（备选） | `enterEnding` 时间线开头 | 若验收要求 burst 贴 `sfx('ending')`（swell 0.85s）尾音，把 `tl.call` 位置改这一处即可 |

宿主 `#ngDust` 的 CSS 见 `css/panels.css`（`fixed;inset:0;pointer-events:none;z-index:60`）。

### 9.4 加一处入场动画

1. 在 `js/motion.js` 对应的时间线里加 tween（放在 `gsap.context` 内，才能被 `revert()` 回收）；
2. 在样式表末尾的「后置覆盖区」把该元素的 CSS 动画在 `html.has-gsap` 下关掉，并在 `html:not(.has-gsap)` 下给出等价 keyframes；
3. 如果它带 `:hover` 效果，`onComplete` 里记得 `clearProps`。

### 9.5 加一个主题字段

纯新增字段（不影响旧主题）：在 `motionBg()` 里归一化 → 传给 `NGMotion.setBackground()` → 在 `motion.js` 里落地。

---

## 10. 故障排查

| 现象 | 先看这里 |
|---|---|
| 入场动画「跳」出来或干脆没动 | `<html>` 上有没有 `has-gsap`？控制台有没有 `[夜莺·动效]` 警告？ |
| 选项 hover 没反应 / 位移错位 | 入场动画结束时有没有 `clearProps`（内联 transform 会压住 CSS） |
| 面板关掉后点不动屏幕 | 面板的兜底计时器是否被删了（`closePanel` 里的 `setTimeout(finish, 900)`） |
| 动画看起来「慢半拍 / 拖影」 | 该元素的 CSS `transition` 有没有在 `has-gsap` 下关掉 |
| 粒子不出现 | 主题里 `particles.enabled`；控制台是否有 `粒子层未启用`；`#fx` 是否被别的样式盖住 |
| 切后台回来时间线乱跳 | `gsap.ticker.lagSmoothing(500, 33)` 是否还在 |
| 低端机掉帧 | 「设置 › 光影」里关掉 `极光 / 颗粒 / 粒子`，并把浓淡调到 50% 左右 |


---

## 9.6 v1.8 新接口怎么用（B1–B6）

### 9.6.1 三层星空与指针视差

```js
/* index.html 星空 IIFE：每颗星带 L（层定义），绘制时只加偏移，不改 s.x/s.y */
const pt = MO.pointer();                       // {x,y} ∈ [-1,1]，触屏恒 0
const ox = pt.x * 14 * L.px * DPR;             // L.px = .30 / .70 / 1.20
const oy = pt.y * 10 * L.px * DPR;
ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
```

- 半径与亮度都走幂律（`rPow` 2.0–2.4）→ 少数亮星 + 大量微尘
- **`parallax: 0` 完全静止**；`reduced-motion` 同样静止（只画一帧）

### 9.6.2 双雾层交叉淡入

换主题时 `bgFog()` 发现渐变变了 → `crossFadeFog()`：
新渐变写到 `#fogLayer2`（按需创建、`animation:none`），1.2s 内新层淡入、旧层淡出；
结束后把渐变「落」回 `#fogLayer` 并隐藏第二层。**`#bg` / `#fx` 元素身份不变。**

### 9.6.3 换夜 / 结局的 2s 转场

```js
MO.sceneShift({ tint: 'rgba(20,26,50,.5)', seconds: 2, hue: 4 });
```

- 换夜：前进 +4° / 回退 −4°；结局：一律 −6°（偏冷）
- 转场中 `window.__ngStarDim = 0.8`（星空整体压暗 20%），结束后归 1
- 去重：同一夜 / 同一结局重复 `render()` 不重播（`lastNightId` / `lastEndingKey`）

### 9.6.4 成就页

```js
MO.ringFill(ringEl, 33, { seconds: 0.7 });     // 写 stroke-dashoffset
MO.popIn(card, { y: 8, scale: 0.97 });          // 浮层入场
MO.popOut(card, { y: 8 }, () => { box.hidden = true; });
MO.achFlip(medal, { to: 180, seconds: 0.5 });   // 奖章翻面
```

### 9.6.5 夜地图

```js
MO.mapPulse(ringEl, { seconds: 0.9 });          // 点当前节点时脉冲一次
```

### 9.6.6 顺手修掉的 v1.7 缺陷

`bgParallax(c)` 只读 `c.depth`，而 `index.html` 的 `motionBg()` 传的是**数字**
（`parallax: 0.7`）→ `depth` 恒 0 → **v1.7 的视差其实从未开启**。
v1.8 兼容两种写法：

```js
const depth = (typeof c === 'number') ? num(c, 0) : num(c && c.depth, 0);
```

---

## 11. v1.9 动效登记：推门 与 记忆褪色

这一节登记 v1.9 落进游戏本体的两处动效。两处都**没有新增依赖、没有新增 API**：
一处在 `index.html` 的标题页，一处在正文的 CSS 层，都不经过 `js/motion.js`。

### 11.1 推门（标题页主按钮「按住开门」）

| 项 | 值 |
|---|---|
| 触发 | `pointerdown`（左键）/ 键盘 `Enter`・`Space` 的 `keydown` |
| 门槛 | 按住 **900ms**（`DOOR_HOLD_MS`）才推开；不足就松手 = 短按 |
| 帧源 | **单一 rAF**（`requestAnimationFrame`），进度 0→1 线性累加；停下（回弹到 0 / 推开）立刻 `cancelAnimationFrame` |
| 回弹 | 松手 / `pointercancel` / 指针真的移出按钮 → 240ms（`DOOR_DECAY_MS`）反向衰减到 0 |
| 表现 | ① 标题字 `filter:brightness(1 + .3 × 进度)` ② 按钮外圈 `radial-gradient` 暖光 `opacity:.9×p` + `scale(.7→1.15)` ③ 按钮底部 1px 进度线 `scaleX(p)` |
| 终点 | 进度满 → `.door-slot.is-flash` 播 500ms `doorFlash`（opacity + scale）→ 再调 `startFromTitle()` / `continueFromTitle()`（内含原 `MO.veil` 流程） |
| 单一帧源 | 只有 `initDoorHold()` 里的 `tick()`；`tick` / `complete` / 离开标题屏（`btn.isConnected === false`）三条路都会停帧 |
| 只动 | `transform` / `opacity` / `filter`（进度线用 `scaleX` 而不是 `width`，零 layout） |
| 无障碍 | 键盘等价（`keydown` 起、`keyup` 止，`repeat` 不计）；`prefers-reduced-motion: reduce` 下按钮**不写** `data-hold`，单击即进，光效与回弹一并关掉 |

> **为什么不用 `MO`**：动效层是「整屏入场 / 幕布 / 折叠」的统筹者，而推门是**一个按钮的持续手势**，
> 需要跟手、可打断、可中途松手反转 —— 交给 CSS 变量 + 一个 rAF 最省，也不会和 `MO.busy`
> （幕布期间忽略点击）抢语义：幕布期仍然由 `motionBusy()` 兜住。

### 11.2 记忆褪色（正文重读）

| 档 | 条件 | 表现 |
|---|---|---|
| 0 | 第 1 遍 | `.text-flow` 不写 `data-reread`，原样 |
| 2 | 第 2 遍 | `.tw { font-weight:500 }`、`.tw.punct { filter:opacity(.4) }` |
| 3 | 第 3 遍及以上 | `.tw { font-weight:600 }`、`.tw.punct { filter:opacity(0) }`、`.text-flow p` 多一道 `rgba(216,184,122,.35)` 下划线（offset 6px） |

- 过渡 **0.6s**（`font-weight` / `filter`），属性变化由渲染时的 `data-reread` 一次定档
- **只用 `filter`，绝不用 `opacity`**：`.tw` 的初始态是 `opacity:0`、由 `.tw.on` 的动画点亮，碰 opacity 会直接毁掉逐字显现
- `!important` 的唯一原因：逐字动效 `blur` 档的 `@keyframes twInBlur` 终态写了 `filter:blur(0)`，
  动画取值的优先级高于普通声明 —— 不加 `!important`，标点在 blur 档就淡不下去
- reduced-motion 不特殊处理：这是「静态排版差异」，不是运动

### 11.3 与 v1.8 基线的兼容

- `html.has-gsap` / `html.no-gsap` 两条路都不受影响（两处动效都不经过 GSAP）
- 推门按钮是**新增结构**（`.door-slot` 包一层），`.btn .btn.primary` 本体样式未改；`reduced-motion` 下渲染出的 DOM 与 v1.8 完全一致
- 记忆褪色只加属性与 CSS，`.tw` / `.text-flow` 的既有规则一条没动

## 12. v1.9b 动效登记：开屏标题页重做

### 12.1 新层（视觉）

| 层 | 结构 | 动效 | 降级 |
|---|---|---|---|
| 月 | `.title-sky > .title-moon`（圆 + box-shadow 三档光晕 + ::before 径向薄晕） | 时间线：opacity 0→.92 / y14→0 / scale .9→1（0.9s，位次 0）；落定后派生呼吸循环（opacity .92↔.76 + scale，7s yoyo，挂 context 回收） | `html:not(.has-gsap)`：`skyIn` from-only CSS；reduced-motion：静止显示 |
| 地平雾带 | `.title-mist`（linear-gradient + blur 14px，静态层） | 时间线：opacity 0→.8（0.9s @0.1s）；落定后 opacity .8↔.55 呼吸（9s） | 同上，静止显示 |
| 浮尘 | `.title-mote` ×12（2–4px 金点，参数由 `titleHTML()` 按下标确定性写入 `--mx/--du/--md/--ms/--sw/--mo`） | **纯 CSS** `moteRise`（上浮 106vh + 左右摆，11–19s，负 delay 错峰），不进 GSAP | reduced-motion：`animation:none` + 静态 opacity .16 |
| 四角饰线 | `.title-corner.tl/.br`（1px L 形渐变线 + `b` 角点圆点） | 时间线：scaleX/scaleY 0→1 从各自角点画开（0.6s @0.35s 错峰 0.12） | `cornerIn` from-only CSS；reduced-motion 直落终态 |
| 门缝 | `.door-seam`（按钮内 1px 竖向光缝，常态 opacity .5） | 时间线：scaleX 0→1 从中心向两侧画开（0.9s @1.62s）；按住时 `.is-holding` 变亮（CSS transition，与 `.door-slot::before` 外圈暖光分工不覆盖） | `seamIn` from-only CSS；reduced-motion 下 `primaryActionHTML` 本来就不渲染 door 结构 |

- 所有新层 `pointer-events:none`，颜色全部取主题变量（`--title-grad-*` / `--gold` / `--accent-aXX`），跟随主题（含「暗夜行」棕金、「药」蓝）。
- `.title-screen` 加 `position:relative;overflow:hidden`（防浮尘/月晕横向溢出），正文内容由 `.title-screen > :not(.title-sky):not(.title-corner)` 抬到 `z-index:1`。

### 12.2 入场时间线（enterTitle v1.3，每次进入标题都重放）

| 位次 | 内容 | 时点 | 时长 |
|---|---|---|---|
| 0 | 光晕 halo（原有）+ 月 | 0s | 1.5 / 0.9s |
| 0.1 | 地平雾带 | 0.1s | 0.9s |
| 0.35 | 四角饰线（错峰 0.12） | 0.35s | 0.6s |
| 0.55 | 标题逐字（y30 / scale.86 / blur10，stagger 0.13） | 0.55s | 1.2s |
| 1.35 | 副标题逐字（SplitText；字体未就绪 → 整段淡入兜底） | 1.35s | 0.75s |
| 1.5 | 档案条淡入 | 1.5s | 0.7s |
| 1.62 | 门缝 scaleX 画开 | 1.62s | 0.9s |
| 1.55/1.65 | 菜单整块 / 按钮错峰上浮 | — | 0.5 / 0.8s |
| 2.2/2.35 | hint / credits | — | 1.4 / 1.6s |

全部元素结束 `clearProps` 归还（hover 等 CSS 状态重新接管）；月/雾呼吸循环挂 `gsap.context`，离开标题随 `revert(screenCtx)` 回收。

### 12.3 has-gsap 杀动画名单（v1.9b 增删）

- **新增**：`.title-moon` / `.title-mist` / `.title-corner` / `.title-archive`（入场由时间线接管）
- **豁免（绝不加进名单）**：`.title-mote`（纯 CSS 循环，杀了就不飘）、`.door-seam`（无 GSAP 路线的画开走 CSS）
- reduced-motion 媒体块新增：月/雾/饰线 `animation:none` 直落终态；浮尘静止（opacity .16）

### 12.4 动画真空档：结论与修法

- **现状**：`has-gsap` 不是 HTML 预置，而是 motion.js IIFE **开头**（原 L101）加的。经典 `<script>` 同步加载下碰巧安全（gsap.min.js 一定先于 motion.js 执行完，render 又在其后），但开关被放在了「引擎真正可用之前」——只要 WebView 下加载时序被打乱（拦截 / 慢盘 / 脚本重排），就会出现「CSS 被 `animation:none` 杀掉、时间线没跑」的真空档，与手机实测「开屏动画没了」的症状吻合。
- **修法（最小改动）**：
  1. `has-gsap` 挪到 motion.js **初始化完成时**（IIFE 末尾、`window.NGMotion = API` 之前）才加；
  2. `enterTitle` 加自愈守卫：发现 `has-gsap` 在而 `G` 不在 → 立即摘类（CSS keyframes 当场接管）并写 `NGTrace.warn('enterTitle:vacuum')`；
  3. 无 GSAP 路线的 CSS keyframes 补齐：月/雾/饰线/门缝都有 `html:not(.has-gsap)` 的 from-only 入场动画。
- **SplitText 兜底确认**：`split()` 在 `fontsReady()` 为假时返回 null，时间线自动退化成整段淡入（既有逻辑，已确认）；WebView 字体长时间 pending 不会卡住入场。

### 12.5 诊断（v1.9b）

- 埋点（走 `debug.js` / NGTrace 流水，不加 console.log）：`render:title`（hasGsap / gsap / reduce / panel）、`enterTitle`（reduce / gsap / hasGsap / fontsReady）、`enterTitle:built`（时间线构建耗时 ms）、`enterTitle:skip`（no-gsap / reduce）、`enterTitle:vacuum`（warn）。
- 动效层新增 `NGMotion.diag()`：version / gsap / reduce / hasGsapClass / fontsReady / lastTitleEnterMs。
- 诊断中心第 9 项「标题入场自检」（`diagCheckTitle`）：报告「动画引擎：GSAP/CSS 降级」「系统减弱动态：开/关」；`hasGsapClass && !gsap` → warn 级 `TITLE_MOTION_VACUUM`（人话：开屏动画可能全部消失）。

### 12.6 启动动画层（v1.9c · splash）

独立的 `#splash` 全屏层（z-index 220，盖过加载屏 200），**播在标题主界面之前**：
视觉参数取自设计稿 `夜莺-启动页.html`，颜色全部走主题变量（`--accent-aXX` / `--gold` /
`--title-grad-*` / `--bg`），「暗夜行」棕金主题下自然成棕金。纯 CSS 动画，只动
`opacity` / `transform`（雾的 `blur(70px)`、月的 `blur(4px)` 是静态 filter，不参与动画）；
**不进 has-gsap 杀名单**（与 `.title-mote` / `.door-seam` 同一批豁免）。

**层次结构**（`index.html` 静态 DOM，`hidden` 起始）：
`sky（四段 radial）→ moon（155vmax 顶置月光，只留光不见月）→ fog-a/fog-b（130vmax×78vmax、blur 70px、driftA 54s / driftB 74s alternate）→ halo（76vmin 双圈 1px 金线）→ dust（14 粒 CSS 金点，参数按下标确定性派生，不建新 Canvas）→ veil（ch-num「NIGHTINGALE · 序」/ 主标题逐字 / 52px 金线 / 副标题 / hint）→ corner（左上「夜 莺」、右下「© Nekomi」）→ 轻触跳过 → ::before 暗角 + ::after 颗粒（设计稿同款 SVG 噪点）`

**时序表**：

| 时点 | 内容 | 时长 |
|---|---|---|
| 0s | 夜空 / 月光即在场（无动画），整层盖住底层已渲染好的主界面 | — |
| 0.4s | 双层雾淡入并开始漂（fog-b 错峰 .55s） | 2.2 / 2.6s |
| 0.8s | 月轮圈淡入 | 2s |
| 1.0s | ch-num 小字 | 1.6s |
| 1.1s | 主标题逐字（translateY 16px→0，stagger 0.13） | 1.9s |
| 1.7s | 52px 金线 | 1.6s |
| 1.9s | 副标题 / hint（2.05s）/ 四角 corner（2.1s）/「轻 触 跳 过」（2.2s，opacity .28） | 1.8 / 2s |
| **3.4s** | **整层 1.1s 淡出**；淡出开始的同时：摘 `html.splash-hold` → **`MO.enterApp('title', app)`**（主界面入场时间线此刻才跑，接在 splash 后面，重叠 ≤1.1s 且主界面元素大多在 0.5s 之后才显形） | 1.1s |
| 4.5s+0.15s | 层 `display:none` 并从 DOM 摘除 | — |

**跳过**：点按层内任意处（`pointerdown`）或键盘 Enter / Space / Esc → 立即进入同一
1.1s 淡出流程（`splashToken` 防重入，自动淡出与手动跳过只赢一次）。

**一次会话一次**：`sessionStorage['ng.splash']` 打标于播放开始；同一次会话内返回标题
不再播；关标签重开（新会话）才重播。判定发生在 `boot()` 里 `render()` **之前**
（`shouldPlaySplash()`：冷启动 + 不减弱动态 + 落在标题屏）。

**与主界面入场的衔接（关键机制）**：
- 要播时 `boot()` 置 `splashHold = true` → `render()` 的标题分支**不调**
  `MO.enterApp('title')`，改在 `<html>` 上挂 `splash-hold` 类；
- `html.splash-hold …{animation-play-state:paused!important}` 把无 GSAP 路线的全部
  标题入场 CSS 动画（标题逐字 / 副标题 / 菜单 / hint / credits / 档案条 / 上次停留 /
  dock / 月 / 雾 / 饰线 / 浮尘 / 门缝）按在起点 —— splash 期间主界面已在底层渲染好
  （布局已算完），但画面停在入场前一刻；
- GSAP 路线本来不吃这些 CSS 动画（has-gsap 已 `animation:none`），时间线由
  `startSplash()` 在整层淡出的那一刻补调（+0.12s 缓冲），两边不重叠。

**reduced-motion**：`splashReduced()`（`NGMotion.reduce` 权威优先，否则自查媒体查询）
直接不播 —— 主界面照 v1.9b 原路立即入场，无 0.4s 闪烁；CSS 兜底再加一层
`@media (prefers-reduced-motion:reduce){#splash{display:none!important}}`。

**公告联动**：首次开机的公告弹层从 950ms 推迟到 5200ms（splash 淡出让位之后），
避免公告被 splash 盖住或与入场时间线抢戏。

**边界**：splash 元素缺失 / CFG 异常时 `startSplash()` 立即 `releaseSplashHold()` 并
直接调 `MO.enterApp('title')`，行为退回 v1.9b，不会白屏。

---

## 13. v1.9d 动效登记：三个外部动效库（本地化 · 渐进增强）

> **一句话**：anime.js / Lenis / auto-animate 三个 MIT 库**全部下载到 `js/vendor/`**，
> 用普通 `<script>` 引入，运行时**零网络请求**（`file://` 双击与打包 APK 都离线可用）。
> 三者都是**渐进增强**：`extendLib(name)` 探测不到就返回 `null`，调用点一律走现有的
> GSAP / CSS 路径 —— 库缺失时功能不丢、控制台不报一行业务错。
>
> 本章同时是 v1.9d 启动动画重做的登记（见 §13.5），**§12 的时序表已被 §13.5 取代**。

### 13.1 anime.js —— 错峰时间线 / dock 微交互

| 项 | 值 |
| --- | --- |
| 上游 | https://github.com/juliangarnier/anime （animejs.com） |
| 版本 | v3.2.2 |
| 许可证 | MIT（文件头保留 `(c) 2023 Julian Garnier / Released under the MIT license`） |
| 体积 | 17,384 B（≈17.0 KB） |
| 本地路径 | `js/vendor/anime.min.js` |
| 全局名 | `window.anime` |

**用途（两处，都真的在用）**

1. **启动动画的错峰时间线**（`startSplash()`）
   - 标题逐字：`#splTitle span` → `opacity 0→1 / translateY 16→0 / scale 1.06→1`，
     `duration 1900`，`stagger(240, {start: 1000})`；
   - 其后依次压上 `#splEn`（1600ms）、`#splTagline`（1900ms）、`#splEnter`（2200ms）、
     `#splHint`（2500ms），全部走同一条 `anime.timeline()`；
  - **低语「依次浮现」**：13 条低语各配一个 `{v:0}` 影子对象，
    `v: [0, 0.52, 0]`（三关键帧，**峰值 0.52**）、`duration 860` +
    `stagger(190, {start: 1400})`：860ms 均分给「亮起 + 暗回」（各 430ms），
    亮起再暗回去，**结束值一定是 0**（不用 `direction:'alternate'` / `loop`，
    就是为了避免「亮完停在那儿」留下残留亮度），
    逐帧把 `v` 抄进 `intro[]`；提灯的距离光（见 §13.5）与它取 `Math.max`，
     所以「先被时间线依次点亮一遍，之后完全交给光标」。
   - 按钮按下反馈：`scale [1, 0.97, 1.02]`，320ms。
2. **主界面 dock 微交互**（`initExtendMicro()`）：全局委托 `pointerover / pointerout /
   pointerdown / pointerup`，`.dock-btn` → `translateY -3 + scale 1.06`（
   `spring(1, 90, 14, 0)`）/ 按下 `scale 0.94`。

**降级路径（任一不满足即整条路不启用）**

- `typeof window.anime.timeline !== 'function'` → 启动动画改加 `#splash.ready`，
  由 CSS 的 `transition + transition-delay` 自己错峰（与 v1.9c 同一条时序）；
  低语包络改由 `startSplash()` 自己的 rAF 算三角包络（`introT0` 起、每条错开 190ms，
  亮 430ms / 暗 430ms、峰值 0.52 —— 与 anime 那条时间线同参数）；
- dock 不绑任何监听，回到 CSS `.dock-btn:hover{transform:translateY(-2px)}`；
- `prefers-reduced-motion` / `NGMotion.reduce` → `extendLib()` 直接返回 `null`。

**冲突处理（踩过的坑，别再踩）**

- anime 在位时给 `<html>` 加 `ng-anime`，并把 `.dock-btn` 的
  `transition: transform .35s` 收成 `transition: color .35s` ——
  否则 CSS 过渡和马上的逐帧写值互相拖，手感变成「黏」。
- 启动动画里 `opacity / transform` **只归 anime**：`.ready` 路线的那几条
  `transition`（含 `transition-delay`）只在降级时生效。把过渡常驻在基础规则上会出现
  「anime 已经把值写到 1 了，CSS 过渡还在按 1.9s 延迟慢慢追」的假象。
- `filter`（清雾）走 CSS：进场给 `#splash` 挂 `.fogged`（`blur(20px)`），
  0.9s 后摘掉 → `filter` 过渡把标题从雾里拉出来。anime 不碰 `filter`。

### 13.2 Lenis —— 正文阅读区的惯性平滑滚动

| 项 | 值 |
| --- | --- |
| 上游 | https://github.com/studio-freight/lenis （现 darkroom.engineering/lenis） |
| 版本 | v1.0.42 |
| 许可证 | MIT |
| 体积 | 11,635 B（≈11.4 KB） |
| 本地路径 | `js/vendor/lenis.min.js` |
| 全局名 | `window.Lenis` |

**用途**：只接管正文那个真实滚动容器 —— `wrapper: .text-box.viewport`、
`content: .text-flow`，`lerp 0.12`、`smoothWheel: true`、`syncTouch: false`、
`gestureOrientation: 'vertical'`。页面其它滚动（面板、轮盘）一律不碰。

**帧源**：Lenis **自己的 rAF** 驱动（`inst.raf(t)`），不挂 `gsap.ticker` ——
两套帧源各跑各的，Lenis 停用时立刻 `cancelAnimationFrame`，不留空转。
（v1.0.42 没有 `autoRaf` 选项，必须自己喂时间。）

**和现有滚动打架的防护（重点）**

| 场景 | 处理 |
| --- | --- |
| 打字中（`typer.active`） | `NGLenis.suspend()`：`inst.stop()`（容器上出现 `lenis-stopped`）+ 停 rAF。这段时间滚动由「自动跟随」程序写 `scrollTop`，两边绝不抢 |
| 打字结束（`opts.onDone`） | `NGLenis.resume()`：`inst.start()` + 重启 rAF |
| 换节点 / 换屏（`render()`） | 先 `destroy()`（旧容器马上被整屏重绘），新视窗渲染完由 `NGLenis.mount()` 重新接手 |
| 切后台（`visibilitychange`） | `inst.stop()` + 停 rAF；回前台且没被打字挂起才恢复 |
| 触摸设备 / reduced-motion | `mount()` 里 `wanted()` 直接判否 —— 原生滚动手感更稳 |

**开关**：设置 › 阅 读 › **「平 滑 滚 动」**（`settings.smoothScroll`，默认 `true`，
老存档由 `ensureState` 补默认值）。关掉 → `NGLenis.destroy()` 立刻回原生；
设置行右侧会如实显示 `已 开 启` / `已 关 闭` / `库 缺 省 · 原 生`。

**实测（v1.9d 自查）**：滚轮 600px 后 `scrollTop` 采样
`440 → 531 → 566 → 584 → 592 → 596 → 598 → 599 → 600`（9 个不同值 = 有惯性尾巴，
不是一帧跳到底）；关闭后容器上的 `lenis / lenis-smooth` 类立刻消失。

### 13.3 @formkit/auto-animate —— 列表容器的自动进出场

| 项 | 值 |
| --- | --- |
| 上游 | https://github.com/formkit/auto-animate （auto-animate.formkit.com） |
| 版本 | v0.8.2 |
| 许可证 | MIT |
| 体积 | 上游 `index.min.js` 7,119 B → 本地化后 7,762 B（只多了文件头注释与 IIFE 包装） |
| 本地路径 | `js/vendor/auto-animate.min.js` |
| 全局名 | `window.autoAnimate` |

**本地化改动（为什么不能直接用上游文件）**：官方只发 **ESM**（`index.min.js` 尾部是
一行 `export{A as default, T as getTransitionSizes, B as vAutoAnimate};`）。
`file://` 下 `<script type="module">` 会被 CORS 挡掉，而本项目必须双击可用，所以：

- 整段包进 `(function(){ "use strict"; … })()`；
- 把那一行 `export` 换成 `window.autoAnimate = A; …`；
- **中间字节与 npm 包完全一致**（未做任何压缩/重排/降级），首行注释写明了这件事。

**用途**：`autoAnimate(el)` 一行给容器加上「子项增删 / 位移自动补动画」（Web
Animations API）。挂在带 `data-aa` 标记的容器上，**全局共 13 处**（其中**设置面板内 9 处**：
`.set-fold-body` × 8 + `.sfx-ev-list`；面板外 4 处：成就 / 线索 / 回忆 / 存档）：

| 容器 | 位置 |
| --- | --- |
| `.set-fold-body` × 8 | 设置面板：常用设置摘要栏 + 画面 / 文字 / 阅读 / 音效 / 触感 / 系统 / 存档 折叠体 |
| `.sfx-ev-list` | 设置 › 音效 › 逐项音效（「展开全部 / 只看常用」换子项时补动画） |
| `.ach-groups` | 成就面板：系列分组卡片 |
| `.clue-list` | 线索面板 |
| `.mem-list` | 回忆面板 |
| `.archive-body` | 存档面板：记忆 / 故事 两个 tab 的 body |

**观测范围（安全性）**：AA 用 `MutationObserver.observe(el, {childList: true})`，
**不设 `subtree`** —— 只认**直接子节点**的变化。存档轮的 Swiper 克隆节点插在深层
`.swiper-wrapper` 里，不会被误触发（这条是选它当挂载点的原因）。

**降级**：`extendLib('autoAnimate')` 为 `null` → `NGAA.mount()` 直接 return，
列表照常显示、照常增删，只是没有补间动画。`WeakSet` 记住已挂载容器，重复
`mount()` 不会叠加观察者（`render()` / `rebuildPanel()` 每次都会重新认一遍）。

### 13.4 加载顺序与离线说明

```html
<script src="./js/motion.js"></script>              <!-- 本项目动效层（先立起来） -->
<script src="./js/vendor/anime.min.js"></script>    <!-- ① 错峰时间线 / dock -->
<script src="./js/vendor/lenis.min.js"></script>    <!-- ② 正文惯性滚动 -->
<script src="./js/vendor/auto-animate.min.js"></script> <!-- ③ 列表进出场 -->
<script src="./js/sfx-presets.js"></script>         <!-- 音效方案 -->
```

- 三个都是**普通 `<script>`**（不是 module、不是 CDN、不是 dynamic import），
  与现有 gsap / swiper / typeit 同一套加载方式；
- **运行时零网络**：库文件只有本地 `./js/vendor/*.js`。自查时拦截所有非 `file://`
  请求后重新打开 `index.html`，三个库照常可用，且 `<link href>` / `<script src>` /
  `<img src>` 里**没有任何 `http(s)://` 或 `//` 开头的外链**（唯一还会失败的 5 个
  `file://` 请求是既有行为：`memory/story6~7.js`、`archive/stoy4~5.js`、
  `music/storymusic_main.js` 这些「可选文件探测」，静默失败、不影响功能）；
- 三个文件都是 MIT，文件名未改，升级时直接替换同名文件即可（anime / auto-animate 的
  版本写在各自文件首行注释里；lenis 无头注释，版本号在文件体的 `1.0.42` 串中）；
- 任意一个文件缺失/加载失败 → 只有那一个能力降级，其余与 v1.9c 完全一致
  （自查里分别拦截三个 js 各跑一遍：0 个业务错、启动动画与主界面均正常）。

### 13.5 附：启动动画 v1.9d 重做（取代 §12 的时序表）

`#splash` 按设计稿《夜莺-启动页》整体重做：从「纯 CSS 播完就淡出」改成
**可交互的一层幕**（提灯 + 低语 + Canvas 星尘），v1.9b 的主界面样式一点没动。

**结构（全部在 `#splash` 里，`hidden` 起始）**

| 部件 | 参数（对齐设计稿） |
| --- | --- |
| `.spl-sky` | 四段 radial：`125% 95% at 50% -22%`（--accent-a35→a14→a06→transparent，底 var(--bg)） |
| `.spl-moon` | 155vmax 顶置月光，`translate(-50%,-62%)`，5 段 radial，`blur(4px)`（只留光不见月） |
| `.spl-fog-a/b` | 130vmax × 78vmax，`blur(70px)`，`driftA 54s` / `driftB 74s` `ease-in-out infinite alternate`（错峰 .4s / .55s） |
| `.spl-halo` | 76vmin 双圈 1px 金线（内圈 inset 11%） |
| `.spl-dust` | **Canvas**：桌面 78 粒 / 小屏 60 粒，0.35–1.4px，缓慢上浮 + 左右摆 + 闪烁；DPR ≤ 2 |
| `.spl-lamp` | 820px warm radial glow，`mix-blend-mode: screen`，`translate3d` 跟光标 |
| `.spl-w` × 13 | 设计稿的低语文案与坐标；`opacity` 由「离灯心多远」逐帧算出 |
| 主视觉 | 标题逐字（`CFG.meta.titleChars`）+ `N I G H T I N G A L E` + tagline + `推 门 而 入`（`::before` 掠光 `translateX(-120%)→120%`）+ 提示 |
| 角落 | 左上 `夜 莺 / 一 部 文 字 游 戏`，右下 `VOL. 0 — PROLOGUE`，右上 `声 · 开/关`（与 `settings.sfx` 同源） |

**提灯与低语（核心交互）**

- 半径 `clamp(130, min(w,h)*0.34, 300)`；`o = (1 - d²/r²)^1.5 × 1.15 × base`
  （`small` 档 base 0.82）→ 被灯照到才浮起，移开就回落；
- 平滑：`k = min(1 - 0.001^(dt/1000), 0.28)`（60fps 下每帧 ≈0.105，设计稿手感；
  掉帧时上限放到 0.28，避免提灯追不上光标）；
- **无指针 / 触摸 / 静置 >2.6s** → 改成设计稿那条李萨如曲线**自动巡游**，手机用户也看得到；
- 提示语：桌面 `移动光标 · 照亮夜色`，触摸 `点 亮 夜 色`；
- 小屏（≤720px）按设计稿把低语收进四周，第 6/9/12 条 `display:none`（测量时一次记下，
  逐帧不再读 `offsetParent`，避免强制同步布局）。

**时序（v1.9d；有 anime 走时间线，没有走 `.ready` 的 CSS 过渡）**

| 时刻 | 事件 |
| --- | --- |
| 0s | 夜空 / 月光即在场（整层盖住底层已渲染好的主界面）；`#splash` 挂 `.fogged` |
| 0.4s / 0.55s | 两层雾淡入并开始漂 |
| 0.8s | 月轮圈淡入 |
| 0.9s | 摘 `.fogged` → 标题从 `blur(20px)` 里浮出来 |
| 1.0s | 标题逐字（stagger 240ms） |
| 1.4s | 低语依次被「点亮」一遍（stagger 190ms，峰值 0.52，亮起再暗回） |
| 1.6 / 1.9 / 2.2 / 2.5s | EN / tagline / 推门按钮 / 提示语 |
| 2.1s | 角落与 `声 · 关` 淡入（`.swept` 或 `.ready`） |
| 3.1s | 按钮掠光自动掠过 2 次（`splSweep`） |
| **9s** | **兜底自动退场**（`SPLASH_AUTO_MS`）——没有交互也一定走完，不会卡住 |

**退场（`#splash.leaving`，约 1.5s）**：世界层 `scale(1.065) + blur(1.6px)`、
雾散、标题 `translateY(-22px)` 上浮消失、提灯与角落隐去、`pointer-events:none`；
同时 `releaseSplashHold()` → `+0.12s` 调 `MO.enterApp('title')`；
`+1.6s` **`cancelAnimationFrame(splashRAF)`** 并整层从 DOM 摘除（`#splDust` 一并消失，
不留常驻开销）。

**其它**

- 触发退场：点 `推 门 而 入` / 点空白处（`pointerdown`，按钮除外）/ Enter · Space · Esc / 9s 兜底；
  `splashToken` 防重入，只赢一次。
- **一次会话一次**：`sessionStorage['ng.splash']`；同会话回标题不重播，新会话重播。
  不播时 `boot()` 直接把 `#splash` 从 DOM 摘掉，不留死节点。
- **reduced-motion**：`shouldPlaySplash()` 先判 `motionReduced()` → 不播、不建 Canvas、
  不注册 rAF，主界面立即入场；CSS 再加一层 `display:none!important` 兜底。
- **公告联动**：v1.9c 是「推迟到 5200ms」，v1.9d 改成**轮询等 `splashHold` 松开再 +950ms** ——
  否则 9s 兜底那一路会把公告漏掉。
- 探针：`window.NGSplash.raf() / .hold() / .words()`、`window.NGLenis.*`（诊断中心 / 自动化自查用）。
- **v4.5 · 两版开屏**：本文件描述的是 A 版「夜空 · 提灯」；B 版「雨夜 · 窗」在
  `js/splash-rain.js` + `css/splash-rain.css`。两版每次冷启动随机换，
  并避开上一次那一版（`localStorage['ng.splash.variant']`）；`?splash=rain|night` 可指定。
  B 版不是「播完等玩家点」——雾要玩家自己抹开，抹到标题下方那块「门」才浮出入口
  （点门 / 抹够 42% 面积 / 40s 兜底 三条路都开）。探针 `NGSplash.variant()`。
