/* =========================================================
   《夜莺》· Bug 记录与修复方案
   docs/bug.js
   ---------------------------------------------------------
   Bug ID   : BUG-STORY-LOAD-01
   现象      : 「存档 › 故事」里的故事文件（stoy1.js / stoy2.js）无法正常加载，
                stoy2.js 之后的故事牌不出现 / 点开提示「故事加载失败」。
   影响文件  : index.html、nightingale.config.js、stoy1.js
   本文件     : 只记录根因与修法，不参与运行。
                （写成 .js 是为了跟着项目一起走、随手能看；除末尾一个
                 只读说明对象外全部是注释，加载它不会产生任何副作用。）
   ========================================================= */


/* =========================================================
   一、根因（3 条，必须一起修，只修一条仍会复现）
   ========================================================= */

/* ---------------------------------------------------------
   根因 1 · index.html 没有静态预加载 stoy*.js（主因）

   index.html 第 450~457 行只有：

     <script src="./nightingale.config.js" data-story-file="./nightingale.config.js"></script>
     <script src="./story1.js"></script>
     <script src="./story2.js"></script>
     <script src="./story3.js"></script>
     <script src="./story4.js"></script>
     <script src="./story5.js"></script>

   story1~5 走静态预加载 → 一定进注册表；stoy1~5 完全没预加载，
   只能走引擎的降级链路（index.html 526~576 / 578~617）：

     2) 动态插 <script src="文件?t=时间戳">   ← file:// / APK 下查询串会失效
     3) fetch + new Function 沙箱执行         ← file:// / APK 下 fetch 必然不可用

   两条同时失败 → loadStoryScript 走 s.onerror → resolve(null)，
   discoverStories（index.html 619~655）里 cfg 为空 → 静默不 push，
   于是「故事」分类里连卡片都不生成。

   这正是 docs/story-spec.md §0.4 已经写明的前提：
     「打包 APK / 用 file:// 打开时 fetch 一定不可用
       → 必须用注册式 + 静态 <script>」
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   根因 2 · stoy1.js 第 1 行的注册 key 写错，会误伤 story3.js

   stoy1.js:1   (window.NIGHTINGALE_STORIES = ...)['./story3.js'] = {   ← 错
   stoy2.js:1   (window.NIGHTINGALE_STORIES = ...)['./stoy2.js']  = {   ← 对

   两个文件除了这一行之外内容完全相同（file_diff 仅 1 处差异），
   都是《睡眠药店》。后果：

   a) 现在就会出问题：
      loadStoryScript（index.html 542~551）的「容错」分支被触发，
      控制台报 [夜莺] 故事注册 key 与文件名不符：./stoy1.js，
      并临时顶替 / 删除 './story3.js' 这个注册项。
      同时 stoy1、stoy2 两张牌都叫《睡眠药店》。

   b) 一旦按根因 1 加上静态预加载，问题会升级：
      stoy1.js 在页面启动时就永久占住 './story3.js' 这个 key，
      而 fetchStoryConfig（index.html 583~588）第 1 步就是「先查注册表」，
      于是「记忆」分类里的《末班车》会被《睡眠药店》顶掉。

   → 所以「加静态预加载」和「改 stoy1.js 的 key」必须一起做。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   根因 3 · storyFiles 里列了不存在的文件

   nightingale.config.js 第 38~44 行：

     storyFiles: [
       './stoy1.js',
       './stoy2.js',
       './stoy3.js',   ← 项目里没有这个文件
       './stoy4.js',   ← 没有
       './stoy5.js'    ← 没有
     ],

   discoverStories 对不存在的文件是 cfg=null 静默跳过（不报错、不提示），
   所以 stoy3/4/5 是「没有任何反馈地消失」，而不是「加载失败」。
   若你看到的症状是「stoy2 之后的故事牌都没有」，原因就是这条。
   --------------------------------------------------------- */


