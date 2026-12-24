/* =========================================================
   把仓库根目录的游戏文件复制到 desktop/app/，供 electron-builder 打包。
   只带运行时需要的东西：构建工具、文档、交接资料、更新日志都不进安装包。
   ========================================================= */
import { cpSync, rmSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const OUT = join(HERE, 'app');

const ENTRIES = [
  'index.html',
  'nightingale.config.js',
  'stories.list.js',
  'debug.js',
  'manifest.webmanifest',
  'appConfig.xlt',
  'appIcon.png',
  'appIcon1.png',
  'css',
  'js',
  'fonts',
  'icons',
  'music',
  'memory',
  'archive'
];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

let n = 0;
for (const name of ENTRIES) {
  const src = join(REPO, name);
  if (!existsSync(src)) { console.warn('  跳过（不存在）：' + name); continue; }
  cpSync(src, join(OUT, name), {
    recursive: true,
    filter: (p) => !/(^|[\\/])(\.DS_Store|Thumbs\.db)$/.test(p) && !/\.bak$/.test(p)
  });
  n++;
}

/* 安装包图标：用 1024×1024 的正方形版本 */
mkdirSync(join(HERE, 'build'), { recursive: true });
copyFileSync(join(REPO, 'appIcon1.png'), join(HERE, 'build', 'icon.png'));

console.log(`✓ 已复制 ${n} 项游戏文件 → desktop/app/`);
