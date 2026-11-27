import { uid } from './dateUtils';
import { getCatalogMap } from './workoutCatalog';

/**
 * 12 周科学减脂与体态重塑周期（3 个阶段 × 4 周）
 */
export const CYCLE_PHASES = [
  {
    phase: 1,
    weeks: [1, 2, 3, 4],
    name: '第 1 阶段 · 启动消肿与开肩唤醒期（第1-4周）',
    shortName: '阶段1 · 启动消肿',
    goal: '消除腰腹水肿、拉开内扣圆肩给手臂腾出空间，熟悉器械发力不伤腰膝。',
    calorieTarget: '1750 kcal',
    proteinTarget: '115-120g',
    waterTargetMl: 2300,
    cardioExtraMin: 0,
    setsNote: '器械选做完12次略微酸胀、还能再做3次的重量（不力竭）'
  },
  {
    phase: 2,
    weeks: [5, 6, 7, 8],
    name: '第 2 阶段 · 加速燃脂与收腰薄背期（第5-8周）',
    shortName: '阶段2 · 收腰薄背',
    goal: '稳步提升器械重量或坡度，重点缩减腰围、腋下胸侧与大臂内侧脂肪厚度。',
    calorieTarget: '1700-1750 kcal',
    proteinTarget: '120g',
    waterTargetMl: 2400,
    cardioExtraMin: 5,
    setsNote: '器械可比第1阶段加 1 小档重量，有氧时长 +5 分钟'
  },
  {
    phase: 3,
    weeks: [9, 10, 11, 12],
    name: '第 3 阶段 · 线条紧致与易瘦巩固期（第9-12周）',
    shortName: '阶段3 · 紧致巩固',
    goal: '雕刻肩背手臂与臀腿线条，稳固高基础代谢，养成轻松不反弹的生活节奏。',
    calorieTarget: '1700-1800 kcal',
    proteinTarget: '120g',
    waterTargetMl: 2400,
    cardioExtraMin: 8,
    setsNote: '正式组稳定高质量完成，第12周可做轻松恢复周'
  }
];

export function getPhaseByWeekNum(weekNum = 1) {
  const w = Math.max(1, Math.min(12, Number(weekNum) || 1));
  if (w <= 4) return CYCLE_PHASES[0];
  if (w <= 8) return CYCLE_PHASES[1];
  return CYCLE_PHASES[2];
}

/**
 * 营养师定制备选餐单池（每餐均可一键「换一换」，全部围绕：高蛋白瘦牛肉/鸡蛋/鱼虾 + 大量蔬菜 + 定量优质粗粮）
 * 控制全天约 1720-1780 kcal，蛋白质 ~120g，饱腹感极强不挨饿！
 */
