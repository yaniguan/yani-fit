import { uid } from './dateUtils';

/**
 * 三大科学运动支柱：
 * 1. anaerobic (无氧·力量塑形) — 先做！精力最好、消耗肌糖原、紧致线条护腰颈
 * 2. aerobic   (有氧·燃脂心肺) — 第二做！糖原消耗后直接高效燃脂，低冲击不伤膝
 * 3. stretch   (拉伸·体态放松) — 最后做！肌肉温热时拉长线条、改善圆肩脖子前倾与腰紧
 */
export const PILLAR_META = {
  anaerobic: {
    id: 'anaerobic',
    label: '无氧 · 力量塑形',
    short: '无氧',
    emoji: '💪',
    orderHint: '第 1 步做',
    color: '#E11D48',
    bg: '#FFF1F2',
    border: '#FECDD3',
    accentGradient: 'linear-gradient(135deg, #FB7185, #E11D48)'
  },
  aerobic: {
    id: 'aerobic',
    label: '有氧 · 燃脂心肺',
    short: '有氧',
    emoji: '🔥',
    orderHint: '第 2 步做',
    color: '#D97706',
    bg: '#FFFBEB',
    border: '#FDE68A',
    accentGradient: 'linear-gradient(135deg, #FBBF24, #EA580C)'
  },
  stretch: {
    id: 'stretch',
    label: '拉伸 · 体态放松',
    short: '拉伸',
    emoji: '🧘',
    orderHint: '最后做',
    color: '#0D9488',
    bg: '#F0FDFA',
    border: '#99F6E4',
    accentGradient: 'linear-gradient(135deg, #2DD4BF, #0D9488)'
  }
};

/**
 * 黄金训练法则说明（在App内随时可看）
 */
export const GOLDEN_FORMULA_TIPS = {
  title: '每日最合理的黄金运动公式',
  formula: '💪 先无氧 (25-35分)  ➔  🔥 后有氧 (20-30分)  ➔  🧘 最后拉伸 (10分)',
  reasons: [
    {
      badge: '1. 为什么先做无氧？',
      text: '刚进健身房体力最好，做器械动作稳、不会用腰代偿受伤；而且无氧能先把体内的糖分消耗掉。'
    },
    {
      badge: '2. 为什么后做有氧？',
      text: '无氧把糖消耗完后，紧接着去跑步机爬坡走或骑单车，身体会直接调动脂肪燃烧，减脂效率翻倍！'
    },
    {
      badge: '3. 为什么最后拉伸？',
      text: '练完肌肉处于充血温热状态，这时候做胸部、肩颈、胯部拉伸最舒服，改善圆肩驼背和脖子前倾。'
    },
    {
      badge: '4. 一周怎么轮换不累？',
      text: '不用每天练全身！一三五/二四轮流练「上肢背肩」「臀腿核心」「胸肩手臂」，周三纯有氧拉伸，周日散步休息，身体恢复好掉秤更快。'
    }
  ]
};

/**
 * 全白话动作与团课字典（看名字秒懂是什么、练哪里、去哪找器械、怎么做）
 * poseType 用于渲染直观的动作小插画
 */
