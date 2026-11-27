import { buildFullWeekChecklist } from './planEngine';
import { getMondayOfDate, toDateStr, uid, WEEKDAY_KEYS } from './dateUtils';

const STORAGE_KEY = 'yani_fit_v3_coach_state';

export function emptyDayDiet() {
  return {
    waterMl: 0,
    waterGoalMl: 2300,
    beefPortions: 0,
    eggsCount: 0,
    vegPortions: 0,
    meals: {
      breakfast: '',
      lunch: '',
      dinner: '',
      snack: ''
    },
    note: ''
  };
}

export function createInitialState() {
  const today = toDateStr();
  const currentMonday = getMondayOfDate(today);

  return {
    version: 3,
    cycleWeek: 1, // 1..12 (12周减脂周期)
    scheduleMode: 'morning', // 'morning' (上午去健身房) | 'evening' (傍晚去健身房)
    weightUnit: 'jin', // 'jin' | 'kg' | 'lbs' (默认斤，同时双显kg)
    exerciseUnit: 'lbs', // Equinox 器械默认 lbs
    customTemplateDays: null,
    weeks: {
      [currentMonday]: {
        monday: currentMonday,
        cycleWeek: 1,
        scheduleMode: 'morning',
        days: buildFullWeekChecklist({ cycleWeek: 1, scheduleMode: 'morning' })
      }
    },
    dietLogs: {},
    weights: [],
    activeTimer: null
  };
}

export function cloneWeekDays(templateDays) {
  const out = {};
  WEEKDAY_KEYS.forEach((k) => {
    out[k] = (templateDays[k] || []).map((card) => ({
      ...card,
      id: uid('step'),
      completed: false,
      completedAt: null
    }));
  });
  return out;
}

export function ensureWeekData(state, mondayStr) {
  if (state.weeks && state.weeks[mondayStr]) {
    return state.weeks[mondayStr];
  }
  const cw = state.cycleWeek || 1;
  const sm = state.scheduleMode || 'morning';
  const baseDays = state.customTemplateDays
    ? cloneWeekDays(state.customTemplateDays)
    : buildFullWeekChecklist({ cycleWeek: cw, scheduleMode: sm });

  return {
    monday: mondayStr,
    cycleWeek: cw,
    scheduleMode: sm,
    days: baseDays
  };
}

export function getDietForDate(state, dateStr) {
  return {
    ...emptyDayDiet(),
    ...(state.dietLogs?.[dateStr] || {}),
    meals: {
      ...emptyDayDiet().meals,
      ...(state.dietLogs?.[dateStr]?.meals || {})
    }
  };
}

export function loadAppState() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Carry over weights if user recorded any in v2
      const v2Raw = localStorage.getItem('yani_fit_v2_state');
      const init = createInitialState();
      if (v2Raw) {
        const v2 = JSON.parse(v2Raw);
        if (Array.isArray(v2?.weights) && v2.weights.length > 0) {
          init.weights = v2.weights;
        }
      }
      return init;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    return {
      ...createInitialState(),
      ...parsed
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function convertFromKg(kg, unit = 'kg') {
  const num = Number(kg);
  if (!Number.isFinite(num)) return '';
  if (unit === 'jin') return +(num * 2).toFixed(1);
  if (unit === 'lbs') return +(num * 2.20462262).toFixed(1);
  return +num.toFixed(1);
}

export function convertToKg(val, unit = 'kg') {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (unit === 'jin') return +(num / 2).toFixed(2);
  if (unit === 'lbs') return +(num / 2.20462262).toFixed(2);
  return +num.toFixed(2);
}

export function unitLabel(unit) {
  if (unit === 'jin') return '斤';
  if (unit === 'lbs') return 'lbs';
  return 'kg';
}
