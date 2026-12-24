#!/usr/bin/env node
/* =========================================================
   《夜莺》· 旧内核构建脚本
   ---------------------------------------------------------
   跑这一支之前，js/ 下的代码是「现代内核」版本（ES2020）。
   Chrome 49 / iOS 10 / Android 4.4 这一代内核在**解析阶段**就会
   因为可选链、async/await、对象展开直接整份报错 —— 一个字节都不
   会执行。所以旧内核走的是一条平行产线：

     js/core/*.js  ──┐
     js/text/*.js    │
     js/view/*.js    ├─► Babel(preset-env, targets=chrome49/ios10) ─► js/legacy/**
     js/panels/*.js  │                                              （路径一一对应）
     js/app/*.js     │
     js/vendor/*.js ─┘   ← 第三方库里也有 ES6+，同样要转

   外加 js/legacy/polyfills.js = regenerator-runtime + 手写垫片，
   负责让降级后的 async/await 与 Chrome 49 缺的那几个 API 跑得起来。

   加载器（js/boot/loader.js）在页面最早期做一次能力探测，
   探测失败就把所有路径前缀换成 js/legacy/ —— 业务代码不用改一行。

   用法
     node tools/build-legacy.mjs            增量构建（只重写有变化的文件）
     node tools/build-legacy.mjs --force    全量重建
     node tools/build-legacy.mjs --check    只检查 js/legacy 是否落后于源码

   依赖（只需开发时装一次）
     npm i -D @babel/core @babel/preset-env regenerator-runtime
   ========================================================= */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEST = path.join(ROOT, 'js', 'legacy');

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const CHECK = args.includes('--check');

/* ---------------- 目标浏览器 ----------------
   这几个版本号不是随便写的：
     chrome 49   —— Android 4.4 WebView 的等价线（也是很多国产 ROM 的底）
     ios 10      —— iPhone 5 / iPad 3 能升到的最后几个版本
     safari 10   —— 与 ios 10 同源
     android 4.4 —— 老 WebView 显式声明，避免 Babel 按 chrome 49 放水 */
const TARGETS = { chrome: '49', ios: '10', safari: '10', android: '4.4' };

/* ---------------- 要转的文件 ----------------
   自有模块按目录整包扫；根目录那几个单文件是历史遗留的全局脚本，
   也要一起转（它们同样用了箭头函数 / 模板串）。 */
/* i18n 也一起转：它本身是手写 ES5，现代内核直接就能跑，
   同步产一份到 js/legacy/i18n/ 是为了两条产线的文件树一致 ——
   以后有人往词典里写了新语法，--check 会立刻发现，不会等到
   老机器上白屏才回过头找。 */
const OWN_DIRS = ['core', 'text', 'view', 'panels', 'app', 'i18n'];
const OWN_FILES = [
  'js/icons.js', 'js/motion.js', 'js/splash.js', 'js/splash-rain.js', 'js/sfx.js', 'js/sfx-ambient.js', 'js/sfx-presets.js', 'js/sfx-piano.js',
  'js/saves.js', 'js/savecode.js', 'js/perf.js', 'debug.js',
  /* v7.8 · 这个根目录脚本原先漏在整包扫描之外：清单里有它，旧内核却没有
     对应产物，老 WebView 每次启动都卡在「onboard.js 加载失败」。 */
  'js/onboard.js'
];

/* 第三方库：只列「确实带 ES6+ 语法」的那几个。
   min 过的库里往往是 `=>`、`const`、可选链，老内核一遇到就整份放弃。 */
const VENDOR = [
  'js/vendor/gsap.min.js', 'js/vendor/CustomEase.min.js', 'js/vendor/SplitText.min.js',
  'js/vendor/DrawSVGPlugin.min.js', 'js/vendor/tsparticles.bundle.min.js',
  'js/vendor/typeit.umd.js', 'js/vendor/anime.min.js', 'js/vendor/lenis.min.js',
  'js/vendor/auto-animate.min.js', 'js/vendor/swiper-bundle.min.js'
];

/* ---------------- 依赖检查 ---------------- */
function need(name, install) {
  try {
    require.resolve(name);
    return require(name);
  } catch {
    console.error(`\n✗ 缺少构建依赖：${name}`);
    console.error(`  在当前目录（${ROOT}）执行一次即可：\n`);
    console.error('    npm i');
    console.error(`\n  （package.json 里已经列好；只想单独装这一个就：${install}）\n`);
    process.exit(1);
  }
}

const babel = need('@babel/core', 'npm i -D @babel/core @babel/preset-env regenerator-runtime');
const presetEnv = need('@babel/preset-env', 'npm i -D @babel/core @babel/preset-env regenerator-runtime');

const BABEL_OPTS = {
  configFile: false,       /* 不读项目里的 babel.config，避免被业务配置带偏 */
  babelrc: false,
  compact: false,
  comments: true,          /* 注释全部保留 —— 这些注释是维护线索，不能丢 */
  sourceType: 'script',    /* 全是传统 <script>，不是 ESM */
  presets: [[presetEnv, {
    targets: TARGETS,
    modules: false,        /* 不转成 CJS：浏览器里没有 require */
    bugfixes: true,
    useBuiltIns: false,    /* 垫片自己写在 polyfills.js 里，不让 Babel 塞 core-js */
    exclude: ['transform-typeof-symbol']  /* 这条会改 typeof 行为，容易踩坑 */
  }]]
};

