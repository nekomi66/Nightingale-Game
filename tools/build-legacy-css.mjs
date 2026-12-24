#!/usr/bin/env node
/* =========================================================
   《夜莺》· 旧内核 CSS 兜底层
   ---------------------------------------------------------
   JS 有 Babel，CSS 没有。老内核遇到不认识的**选择器**时，
   不是「跳过这一句」，而是**整条规则作废**：

     :where(.a, .b) .c { color: var(--gold) }   ← Chrome 49 直接扔掉整条

   这一条足以让整个界面散架。所以这里把三类语法机械降级：

     :where(A, B)        →  A, B                （选择器整体展开成逗号列表）
     inset: t r b l      →  top/right/bottom/left
     clamp()/min()/max() →  取中间值 / 最小值 / 最大值
     dvh / svh / dvw     →  vh / vw

   ★ 只做机械替换，不改任何设计值：颜色、间距、缓动、层级一字未动。
   ★ 产出 css/legacy-fallback.css，由 js/boot/loader.js 在旧内核路线注入；
     现代内核不请求这个文件（省一次往返 + 22KB）。

   用法
     node tools/build-legacy-css.mjs          重新生成
     node tools/build-legacy-css.mjs --check  只检查是否落后于源码

   依赖
     npm i -D postcss
   ========================================================= */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');

/* 参与降级的样式表。index.html 里内联的那段关键样式（:root 令牌 / 复位 /
   光影层 / 加载页）不在这里 —— 它已经用 @supports not (inset:0) 在
   index.html 里手写了一份兜底，不用再生成一遍。 */
const FILES = [
  'css/01-title.css', 'css/02-archive.css', 'css/03-motion.css', 'css/04-reading.css',
  'css/05-settings.css', 'css/06-anim-take.css', 'css/07-living.css', 'css/08-lantern.css',
  'css/09-atelier.css', 'css/title.css', 'css/v10-theme.css', 'css/atmos.css', 'css/bg-scenes.css',
  'css/fonts.css', 'css/glass.css', 'css/webgl.css',
  'css/splash.css', 'css/splash-rain.css',
  'css/choices.css', 'css/panels.css', 'css/immersive.css', 'css/ux.css',
  'css/saves.css', 'css/perf.css', 'css/i18n.css', 'css/onboard.css'
];

/* ---------------- 依赖 ---------------- */
let postcss;
try {
  postcss = require('postcss');
} catch {
  console.error('\n✗ 缺少构建依赖：postcss');
  console.error(`  在当前目录（${ROOT}）执行一次即可：\n`);
  console.error('    npm i');
  console.error('\n  （package.json 里已经列好；只想单独装这一个就：npm i -D postcss）\n');
  process.exit(1);
}

/* ---------------- 小工具 ---------------- */

/* 按「顶层逗号」切参数：clamp(1px, calc(2px + 1vw), 3px) 不能被切碎 */
function splitTop(s) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/* clamp(a,b,c) → b ；min(a,b) → a ；max(a,b) → b
   嵌套的（clamp 里套 calc、min 里套 max）由内向外逐层剥，
   guard 防手滑写出死循环。 */
