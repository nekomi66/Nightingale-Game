/* =========================================================
   《夜莺》模块清单 · ng.manifest.js
   ---------------------------------------------------------
   ★ 只改这一个文件，就能调整「谁先加载、谁晚点加载」。
     加载顺序 = 数组顺序（同一组内严格串行）。

   分组说明
     vendor  第三方库 + 根目录那几个全局脚本（必须最先：motion.js 读
             window.gsap / tsParticles，引擎读 window.NGMotion）
     data    配置 / 清单 / 故事 / 音效配置 —— 并行拉取，互不依赖
     engine  引擎核心（15 个模块里的 01–09 + 04 + 14，按源码原始顺序）
     entry   唯一入口：调 boot()
     ui      面板层（成就·存档 / 设置 / 诊断 / 夜地图·面板核心）
             —— 不进启动关键路径：boot 跑起来之后才开始加载，
                加载完之前 #app 不接收点击（见 index.html 里的 html.ng-ui-pending）

   懒加载（只有真用到时才读，读之前会先等它）
     lazy['saves-wheel']  Swiper + js/saves.js（存档轮盘）
     lazy['debug']        debug.js（调试追踪，?debug=1 时才装）
   ========================================================= */
window.NG_MANIFEST = {
  version: '3.7.0',
  groups: {
    vendor: [
          "./js/vendor/gsap.min.js",
          "./js/vendor/CustomEase.min.js",
          "./js/vendor/SplitText.min.js",
          "./js/vendor/DrawSVGPlugin.min.js",
          "./js/vendor/tsparticles.bundle.min.js",
          "./js/vendor/typeit.umd.js",
          "./js/icons.js",
          "./js/splash.js",
          "./js/splash-rain.js",
          "./js/motion.js",
          "./js/vendor/anime.min.js",
          "./js/vendor/lenis.min.js",
          "./js/vendor/auto-animate.min.js",
          "./js/sfx-presets.js",
          "./js/sfx-piano.js",
          "./js/sfx.js",
          "./js/sfx-ambient.js",
          "./js/savecode.js",
          "./js/cloud.js",
          "./debug.js"
    ],

    data: [
          "./nightingale.config.js",
          "./music/storymusic_main.js",
          "./music/storymusic1.js",
          "./music/storymusic2.js",
          "./music/storymusic3.js",
          "./music/storymusic4.js",
          "./music/storymusic5.js",
          "./music/storymusic6.js",
          "./music/storymusic7.js",
          "./music/storymusic8.js",
          "./music/storymusic9.js",
          "./music/storymusic10.js",
          "./music/storymusic11.js",
          "./music/storymusic_stoy1.js",
          "./music/storymusic_stoy2.js",
          "./music/storymusic_stoy3.js",
          "./music/storymusic_stoy4.js",
          "./music/storymusic_stoy5.js",
          "./music/storymusic_stoy6.js",
          "./music/storymusic_stoy7.js",
          "./music/storymusic_stoy8.js",
          "./music/storymusic_stoy9.js",
          "./stories.list.js",
          "./memory/story1.js",
          "./memory/story2.js",
          "./memory/story3.js",
          "./memory/story4.js",
          "./memory/story5.js",
          "./memory/story6.js",
          "./memory/story7.js",
          "./memory/story8.js",
          "./memory/story9.js",
          "./memory/story10.js",
          "./memory/story11.js",
          "./archive/stoy1.js",
          "./archive/stoy2.js",
          "./archive/stoy3.js",
          "./archive/stoy4.js",
          "./archive/stoy5.js",
          "./archive/stoy6.js",
          "./archive/stoy7.js",
          "./archive/stoy8.js",
          "./archive/stoy9.js"
    ],

    engine: [
          "./js/core/01-foundation.js",
          "./js/core/02-save-theme.js",
          "./js/core/05-bg-scenes.js",
          "./js/core/06-atmos.js",
          "./js/core/07-fonts.js",
          "./js/core/08-glass.js",
          "./js/core/09-liquid.js",
          "./js/core/10-render.js",
          "./js/core/11-webgl.js",
          "./js/core/12-mood.js",
          "./js/core/13-pace.js",
          "./js/core/03-fx-boot.js",
          "./js/text/05-typing.js",
          "./js/text/06-typeit.js",
          "./js/view/07-render-title.js",
          "./js/view/08-report-game.js",
          "./js/view/09-auto-clues.js",
          "./js/core/04-clock-stats.js",
          "./js/app/14-events.js",
          "./js/app/16-mood-actions.js",
          "./js/app/17-worlds.js",
          "./js/app/17-llm.js",
          "./js/app/18-echo.js",
          "./js/app/19-note.js",
          "./js/app/20-quotes.js",
          "./js/app/21-living.js",
          "./js/app/22-lantern.js",
          "./js/app/23-atelier.js",
          "./js/onboard.js"
    ],

    entry: ['./js/app/15-starfield-entry.js'],

    /* 面板层：顺序不能乱 —— 37-keys 里的 PANEL_BUILDERS 直接引用前面各页的
       builder 函数，必须排在它们之后。
       14-perf-center 排在 12 之前：12 的 PANEL_BUILDERS 里要引用 perfCenterHTML，
       而它是个函数声明 —— 脚本先执行、后引用，才不会在注册表里留下 undefined。 */
    ui: [
          "./js/panels/10-achievements-saves.js",
          "./js/panels/11-settings.js",
          "./js/panels/13-diag.js",
          "./js/panels/14-perf-center.js",
          "./js/panels/15-gallery.js",
          "./js/panels/16-letter.js",
          "./js/panels/12-map-panel-keys.js",
          "./js/perf.js"
    ]
  },

  lazy: {
    'saves-wheel': ['./js/vendor/swiper-bundle.min.js', './js/saves.js'],
    'debug': ['./debug.js']
  },

  lazyCss: {
    'saves-wheel': []
  }
};