/* ---------------- 收集源文件 ---------------- */
function collect() {
  const list = [];
  for (const dir of OWN_DIRS) {
    const abs = path.join(ROOT, 'js', dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs).sort()) {
      if (f.endsWith('.js')) list.push(`js/${dir}/${f}`);
    }
  }
  for (const rel of [...OWN_FILES, ...VENDOR]) {
    if (fs.existsSync(path.join(ROOT, rel))) list.push(rel);
  }
  return list;
}

const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const relDest = (rel) => path.join(DEST, rel.replace(/^js\//, ''));

/* ---------------- 主流程 ---------------- */
const files = collect();
let written = 0, skipped = 0, bytesIn = 0, bytesOut = 0, stale = 0;
const failures = [];

if (!CHECK) fs.mkdirSync(DEST, { recursive: true });

for (const rel of files) {
  const src = path.join(ROOT, rel);
  const dst = relDest(rel);
  let code;
  try {
    code = fs.readFileSync(src, 'utf8');
  } catch (e) {
    failures.push(`${rel}: 读取失败 ${e.message}`);
    continue;
  }

  /* 增量：源文件哈希与上次记录一致就跳过。
     记录写在文件头一行注释里 —— 不额外维护清单，删了 js/legacy 也能自愈。 */
  const stamp = `/* ng-es5 ${hash(code)} */\n`;
  const exists = fs.existsSync(dst);
  if (exists && !FORCE) {
    const old = fs.readFileSync(dst, 'utf8');
    if (old.startsWith(stamp)) {
      skipped++; bytesIn += code.length;
      continue;
    }
  }

  if (CHECK) {
    stale++;
    console.log(`  ✗ 过期：${rel}`);
    continue;
  }

  let out;
  try {
    out = babel.transformSync(code, { ...BABEL_OPTS, filename: src }).code;
  } catch (e) {
    /* 单个文件转换失败不中断整条产线：记下来，最后一起报 */
    failures.push(`${rel}: ${e.message.split('\n')[0]}`);
    continue;
  }

  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, stamp + out + '\n', 'utf8');
  written++; bytesIn += code.length; bytesOut += (stamp + out).length;
}

/* ---------------- 补丁包：regenerator + 手写垫片 ----------------
   Babel 把 async/await 变成 generator，generator 的运行时由
   regenerator-runtime 提供；剩下那些 API（padStart / closest / NodeList.forEach…）
   由 js/boot/polyfills.js 补。两者合一份、只发一次请求。 */
if (!CHECK) {
  const regenPath = (() => {
    try { return require.resolve('regenerator-runtime/runtime.js'); } catch { return null; }
  })();
  const shimPath = path.join(ROOT, 'js', 'boot', 'polyfills.js');

  if (!regenPath) {
    failures.push('regenerator-runtime: 未安装（npm i -D regenerator-runtime）');
  } else if (!fs.existsSync(shimPath)) {
    failures.push('js/boot/polyfills.js: 找不到手写垫片');
  } else {
    const regen = fs.readFileSync(regenPath, 'utf8');
    const shim = fs.readFileSync(shimPath, 'utf8');
    const bundle = `/* ng-es5 polyfills ${hash(regen + shim)} */\n${regen}\n${shim}`;
    const dst = path.join(DEST, 'polyfills.js');
    const old = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : '';
    if (FORCE || old !== bundle) {
      fs.mkdirSync(DEST, { recursive: true });
      fs.writeFileSync(dst, bundle, 'utf8');
      written++;
      bytesOut += bundle.length;
    } else {
      skipped++;
    }
  }
}

/* ---------------- 收尾 ---------------- */
const kb = (n) => `${(n / 1024).toFixed(0)}KB`;

if (CHECK) {
  if (stale === 0 && failures.length === 0) {
    console.log(`✓ js/legacy 与源码一致（${files.length} 个文件）`);
    process.exit(0);
  }
  console.log(`\n✗ js/legacy 落后 ${stale} 个文件，重新构建：node tools/build-legacy.mjs`);
  process.exit(1);
}

if (failures.length) {
  console.error(`\n✗ 旧内核构建有 ${failures.length} 处失败：`);
  for (const f of failures) console.error(`   · ${f}`);
  console.error('\n  js/legacy 处于半新半旧状态，旧内核会出问题。');
  console.error('  修好后重跑：node tools/build-legacy.mjs --force\n');
  process.exit(1);
}

console.log(`✓ 旧内核构建：写 ${written} 个 / 跳过 ${skipped} 个，源码 ${kb(bytesIn)} → 产物 ${kb(bytesOut)}`);
console.log(`  产物目录：js/legacy/（${files.length + 1} 个文件）`);
console.log('  现代内核不会下载这里面的任何文件。');