/* =========================================================
   二、修复步骤
   ========================================================= */

/* ---------------------------------------------------------
   修复 1 · index.html：补上 stoy*.js 的静态预加载（强加载）

   位置：index.html 第 457 行 <script src="./story5.js"></script> 之后、
        第 459 行的主 <script> 之前。

   改成：

     <!-- 记忆文件预加载 -->
     <script src="./story1.js"></script>
     <script src="./story2.js"></script>
     <script src="./story3.js"></script>
     <script src="./story4.js"></script>
     <script src="./story5.js"></script>

     <!-- 故事文件预加载（新增：与 storyFiles 保持一致） -->
     <script src="./stoy1.js"></script>
     <script src="./stoy2.js"></script>

   注意：
     · 只写真实存在的文件，别写 stoy3~5，否则只会多几个 404。
     · 以后每新增一个故事文件，就在 nightingale.config.js 的 storyFiles
       和这里各加一行，两处必须同步。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   修复 2 · stoy1.js：把注册 key 改回自己的文件名

   位置：stoy1.js 第 1 行。

   旧： (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story3.js'] = {
   新： (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./stoy1.js'] = {

   附带决定（二选一）：
     A. stoy1.js 与 stoy2.js 内容重复，若不需要两份 → 直接删除 stoy1.js，
        并把 nightingale.config.js 的 storyFiles 里的 './stoy1.js' 去掉；
     B. 要保留两份 → 至少把 stoy1.js 的内容改成另一个故事 / 至少改标题，
        避免「故事」分类里出现两张同名《睡眠药店》的牌。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   修复 3 · nightingale.config.js：storyFiles 只留真实存在的文件

   位置：nightingale.config.js 第 38~44 行。

     storyFiles: [
       './stoy1.js',
       './stoy2.js'
     ],

   （文件名注意：项目里用的是 stoy*.js，不是 story*.js；
     记忆用的是 story1~5.js。两套前缀别混。）
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   修复 4 ·（可选加固）loadStoryScript 在 file: 协议下不要拼查询串

   位置：index.html 第 531 行。

   旧： s.src = file + (file.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now();
   新： const bust = location.protocol === 'file:' ? '' : '?t=' + Date.now();
        s.src = file + (file.indexOf('?') === -1 ? bust : '&t=' + Date.now());

   理由：file:// 下 '文件.js?t=123' 会被当成不存在的路径，动态加载直接失败；
         http 下保留 ?t= 可以避免旧缓存。fetch 分支（index.html 598 行）
         同理，可改成先试不带查询串的 file。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   修复 5 ·（可选加固）缺文件时给出提示，别静默消失

   位置：index.html discoverStories（619~655）里 cfg 为空的分支。

     const cfg = await fetchStoryConfig(file);
     if (cfg){
       list.push({ id: 'story_' + hashString(file), name: cfg.meta.title || file,
                   desc: cfg.meta.tagline || '', storyFile: file });
     } else {
       console.warn('[夜莺] 故事文件未加载：' + file + '（文件缺失或写法不是注册式）');
     }

   若希望玩家也能看见，可在扫描结束后用 toast 汇总一次：
     if (missing.length) showToast('有 ' + missing.length + ' 个故事文件未找到', '✕');
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   修复 6 ·（可选加固）启动时自检：注册 key 与文件名是否一致

   放在主脚本 init 里、discoverStories 之前，能第一时间抓出
   「key 写错」这类问题（就是根因 2）：

     function auditStoryRegistry(files){
       const reg = window.NIGHTINGALE_STORIES || {};
       const keys = Object.keys(reg).map(k => normalizePath(k));
       files.forEach(f => {
         const p = normalizePath(f);
         if (keys.indexOf(p) === -1){
           console.warn('[夜莺] 故事未注册或 key 不符：' + f
             + '（已注册：' + keys.join(', ') + '）');
         }
       });
     }
     auditStoryRegistry((window.NIGHTINGALE_CONFIG.storyFiles || []));
   --------------------------------------------------------- */


