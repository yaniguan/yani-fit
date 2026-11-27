import {
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  addDays,
  formatMonthLabel,
  formatWeekRange,
  getAllMondaysOverlappingRange,
  getMonthDateBounds
} from './dateUtils';
import { PILLAR_META } from './workoutCatalog';
import { convertFromKg, ensureWeekData, unitLabel } from './storage';

export function computeWeightsWithMovingAvg(weights = []) {
  const sorted = [...weights]
    .filter((w) => Number.isFinite(Number(w.weightKg)))
    .sort((a, b) => a.date.localeCompare(b.date));

  return sorted.map((entry, idx) => {
    const minDate = addDays(entry.date, -6);
    const windowVals = [];
    for (let j = idx; j >= 0; j -= 1) {
      if (sorted[j].date >= minDate) {
        windowVals.push(Number(sorted[j].weightKg));
      } else {
        break;
      }
    }
    const avg7dKg =
      windowVals.reduce((s, v) => s + v, 0) / (windowVals.length || 1);
    const prev = idx > 0 ? sorted[idx - 1] : null;
    const first = sorted[0];

    return {
      ...entry,
      weightKg: +Number(entry.weightKg).toFixed(2),
      avg7dKg: +avg7dKg.toFixed(2),
      diffFromPrevKg: prev ? +(entry.weightKg - prev.weightKg).toFixed(2) : 0,
      diffFromStartKg: first ? +(entry.weightKg - first.weightKg).toFixed(2) : 0
    };
  });
}

export function collectPeriodRecords(state, startStr, endStr, onlySavedWeeks = false) {
  const mondays = getAllMondaysOverlappingRange(startStr, endStr);
  const anySaved = mondays.some((m) => Boolean(state.weeks?.[m]));
  const dailyItems = [];

  mondays.forEach((mon) => {
    const weekObj =
      onlySavedWeeks && anySaved
        ? state.weeks?.[mon]
        : state.weeks?.[mon] || ensureWeekData(state, mon);
    if (!weekObj) return;

    WEEKDAY_KEYS.forEach((dayKey, idx) => {
      const dateStr = addDays(mon, idx);
      if (dateStr < startStr || dateStr > endStr) return;
      (weekObj.days?.[dayKey] || []).forEach((card) => {
        dailyItems.push({
          date: dateStr,
          weekdayKey: dayKey,
          weekdayLabel: WEEKDAY_LABELS[dayKey].short,
          ...card
        });
      });
    });
  });

  dailyItems.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.plannedTime || '99:99').localeCompare(b.plannedTime || '99:99');
  });

  const completedItems = dailyItems.filter((i) => i.completed);
  const totalCount = dailyItems.length;
  const completedCount = completedItems.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Only count actual physical exercise & active walk commute toward exercise minutes
  const isExerciseStep = (item) =>
    !item.stepType || item.stepType === 'workout' || item.stepType === 'commute';

  const completedWorkoutItems = completedItems.filter(isExerciseStep);
  const totalMinutes = completedWorkoutItems.reduce(
    (acc, i) => acc + (Number(i.durationMin) || 0),
    0
  );
  const activeDaysCount = new Set(completedItems.map((i) => i.date)).size;

  const byPillar = {
    anaerobic: { count: 0, minutes: 0 },
    aerobic: { count: 0, minutes: 0 },
    stretch: { count: 0, minutes: 0 }
  };
  completedWorkoutItems.forEach((item) => {
    const p = byPillar[item.pillar] ? item.pillar : 'anaerobic';
    byPillar[p].count += 1;
    byPillar[p].minutes += Number(item.durationMin) || 0;
  });

  // Collect Diet & Water records inside [startStr, endStr]
  const dietEntries = [];
  let curDate = startStr;
  let totalWaterMl = 0;
  let waterLoggedDays = 0;
  let totalBeef = 0;
  let totalEggs = 0;
  let totalVeg = 0;

  while (curDate <= endStr) {
    const dLog = state.dietLogs?.[curDate];
    if (dLog) {
      const hasAny =
        dLog.waterMl > 0 ||
        dLog.beefPortions > 0 ||
        dLog.eggsCount > 0 ||
        dLog.vegPortions > 0 ||
        dLog.meals?.breakfast ||
        dLog.meals?.lunch ||
        dLog.meals?.dinner ||
        dLog.meals?.snack;
      if (hasAny) {
        dietEntries.push({ date: curDate, ...dLog });
      }
      if (dLog.waterMl > 0) {
        totalWaterMl += Number(dLog.waterMl);
        waterLoggedDays += 1;
      }
      totalBeef += Number(dLog.beefPortions) || 0;
      totalEggs += Number(dLog.eggsCount) || 0;
      totalVeg += Number(dLog.vegPortions) || 0;
    }
    curDate = addDays(curDate, 1);
  }

  const dietSummary = {
    loggedDays: dietEntries.length,
    avgWaterMl: waterLoggedDays > 0 ? Math.round(totalWaterMl / waterLoggedDays) : 0,
    totalWaterMl,
    totalBeef: +totalBeef.toFixed(1),
    totalEggs: +totalEggs.toFixed(0),
    totalVeg: +totalVeg.toFixed(1)
  };

  // Weights
  const allWeights = computeWeightsWithMovingAvg(state.weights || []);
  const periodWeights = allWeights.filter((w) => w.date >= startStr && w.date <= endStr);

  let weightSummary = null;
  if (periodWeights.length > 0) {
    const first = periodWeights[0];
    const last = periodWeights[periodWeights.length - 1];
    const kgs = periodWeights.map((w) => w.weightKg);
    weightSummary = {
      count: periodWeights.length,
      startKg: first.weightKg,
      endKg: last.weightKg,
      changeKg: +(last.weightKg - first.weightKg).toFixed(2),
      minKg: Math.min(...kgs),
      maxKg: Math.max(...kgs),
      endAvg7dKg: last.avg7dKg
    };
  }

  return {
    startStr,
    endStr,
    dailyItems,
    completedItems,
    totalCount,
    completedCount,
    completionRate,
    totalMinutes,
    activeDaysCount,
    byPillar,
    dietEntries,
    dietSummary,
    periodWeights,
    allWeights,
    weightSummary
  };
}