export const MEAL_ROTATION_POOL = {
  breakfast: [
    {
      title: '水煮蛋/少油煎蛋 2颗 + 无糖希腊酸奶1杯(或无糖豆浆) + 全麦吐司1片',
      detail: '约 410 kcal · 蛋白 28g | 酸奶可撒一小把蓝莓，碳水+蛋白唤醒上午代谢',
      autoFood: { eggs: 2, beef: 0, veg: 0, slot: 'breakfast' }
    },
    {
      title: '纯燕麦片40g煮牛奶/豆浆 + 水煮蛋 2颗 + 圣女果/黄瓜1小把',
      detail: '约 420 kcal · 蛋白 26g | 燕麦慢速释放能量，上午去健身房体力超稳',
      autoFood: { eggs: 2, beef: 0, veg: 0.5, slot: 'breakfast' }
    },
    {
      title: '蔬菜鸡蛋饼（鸡蛋2颗+菠菜碎/菌菇少油摊熟）+ 黑咖啡/无糖拿铁1杯',
      detail: '约 390 kcal · 蛋白 24g | 练前消水肿提神，饱腹不胀肚',
      autoFood: { eggs: 2, beef: 0, veg: 1, slot: 'breakfast' }
    },
    {
      title: '蒸红薯/玉米半根(约120g) + 鸡蛋 2颗 + 无糖蛋白饮/低脂牛奶250ml',
      detail: '约 400 kcal · 蛋白 27g | 极简免开火，5分钟搞定',
      autoFood: { eggs: 2, beef: 0, veg: 0, slot: 'breakfast' }
    }
  ],
  lunch: [
    {
      title: '卤牛腱/香煎瘦牛排 150g(1.5掌心) + 蒜蓉西兰花2拳头 + 杂粮米饭小半碗(熟重120g)',
      detail: '约 620 kcal · 蛋白 45g | 练后黄金补充餐！瘦牛肉补铁长肌肉、不长肚子',
      autoFood: { eggs: 0, beef: 1.5, veg: 2, slot: 'lunch' }
    },
    {
      title: '黑椒彩椒炒瘦牛肉粒 150g + 清炒菠菜/生菜2拳头 + 糙米饭/藜麦饭小半碗',
      detail: '约 600 kcal · 蛋白 43g | 少油快炒，先吃菜和肉、最后吃主食稳血糖瘦腰快',
      autoFood: { eggs: 0, beef: 1.5, veg: 2, slot: 'lunch' }
    },
    {
      title: '番茄炖瘦牛肉(牛霖/牛腱150g，少喝浓汤) + 烫娃娃菜/菌菇2拳头 + 荞麦面/米饭半碗',
      detail: '约 610 kcal · 蛋白 44g | 酸甜开胃暖胃，番茄红素抗氧化',
      autoFood: { eggs: 0, beef: 1.5, veg: 2, slot: 'lunch' }
    },
    {
      title: '外食/沙拉碗：烤牛排或烤鸡胸双倍肉(150g) + 大份绿叶菜底 + 半份糙米/黑豆(酱汁单放蘸着吃)',
      detail: '约 590 kcal · 蛋白 46g | 外出就餐无脑点法：避开奶油沙拉酱，选油醋汁减半',
      autoFood: { eggs: 0, beef: 1.5, veg: 2, slot: 'lunch' }
    }
  ],
  dinner: [
    {
      title: '清炒/白灼大虾仁(或三文鱼/鸡胸) 140g + 菌菇绿叶菜汤2大拳头 + 蒸南瓜/玉米小半根',
      detail: '约 460 kcal · 蛋白 35g | 晚餐清淡少盐，第二天早上起来脸和腰都不水肿！',
      autoFood: { eggs: 0, beef: 0, veg: 2, slot: 'dinner' }
    },
    {
      title: '凉拌手撕卤牛腱 100g(1掌心，少辣油多放醋蒜香菜) + 拍黄瓜&烫青菜2拳头',
      detail: '约 440 kcal · 蛋白 32g | 晚餐低碳水高蛋白，夜间持续分解腰腹脂肪',
      autoFood: { eggs: 0, beef: 1, veg: 2, slot: 'dinner' }
    },
    {
      title: '瘦牛肉片滚豆腐青菜汤（瘦牛肉100g + 嫩豆腐半盒 + 菠菜金针菇2拳头）',
      detail: '约 470 kcal · 蛋白 36g | 热乎乎一大碗超撑肚，热量却很低，晚上绝不饿醒',
      autoFood: { eggs: 0, beef: 1, veg: 2, slot: 'dinner' }
    },
    {
      title: '香煎鸡胸/白肉鱼排 150g + 烤芦笋/西葫芦/小番茄2拳头 + 水煮蛋白1个',
      detail: '约 450 kcal · 蛋白 38g | 刷平水桶腰冲刺晚餐，清爽无负担',
      autoFood: { eggs: 1, beef: 0, veg: 2, slot: 'dinner' }
    }
  ]
};

/**
 * 周一至周日 Equinox 每日专属训练处方（兼顾：开肩薄背腾出手臂空间 + 收紧胸侧副乳 + 刷平水桶腰 + 零蹦跳护膝护胸）
 */