/* =========================================================
   三、验证清单（改完逐条点一遍）
   =========================================================
   [ ] 浏览器控制台无 [夜莺] 故事注册 key 与文件名不符 的 warn
   [ ] 无 404（尤其 stoy3~5.js）
   [ ] 「存档 › 记忆」里仍是 6 张牌：主配置《夜莺》+ story1《抑郁生活的一天》
       + story2《上学的一天》+ story3《末班车》+ story4《被遗忘的世界》
       + story5《少了一样》（story3 没有被顶替成《睡眠药店》）
   [ ] 「存档 › 故事」里出现 stoy1 / stoy2 的牌，标题是《睡眠药店》
   [ ] 点开每张牌都能进标题屏，且标题/主题与卡片一致
   [ ] 切到「故事」牌后再切回「记忆」牌，故事内容正确互换（不串故事）
   [ ] 打包 APK / file:// 打开时，上面几条同样成立（关键回归点）
   [ ] 两个故事的存档互不串（localStorage 键为 nightingale.save.story_<hash>）
   ========================================================= */


/* =========================================================
   四、改动汇总（改前请对照行号，避免改错位置）
   =========================================================
   | 文件                    | 位置      | 改动                                   |
   |-------------------------|-----------|----------------------------------------|
   | index.html              | 457 之后  | 新增 stoy1.js / stoy2.js 静态预加载     |
   | stoy1.js                | 第 1 行   | 注册 key './story3.js' → './stoy1.js'  |
   | nightingale.config.js   | 38~44     | storyFiles 删掉不存在的 stoy3~5        |
   | index.html（可选）      | 531       | file: 协议下不拼 ?t=                   |
   | index.html（可选）      | 643~651   | cfg 为空时 console.warn + toast 汇总    |
   ========================================================= */