export function buildWeekReportData(state, mondayStr) {
  const endStr = addDays(mondayStr, 6);
  return {
    type: 'weekly',
    label: `每周总结 (${formatWeekRange(mondayStr)})`,
    ...collectPeriodRecords(state, mondayStr, endStr, false)
  };
}

export function buildMonthReportData(state, monthKey) {
  const { startStr, endStr } = getMonthDateBounds(monthKey);
  return {
    type: 'monthly',
    label: `${formatMonthLabel(monthKey)} 月度总结`,
    ...collectPeriodRecords(state, startStr, endStr, true)
  };
}

export function formatReadableReport(report, unit = 'kg') {
  const uLabel = unitLabel(unit);
  const lines = [];
  lines.push(`# Yani Fit · ${report.label}`);
  lines.push(`区间：${report.startStr} ~ ${report.endStr}`);
  lines.push('');

  lines.push('## 1. 运动完成概览');
  lines.push(`- 运动打卡天数：${report.activeDaysCount} 天`);
  lines.push(
    `- 完成项目：${report.completedCount} / ${report.totalCount} 项 (${report.completionRate}%) · 共 ${report.totalMinutes} 分钟`
  );
  lines.push(
    `- 三合一结构：💪无氧 ${report.byPillar.anaerobic.minutes}分钟 · 🔥有氧 ${report.byPillar.aerobic.minutes}分钟 · 🧘拉伸 ${report.byPillar.stretch.minutes}分钟`
  );
  lines.push('');

  lines.push('## 2. 饮食与饮水摄取汇总');
  lines.push(`- 平均每日饮水：${report.dietSummary.avgWaterMl} ml（累计 ${report.dietSummary.totalWaterMl} ml）`);
  lines.push(
    `- 核心营养累计：🥩牛肉 ${report.dietSummary.totalBeef} 份 · 🥚鸡蛋 ${report.dietSummary.totalEggs} 颗 · 🥦蔬菜 ${report.dietSummary.totalVeg} 份`
  );
  lines.push('');

  lines.push('## 3. 体重变化');
  if (report.weightSummary) {
    const ws = report.weightSummary;
    const sign = ws.changeKg > 0 ? '+' : '';
    lines.push(
      `- 期初 → 期末：${convertFromKg(ws.startKg, unit)} ${uLabel} → ${convertFromKg(
        ws.endKg,
        unit
      )} ${uLabel}（${sign}${convertFromKg(ws.changeKg, unit)} ${uLabel}）`
    );
    lines.push(`- 7日移动均线：${convertFromKg(ws.endAvg7dKg, unit)} ${uLabel}`);
  } else {
    lines.push('- 本区间暂无称重记录');
  }
  lines.push('');

  if (report.completedItems.length > 0) {
    lines.push('## 4. 已完成训练明细');
    report.completedItems.forEach((it) => {
      const p = PILLAR_META[it.pillar]?.short || '运动';
      lines.push(
        `- ✅ ${it.date} (${it.weekdayLabel}) ${it.plannedTime || ''} [${p}] ${it.title} · ${
          it.durationMin
        }分钟${it.weightLog ? ` (${it.weightLog})` : ''}`
      );
    });
    lines.push('');
  }

  if (report.dietEntries.length > 0) {
    lines.push('## 5. 每日饮食与饮水记录');
    report.dietEntries.forEach((d) => {
      const mealTxt = [
        d.meals?.breakfast ? `早:${d.meals.breakfast}` : '',
        d.meals?.lunch ? `午:${d.meals.lunch}` : '',
        d.meals?.dinner ? `晚:${d.meals.dinner}` : '',
        d.meals?.snack ? `加:${d.meals.snack}` : ''
      ]
        .filter(Boolean)
        .join(' / ');
      lines.push(
        `- ${d.date}：💧水${d.waterMl || 0}ml | 🥩牛肉${d.beefPortions || 0}份 🥚蛋${
          d.eggsCount || 0
        }颗 🥦菜${d.vegPortions || 0}份${mealTxt ? ` | ${mealTxt}` : ''}`
      );
    });
  }

  return lines.join('\n');
}