export const WEEKLY_COACH_WORKOUTS = {
  mon: {
    dayTheme: '周一 · 薄背开肩日（缓解胸侧挤手臂）',
    coachWhy: '把内扣圆肩往后拉正，消除腋下与背阔肌外侧赘肉，让双臂自然下垂更舒服。',
    mealsIdx: { breakfast: 0, lunch: 0, dinner: 0 },
    workouts: [
      { catalogId: 'seated_row', dur: 12, spec: '3组 × 12次（胸贴软垫，夹紧后背）' },
      { catalogId: 'lat_pulldown', dur: 12, spec: '3组 × 12次（拉到锁骨上方，收腋下肉）' },
      { catalogId: 'reverse_fly', dur: 10, spec: '3组 × 15次（轻重量，打开圆肩）' },
      { catalogId: 'incline_walk', dur: 25, spec: '坡度 6~8 · 速度 2.8 mph（不扶把手大步走）' },
      { catalogId: 'neck_chest_posture_10m', dur: 10, spec: '重点做门框拉胸+收下巴，立刻松快肩胸' }
    ]
  },
  tue: {
    dayTheme: '周二 · 臀腿燃脂引擎日（狂耗热量消水桶腰）',
    coachWhy: '臀腿占全身肌肉70%，练一次等于给身体装上全天燃脂马达，最快刷掉腰腹脂肪！',
    mealsIdx: { breakfast: 1, lunch: 1, dinner: 1 },
    workouts: [
      { catalogId: 'leg_press', dur: 15, spec: '3组 × 12次（后腰贴死靠垫，膝盖微弯不锁死）' },
      { catalogId: 'glute_bridge', dur: 12, spec: '3组 × 15次（夹臀顶胯停1秒，护腰神器）' },
      { catalogId: 'dead_bug', dur: 8, spec: '3组 × 每边8次（后腰贴垫收紧小肚子，专治水桶腰）' },
      { catalogId: 'elliptical', dur: 25, spec: '中等阻力 6~8 · 膝踝零冲击刷脂' },
      { catalogId: 'hip_back_stretch_15m', dur: 10, spec: '仰卧4字拉臀 + 婴儿式松后腰' }
    ]
  },
  wed: {
    dayTheme: '周三 · 低冲击有氧刷脂 + 深度拉伸恢复日',
    coachWhy: '连练两天力量后给肌肉修复期，用中等时长坡度走/单车纯粹燃烧脂肪并放松筋膜。',
    mealsIdx: { breakfast: 2, lunch: 2, dinner: 2 },
    workouts: [
      { catalogId: 'incline_walk', dur: 35, spec: '坡度 7~9 · 速度 2.8~3.0 mph（也可换 Beats Ride 单车课）' },
      { catalogId: 'foam_roller_relax', dur: 10, spec: '滚上背与大小腿，消除酸胀' },
      { catalogId: 'neck_chest_posture_10m', dur: 12, spec: '拉开胸前紧绷筋膜，减轻胸部压迫感' }
    ]
  },
  thu: {
    dayTheme: '周四 · 收副乳与瘦手臂专场（告别手臂无处安放）',
    coachWhy: '精准紧致胸外侧、腋下副乳与大臂内后侧松弛拜拜肉，选中小重量多次数不壮肩。',
    mealsIdx: { breakfast: 3, lunch: 0, dinner: 3 },
    workouts: [
      { catalogId: 'machine_chest_press', dur: 12, spec: '3组 × 12次（坐姿器械推胸，紧致胸侧副乳）' },
      { catalogId: 'seated_shoulder_press', dur: 10, spec: '3组 × 12次（塑造肩臂线条）' },
      { catalogId: 'tricep_pushdown', dur: 10, spec: '3组 × 12-15次（大臂夹紧肋骨，专瘦拜拜肉）' },
      { catalogId: 'face_pull', dur: 8, spec: '3组 × 15次（拉向额头两侧，平衡推胸防含胸）' },
      { catalogId: 'incline_walk', dur: 25, spec: '坡度 6~8 · 速度 2.8 mph 燃脂收尾' },
      { catalogId: 'neck_chest_posture_10m', dur: 10, spec: '推胸后必做门框开胸拉伸，防止胸肌紧缩压迫' }
    ]
  },
  fri: {
    dayTheme: '周五 · 臀侧塑形与深层束腰核心日',
    coachWhy: '强化臀中肌稳定骨盆，激活腹横肌（天然束腰带），让腰线往里收。',
    mealsIdx: { breakfast: 0, lunch: 3, dinner: 1 },
    workouts: [
      { catalogId: 'goblet_squat', dur: 12, spec: '3组 × 12次（胸前捧哑铃深蹲，挺拔身姿）' },
      { catalogId: 'hip_abduction', dur: 10, spec: '3组 × 15次（坐姿大腿外张，练臀侧护腰）' },
      { catalogId: 'lying_leg_curl', dur: 10, spec: '3组 × 12次（紧致大腿后侧）' },
      { catalogId: 'plank', dur: 8, spec: '3组 × 30秒（收紧整圈腹横肌束腰）' },
      { catalogId: 'stairmaster', dur: 20, spec: '楼梯机等级 4~5（或椭圆机25分钟）高效燃脂' },
      { catalogId: 'hip_back_stretch_15m', dur: 10, spec: '拉伸大腿前侧与臀部，轻松迎接周末' }
    ]
  },
  sat: {
    dayTheme: '周六 · Equinox 趣味团课 + 阴瑜伽深度舒缓日',
    coachWhy: '周末换换心情跟老师上课（低冲击无跳跃），下午或练后重点做长停留拉伸。',
    mealsIdx: { breakfast: 1, lunch: 1, dinner: 0 },
    workouts: [
      { catalogId: 'cls_body_sculpt', dur: 45, spec: 'Equinox 团课：Body Sculpt 或 Pilates Mat 二选一（没约课就做35分钟爬坡走）' },
      { catalogId: 'cls_gentle_pilates_yoga', dur: 45, spec: '强烈推荐 Gentle Yoga 或 Yin Yoga 阴瑜伽，彻底松解肩胸与腰胯' }
    ]
  },
  sun: {
    dayTheme: '周日 · 黄金恢复掉秤日（散步晒太阳 + 测腰胸围）',
    coachWhy: '脂肪是在休息和睡眠中代谢排出的！今天不去举铁，散步降压力激素，身体会惊喜掉秤。',
    mealsIdx: { breakfast: 2, lunch: 2, dinner: 2 },
    workouts: [
      { catalogId: 'outdoor_walk', dur: 30, spec: '户外轻松散步 30 分钟，晒太阳放松心情' },
      { catalogId: 'neck_chest_posture_10m', dur: 10, spec: '居家 10 分钟开胸与肩颈拉伸，顺便量一次周日腰围和胸围' }
    ]
  }
};

