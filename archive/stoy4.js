(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./archive/stoy4.js'] = {
  meta: {
    title: '蓝灯匣',
    tagline: '引路人 · 破暗',
    subtitle: '它 是 你 的 启 蒙',
    hint: '一 灯 破 万 年 暗',
    titleChars: ['蓝', '灯']
  },
  defaultTheme: 'zen_abyss',
  themes: {
    zen_abyss: {
      colors: {
        bg:         '#020305',
        ink:        '#dce1e8',
        inkDim:     '#5b6675',
        accent:     '#00f0ff',
        accentDeep: '#00778c',
        line:       'rgba(0,240,255,.15)'
      },
      titleGradient: ['#ffffff', '#00f0ff', '#00778c'],
      background: {
        stars: { enabled: true, count: 350, color: [0, 240, 255], speed: 0.05, shootingStars: true },
        fog: {
          enabled: true,
          animationDuration: 200,
          layers: [
            { x: '30%', y: '40%', color: 'rgba(0,240,255,.03)', size: '80%' },
            { x: '70%', y: '60%', color: 'rgba(0,100,150,.05)', size: '100%' }
          ]
        },
        vignette: { enabled: true, strength: 0.98 }
      }
    }
  },
  settings: {
    typewriter: { baseDelay: 80, punctDelay: 700, commaDelay: 400, paraDelay: 650, endStartDelay: 3000 },
    hotspotDuration: 8000,
    features: { clock: false, statsBar: true, hotspots: true, achievements: true }
  },
  clues: {
    dark_mud: { name: '无明泥沼', desc: '吞噬意志的深渊，温柔而致命。' },
    echo_truth: { name: '真理回音', desc: '不是声音，而是灵魂深处裂开的轰鸣。' },
    burnt_light: { name: '燃灯之痛', desc: '它越亮，自身就越是透明。它是用生命在换你的眼。' },
    shadow_doubt: { name: '疑影', desc: '你越靠近光，身后的影子就越黑。' },
    reflection: { name: '镜中禅', desc: '你看它时，它也在看你。' },
    new_sight: { name: '心眼', desc: '肉眼观世俗，心眼观虚妄。' },
    silent_vow: { name: '无声之誓', desc: '你决定不再依赖，而是成为。' }
  },
  memories: [
    { id: 'end_god', no: '01', name: '化神', symbol: '☼', color: '#00f0ff', epilogue: '你不再需要光，因为你已是光源本身。' },
    { id: 'end_guard', no: '02', name: '守灯', symbol: '☾', color: '#5b6675', epilogue: '你甘愿沉沦，只为让它再多亮一秒。' },
    { id: 'end_vanish', no: '03', name: '遁空', symbol: '✧', color: '#9ca3af', epilogue: '光不在匣子里，光在你的脚下。' },
    { id: 'end_break', no: '04', name: '碎灯', symbol: '◔', color: '#f59e0b', epilogue: '贪婪撕碎了光，黑暗将你永久反噬。' },
    { id: 'end_fear', no: '05', name: '退缩', symbol: '×', color: '#ef4444', epilogue: '你扔掉了它，也扔掉了看清世界的机会。' }
  ],
  achievements: [
    { id: 'ach_first', name: '初见', desc: '在泥沼中，第一眼看到了蓝灯。', symbol: '👁', color: '#00f0ff', unlock: { type: 'flag', flag: 'found_lamp' } },
    { id: 'ach_wake', name: '破局', desc: '没有向泥沼妥协。', symbol: '⚔', color: '#00f0ff', unlock: { type: 'flag', flag: 'woke_up' } },
    { id: 'ach_truth', name: '直面', desc: '没有选择逃避痛苦，而是直面了真实。', symbol: '💡', color: '#00f0ff', unlock: { type: 'flag', flag: 'chose_truth' } },
    { id: 'ach_abyss', name: '深渊', desc: '你凝视了深渊，深渊也凝视了你。', symbol: '🌌', color: '#00f0ff', unlock: { type: 'flag', flag: 'saw_abyss' } },
    { id: 'ach_full', name: '全知', desc: '收集了所有的线索。', symbol: '📖', color: '#00f0ff', unlock: { type: 'cluesCount', count: 7 } }
  ],
  nights: [
    // ==========================================
    // 第一卷 · 坠入无明 (极度碎片化，数十个分支节点)
    // ==========================================
    {
      id: 'night_1',
      order: 1,
      name: '第一卷 · 无明之海',
      desc: '世界在下沉，你在挣扎。',
      startNode: 'n1_start',
      unlock: { type: 'always' },
      sceneTint: {
        n1_start: 'radial-gradient(circle at 50% 50%, rgba(10,15,20,.98), transparent 100%)',
        n1_shout: 'radial-gradient(circle at 50% 40%, rgba(50,50,55,.8), transparent 70%)',
        n1_anger: 'radial-gradient(circle at 50% 60%, rgba(100,30,30,.3), transparent 80%)',
        n1_giveup: 'radial-gradient(circle at 50% 80%, rgba(5,5,10,1), transparent 100%)',
        n1_wake: 'radial-gradient(circle at 50% 20%, rgba(0,240,255,.08), transparent 60%)',
        n1_find: 'radial-gradient(circle at 50% 30%, rgba(0,240,255,.3), transparent 50%)',
        n1_ask: 'radial-gradient(circle at 50% 50%, rgba(50,100,150,.3), transparent 70%)',
        n1_leave: 'radial-gradient(circle at 50% 50%, rgba(20,20,20,.9), transparent 80%)'
      },
      decor: {
        n1_start: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".4"><path d="M 10,80 Q 30,90 50,80 T 90,80" /><path d="M 10,90 Q 30,100 50,90 T 90,90" opacity=".5"/><circle cx="50" cy="20" r="1" fill="currentColor" /></g>',
        n1_shout: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".3"><path d="M 40,50 Q 50,40 60,50" /><path d="M 35,40 Q 50,20 65,40" stroke-dasharray="1,2" /><path d="M 30,30 Q 50,0 70,30" stroke-dasharray="1,3" /></g>',
        n1_anger: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".6"><path d="M 20,80 L 80,20 M 20,20 L 80,80" stroke-dasharray="2,4"/><circle cx="50" cy="50" r="10" /></g>',
        n1_giveup: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".7"><path d="M 20,80 L 80,80" /><path d="M 30,80 L 30,50 M 70,80 L 70,50" opacity=".3" /><circle cx="50" cy="30" r="5" stroke-dasharray="1,2" /></g>',
        n1_wake: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><circle cx="50" cy="20" r="2" fill="currentColor" opacity=".8"/><path d="M 50,20 L 50,80 M 20,50 L 80,50" opacity=".1" /><circle cx="50" cy="20" r="15" opacity=".2" stroke-dasharray="2,4" /></g>',
        n1_find: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><circle cx="50" cy="40" r="3" fill="currentColor" opacity=".9"/><circle cx="50" cy="40" r="10" opacity=".4" stroke-dasharray="2,4"/><circle cx="50" cy="40" r="30" opacity=".1" /></g>',
        n1_ask: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".4"><path d="M 50,20 L 50,80" /><path d="M 30,30 Q 50,10 70,30" stroke-dasharray="1,3" /><circle cx="50" cy="50" r="5" fill="currentColor" /></g>',
        n1_leave: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".5"><path d="M 80,80 L 20,20" stroke-dasharray="2,4" /><circle cx="20" cy="20" r="2" fill="currentColor" /></g>'
      },
      hotspots: {
        n1_start: [
          { x: '50%', y: '80%', text: '泥沼漫过了膝盖，温暖而黏稠。' },
          { x: '50%', y: '20%', text: '那里隐隐有一点微光，极其微弱。' },
          { x: '30%', y: '50%', text: '雾中似乎有什么东西在飘动。' }
        ],
        n1_find: [
          { x: '50%', y: '40%', text: '它悬浮着，没有实体。' }
        ]
      },
      nodes: {
        n1_start: {
          gainClue: 'dark_mud',
          text: [
            '你坠入了一片无明之海。',
            '这里没有天。',
            '没有地。',
            '只有不断涌动的浓雾。',
            '和吞噬一切的泥沼。',
            '你不知道自己是谁。',
            '不知道为何在此。',
            '更不知道前路何方。',
            { type: 'whisper', content: '泥沼漫过了你的膝盖。温暖，而黏稠。' },
            { type: 'whisper', content: '它在对你耳语：停下来。就在这里睡吧。' }
          ],
          choices: [
            { text: '向泥沼妥协，闭上眼睛', to: 'n1_giveup' },
            { text: '咬破舌尖，强迫自己清醒', to: 'n1_wake' },
            { text: '大声呼救', to: 'n1_shout' },
            { text: '愤怒地捶打泥沼', to: 'n1_anger' },
            { text: '在泥沼中疯狂奔跑', to: 'n1_run' }
          ]
        },
        n1_run: {
          text: [
            '你害怕极了。',
            '你开始在粘稠的泥沼中疯狂奔跑。',
            '每一步都耗费巨大的力气。',
            '泥水溅在你的脸上。',
            '你大口喘息。',
            '跑了很久很久。',
            '直到你精疲力尽。',
            '你跌倒在水里。',
            '抬头一看。',
            '你还在原地。',
            { type: 'echo', content: '你逃不掉的。' }
          ],
          choices: [
            { text: '绝望地闭上眼睛', to: 'n1_giveup' },
            { text: '停止奔跑，强迫自己冷静', to: 'n1_wake' }
          ]
        },
        n1_shout: {
          text: [
            '你张开嘴，用尽全身的力气。',
            '“救命——”',
            '但是。',
            '没有任何声音。',
            '你感觉到声带在剧烈震动。',
            '但空气中没有哪怕一丝涟漪。',
            '这里的雾，连声音都能吞噬。',
            { type: 'echo', content: '没有人会来。' }
          ],
          choices: [
            { text: '彻底崩溃，闭上眼睛', to: 'n1_giveup' },
            { text: '不再出声，睁大眼睛寻找', to: 'n1_wake' },
            { text: '继续歇斯底里地大喊', to: 'n1_shout_loop' }
          ]
        },
        n1_shout_loop: {
          text: [
            '你不停地喊。',
            '喊到喉咙充血。',
            '喊到发不出一点声音。',
            '世界依然死一般寂静。',
            '你终于明白，在这里，声音是毫无意义的。'
          ],
          choices: [
            { text: '绝望地闭上眼睛', to: 'n1_giveup' },
            { text: '用尽全力睁大眼睛', to: 'n1_wake' }
          ]
        },
        n1_anger: {
          text: [
            '你疯了一样。',
            '用双拳狠狠砸向身下的泥沼。',
            '泥水四溅。',
            '打在你的脸上。',
            '但无论你砸多少下。',
            '泥沼只会更深地将你吞噬。',
            '你的手被粗糙的沙石磨破。',
            '鲜血流出。',
            '疼痛让你产生了一丝清明。'
          ],
          choices: [
            { text: '放弃挣扎，任由下沉', to: 'n1_giveup' },
            { text: '强忍着怒火，强迫自己冷静', to: 'n1_wake' }
          ]
        },
        n1_giveup: {
          text: [
            '你放弃了抵抗。',
            '身体开始迅速下陷。',
            '粘稠的泥水漫过腰际。',
            '漫过胸口。',
            '你的呼吸变得困难。',
            '就在泥水即将淹没你的下巴时。',
            '你突然瞥见。',
            '不远处的浓雾中。',
            '亮起了一抹蓝光。',
            '那光极其微弱，却无比锋利。',
            '像一把刀，刺痛了你即将闭合的双眼。'
          ],
          choices: [
            { text: '求生本能爆发，向蓝光抓去', to: 'n1_find' }
          ]
        },
        n1_wake: {
          setFlag: 'woke_up',
          text: [
            '剧痛让你恢复了短暂的清明。',
            '你努力踮起脚尖。',
            '死死盯着这片灰色的死寂。',
            '一定有什么。',
            '一定有。',
            '你看了很久。',
            '久到眼睛酸痛流泪。',
            '终于，你捕捉到了它。',
            '一抹极其纯粹的幽蓝之光。'
          ],
          choices: [
            { text: '艰难地拔出双腿，向光走去', to: 'n1_find' }
          ]
        },
        n1_find: {
          setFlag: 'found_lamp',
          text: [
            '你走近了。',
            '那是一个只有掌心大小的匣子。',
            '悬浮在半空中。',
            '它非金非木，通体透明。',
            '内里，仿佛封存着一汪深邃的星空。',
            '蓝光正是从它的核心透出来的。',
            '它没有开关。',
            '没有接口。',
            '它只是静静地悬浮。',
            '仿佛在等待。'
          ],
          choices: [
            { text: '用沾满泥巴的手，颤抖着触碰', to: 'n2_touch' },
            { text: '产生警惕，绕着它观察', to: 'n1_observe' },
            { text: '大声质问它是什么', to: 'n1_ask' },
            { text: '觉得危险，转身逃跑', to: 'n1_leave' }
          ]
        },
        n1_observe: {
          text: [
            '你不敢轻易触碰。',
            '在这个荒诞的世界里。',
            '反常的东西往往致命。',
            '你拖着沉重的双腿。',
            '绕着它走了三圈。',
            '你发现了一个规律。',
            '当你的内心感到恐惧时。',
            '蓝光就会闪烁不定。',
            '而当你的呼吸平稳时。',
            '蓝光就变得如水面般柔和。',
            { type: 'echo', content: '它不是死物。它在与你共鸣。' }
          ],
          choices: [
            { text: '深吸一口气，把手伸向光', to: 'n2_touch' },
            { text: '觉得邪门，转身离开', to: 'n1_leave' }
          ]
        },
        n1_ask: {
          text: [
            '你嘶哑着喉咙。',
            '指着它大喊。',
            '“你到底是什么东西？！”',
            '匣子没有回答。',
            '它只是静静地悬在半空。',
            '但你感觉到。',
            '它在用一种极其悲悯的目光注视着你。',
            '那种目光。',
            '让你觉得自己像个无理取闹的孩童。'
          ],
          choices: [
            { text: '平复心境，缓缓伸出手', to: 'n2_touch' },
            { text: '依然不敢靠近，绕开它', to: 'n1_leave' }
          ]
        },
        n1_leave: {
          text: [
            '你摇了摇头。',
            '觉得这一切都是临死前的幻觉。',
            '你转过身。',
            '向另一个方向走去。',
            '可是无论你怎么走。',
            '那抹蓝光始终在你眼角的余光里。',
            '而且。',
            '前方的泥沼沸腾了。',
            '黑色的气泡炸开。',
            '散发出令人作呕的腐朽气味。',
            '你无路可逃。'
          ],
          choices: [
            { text: '绝望地冲回去，扑向蓝光', to: 'n2_touch' }
          ]
        }
      }
    },

    // ==========================================
    // 第二卷 · 真理之痛 (多重幻象，灵魂的拷问)
    // ==========================================
    {
      id: 'night_2',
      order: 2,
      name: '第二卷 · 真理之痛',
      desc: '触碰光的那一刻，深渊也在看着你。',
      startNode: 'n2_touch',
      unlock: { type: 'flag', flag: 'found_lamp' },
      sceneTint: {
        n2_touch: 'radial-gradient(circle at 50% 30%, rgba(0,240,255,.6), transparent 40%)',
        n2_resist: 'radial-gradient(circle at 50% 40%, rgba(255,50,50,.2), transparent 60%)',
        n2_vision: 'radial-gradient(circle at 50% 50%, rgba(150,100,255,.2), transparent 70%)',
        n2_void: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1), transparent 80%)',
        n2_demand: 'radial-gradient(circle at 50% 50%, rgba(200,0,150,.2), transparent 60%)',
        n2_humble: 'radial-gradient(circle at 50% 50%, rgba(0,240,255,.3), transparent 70%)'
      },
      decor: {
        n2_touch: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><path d="M 50,10 L 50,90 M 10,50 L 90,50" opacity=".1"/><circle cx="50" cy="50" r="20" opacity=".3"/><circle cx="50" cy="50" r="45" opacity=".1" stroke-dasharray="3,5"/></g>',
        n2_resist: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".6"><path d="M 30,30 L 70,70 M 70,30 L 30,70" stroke-dasharray="2,2" /><circle cx="50" cy="50" r="10" /></g>',
        n2_vision: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".8"><circle cx="50" cy="50" r="35" /><circle cx="50" cy="50" r="20" /><circle cx="50" cy="50" r="5" fill="currentColor" /><path d="M 15,50 L 85,50 M 50,15 L 50,85" opacity=".2" /></g>',
        n2_void: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".4"><circle cx="50" cy="50" r="10" stroke-dasharray="1,5"/><path d="M 20,20 L 80,80" /></g>',
        n2_greed: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round" opacity=".6"><circle cx="50" cy="50" r="25" stroke-dasharray="2,2" /><path d="M 50,25 L 50,15 M 50,75 L 50,85 M 25,50 L 15,50 M 75,50 L 85,50" /></g>',
        n2_humble: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><circle cx="50" cy="50" r="2" fill="currentColor" opacity=".9"/><path d="M 50,60 L 50,80" stroke-dasharray="1,3" opacity=".5"/><path d="M 30,30 Q 50,20 70,30" opacity=".3" /></g>'
      },
      hotspots: {
        n2_touch: [
          { x: '50%', y: '50%', text: '你的手指穿过了光。' }
        ],
        n2_vision: [
          { x: '50%', y: '50%', text: '宇宙的尽头，是一片虚无。' }
        ]
      },
      nodes: {
        n2_touch: {
          gainClue: 'echo_truth',
          text: [
            '当你的指尖触碰到匣子的那一瞬间。',
            '你并没有摸到实体。',
            '你的手指。',
            '直接穿过了光。',
            '紧接着。',
            '你的脑海中传来一声巨响。',
            '那不是声音。',
            '那是你灵魂的震动。',
            '你听到了风的呼吸。',
            '听到了星辰的陨落。',
            '听到了万物生长的阵痛。',
            '蓝光瞬间大盛，将你包裹其中。'
          ],
          choices: [
            { text: '闭上眼，任由力量冲刷灵魂', to: 'n2_vision' },
            { text: '惊恐地收回手，抗拒力量', to: 'n2_resist' }
          ]
        },
        n2_resist: {
          text: [
            '你被这股庞大的力量吓坏了。',
            '你拼命甩手。',
            '想要抽身。',
            '但蓝光就像附骨之疽。',
            '死死地缠着你的手臂。',
            '它在试图把你脑中的迷雾强行撕开。',
            '这让你感到极度痛苦。',
            '仿佛灵魂被撕裂。',
            '你的意识开始模糊。'
          ],
          choices: [
            { text: '放弃抵抗，接受洗礼', to: 'n2_vision' },
            { text: '拼死挣扎，哪怕毁掉这只手', to: 'n2_end_break' }
          ]
        },
        n2_vision: {
          setFlag: 'chose_truth',
          gainClue: 'burnt_light',
          text: [
            '你选择敞开自己。',
            '痛苦消失了。',
            '眼前的迷雾像幕布一样被撕裂。',
            '你看到了前所未有的景象。',
            '那是一片浩瀚的、由无数颜色组成的维度。',
            '你看到了过去、现在和未来的轨迹。',
            '看到了因果的丝线在交织。',
            '你终于明白。',
            '这个蓝灯匣。',
            '是真理的引路人。',
            '它没有拉你出泥沼。',
            '而是直接剥夺了你的无知。',
            '你，踏入了一个名为“觉醒”的新世界。'
          ],
          choices: [
            { text: '想要看清更多，追求极致的光', to: 'n2_demand' },
            { text: '心生敬畏，缓缓收回目光', to: 'n2_humble' },
            { text: '试图去触摸那些因果的丝线', to: 'n2_void' }
          ]
        },
        n2_void: {
          text: [
            '你伸出手。',
            '试图去拨弄那些交织的因果。',
            '你想知道。',
            '如果你改变了过去的某个节点。',
            '现在会怎样。',
            '就在你的手触碰到丝线的瞬间。',
            '整个宇宙的幻象。',
            '轰然崩塌。',
            '你坠入了一片绝对的虚无。',
            '没有光。',
            '没有声音。',
            '甚至没有时间。',
            { type: 'echo', content: '不要试图玩弄命运。' }
          ],
          choices: [
            { text: '在虚无中绝望地尖叫', to: 'n2_void_loop' },
            { text: '闭上眼睛，放下执念', to: 'n2_humble' }
          ]
        },
        n2_void_loop: {
          text: [
            '你尖叫。',
            '没有回声。',
            '你挣扎。',
            '没有方向。',
            '你在这片绝对的孤寂中。',
            '不知道过了多久。',
            '像是一瞬。',
            '又像是一万年。',
            '你的精神快要崩溃了。'
          ],
          choices: [
            { text: '放弃一切，任由自己消散', to: 'n2_end_fear' },
            { text: '用最后一丝清明，放下执念', to: 'n2_humble' }
          ]
        },
        n2_demand: {
          gainClue: 'shadow_doubt',
          text: [
            '“不够，我还想看更多！”',
            '“我要知道这宇宙的终点！”',
            '你在内心疯狂地呐喊。',
            '蓝灯匣感受到了你的贪念。',
            '光芒开始变得极其刺眼。',
            '甚至有些发紫。',
            '你看到了一些你不该看到的画面。',
            '混沌。',
            '毁灭。',
            '绝对的孤寂。',
            '恐惧像毒蛇一样缠住了你的心脏。',
            '蓝灯匣的边缘，开始出现细小的裂痕。'
          ],
          choices: [
            { text: '强忍着恐惧，继续直视深渊', to: 'n2_abyss' },
            { text: '被吓破了胆，闭眼切断联系', to: 'n2_fear' }
          ]
        },
        n2_humble: {
          gainClue: 'reflection',
          text: [
            '你闭上了眼睛。',
            '深深地叩首。',
            '你明白。',
            '人力有时穷。',
            '能窥见这真理的一隅。',
            '已是万幸。',
            '当你放下贪念的瞬间。',
            '狂暴的蓝光渐渐平息下来。',
            '蓝灯匣缓缓落入你的掌心。',
            '变得温热。',
            '它认可了你的心性。',
            '你感觉到，你们之间建立了一道桥梁。'
          ],
          choices: [
            { text: '睁开眼，看看此刻的世界', to: 'n3_calm' }
          ]
        },
        n2_abyss: {
          setFlag: 'saw_abyss',
          text: [
            '你死死盯着深渊。',
            '深渊也回望着你。',
            '你从那些粉碎的星云中。',
            '看到了自己的渺小和可笑。',
            '你大口喘息着。',
            '冷汗湿透了衣背。',
            '但当这道极致的幻象散去后。',
            '你的心智变得如同钢铁般坚硬。',
            '你不仅看到了光。',
            '你也接纳了暗。'
          ],
          choices: [
            { text: '带着千锤百炼的心境醒来', to: 'n3_calm' }
          ]
        },
        n2_fear: {
          text: [
            '你退缩了。',
            '强烈的恐惧让你强行切断了视觉。',
            '光芒瞬间消退。',
            '你跌坐在泥沼里。',
            '浑身发抖。',
            '虽然你还在这个世界。',
            '但蓝灯匣的光芒变得黯淡了许多。',
            '它似乎对你感到失望。'
          ],
          choices: [
            { text: '懊悔地抱住它', to: 'n3_calm' }
          ]
        },

        /* ── 第二卷的两个结局 ──────────────────────────────
           原来 n2_resist / n2_void_loop 的出口直接写成了结局 id
           （'end_break' / 'end_fear'），但结局 id 不是节点名，
           引擎找不到节点 → 点下去没有反应。这里补上承载它们的节点。 */

        n2_end_break: {
          text: [
            '你用尽全身的力气去挣。',
            '皮肉裂开的声音。',
            '骨头错位的声音。',
            '蓝光终于松开了你。',
            '但它也在那一瞬间碎裂了。',
            '无数细小的光屑从指缝间漏下去。',
            '落进泥沼。',
            '一颗，一颗，熄灭。',
            '黑暗重新合拢。',
            '这一次。',
            '再也没有什么东西亮着了。'
          ],
          ending: 'end_break'
        },

        n2_end_fear: {
          text: [
            '你放弃了。',
            '不再挣扎。',
            '也不再思考。',
            '意识像退潮一样离开身体。',
            '在最后一点清明熄灭之前。',
            '你听见自己说了一句。',
            '「我不想看见。」',
            '于是你就真的什么都看不见了。',
            '蓝灯匣还在原处。',
            '只是再也没有人愿意伸手。'
          ],
          ending: 'end_fear'
        }
      }
    },

    // ==========================================
    // 第三卷 · 深渊回望 (终局与抉择)
    // ==========================================
    {
      id: 'night_3',
      order: 3,
      name: '第三卷 · 启明之途',
      desc: '你不再需要光了。',
      startNode: 'n3_calm',
      unlock: { type: 'flag', flag: 'chose_truth' },
      sceneTint: {
        n3_calm: 'radial-gradient(circle at 50% 60%, rgba(0,240,255,.15), transparent 60%)',
        n3_end_god: 'radial-gradient(circle at 50% 50%, rgba(0,240,255,.4), transparent 50%)'
      },
      decor: {
        n3_calm: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><circle cx="50" cy="50" r="5" fill="currentColor" opacity=".8"/><circle cx="50" cy="50" r="20" opacity=".3"/><circle cx="50" cy="50" r="40" opacity=".1"/></g>',
        n3_final: '<g fill="none" stroke="currentColor" stroke-width=".5" stroke-linecap="round"><path d="M 50,10 L 50,90 M 10,50 L 90,50" opacity=".1"/><circle cx="50" cy="50" r="15" opacity=".4"/><circle cx="50" cy="50" r="35" opacity=".1" stroke-dasharray="2,4"/></g>'
      },
      hotspots: {},
      nodes: {
        n3_calm: {
          gainClue: 'new_sight',
          setFlag: 'silent_vow',
          text: [
            '一切归于平静。',
            '你依然站在这片无明之海中。',
            '但你的眼睛已经不再是凡胎肉眼。',
            '你能看穿迷雾的薄弱处。',
            '能避开吃人的暗流。',
            '你拥有了在这个世界里行走的能力。',
            '这，就是蓝灯匣赐予你的启蒙。',
            '三卷结束了。',
            '你握着它。',
            '感受着它的温度。',
            '你知道，前面的路还很长。'
          ],
          choices: [
            { text: '将蓝灯匣揣入怀中，走向深处', to: 'n3_end_god' },
            { text: '把它扔在原地，转身走向别处', to: 'n3_end_fear' },
            { text: '死死抱住它，不愿再松开', to: 'n3_end_guard' },
            { text: '把它留在原地，自己独自前行', to: 'n3_end_vanish' }
          ]
        },
        n3_end_god: {
          text: [
            '你把它放进贴身的衣服里。',
            '感受着那微弱的跳动。',
            '你大步向前走去。',
            '没有回头。',
            '你知道。',
            '它会一直指引你。',
            '直到你成为光。'
          ],
          ending: 'end_god'
        },
        n3_end_guard: {
          text: [
            '你死死地抱着它。',
            '仿佛害怕它会突然消失。',
            '你的贪恋。',
            '让蓝光变得极其微弱。',
            '最终。',
            '你抱着它。',
            '永远地留在了这片泥沼里。'
          ],
          ending: 'end_guard'
        },
        n3_end_vanish: {
          text: [
            '你把它轻轻放在一块石头上。',
            '然后转身。',
            '走向了没有光的迷雾深处。',
            '你不再需要它了。',
            '因为你已经记住了它的方向。'
          ],
          ending: 'end_vanish'
        },
        n3_end_fear: {
          text: [
            '你害怕这股力量。',
            '你把它扔向了远方。',
            '蓝色的光芒在空中划过一道弧线。',
            '然后熄灭。',
            '你重新归于黑暗。',
            '仿佛一切都没有发生过。'
          ],
          ending: 'end_fear'
        }
      }
    }
  ]
};