/* 只读说明对象：方便别处引用 bug 编号 / 影响文件；不影响页面运行 */
window.NIGHTINGALE_BUGFIX_LOG = (window.NIGHTINGALE_BUGFIX_LOG || []).concat([{
  id: 'BUG-STORY-LOAD-01',
  title: '故事文件无法正常加载（stoy2.js 及之后）',
  subjects: ['index.html', 'nightingale.config.js', 'stoy1.js'],
  causes: [
    '无静态预加载，只能走动态 <script>?t= / fetch，file:// 与 APK 下必然失败',
    "stoy1.js 注册 key 写成 './story3.js'，与 story3.js 冲突并触发容错分支",
    "storyFiles 列了不存在的 './stoy3.js' './stoy4.js' './stoy5.js'，被静默跳过"
  ],
  fixes: [
    'index.html 补 ./stoy1.js ./stoy2.js 静态预加载',
    "stoy1.js 注册 key 改为 './stoy1.js'（或删除重复文件）",
    'storyFiles 只保留真实存在的文件',
    '（可选）file: 协议下不拼 ?t=；（可选）缺文件时 warn + toast；（可选）启动自检 key'
  ]
},

/* =========================================================
   《夜莺》v1.7 修复记录（BUG-01 ~ BUG-05）
   —— 详见《夜莺》v1.7 设计文档 B1/B2/B3；此处只留编号速查。
   ========================================================= */

/* ---------------------------------------------------------
   BUG-01 · 存档轮盘 3D 翻页方向反了，切档像「抽风」

   现象：左右切存档档位时，卡片飞入方向与手势相反
        （往左拖，下一张却从头顶掉下来）。
   根因：js/saves.js creativeEffect 的 zIndex 曲线写成
        `prev: { translate: [0, '-100%', -150] }` 与手势同向叠加，
        正确应为 prev 从 -100% 来、next 从 +100% 来（错峰位移）。
   影响：js/saves.js
   修法：loop 关掉（`loop:false` + `rewind:true`，删 canLoop 死分支）后，
        creativeEffect 的 prev/next 位移各自反向；sync() 页码按
        realIndex 走（不再被循环克隆节点带偏）。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-02 · 轮盘切换存档没有音效；「试听一下」按钮也没响

   现象：滑动轮盘切档完全静音；设置里点「试听一下」四联响没有反应。
   根因：a) 唯一活路径 mountSaveWheel → onSwitch → switchSlot 不响 sfx('slot')；
        b) case 'sfx-check' 还挂在老的逐事件排程写法上；
        c) case 'switch-slot' 与 quietActs 里的 'switch-slot' 是死代码
           （按钮已不在任何面板 HTML）。
   影响：index.html
   修法：onSwitch 成功回调补 sfx('slot')；新增 onPass 回调响 sfx('wheel')；
        case 'sfx-check' 改走 NGSfx.previewPack(currentPack())；
        删除 switch-slot 死代码块与 quietActs 条目。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-03 · 大小写混用：Storymusic2~5.js 在部分环境静默失效

   现象：iOS / 部分 Android WebView 与大小写敏感的文件系统里，
        Storymusic2~5.js 404，故事音效配置静默不加载。
   根因：music/ 目录里 4 个文件用了大写 S，预加载与文档引用大小写不一致；
        根目录还有一个游离的 storymusic1.js 副本。
   影响：index.html、music/Storymusic2~5.js、storymusic1.js（删）
   修法：T1 全部重命名为全小写（storymusic1~5.js），删根目录副本，
        预加载区补 6 行，music/README.md §0 立规矩「文件名必须全小写」。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-04 · js/saves.js 里 is-active 是死代码

   现象：sync() 每帧给旧卡片摘 .is-active、给新卡片加 .is-active，
        但全项目没有任何 .save-card.is-active 的 CSS 规则 —— 激活样式
        实际由 .swiper-slide-active .save-card 承担。
   根因：早期把激活态写在自定义 class 上，后来改成了依赖 Swiper 的
        slide-active，旧代码没清。
   影响：js/saves.js
   修法：删掉 is-active class 切换循环（保留 data-real 页码属性）。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-05 · previewPack 试听窗口内切方案会被 4 秒恢复定时器覆盖

   现象：设置面板点方案卡试听（4 秒后自动恢复原方案）的窗口期内，
        用键盘 1–9 切方案，4 秒后新方案被无情恢复回旧值。
   根因：js/sfx.js previewPack 末尾无条件 `S.user.pack = keep`。
   影响：js/sfx.js
   修法：加代次令牌（generation token）：每次调用 ++packSeq，
        恢复前 `my !== packSeq` 即作废；并保留「仅当当前仍等于 want
        才还原」双保险（防玩家试听后又手动切走的竞态）。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-WHEEL-POINTERDOWN · 真实鼠标点击轮盘已居中的存档卡不触发载入

   （v1.7 测试期发现；缺陷随存档轮盘功能引入即存在，属 v1.6 遗留）

   现象：真实鼠标点击轮盘已居中的存档卡不触发载入
        （槽位不变、`slot` 音 0 次、震动不触发）；
        触摸与键盘 Enter 路径不受影响。
   根因：`js/saves.js` Swiper 配置 `touchStartPreventDefault:true`
        → vendor `pointerdown → onTouchStart → preventDefault()`
        → 按 Pointer Events 规范兼容 mousedown 被抑制
        → `onPress` 只监听 touchstart/mousedown，收不到按下
        → `press.card` 恒 null → `onClick` 的 ok 恒 false 早退
        → `fireSwitch` 永不执行。
   影响：js/saves.js
   修法：mount 绑定区补
        `wheel.addEventListener('pointerdown', onPress, true)`
        （捕获阶段；preventDefault 不阻断同事件其他监听，必触发），
        destroy 卸载区对称移除；`onPress` 为幂等纯赋值，
        pointerdown 与 mousedown/touchstart 双触发无副作用，故不去重。
   验证：修复后 test-wheel.js 81/0/0、test-integration.js 39/0/0
        （原 4 项 FAIL 全转 PASS，无新增错误）；鼠标/触摸/键盘
        三路径点击载入均正常，拒绝分支（点侧卡/当前卡）不误响音效。
   --------------------------------------------------------- */
]);