/**
 * 生成某一天从早到晚完整的「无脑跟做 Check 清单」！
 * scheduleMode: 'morning' (上午去 Equinox) | 'evening' (下午/傍晚去 Equinox)
 */
export function buildFullDayChecklist({
  dayKey = 'mon',
  cycleWeek = 1,
  scheduleMode = 'morning'
} = {}) {
  const catalogMap = getCatalogMap();
  const phase = getPhaseByWeekNum(cycleWeek);
  const dayPlan = WEEKLY_COACH_WORKOUTS[dayKey] || WEEKLY_COACH_WORKOUTS.mon;

  const bfIdx = dayPlan.mealsIdx.breakfast;
  const lnIdx = dayPlan.mealsIdx.lunch;
  const dnIdx = dayPlan.mealsIdx.dinner;
  const bf = MEAL_ROTATION_POOL.breakfast[bfIdx];
  const ln = MEAL_ROTATION_POOL.lunch[lnIdx];
  const dn = MEAL_ROTATION_POOL.dinner[dnIdx];

  const isMorningGym = scheduleMode !== 'evening';

  // Helper to build workout items with staggered clock times
  const buildGymSequence = (startHour, startMin) => {
    let totalOffset = 0;
    const fmt = (addM) => {
      const tot = startHour * 60 + startMin + addM;
      const hh = String(Math.floor(tot / 60) % 24).padStart(2, '0');
      const mm = String(tot % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    };

    const seq = [];

    // 1. Walk 15 min to Equinox (except Sunday outdoor walk)
    if (dayKey !== 'sun') {
      seq.push({
        id: uid('step'),
        stepType: 'commute',
        pillar: 'aerobic',
        plannedTime: fmt(totalOffset),
        durationMin: 15,
        title: '穿高支撑防震运动内衣 + 步行 15 分钟去 Equinox',
        benefit: '天然全身升温热身（白赚1800步）！高支撑内衣保护胸部不晃动不疼',
        spec: '15 分钟快走 · 水壶装满 500ml 水带上',
        waterMl: 500,
        completed: false
      });
      totalOffset += 15;
    }

    // 2. Main Equinox Workouts
    dayPlan.workouts.forEach((w, idx) => {
      const cat = catalogMap[w.catalogId];
      const extraMin =
        cat?.pillar === 'aerobic' ? phase.cardioExtraMin : 0;
      const dur = w.dur + extraMin;
      const stepBadge =
        cat?.pillar === 'anaerobic'
          ? `无氧动作`
          : cat?.pillar === 'aerobic'
            ? `燃脂有氧`
            : `放松拉伸`;

      seq.push({
        id: uid('step'),
        stepType: 'workout',
        catalogId: w.catalogId,
        pillar: cat?.pillar || 'anaerobic',
        plannedTime: fmt(totalOffset),
        durationMin: dur,
        title: cat ? cat.name : w.catalogId,
        benefit: cat?.benefit || '',
        machineEn: cat?.machineEn || '',
        spec: `${stepBadge} · ${w.spec}`,
        weightLog: '',
        completed: false
      });
      totalOffset += dur + (idx < dayPlan.workouts.length - 1 ? 2 : 0);
    });

    // 3. Walk 15 min home
    if (dayKey !== 'sun') {
      seq.push({
        id: uid('step'),
        stepType: 'commute',
        pillar: 'aerobic',
        plannedTime: fmt(totalOffset),
        durationMin: 15,
        title: '步行 15 分钟从 Equinox 回家（冷身排酸）',
        benefit: '平缓心率促进乳酸代谢，回家洗个温水澡超舒服',
        spec: '15 分钟轻松走（今日往返步行共30分钟达成！）',
        completed: false
      });
    }

    return seq;
  };

  const items = [];

  // 08:00 Wake up weigh-in + warm water
  items.push({
    id: uid('step'),
    stepType: 'wakeup',
    plannedTime: '08:00',
    durationMin: 5,
    title: '晨起如厕后空腹称重 + 喝温水 400ml',
    benefit: '唤醒肠道与全天脂肪水解代谢（看7日均线，不被单日数字影响心情）',
    spec: '饮水 +400ml · 可在卡片内顺手填今日体重',
    waterMl: 400,
    completed: false
  });

  // 08:30 Breakfast
  items.push({
    id: uid('step'),
    stepType: 'meal',
    mealSlot: 'breakfast',
    mealVariantIdx: bfIdx,
    plannedTime: '08:30',
    durationMin: 20,
    title: `早餐：${bf.title}`,
    benefit: bf.detail,
    spec: '吃饱去运动，绝不空腹硬扛',
    autoFood: bf.autoFood,
    completed: false
  });

  if (isMorningGym) {
    // 09:45 Gym block in morning
    items.push(...buildGymSequence(9, 45));

    // 12:30 Lunch
    items.push({
      id: uid('step'),
      stepType: 'meal',
      mealSlot: 'lunch',
      mealVariantIdx: lnIdx,
      plannedTime: '12:30',
      durationMin: 25,
      title: `午餐：${ln.title}`,
      benefit: ln.detail,
      spec: '进餐顺序：先喝水 ➔ 先吃蔬菜和瘦牛肉 ➔ 最后吃杂粮饭',
      autoFood: ln.autoFood,
      waterMl: 400,
      completed: false
    });

    // 15:30 Afternoon hydration + posture micro-break
    items.push({
      id: uid('step'),
      stepType: 'habit',
      plannedTime: '15:30',
      durationMin: 5,
      title: '下午茶补水 600ml + 站起收下巴扩胸 1 分钟',
      benefit: '预防下午嘴馋假性饥饿；若真饿可加餐1小杯无糖酸奶或10颗蓝莓',
      spec: '饮水 +600ml · 肩膀向后下沉放松',
      waterMl: 600,
      completed: false
    });

    // 18:30 Dinner
    items.push({
      id: uid('step'),
      stepType: 'meal',
      mealSlot: 'dinner',
      mealVariantIdx: dnIdx,
      plannedTime: '18:30',
      durationMin: 25,
      title: `晚餐：${dn.title}`,
      benefit: dn.detail,
      spec: '睡前 4 小时吃完，喝温水 400ml（晚8点后少喝水防肿）',
      autoFood: dn.autoFood,
      waterMl: 400,
      completed: false
    });
  } else {
    // Evening Gym Mode!
    // 10:30 Morning hydration
    items.push({
      id: uid('step'),
      stepType: 'habit',
      plannedTime: '10:30',
      durationMin: 5,
      title: '上午办公补水 500ml + 站起收下巴松肩',
      benefit: '保持上午代谢在线，避免久坐圆肩压迫胸口',
      spec: '饮水 +500ml',
      waterMl: 500,
      completed: false
    });

    // 12:30 Lunch
    items.push({
      id: uid('step'),
      stepType: 'meal',
      mealSlot: 'lunch',
      mealVariantIdx: lnIdx,
      plannedTime: '12:30',
      durationMin: 25,
      title: `午餐：${ln.title}`,
      benefit: ln.detail,
      spec: '先吃蔬菜和牛肉，最后吃杂粮饭，喝水 400ml',
      autoFood: ln.autoFood,
      waterMl: 400,
      completed: false
    });

    // 16:15 Pre-workout light fuel & water
    items.push({
      id: uid('step'),
      stepType: 'habit',
      plannedTime: '16:15',
      durationMin: 5,
      title: '练前补水 400ml（若饿可吃半根香蕉或1片全麦面包垫肚子）',
      benefit: '为傍晚 Equinox 训练储备能量，防止练完暴食',
      spec: '饮水 +400ml',
      waterMl: 400,
      completed: false
    });

    // 17:15 Evening Equinox sequence
    items.push(...buildGymSequence(17, 15));

    // 19:15 Post-workout Dinner
    items.push({
      id: uid('step'),
      stepType: 'meal',
      mealSlot: 'dinner',
      mealVariantIdx: dnIdx,
      plannedTime: '19:15',
      durationMin: 25,
      title: `练后晚餐：${dn.title}`,
      benefit: dn.detail,
      spec: '修复肌肉不长胖，配温水 200ml',
      autoFood: dn.autoFood,
      waterMl: 200,
      completed: false
    });
  }

  // 22:30 Bedtime Chest-Relief & Waist-Aligned Sleep Protocol!
  items.push({
    id: uid('step'),
    stepType: 'sleep',
    plannedTime: '22:30',
    durationMin: 5,
    title: '睡前护胸止痛抱枕法：胸前抱饱满长枕 + 双膝夹小枕',
    benefit:
      '侧睡时把上面那只手臂完整搭在胸前长枕上，彻底消除上臂和重力挤压胸部的疼痛！保证7.5小时好睡眠瘦腰最快',
    spec: '睡姿减压必做 Check · 远离熬夜皮质醇水桶腰',
    completed: false
  });

  return items;
}

export function buildFullWeekChecklist({
  cycleWeek = 1,
  scheduleMode = 'morning'
} = {}) {
  const days = {};
  ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach((k) => {
    days[k] = buildFullDayChecklist({ dayKey: k, cycleWeek, scheduleMode });
  });
  return days;
}
