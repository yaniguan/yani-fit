import { buildDefaultWeekDays } from './workoutCatalog';
import { getMondayOfDate, toDateStr, uid, WEEKDAY_KEYS } from './dateUtils';

const STORAGE_KEY = 'yani_fit_v2_state';

export function emptyDayDiet() {
  return {
    waterMl: 0,
    waterGoalMl: 2000,
    beefPortions: 0, // 1份 ≈ 100g 掌心大小熟牛肉
    eggsCount: 0,    // 颗
    vegPortions: 0,  // 拳头份数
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
    version: 2,
    weightUnit: 'kg', // 'kg' | 'jin' | 'lbs'
    exerciseUnit: 'lbs',
    customTemplateDays: null,
    weeks: {
      [currentMonday]: {
        monday: currentMonday,
        days: buildDefaultWeekDays()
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
      id: uid('card'),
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
  const baseDays = state.customTemplateDays
    ? cloneWeekDays(state.customTemplateDays)
    : buildDefaultWeekDays();
  return {
    monday: mondayStr,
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
    if (!raw) return createInitialState();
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
    // Ignore quota errors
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