/* =========================================================
   《夜莺》v1.8 修复记录（BUG-LOAD-02 / BUG-BGM-01 / BUG-DIAG-01 / BUG-ACH-01）
   ========================================================= */

/* ---------------------------------------------------------
   BUG-LOAD-02 · 槽位 id 随文件路径漂移，搬目录后「进度全空」

   现象：把 story1~5.js 搬进 memory/、stoy1~3.js 搬进 archive/ 之后，
        故事牌都在，但每张牌都是「未保存任何进度」。
   根因：槽位 id = 'story_' + hashString(完整路径)。文件一换目录，
        路径变了 → id 变了 → slotLoad(新 id) 返回 null → 读到空存档。
        而旧存档还躺在旧 id 的键里（没丢，只是没人认领）。
   影响：index.html（loadStoryScript / discoverStories / boot）
   修法：① id 改为 'story_' + hashString(basename)，与目录无关；
        ② 一次性迁移 migrateSlotIds()：
           · 枚举旧键（4 种历史路径写法都试）
           · 先备份（from + '.migrated.v17'）再写新键，**不删旧键**
           · 两键都在时取 _lastSave 更新的那份
           · currentSlot 指针同步改指新 id
           · 成功后写 nightingale.migrate.v18（幂等）；失败不写，下次重试（上限 3 次）
   验证：T1 脚本 37/37 —— 旧存档 3 条迁移后「记忆/成就/节点/clue/最近保存」逐项一致，
        旧键仍在，二次启动不重复迁移也不覆盖新存档。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-BGM-01 · music/bgm/ 是空的：三处配置指向不存在的音频

   现象：正文一直静音；控制台能看到 1.wav 404；storymusic4/5 干脆没声音。
   根因：a) music/bgm/ 目录空，配置却写着 bgm/1.wav；
        b) storymusic3 复用了 1.wav（和故事 1 同一首，听感串戏）；
        c) storymusic4 / storymusic5 的 bgm 块整段被注释掉。
   影响：music/storymusic1~5.js、music/bgm/
   修法：① tools/make_bgm.py 程序合成 8 首（44.1k 单声道 / −18 LUFS / 无缝循环）；
        ② tools/encode_bgm.sh 统一编码 96kbps mp3，单首 ≤700KB、合计 ≤6MB；
        ③ 8 份配置统一 bgm/N.mp3，3 号改独立曲，4/5 解除注释，全部补 ending 变体；
        ④ js/sfx.js 增 BGM.lastError（区分「文件不在」与「被自动播放策略拦住」）。
   验证：8 首 ffprobe 单声道/44.1k/96kbps，I≈−18.4 LUFS，Peak ≤ −3.9 dBFS；
        源 WAV 接缝样本差 ≤0.0004；合计 4.6MB。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-DIAG-01 · 「进入前的检测」报告不可读：一屏堆栈 + 路径

   现象：出问题时弹一张报告，全是时间线原文与 JSON，玩家看不懂，
        也没法复制给开发者。
   根因：reportHTML() 直接把 entryIssues + NGTrace.digest() 的原文铺出来，
        没有分级、没有人话、没有复制出口。
   影响：index.html（reportHTML / showEntryReport / noteEntryIssue）、js/sfx.js
   修法：① noteEntryIssue(reason, detail, opts) 增 code/level/hint，同时写 DIAG_STATE；
        ② 进入前报告只承载 block 级，正文换成「总状态 + 前 3 条人话」，细节折叠；
        ③ 新增诊断中心（8 项自检 / 三级分层 / 人话映射 HUMAN / 一键复制 /
           textarea 兜底），三条入口共用；
        ④ 报告底部加「查看全部自检项」，直达诊断中心。
   验证：T4 脚本 23/23 —— 5 个故障注入全部命中，重跑 1ms，报告 26 行无堆栈。
   --------------------------------------------------------- */