export function formatWeightOnlyReport(allWeights, unit = 'kg') {
  const uLabel = unitLabel(unit);
  const lines = ['# Yani Fit · 体重与围度变化记录', ''];
  if (!allWeights.length) {
    lines.push('暂无体重记录。');
    return lines.join('\n');
  }
  const first = allWeights[0];
  const last = allWeights[allWeights.length - 1];
  const diff = +(last.weightKg - first.weightKg).toFixed(2);
  lines.push(
    `累计变化：${convertFromKg(first.weightKg, unit)} ${uLabel} → ${convertFromKg(
      last.weightKg,
      unit
    )} ${uLabel}（${diff > 0 ? '+' : ''}${convertFromKg(diff, unit)} ${uLabel}）`
  );
  lines.push('');
  allWeights.forEach((w) => {
    lines.push(
      `- ${w.date}：${convertFromKg(w.weightKg, unit)} ${uLabel}（7日均线 ${convertFromKg(
        w.avg7dKg,
        unit
      )} ${uLabel}）${w.note ? ` · ${w.note}` : ''}`
    );
  });
  return lines.join('\n');
}

function csvCell(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildAllInOneCsv(report) {
  const header = [
    '日期',
    '星期',
    '类型',
    '项目/餐次',
    '时长或数值',
    '是否完成',
    '详情备注'
  ];
  const rows = [];

  report.dailyItems.forEach((it) => {
    rows.push(
      [
        it.date,
        it.weekdayLabel,
        PILLAR_META[it.pillar]?.label || '运动',
        it.title,
        `${it.durationMin || 0}分钟`,
        it.completed ? '已完成' : '未完成',
        [it.plannedTime, it.weightLog, it.notes].filter(Boolean).join(' ')
      ].map(csvCell)
    );
  });

  report.dietEntries.forEach((d) => {
    rows.push(
      [
        d.date,
        '',
        '饮食与饮水',
        `水${d.waterMl || 0}ml / 牛肉${d.beefPortions || 0}份 / 鸡蛋${
          d.eggsCount || 0
        }颗 / 蔬菜${d.vegPortions || 0}份`,
        `${d.waterMl || 0}ml`,
        '已记录',
        [
          d.meals?.breakfast ? `早:${d.meals.breakfast}` : '',
          d.meals?.lunch ? `午:${d.meals.lunch}` : '',
          d.meals?.dinner ? `晚:${d.meals.dinner}` : '',
          d.meals?.snack ? `加:${d.meals.snack}` : ''
        ]
          .filter(Boolean)
          .join(' | ')
      ].map(csvCell)
    );
  });

  return '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function buildWeightsCsv(weightsList) {
  const header = [
    '日期',
    '体重(kg)',
    '体重(斤)',
    '体重(lbs)',
    '7日均线(kg)',
    '较起始变化(kg)',
    '腰围(cm)',
    '胸围(cm)',
    '臀围(cm)',
    '大腿围(cm)',
    '备注'
  ];
  const rows = weightsList.map((w) =>
    [
      w.date,
      w.weightKg,
      convertFromKg(w.weightKg, 'jin'),
      convertFromKg(w.weightKg, 'lbs'),
      w.avg7dKg,
      w.diffFromStartKg,
      w.waistCm || '',
      w.chestCm || '',
      w.hipCm || '',
      w.thighCm || '',
      w.note || ''
    ].map(csvCell)
  );
  return '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export async function shareOrDownloadFile({
  content,
  filename,
  mimeType = 'text/plain;charset=utf-8',
  title
}) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const file = new File([blob], filename, { type: mimeType });

    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: title || filename
      });
      return { ok: true };
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    return { ok: true };
  } catch (err) {
    if (err?.name === 'AbortError') return { ok: false };
    return { ok: false, error: err };
  }
}