export const WORKOUT_CATALOG = [
  // ==================== 一、无氧 · 背肩改善体态 ====================
  {
    id: 'seated_row',
    pillar: 'anaerobic',
    subGroup: '练背·改善圆肩',
    name: '坐姿拉背机',
    alias: '原名：坐姿划船',
    machineEn: 'Seated Row（器械区找带胸垫+拉把手的坐姿机）',
    benefit: '把圆肩往后拉平、改善驼背和脖子前倾',
    defaultDuration: 12,
    defaultSpec: '3组 × 12次',
    poseType: 'pull_horizontal',
    steps: [
      '调整座椅高度，让胸口舒服地贴在前面的软垫上。',
      '双手握住把手，肩膀往下沉（别耸肩），手肘往身体后方拉向肚子两侧。',
      '感觉后背中间夹紧停 1 秒，再慢慢放回原位。'
    ],
    caution: '全程头摆正平视前方，不要伸脖子使劲，也不要向后猛甩腰。'
  },
  {
    id: 'lat_pulldown',
    pillar: 'anaerobic',
    subGroup: '练背·改善圆肩',
    name: '坐姿下拉背机',
    alias: '原名：高位下拉',
    machineEn: 'Lat Pulldown（头顶挂着一根长横杆的下拉器械）',
    benefit: '收紧腋下与后背两侧肉肉，视觉显腰细',
    defaultDuration: 12,
    defaultSpec: '3组 × 12次',
    poseType: 'pull_down',
    steps: [
      '抓握头顶长杆（比肩膀略宽一点），坐稳把大腿卡在滚轴垫下。',
      '挺胸、微收下巴，把横杆往下拉到锁骨上方位置。',
      '有控制地慢慢把杆放回上面，感受腋下两侧背部发力。'
    ],
    caution: '千万只拉到胸前锁骨，绝不要拉到脖子后面（伤颈椎和肩）。'
  },
  {
    id: 'reverse_fly',
    pillar: 'anaerobic',
    subGroup: '练背·改善圆肩',
    name: '蝴蝶机反向扩胸',
    alias: '原名：反向飞鸟',
    machineEn: 'Rear Delt / Pec Deck（蝴蝶夹胸机调成把手在最前面）',
    benefit: '专门练薄上背、打开扣着的肩膀',
    defaultDuration: 10,
    defaultSpec: '3组 × 12-15次（选轻重量）',
    poseType: 'open_arms',
    steps: [
      '面对椅背骑坐，胸口贴在靠垫上，双手往前扶住把手。',
      '手肘微弯，像打开双臂拥抱一样把把手往身体两侧向后推开。',
      '在后方停顿半秒，再慢慢合拢。'
    ],
    caution: '重量一定要轻！如果太重就会变成耸肩，反而脖子酸。'
  },
  {
    id: 'face_pull',
    pillar: 'anaerobic',
    subGroup: '练背·改善圆肩',
    name: '绳索拉向额头',
    alias: '原名：面拉 Face Pull',
    machineEn: 'Cable Machine（龙门架滑轮调到眼睛高度，挂黑色双头麻花绳）',
    benefit: '久坐办公族救星！专治低头族脖子前倾',
    defaultDuration: 10,
    defaultSpec: '3组 × 15次（极轻重量）',
    poseType: 'pull_horizontal',
    steps: [
      '双手抓住麻花绳两个球头，往后退一步站稳。',
      '把绳子往额头/耳朵两侧拉，同时双手向左右两边分开。',
      '停 1 秒感受肩膀后侧酸胀，再慢慢放回。'
    ],
    caution: '这是体态纠正动作，用最轻的 1-2 块铁片就够了，重在动作标准。'
  },

  // ==================== 二、无氧 · 胸肩手臂紧致 ====================
  {
    id: 'machine_chest_press',
    pillar: 'anaerobic',
    subGroup: '胸肩手臂·收副乳',
    name: '坐姿推胸机',
    alias: '原名：器械推胸',
    machineEn: 'Chest Press（坐在椅子上双手往前推的器械）',
    benefit: '紧致胸侧副乳和拜拜肉，轨迹固定很安全',
    defaultDuration: 12,
    defaultSpec: '3组 × 10-12次',
    poseType: 'push_forward',
    steps: [
      '调好座椅高度，让把手大概在胸部中间高度，后背贴紧椅背。',
      '呼气，双手握住把手往正前方推直（手肘留一点点微弯不要咔哒锁死）。',
      '吸气，慢慢放回原位。'
    ],
    caution: '肩膀往下沉贴住靠背，不要含胸耸肩去推。'
  },
  {
    id: 'seated_shoulder_press',
    pillar: 'anaerobic',
    subGroup: '胸肩手臂·收副乳',
    name: '坐姿推肩（举向头顶）',
    alias: '原名：器械推肩 / 哑铃推肩',
    machineEn: 'Shoulder Press（坐在椅子上双手往头顶上方推的器械）',
    benefit: '塑造直角肩线条，紧致上臂',
    defaultDuration: 12,
    defaultSpec: '3组 × 10-12次',
    poseType: 'push_up',
    steps: [
      '后背完全贴住椅背坐稳，双手握住耳朵两侧高度的把手。',
      '呼气往头顶上方推起，吸气慢慢下放到耳朵旁。'
    ],
    caution: '收紧肚子，后腰不要悬空拱起来，下巴微收不要仰脖子。'
  },
  {
    id: 'tricep_pushdown',
    pillar: 'anaerobic',
    subGroup: '胸肩手臂·收副乳',
    name: '绳索往下压（瘦手臂后侧）',
    alias: '原名：三头下压',
    machineEn: 'Cable Machine（龙门架滑轮调到最高处，挂绳子或短杆）',
    benefit: '专门紧致大臂后侧松弛的「拜拜肉」',
    defaultDuration: 10,
    defaultSpec: '3组 × 12次',
    poseType: 'push_down_arms',
    steps: [
      '站直，把大臂和手肘夹紧贴在身体肋骨两侧（像夹着两张纸不掉）。',
      '大臂不动，只动小臂把绳子往下压直到大腿旁。',
      '感受大臂后侧收紧，再慢慢抬回小臂。'
    ],
    caution: '手肘固定在身侧别乱晃，用小重量就能很酸。'
  },
  {
    id: 'hammer_curl',
    pillar: 'anaerobic',
    subGroup: '胸肩手臂·收副乳',
    name: '哑铃弯举（练手臂前侧）',
    alias: '原名：锤式弯举',
    machineEn: 'Dumbbells（哑铃区拿一对小哑铃，如 5-10 lbs）',
    benefit: '紧致手臂线条，日常提重物更有力',
    defaultDuration: 8,
    defaultSpec: '3组 × 12次',
    poseType: 'curl_arms',
    steps: [
      '双手各拿一只小哑铃自然垂在身体两侧，掌心相对（像握锤子）。',
      '大臂贴身不动，弯曲手肘把哑铃举到肩膀前，再慢慢放下。'
    ],
    caution: '身体站稳，不要前后晃腰借力。'
  },

  // ==================== 三、无氧 · 臀腿塑形与核心护腰 ====================
  {
    id: 'leg_press',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '斜躺蹬腿机',
    alias: '原名：腿举 Leg Press',
    machineEn: 'Leg Press（半躺着双脚踩大踏板往前蹬的器械）',
    benefit: '全身最大肌群燃脂主力！背靠垫子比深蹲更护腰护膝',
    defaultDuration: 15,
    defaultSpec: '3组 × 12次',
    poseType: 'leg_press',
    steps: [
      '坐进器械，臀部和后腰死死贴紧靠垫，双脚与肩同宽踩在踏板中间。',
      '解开安全扣，慢慢屈膝让踏板靠近身体（以屁股不离开坐垫为准）。',
      '脚后跟发力把踏板蹬直，但膝盖保留一点点微弯，绝不要完全绷直锁死！'
    ],
    caution: '安全第一：蹬起时膝盖微弯别锁死；下放别太深免得把后腰卷起来。'
  },
  {
    id: 'goblet_squat',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '双手抱哑铃深蹲',
    alias: '原名：高脚杯深蹲',
    machineEn: 'Dumbbell / Kettlebell（双手在胸前捧着一个哑铃或壶铃）',
    benefit: '同时练臀部、大腿和核心，胸前抱重物更容易挺直腰背',
    defaultDuration: 12,
    defaultSpec: '3组 × 10-12次',
    poseType: 'squat',
    steps: [
      '双脚比肩略宽一点站立，脚尖微微朝外；双手在胸前捧住一只哑铃。',
      '像身后有把矮椅子一样，屁股往后往下坐，膝盖顺着脚尖方向打开。',
      '脚后跟踩实地面，发力站起。'
    ],
    caution: '蹲到后腰能保持平直的深度即可，不用强求蹲到底。'
  },
  {
    id: 'glute_bridge',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '平躺夹臀顶胯',
    alias: '原名：臀桥 / 髋推',
    machineEn: 'Yoga Mat / Hip Thrust（瑜伽垫平躺，或用臀推器械）',
    benefit: '唤醒久坐扁平的屁股，臀部有力了后腰就不容易酸痛！',
    defaultDuration: 12,
    defaultSpec: '3组 × 12-15次',
    poseType: 'bridge',
    steps: [
      '平躺在瑜伽垫上，双腿屈膝，双脚踩稳地面（离屁股约一脚距离）。',
      '用屁股发力把胯部往上顶起，直到肩膀、胯、膝盖连成一条斜直线。',
      '在最高点夹紧屁股停 1-2 秒，再慢慢落回。'
    ],
    caution: '不要顶得过高变成挺肚子拱腰！感觉屁股酸就对了，腰酸说明顶太高了。'
  },
  {
    id: 'lying_leg_curl',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '腿弯举机（勾小腿练大腿后侧）',
    alias: '原名：俯卧/坐姿腿弯举',
    machineEn: 'Seated / Lying Leg Curl（用脚后跟往下压或往屁股勾的器械）',
    benefit: '紧致大腿后侧线条，保护膝关节和骨盆稳定',
    defaultDuration: 10,
    defaultSpec: '3组 × 12次',
    poseType: 'leg_press',
    steps: [
      '在器械上坐稳（或趴稳），把滚轴垫卡在脚后跟上方（脚踝处）。',
      '弯曲膝盖把滚轴往大腿后侧方向勾进来，停半秒再慢慢放回。'
    ],
    caution: '放回时慢一点控制住，不要让铁片哐当砸到底。'
  },
  {
    id: 'hip_abduction',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '坐姿大腿外张机',
    alias: '原名：髋外展',
    machineEn: 'Hip Abduction（坐在椅子上双腿往两边撑开的器械）',
    benefit: '专练屁股两侧（改善臀凹陷），稳定骨盆超级护腰',
    defaultDuration: 10,
    defaultSpec: '3组 × 15次',
    poseType: 'squat',
    steps: [
      '坐进器械，双腿放在挡垫内侧，后背靠稳。',
      '双腿用力向左右两侧推开，感受屁股外侧发酸，停1秒再慢放回。'
    ],
    caution: '动作温柔控制，不要靠惯性猛甩双腿。'
  },
  {
    id: 'romanian_deadlift',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '哑铃贴腿屈髋挺身',
    alias: '原名：罗马尼亚硬拉 RDL',
    machineEn: 'Dumbbells（双手拿一对哑铃贴在大腿前侧）',
    benefit: '提臀瘦大腿后侧王牌动作（如果觉得后腰酸可换成上面的臀桥）',
    defaultDuration: 12,
    defaultSpec: '3组 × 10次',
    poseType: 'hinge',
    steps: [
      '站直，膝盖微微弯曲一点点并固定角度（全程不是往下蹲，而是往后推屁股）。',
      '双手拿哑铃紧贴着大腿、小腿前侧往下滑，屁股直直往身后墙上顶出去，后背保持像木板一样平直。',
      '滑到小腿一半感觉大腿后侧绷紧了，就夹紧屁股站直回来。'
    ],
    caution: '绝不要弯腰驼背去够地面！一旦觉得腰不舒服，立刻停下换成「平躺夹臀顶胯」。'
  },
  {
    id: 'dead_bug',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '平躺手脚交替伸展（护腰瘦腹）',
    alias: '原名：死虫式 Dead Bug',
    machineEn: 'Yoga Mat（找块瑜伽垫平躺就能做）',
    benefit: '物理治疗师最爱的练腹动作！收紧小肚子且完全不伤脖子和腰',
    defaultDuration: 8,
    defaultSpec: '3组 × 每边8次',
    poseType: 'bridge',
    steps: [
      '平躺在垫子上，双手举向天花板，双腿抬起屈膝成90度；重点：把后腰死死贴紧垫子不留缝隙！',
      '呼气，左手往头顶后方、右腿往前方同时慢慢伸直（悬空不落地），再收回来换右手+左腿。'
    ],
    caution: '只要发现后腰拱起来离开垫子了，腿就别放那么低，往高处伸一点即可。'
  },
  {
    id: 'plank',
    pillar: 'anaerobic',
    subGroup: '臀腿核心·提代谢护腰',
    name: '平板支撑',
    alias: '核心紧致',
    machineEn: 'Yoga Mat（瑜伽垫上手肘撑地）',
    benefit: '激活整圈深层核心束腰肌',
    defaultDuration: 8,
    defaultSpec: '3组 × 25-40秒',
    poseType: 'plank',
    steps: [
      '双肘撑在肩膀正下方，脚尖点地，把身体撑成一条笔直的平板。',
      '收紧肚子和屁股，均匀呼吸不要憋气，撑不住变形了就立刻停下休息。'
    ],
    caution: '屁股不要塌下去导致塌腰！宁可屁股微微高一点点也绝不要塌腰。'
  },
  {
    id: 'cls_body_sculpt',
    pillar: 'anaerobic',
    subGroup: '团课·全身塑形',
    name: 'Body Sculpt 全身轻器械塑形课',
    alias: 'Equinox 热门无氧团课',
    machineEn: 'Equinox Group Fitness 团课教室（需在 App 提前约课）',
    benefit: '老师带着用小哑铃和弹力带练全身，没有剧烈蹦跳，好玩不枯燥',
    defaultDuration: 45,
    defaultSpec: '1节 · 45分钟',
    poseType: 'squat',
    steps: [
      '提前在 Equinox App 预约 Body Sculpt 课程。',
      '选偏轻一点的小哑铃跟着节奏做即可，累了随时减重或休息几秒。'
    ],
    caution: '上完这节课当天就不用再自己去举铁了，避免过度疲劳。'
  },

  // ==================== 四、有氧 · 燃脂心肺（低冲击护膝） ====================
  {
    id: 'incline_walk',
    pillar: 'aerobic',
    subGroup: '器械有氧·高效燃脂',
    name: '跑步机爬坡快走',
    alias: '减脂王牌·只走不跑不伤膝',
    machineEn: 'Treadmill（跑步机：Incline 调坡度，Speed 调速度）',
    benefit: '比慢跑更护膝盖和胸部，坡度走起来臀腿参与多、燃脂极猛！',
    defaultDuration: 30,
    defaultSpec: '坡度 6~10 · 速度 2.6~3.2 mph (4.2~5.0 km/h)',
    poseType: 'walk_incline',
    steps: [
      '站上跑步机先平坡慢走 3 分钟热身。',
      '把左边 Incline（坡度）升到 6 ~ 10，右边 Speed（速度）调到 2.6 ~ 3.2 英里/小时（能边走边完整说话微喘的速度）。',
      '双手自然摆臂，不要整个人抓着前面扶手往后仰（扒扶手等于白调坡度啦）。'
    ],
    caution: '穿支撑好的运动内衣！全程大步走即可，不需要跑。'
  },
  {
    id: 'elliptical',
    pillar: 'aerobic',
    subGroup: '器械有氧·高效燃脂',
    name: '椭圆机漫步',
    alias: '对膝盖零冲击',
    machineEn: 'Elliptical（双脚踩大踏板画椭圆、双手推拉杆的有氧机）',
    benefit: '双脚不离开踏板，膝盖和脚踝零冲击，边刷剧边刷脂很轻松',
    defaultDuration: 30,
    defaultSpec: '25-35分钟 · 中等阻力',
    poseType: 'walk_incline',
    steps: [
      '踩上踏板，调到中等阻力（Resistance 5-8），保持均匀踩踏节奏。',
      '全脚掌踩稳踏板，不要一直踮着脚尖踩（免得小腿酸）。'
    ],
    caution: '挺胸收腹，不要弯腰趴在屏幕上看手机。'
  },
  {
    id: 'cls_beats_ride',
    pillar: 'aerobic',
    subGroup: '团课/单车·暴汗燃脂',
    name: '动感单车 / Beats Ride 团课',
    alias: '室内骑行有氧',
    machineEn: 'Cycling Studio 或有氧区坐式单车 Bike',
    benefit: '坐着踩单车不压迫膝踝，跟着音乐暴汗超级解压',
    defaultDuration: 45,
    defaultSpec: '30-45分钟',
    poseType: 'bike',
    steps: [
      '第一次去早到 5 分钟让老师或工作人员帮你把车座调到胯骨高度。',
      '骑行时膝盖朝正前方，保持底盘有一点点阻力别空转踩飞。'
    ],
    caution: '肩膀放松下沉，手轻轻搭车把即可，别把全身重量压在手腕和脖子上。'
  },
  {
    id: 'stairmaster',
    pillar: 'aerobic',
    subGroup: '器械有氧·高效燃脂',
    name: '楼梯机爬台阶',
    alias: '燃脂翘臀神器',
    machineEn: 'StairMaster（像自动扶梯一样不断往下滚台阶的机器）',
    benefit: '心率升得快、顺便练翘臀，20分钟顶普通走路40分钟',
    defaultDuration: 20,
    defaultSpec: '15-25分钟 · 等级 4-6',
    poseType: 'walk_incline',
    steps: [
      '从慢速 Level 4-5 开始，每一步把整个脚掌踩上台阶，用脚后跟和臀部发力往上登。',
      '手指轻轻扶住两侧保安全即可，不要把上半身趴在扶手上。'
    ],
    caution: '刚开始 15-20 分钟就很棒了，循序渐进。'
  },
  {
    id: 'outdoor_walk',
    pillar: 'aerobic',
    subGroup: '日常轻松有氧',
    name: '户外快走 / 通勤散步',
    alias: '主动恢复日首选',
    machineEn: '户外街道 / 公园（往返健身房走路也算！）',
    benefit: '晒太阳降皮质醇（压力激素低了才容易瘦肚子），恢复精力',
    defaultDuration: 30,
    defaultSpec: '30分钟 · 步伐轻快',
    poseType: 'walk_incline',
    steps: [
      '换双舒服的运动鞋，视线看正前方（少低头看手机），自然摆臂快走。'
    ],
    caution: '休息日轻松走即可，不用追求气喘吁吁。'
  },

  // ==================== 五、拉伸 · 体态矫正与恢复 ====================
  {
    id: 'neck_chest_posture_10m',
    pillar: 'stretch',
    subGroup: '体态必做·拯救颈肩',
    name: '10分钟肩颈与开胸体态拉伸',
    alias: '专治脖子前倾、圆肩与久坐酸痛',
    machineEn: '墙面 / 门框 / 泡沫轴即可做',
    benefit: '把紧张缩短的胸肌拉开、把前伸的脖子收正，练完肩颈瞬间轻松！',
    defaultDuration: 10,
    defaultSpec: '每天10分钟（含4个超舒服小动作）',
    poseType: 'stretch_chest',
    steps: [
      '① 收下巴（10次×停5秒）：眼睛平视前方，把下巴水平往后收（挤出双下巴的感觉），拉长后颈。',
      '② 门框拉胸（左右各40秒）：小臂贴在门框或器械柱子上，身体轻轻往前转，拉开胸前紧绷感。',
      '③ 靠墙滑手臂（10次）：后脑勺、上背、屁股贴墙，双臂贴墙慢慢上下滑动。',
      '④ 颈侧轻拉（左右各30秒）：头轻轻歪向一侧，对侧肩膀往下沉。'
    ],
    caution: '拉伸只要有舒服的酸胀感即可，绝不要用力猛掰脖子。'
  },
  {
    id: 'hip_back_stretch_15m',
    pillar: 'stretch',
    subGroup: '下肢腰臀·缓解腰酸',
    name: '12分钟臀腿与下背放松拉伸',
    alias: '久坐护腰必做拉伸组合',
    machineEn: 'Yoga Mat（拉伸区找块瑜伽垫）',
    benefit: '松解大腿前侧与臀部紧绷（很多时候腰酸其实是胯和屁股太紧拽的！）',
    defaultDuration: 12,
    defaultSpec: '每个动作保持30-40秒',
    poseType: 'stretch_hip',
    steps: [
      '① 婴儿式趴垫（45秒）：跪坐在脚后跟上，双手往前伸远趴在垫上，彻底放松后腰。',
      '② 仰卧4字拉臀（左右各40秒）：平躺，右脚踝搭在左膝盖上（翘二郎腿状），双手抱住左大腿往胸口拉，屁股超酸爽。',
      '③ 单膝跪姿拉胯（左右各40秒）：一脚前一脚跪地，收紧屁股把胯往前轻送，拉开大腿根前侧。'
    ],
    caution: '全程深长缓慢呼吸，每呼一口气让身体再软下来一点。'
  },
  {
    id: 'foam_roller_relax',
    pillar: 'stretch',
    subGroup: '筋膜放松·瘦腿松背',
    name: '泡沫轴滚背与滚腿放松',
    alias: '肌肉按摩放松',
    machineEn: 'Foam Roller（拉伸区找一根圆柱形泡沫轴）',
    benefit: '推开上背僵硬和大小腿紧绷，练完第二天不铁腿',
    defaultDuration: 10,
    defaultSpec: '10分钟',
    poseType: 'stretch_hip',
    steps: [
      '把泡沫轴横放在后背中间（肩胛骨区域），双手托住后脑勺保护脖子，来回缓慢滚动 1 分钟。',
      '再坐着把泡沫轴垫在大腿后侧、臀部外侧和小腿肚下面慢慢滚压酸痛点。'
    ],
    caution: '注意：泡沫轴只滚胸背和臀腿，不要直接垫在空空的后腰椎上滚！'
  },
  {
    id: 'cls_gentle_pilates_yoga',
    pillar: 'stretch',
    subGroup: '团课·瑜伽与普拉提',
    name: 'Gentle Yoga / Yin Yoga / Pilates 拉伸恢复课',
    alias: 'Equinox 舒缓恢复团课',
    machineEn: 'Equinox Yoga / Pilates 教室',
    benefit: '老师口令引导呼吸、核心控制与深度开髋松腰，身心极度放松',
    defaultDuration: 45,
    defaultSpec: '45-60分钟',
    poseType: 'stretch_chest',
    steps: [
      'Gentle Yoga 适合放松肩颈腰；Yin Yoga（阴瑜伽，周六下午强烈推荐）长停留开胯；Pilates 练深层体态核心。'
    ],
    caution: '做不到老师那么大幅度完全没关系，拿瑜伽砖垫着以自己舒服为准。'
  }
];