function fallbackValue(v) {
  let out = v, guard = 0;
  while (/clamp\(|min\(|max\(/.test(out) && guard++ < 8) {
    const next = out.replace(/(clamp|min|max)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, (m, fn, args) => {
      const parts = splitTop(args);
      if (fn === 'clamp') return parts.length >= 2 ? parts[1] : parts[0];
      if (fn === 'min') return parts[0];
      return parts[parts.length - 1];
    });
    if (next === out) break;   /* 这一轮没变化，收手 */
    out = next;
  }
  return out;
}

/* :where(a, b) → a, b
   老内核不认识 :where 时整条规则作废，所以必须把选择器本体展开。
   多个 :where 同时出现时递归展开（每个 :where 都会让分支数相乘）。 */
function expandWhere(sel) {
  const i = sel.indexOf(':where(');
  if (i < 0) return sel;

  let depth = 0, j = i + 6;
  for (; j < sel.length; j++) {
    if (sel[j] === '(') depth++;
    else if (sel[j] === ')') { depth--; if (depth === 0) break; }
  }
  const inner = sel.slice(i + 7, j);
  const before = sel.slice(0, i);
  const after = sel.slice(j + 1);
  const parts = splitTop(inner);
  if (!parts.length) return sel;

  return parts.map((p) => expandWhere(before + p + after)).join(', ');
}

/* ---------------- 主流程 ---------------- */
const out = [];
let nRule = 0, nDecl = 0, nFiles = 0;
const pool = [];   /* 拼成哈希，用于 --check */

/* @media / @supports 的包裹必须保留。
   上一版把所有规则拍平到顶层输出，于是
     @media (prefers-reduced-motion:reduce){ ... #splash{display:none} }
   变成了无条件规则 —— 旧内核上开屏被永久藏起来（A 版、B 版都一样），
   而 @media (max-width:380px) 这类响应式也被摊成了「所有宽度都生效」。 */
const mediaBuckets = new Map();   /* key → { open, lines } */
function bucketFor(rule) {
  const chain = [];
  let p = rule.parent;
  while (p) {
    if (p.type === 'atrule' && /^(media|supports)$/i.test(p.name)) {
      chain.unshift('@' + p.name + ' ' + p.params);
    }
    p = p.parent;
  }
  return chain;
}

for (const rel of FILES) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) continue;
  nFiles++;
  const css = fs.readFileSync(file, 'utf8');
  pool.push(css);
  const root = postcss.parse(css, { from: file });

  root.walkRules((rule) => {
    /* @keyframes 里的 0% / 100% 不是选择器，展开没意义还可能出错 */
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes/i.test(rule.parent.name)) return;

    const sel = rule.selector;
    const newSel = expandWhere(sel);
    let changed = newSel !== sel;
    const decls = [];

    rule.walkDecls((d) => {
      const v = d.value;

      /* inset 家族 → 四边。三步缩写语法：1 值 / 2 值 / 3 值 / 4 值 */
      if (d.prop === 'inset' || d.prop === 'inset-inline' || d.prop === 'inset-block') {
        const parts = v.split(/\s+/).filter(Boolean);
        if (d.prop === 'inset') {
          const [t, r = t, b = t, l = r] = parts;
          decls.push(`top:${t}`, `right:${r}`, `bottom:${b}`, `left:${l}`);
        } else {
          /* inset-inline / inset-block 是「起始-结束」两值，降成 left/right 或 top/bottom */
          const [s, e = s] = parts;
          if (d.prop === 'inset-inline') decls.push(`left:${s}`, `right:${e}`);
          else decls.push(`top:${s}`, `bottom:${e}`);
        }
        changed = true; nDecl++;
        return;
      }

      /* 视口单位：dvh/svh 在 Chrome 49 是「未知单位」→ 整条声明丢弃。
         先给 vh 版本兜住，再保留原值（现代内核读到的是后者）。
         ★ 这里不能用 \b 打头：100svh 里 "0" 和 "s" 之间没有词边界，
           \bsvh 匹配不到，整条规则会被静默漏掉。 */
      if (/[ds](?:vh|vw|vi|vb)\b/.test(v)) {
        const fb = v.replace(/([ds])(vh|vw)\b/g, '$2');
        if (fb !== v) { decls.push(`${d.prop}:${fb}`); changed = true; nDecl++; }
        decls.push(`${d.prop}:${v}`);
        return;
      }

      /* 数学函数：先给一个可解析的定值，再保留原值 */
      if (/clamp\(|min\(|max\(/.test(v)) {
        const fb = fallbackValue(v);
        if (fb !== v) { decls.push(`${d.prop}:${fb}`); changed = true; nDecl++; }
        decls.push(`${d.prop}:${v}`);
        return;
      }

      decls.push(`${d.prop}:${v}`);
    });

    /* 变量规则也要带上：字体 / 磨砂玻璃 / 氛围都是靠 html[data-*] 覆盖
       --font-family 这类自定义属性生效的。它们没有「需要降级的写法」，
       按 changed 过滤会整条丢掉 —— 老内核上就会出现「设置里能选字体，
       但正文永远是系统宋体」。这里只捞带 data-* 且声明变量的规则。 */
    const dataVarRule = /\[data-/.test(newSel) && decls.some((s) => s.trim().startsWith('--'));
    if ((changed || dataVarRule) && decls.length) {
      const text = `  ${newSel} {\n${decls.map((s) => `    ${s};`).join('\n')}\n  }`;
      const chain = bucketFor(rule);
      if (!chain.length) {
        out.push(text);
      } else {
        const key = chain.join('\n');
        let b = mediaBuckets.get(key);
        if (!b) { b = { open: chain, lines: [] }; mediaBuckets.set(key, b); }
        b.lines.push(text);
      }
      nRule++;
    }
  });
}

const header = `/* =========================================================
   夜莺 · 旧内核 CSS 兜底层（legacy-fallback.css）
   ---------------------------------------------------------
   ★ 这个文件是自动生成的，不要手改。
     源码 → 生成器：node tools/build-legacy-css.mjs

   什么时候会被加载
     只有 js/boot/loader.js 的能力探测判定为「老内核」时，
     它才会把 <link> 插进 <head>。现代内核完全不会请求它。

   做了哪三件事（都是机械降级，不改任何设计值）
     · :where(A, B) → A, B              老内核不认识 :where，整条规则会被丢掉
     · inset: t r b l → top/right/bottom/left
     · clamp()/min()/max() → 取中间值；dvh/svh → vh

   源文件（${nFiles} 个）：${FILES.join('、')}
   ========================================================= */
`;

/* media 组接在顶层规则之后：同一组内的顺序与源码一致 */
for (const b of mediaBuckets.values()) {
  const pad = '  ';
  let inner = b.open.map((s, i) => pad.repeat(i + 1) + s + ' {').join('\n');
  const lines = b.lines.map((t) => t.split('\n').map((l) => (l ? pad.repeat(b.open.length) + l : l)).join('\n'));
  out.push(inner + '\n' + lines.join('\n\n') + '\n' + b.open.map((_, i) => pad.repeat(b.open.length - i) + '}').join('\n'));
}

const body = header + out.join('\n\n') + '\n';
const dst = path.join(ROOT, 'css', 'legacy-fallback.css');

if (CHECK) {
  const old = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : '';
  /* 只比正文：头部注释里带统计数字，不算「源码变了」 */
  const strip = (s) => s.slice(s.indexOf('*/\n') + 3);
  if (strip(old) === strip(body)) {
    console.log(`✓ css/legacy-fallback.css 与样式源码一致（${nFiles} 个文件）`);
    process.exit(0);
  }
  console.log('✗ css/legacy-fallback.css 落后于样式源码，重新生成：node tools/build-legacy-css.mjs');
  process.exit(1);
}

fs.writeFileSync(dst, body, 'utf8');
console.log(`✓ 旧内核 CSS：${nRule} 条规则 / ${nDecl} 处降级 → css/legacy-fallback.css（${(Buffer.byteLength(body) / 1024).toFixed(0)}KB）`);
console.log(`  源码 ${nFiles} 个样式表，指纹 ${crypto.createHash('sha1').update(pool.join('')).digest('hex').slice(0, 8)}`);
