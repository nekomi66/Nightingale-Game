#!/usr/bin/env node
/* =========================================================
   《夜莺》· 中文原文提取器
   tools/i18n/extract-zh.mjs
   ---------------------------------------------------------
   作用：
     从故事文件里按「固定顺序」抽出所有需要翻译的文本，
     写进 tools/i18n/zh.json —— 译文分片就按这个顺序逐条对应。

   用法：
     node tools/i18n/extract-zh.mjs                 # 扫全部分故事
     node tools/i18n/extract-zh.mjs memory/story7.js # 只更新某一篇（追加/覆盖）

   顺序（与译文分片一一对应，不能改）：
     meta.title / tagline / subtitle / hint
     meta.titleChars[i]
     themes[id].name
     clues[key].name / desc
     memories[i].name / symbol / epilogue
     achievements[i].name / desc / symbol / series / hint
     nights[i].name / desc
     nights[i].hotspots[node][j].text
     nights[i].nodes[node].text[j]（对象段落到 .content）
     nights[i].nodes[node].choices[j].text

   注意：
     · 只收非空字符串；数字、布尔、配色、节点 id 一律不进表
     · 已有故事的条目会被整段替换（顺序重排），所以**改完务必重跑生成器**
     · 译文分片长度必须与这里抽出的条数一致，否则 build-stories.mjs 拒绝生成
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const ZH_PATH = path.join(ROOT, 'tools/i18n/zh.json');

function loadStory(file){
  const abs = path.join(ROOT, file);
  const code = fs.readFileSync(abs, 'utf8');
  const win = {};
  vm.runInNewContext(code, { window: win, console }, { filename: file });
  if (win.NIGHTINGALE_CONFIG) return win.NIGHTINGALE_CONFIG;
  const reg = win.NIGHTINGALE_STORIES || {};
  const key = './' + file.replace(/^\.\//, '');
  const hit = reg[key] || reg[file] || Object.values(reg)[0];
  if (!hit) throw new Error('没有找到故事对象：' + file + '（检查第一行注册 key）');
  return hit;
}

/* 只收「含中文」的字符串：纯标点（'……'）、纯数字、纯英文不翻译，
   旧表就是这么定的（4677 条无一条例外）。 */
const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;

function collect(cfg){
  const out = [];
  const push = (p, v) => { if (typeof v === 'string' && CJK.test(v)) out.push([p, v]); };

  const meta = cfg.meta || {};
  push(['meta', 'title'], meta.title);
  push(['meta', 'tagline'], meta.tagline);
  push(['meta', 'subtitle'], meta.subtitle);
  push(['meta', 'hint'], meta.hint);
  (meta.titleChars || []).forEach((c, i) => push(['meta', 'titleChars', i], c));

  const themes = cfg.themes || {};
  Object.keys(themes).forEach(id => push(['themes', id, 'name'], (themes[id] || {}).name));

  const clues = cfg.clues || {};
  Object.keys(clues).forEach(k => {
    push(['clues', k, 'name'], (clues[k] || {}).name);
    push(['clues', k, 'desc'], (clues[k] || {}).desc);
  });

  (cfg.memories || []).forEach((m, i) => {
    push(['memories', i, 'name'], m.name);
    push(['memories', i, 'symbol'], m.symbol);
    push(['memories', i, 'epilogue'], m.epilogue);
  });

  (cfg.achievements || []).forEach((a, i) => {
    push(['achievements', i, 'name'], a.name);
    push(['achievements', i, 'desc'], a.desc);
    push(['achievements', i, 'symbol'], a.symbol);
    push(['achievements', i, 'series'], a.series);
    if (a.hint) push(['achievements', i, 'hint'], a.hint);
  });

  (cfg.nights || []).forEach((n, ni) => {
    push(['nights', ni, 'name'], n.name);
    push(['nights', ni, 'desc'], n.desc);

    const hs = n.hotspots || {};
    Object.keys(hs).forEach(nodeId => {
      (hs[nodeId] || []).forEach((h, hi) =>
        push(['nights', ni, 'hotspots', nodeId, hi, 'text'], h && h.text));
    });

    const nodes = n.nodes || {};
    Object.keys(nodes).forEach(nodeId => {
      const nd = nodes[nodeId] || {};
      (nd.text || []).forEach((seg, si) => {
        if (typeof seg === 'string') push(['nights', ni, 'nodes', nodeId, 'text', si], seg);
        else if (seg && typeof seg.content === 'string')
          push(['nights', ni, 'nodes', nodeId, 'text', si, 'content'], seg.content);
      });
      (nd.choices || []).forEach((c, ci) =>
        push(['nights', ni, 'nodes', nodeId, 'choices', ci, 'text'], c && c.text));
    });
  });

  return out;
}

function parseLoose(text){
  try { return JSON.parse(text); }
  catch (e){ return JSON.parse(text.replace(/,(\s*[}\]])/g, '$1')); }
}

/* 默认扫描：主故事 + memory/story*.js + archive/stoy*.js */
function defaultFiles(){
  const out = ['nightingale.config.js'];
  for (const [dir, prefix] of [['memory', 'story'], ['archive', 'stoy']]){
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    fs.readdirSync(abs)
      .filter(f => new RegExp('^' + prefix + '\\d+\\.js$').test(f))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
      .forEach(f => out.push(dir + '/' + f));
  }
  return out;
}

const args = process.argv.slice(2).map(s => s.replace(/^\.\//, ''));
const files = args.length ? args : defaultFiles();

const zh = fs.existsSync(ZH_PATH) ? parseLoose(fs.readFileSync(ZH_PATH, 'utf8')) : {};

for (const file of files){
  const cfg = loadStory(file);
  const items = collect(cfg);
  const old = zh[file];
  zh[file] = items;
  const delta = old ? (items.length - old.length) : items.length;
  console.log(`  · ${file}: ${items.length} 条${old ? `（原 ${old.length} 条，${delta >= 0 ? '+' : ''}${delta}）` : '（新增）'}`);
}

fs.writeFileSync(ZH_PATH, JSON.stringify(zh, null, 1) + '\n');
console.log(`\n✓ 已写入 tools/i18n/zh.json（${Object.keys(zh).length} 个故事，` +
  `${Object.values(zh).reduce((n, a) => n + a.length, 0)} 条）`);
