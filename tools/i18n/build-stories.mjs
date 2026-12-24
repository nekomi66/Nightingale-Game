#!/usr/bin/env node
/* =========================================================
   《夜莺》· 故事英文覆盖层生成器
   tools/i18n/build-stories.mjs
   ---------------------------------------------------------
   输入：
     i18n/zh.json                提取出来的中文原文（路径 + 原文，顺序即索引）
     i18n/en/<story>.partN.js    人工译文（按同一顺序排好的数组，可切多片）
   输出：
     js/i18n/en-US.stories.js    NGI18N 读的覆盖层

   约定：
     · 译文数组的长度必须与中文条数一致 —— 少一条就报错，不生成半套
     · meta.titleChars 特殊处理：中文是逐字拆的，英文整词一个元素
     · 只写「有差异」的路径；数字 / 布尔 / 结构原样保留在中文原件里
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
/* zh.json 允许末尾逗号（手工维护时最容易留下的写法）。
   先按标准 JSON 读，失败再削掉 ",}" / ",]" 里的逗号重试 —— 不引入依赖。 */
function parseLoose(text){
  try { return JSON.parse(text); }
  catch (e){
    return JSON.parse(text.replace(/,(\s*[}\]])/g, '$1'));
  }
}
const ZH   = parseLoose(fs.readFileSync(path.join(ROOT, 'tools/i18n/zh.json'), 'utf8'));
const EN_DIR = path.join(ROOT, 'tools/i18n/en');

/* 故事文件 → 译文分片（按顺序拼） */
function partsFor(story){
  const base = path.basename(story, '.js');
  const files = fs.readdirSync(EN_DIR)
    .filter(f => f.startsWith(base + '.part') && f.endsWith('.js'))
    .sort((a, b) => {
      const na = Number((a.match(/part(\d+)/) || [])[1] || 0);
      const nb = Number((b.match(/part(\d+)/) || [])[1] || 0);
      return na - nb;
    });
  let out = [];
  for (const f of files){
    const mod = require(path.join(EN_DIR, f));
    out = out.concat(mod);
  }
  return out;
}

/* 每个故事在浏览器里的注册键（去掉 ./，自动适配新增故事） */
function storyKey(story){
  return String(story || '').replace(/^\.\//, '');
}

const packs = {};
const report = [];

for (const story of Object.keys(ZH)){
  const zh = ZH[story];
  const en = partsFor(story);
  if (!en.length){
    report.push(`  · ${story}: 未翻译（中文原样）`);
    continue;
  }
  if (en.length !== zh.length){
    console.error(`✗ ${story}: 译文 ${en.length} 条 ≠ 原文 ${zh.length} 条 —— 不生成`);
    process.exitCode = 1;
    continue;
  }

  const paths = [];
  let titleCharsDone = false;

  for (let i = 0; i < zh.length; i++){
    const [p, src] = zh[i];
    const dst = en[i];
    if (typeof dst !== 'string') continue;
    if (dst === '' ) continue;              // 空串 = 明确「不译」（如标题字的第二个字）

    /* 标题字：整词替换，别把 Nightingale 拆成字母 */
    if (p[0] === 'meta' && p[1] === 'titleChars'){
      if (!titleCharsDone){
        paths.push([['meta', 'titleChars'], [dst]]);
        titleCharsDone = true;
      }
      continue;
    }

    /* 没改动的条目不必写进覆盖层（省体积，也便于 diff） */
    if (dst === src) continue;
    paths.push([p, dst]);
  }

  /* 开屏的拉丁副标题：英文版换成一句自己的副题，避免与标题重复 */
  const key = storyKey(story);
  if (key === 'nightingale.config.js'){
    paths.push([['meta', 'subtitleEn'], 'A  N O C T U R N E']);
  }

  packs[key] = { paths: paths };
  report.push(`  · ${story}: ${paths.length} 条覆盖 / 原文 ${zh.length} 条`);
}

const out = `/* =========================================================
   夜莺 · 英文故事覆盖层  js/i18n/en-US.stories.js
   ---------------------------------------------------------
   ★ 由 tools/i18n/build-stories.mjs 从 i18n/en/*.partN.js 生成，不要手改。
     改译文 → 改 i18n/en/ 下的分片 → 重新跑生成器。

   结构：
     window.NG_LOCALE_STORIES['en-US'][故事路径] = {
       paths: [ [[字段路径...], '英文'], ... ]
     }
   引擎读到故事后，i18n.js 深拷贝一份中文原件、按这些路径覆盖，
   得到当前语言的版本 —— 中文原件永远留着，切回中文不必重新加载。

   覆盖范围：
     meta（书名 / 副标题 / 提示 / 标题字）
     nights[].name / .desc / .nodes[].text[] / .choices[].text / .hotspots[]
     memories[]（结局名 / 尾声） / achievements[] / clues{}
     themes[].name（只翻显示名，配色不动）
   ========================================================= */
(function () {
  'use strict';
  window.NG_LOCALE_STORIES = window.NG_LOCALE_STORIES || {};
  window.NG_LOCALE_STORIES['en-US'] = Object.assign(
    window.NG_LOCALE_STORIES['en-US'] || {},
    ${JSON.stringify(packs, null, 0).replace(/\},\{"paths"/g, '},\n    {"paths"')}
  );
})();
`;

fs.writeFileSync(path.join(ROOT, 'js/i18n/en-US.stories.js'), out);

/* ---------- 故事名对照表 ----------
   scan.py 生成 stories.list.js 时要用它写 nameEn：
   清单里带上英文书名，切语言时就不必再靠词典猜（词典漏一条，
   存档牌位和故事选择卡就会露出中文）。 */
const names = {};
for (const key of Object.keys(packs)){
  const hit = packs[key].paths.find(p =>
    Array.isArray(p[0]) && p[0].length === 2 && p[0][0] === 'meta' && p[0][1] === 'title');
  if (hit && typeof hit[1] === 'string' && hit[1]) names[key.replace(/^\.\//, '')] = hit[1];
}
fs.writeFileSync(
  path.join(ROOT, 'js/i18n/stories.en.json'),
  JSON.stringify(names, null, 2) + '\n'
);

console.log(report.join('\n'));
console.log(`\n✓ 已写入 js/i18n/en-US.stories.js（${Object.keys(packs).length} 个故事）`);
console.log(`✓ 已写入 js/i18n/stories.en.json（${Object.keys(names).length} 个书名）`);