export function getCatalogMap() {
  const map = {};
  WORKOUT_CATALOG.forEach((item) => {
    map[item.id] = item;
  });
  return map;
}

export function createScheduleCardFromCatalog(
  catalogId,
  plannedTime = '10:00',
  overrideDuration = null
) {
  const map = getCatalogMap();
  const item = map[catalogId];
  if (!item) return null;
  return {
    id: uid('card'),
    catalogId: item.id,
    pillar: item.pillar,
    title: item.name,
    subGroup: item.subGroup,
    benefit: item.benefit,
    machineEn: item.machineEn,
    spec: item.defaultSpec,
    plannedTime,
    durationMin: overrideDuration || item.defaultDuration || 15,
    weightLog: '',
    notes: '',
    completed: false,
    completedAt: null
  };
}

/**
 * 每天预设的「无氧 + 有氧 + 拉伸」科学搭配方案（周一 ~ 周日）
 * 每一天都只有清晰易懂的 3~5 张积木卡片，先无氧 -> 后有氧 -> 最后拉伸！
 */
export const DAILY_RECOMMENDED_COMBOS = {
  mon: {
    theme: '背肩改善体态日（无氧拉背 + 爬坡有氧 + 肩颈拉伸）',
    items: [
      { id: 'seated_row', time: '09:30', dur: 12 },
      { id: 'lat_pulldown', time: '09:45', dur: 12 },
      { id: 'reverse_fly', time: '10:00', dur: 10 },
      { id: 'incline_walk', time: '10:15', dur: 25 },
      { id: 'neck_chest_posture_10m', time: '10:42', dur: 10 }
    ]
  },
  tue: {
    theme: '臀腿核心提高代谢日（无氧臀腿 + 椭圆机有氧 + 腰臀拉伸）',
    items: [
      { id: 'leg_press', time: '09:30', dur: 15 },
      { id: 'glute_bridge', time: '09:45', dur: 12 },
      { id: 'dead_bug', time: '10:00', dur: 8 },
      { id: 'elliptical', time: '10:10', dur: 25 },
      { id: 'hip_back_stretch_15m', time: '10:35', dur: 12 }
    ]
  },
  wed: {
    theme: '有氧刷脂与深度拉伸恢复日（让肌肉休息恢复）',
    items: [
      { id: 'incline_walk', time: '10:00', dur: 35 },
      { id: 'foam_roller_relax', time: '10:38', dur: 10 },
      { id: 'neck_chest_posture_10m', time: '10:50', dur: 10 }
    ]
  },
  thu: {
    theme: '胸肩手臂紧致日（无氧收副乳拜拜肉 + 有氧 + 开胸拉伸）',
    items: [
      { id: 'machine_chest_press', time: '09:30', dur: 12 },
      { id: 'seated_shoulder_press', time: '09:45', dur: 12 },
      { id: 'tricep_pushdown', time: '10:00', dur: 10 },
      { id: 'incline_walk', time: '10:12', dur: 25 },
      { id: 'neck_chest_posture_10m', time: '10:40', dur: 10 }
    ]
  },
  fri: {
    theme: '臀腿塑形与核心紧致日（无氧臀腿 + 楼梯/快走 + 拉伸）',
    items: [
      { id: 'goblet_squat', time: '09:30', dur: 12 },
      { id: 'hip_abduction', time: '09:45', dur: 10 },
      { id: 'plank', time: '09:58', dur: 8 },
      { id: 'stairmaster', time: '10:10', dur: 20 },
      { id: 'hip_back_stretch_15m', time: '10:32', dur: 12 }
    ]
  },
  sat: {
    theme: '周末活力团课 + 深度瑜伽拉伸日',
    items: [
      { id: 'cls_body_sculpt', time: '10:00', dur: 45 },
      { id: 'cls_beats_ride', time: '11:00', dur: 30 },
      { id: 'cls_gentle_pilates_yoga', time: '16:30', dur: 50 }
    ]
  },
  sun: {
    theme: '周日主动恢复日（轻松散步晒太阳 + 拉伸放松，促进掉秤）',
    items: [
      { id: 'outdoor_walk', time: '10:30', dur: 30 },
      { id: 'neck_chest_posture_10m', time: '20:00', dur: 10 }
    ]
  }
};

export function buildDefaultWeekDays() {
  const days = {};
  Object.entries(DAILY_RECOMMENDED_COMBOS).forEach(([dayKey, cfg]) => {
    days[dayKey] = cfg.items
      .map((it) => createScheduleCardFromCatalog(it.id, it.time, it.dur))
      .filter(Boolean);
  });
  return days;
}