/* ---------------------------------------------------------
   BUG-ACH-01 · 成就页未解锁条目泄露 desc（剧透）

   现象：没解锁的成就卡片上，「？ ？ ？」下面直接写着真实描述
        （例如「你写了十一封信。一封都没寄。」），等于提前剧透。
   根因：achievementsHTML() 里 `<span class="ach-desc">${a.desc || ''}</span>`
        只对 name 做了 got 判断，desc 无条件输出。
   影响：index.html（achievementsHTML）
   修法：重写成就页 —— 未解锁条目**不拼接** name / desc / symbol 真值；
        hidden 成就只给 hint（谜面），普通成就连 desc 都不输出；
        详情浮层同样只给 achHow() 与谜面。
   验证：T2 脚本 29/29 —— 未解锁 DOM grep 不到「十一遍 / 你写了十一封信 / ✎ /
        都懂了 / 你收集了所有的结局 / 第八夜 / 黑狗把你按在床上」。
   --------------------------------------------------------- */

window.NIGHTINGALE_BUGFIX_LOG = window.NIGHTINGALE_BUGFIX_LOG.concat([{
  id: 'BUG-LOAD-02',
  title: '槽位 id 随路径漂移，搬目录后进度全空',
  subjects: ['index.html', 'memory/', 'archive/'],
  causes: [
    "id = 'story_' + hashString(完整路径)：文件换目录 → id 变 → 读不到旧存档",
    '旧键仍在 localStorage，但没有任何槽位认领（成了孤儿）'
  ],
  fixes: [
    "id 改为 basename 哈希（slotIdOf），与目录无关",
    '一次性迁移 migrateSlotIds：先备份、再写新键、不删旧键、幂等可重跑',
    'currentSlot 指针同步改指新 id'
  ]
}, {
  id: 'BUG-BGM-01',
  title: 'music/bgm/ 为空，配置指向不存在的 wav',
  subjects: ['music/storymusic1~5.js', 'music/bgm/', 'js/sfx.js'],
  causes: [
    'music/bgm/ 目录空，配置写 bgm/1.wav',
    'storymusic3 复用 1.wav',
    'storymusic4/5 的 bgm 块被整段注释'
  ],
  fixes: [
    'tools/make_bgm.py 程序合成 8 首 + tools/encode_bgm.sh 统一编码 mp3',
    '配置统一 bgm/N.mp3，3 号独立曲，4/5 解除注释，8 份补 ending 变体',
    'js/sfx.js 增 BGM.lastError 区分缺文件 / 被策略拦住'
  ]
}, {
  id: 'BUG-DIAG-01',
  title: '进入前报告不可读（堆栈 + 路径）',
  subjects: ['index.html', 'js/sfx.js'],
  causes: [
    'reportHTML 直接铺时间线原文，没有分级、没有人话、没有复制出口'
  ],
  fixes: [
    'noteEntryIssue 增 code/level/hint 并写 DIAG_STATE',
    '进入前只承载 block 级，正文换成总状态 + 前 3 条人话',
    '新增诊断中心（8 项自检 / 三级分层 / 人话 / 一键复制 / textarea 兜底）'
  ]
}, {
  id: 'BUG-ACH-01',
  title: '成就页未解锁条目泄露 desc（剧透）',
  subjects: ['index.html'],
  causes: [
    'achievementsHTML 对 desc 没有 got 判断，未解锁也输出真实描述'
  ],
  fixes: [
    '未解锁条目不得拼接 name / desc / symbol 真值',
    'hidden 成就只给 hint 谜面；详情浮层同样只给 achHow 与谜面'
  ]
}]);
