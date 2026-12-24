/* =========================================================
   《夜莺》· 故事与记忆清单（v1.9）
   stories.list.js
   ---------------------------------------------------------
   本文件由 `python3 tools/scan.py` 自动生成，也可以手写。
   引擎加载顺序：本清单 → 逐条加载 → 序号续探（兜底）→ 诊断中心
   · 增删文件后请重新运行 scan.py（APK 打包前必须跑）
   · strict:false（默认）= 清单之后仍会续探「未覆盖的序号」，
     所以新增 memory/story6.js 即使忘了跑 scan.py 也能出牌
   · nameEn 来自 js/i18n/stories.en.json（tools/i18n 生成）；
     切英文时牌位与选择卡优先用它，空串则退回词典翻译
   · nightingale.config.js（主故事）不在本清单里：它恒为第一项
   ========================================================= */
window.NIGHTINGALE_LIST = {
  version: '1.9',
  generatedAt: '2026-12-07T17:49:08+00:00',
  generator: 'tools/scan.py',
  strict: false,
  groups: {
    memory: {
      prefix: 'story',
      files: [
        { name: '抑郁生活的一天', nameEn: 'A Day of Depression', file: 'story1.js', path: './memory/story1.js', order: 1, theme: 'dawn', bgm: '1' },
        { name: '上学的一天', nameEn: 'A Day at School', file: 'story2.js', path: './memory/story2.js', order: 2, theme: 'rain', bgm: '2' },
        { name: '末班车', nameEn: 'The Last Bus', file: 'story3.js', path: './memory/story3.js', order: 3, theme: 'platform', bgm: '3' },
        { name: '被遗忘的世界', nameEn: 'The Forgotten World', file: 'story4.js', path: './memory/story4.js', order: 4, theme: 'ash', bgm: '4' },
        { name: '少了一样', nameEn: 'Something Missing', file: 'story5.js', path: './memory/story5.js', order: 5, theme: 'indigo', bgm: '5' },
        { name: '月夜归人', nameEn: 'The One Who Returns by Moonlight', file: 'story6.js', path: './memory/story6.js', order: 6, theme: 'moon', bgm: '6' },
        { name: '潮汐来信', nameEn: 'Letters of the Tide', file: 'story7.js', path: './memory/story7.js', order: 7, theme: 'tide', bgm: '7' },
        { name: '旧电台', nameEn: 'The Old Radio', file: 'story8.js', path: './memory/story8.js', order: 8, theme: 'shortwave', bgm: '8' },
        { name: '冬夜温室', nameEn: 'The Winter Greenhouse', file: 'story9.js', path: './memory/story9.js', order: 9, theme: 'glasshouse', bgm: '9' },
        { name: '无名车站', nameEn: 'The Nameless Station', file: 'story10.js', path: './memory/story10.js', order: 10, theme: 'mistrail', bgm: '10' },
        { name: '夜航渡轮', nameEn: 'The Night Ferry', file: 'story11.js', path: './memory/story11.js', order: 11, theme: 'ferry', bgm: '11' }
      ]
    },
    archive: {
      prefix: 'stoy',
      files: [
        { name: '睡眠药店', nameEn: 'The Sleep Pharmacy', file: 'stoy1.js', path: './archive/stoy1.js', order: 1, theme: 'vial', bgm: 'stoy1' },
        { name: '暗夜行', nameEn: 'Nightflight', file: 'stoy2.js', path: './archive/stoy2.js', order: 2, theme: 'night', bgm: 'stoy2' },
        { name: '杯底', nameEn: 'The Bottom of the Cup', file: 'stoy3.js', path: './archive/stoy3.js', order: 3, theme: 'porcelain', bgm: 'stoy3' },
        { name: '蓝灯匣', nameEn: 'The Blue Lantern Box', file: 'stoy4.js', path: './archive/stoy4.js', order: 4, theme: 'zen_abyss', bgm: 'stoy4' },
        { name: '余音', nameEn: 'Residual', file: 'stoy5.js', path: './archive/stoy5.js', order: 5, theme: 'residual', bgm: 'stoy5' },
        { name: '缺氧', nameEn: 'Hypoxia', file: 'stoy6.js', path: './archive/stoy6.js', order: 6, theme: 'vacuum', bgm: 'stoy6' },
        { name: '折纸信笺', nameEn: 'Paper-Folded Letters', file: 'stoy7.js', path: './archive/stoy7.js', order: 7, theme: 'bookshop', bgm: 'stoy7' },
        { name: '失眠钟表行', nameEn: 'The Insomniac Clockmaker', file: 'stoy8.js', path: './archive/stoy8.js', order: 8, theme: 'brass', bgm: 'stoy8' },
        { name: '雨天洗衣店', nameEn: 'The Rainy Laundromat', file: 'stoy9.js', path: './archive/stoy9.js', order: 9, theme: 'laundromat', bgm: 'stoy9' }
      ]
    }
  }
};
