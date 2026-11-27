export const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const WEEKDAY_LABELS = {
  mon: { short: '周一', tiny: '一', en: 'Mon' },
  tue: { short: '周二', tiny: '二', en: 'Tue' },
  wed: { short: '周三', tiny: '三', en: 'Wed' },
  thu: { short: '周四', tiny: '四', en: 'Thu' },
  fri: { short: '周五', tiny: '五', en: 'Fri' },
  sat: { short: '周六', tiny: '六', en: 'Sat' },
  sun: { short: '周日', tiny: '日', en: 'Sun' }
};

export function toDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateStr, days) {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + days);
  return toDateStr(dt);
}

export function getMondayOfDate(dateStr = toDateStr()) {
  const dt = parseLocalDate(dateStr);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toDateStr(dt);
}

export function getWeekDatesMap(mondayStr) {
  const map = {};
  WEEKDAY_KEYS.forEach((key, idx) => {
    map[key] = addDays(mondayStr, idx);
  });
  return map;
}

export function formatShortMonthDay(dateStr) {
  if (!dateStr) return '';
  const [, m, d] = dateStr.split('-');
  return `${Number(m)}/${Number(d)}`;
}

export function formatWeekRange(mondayStr) {
  const sundayStr = addDays(mondayStr, 6);
  const [y1, m1, d1] = mondayStr.split('-').map(Number);
  const [y2, m2, d2] = sundayStr.split('-').map(Number);
  if (y1 === y2) {
    return `${m1}月${d1}日 – ${m2}月${d2}日`;
  }
  return `${y1}/${m1}/${d1} – ${y2}/${m2}/${d2}`;
}

export function getMonthKey(dateStr = toDateStr()) {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1, 12, 0, 0);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${y}年 ${m}月`;
}

export function getMonthDateBounds(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const start = new Date(y, m - 1, 1, 12, 0, 0);
  const end = new Date(y, m, 0, 12, 0, 0);
  return {
    startStr: toDateStr(start),
    endStr: toDateStr(end),
    daysInMonth: end.getDate()
  };
}

export function getAllMondaysOverlappingRange(startStr, endStr) {
  const firstMonday = getMondayOfDate(startStr);
  const mondays = [];
  let cur = firstMonday;
  while (cur <= endStr) {
    mondays.push(cur);
    cur = addDays(cur, 7);
  }
  return mondays;
}

export function formatCurrentHHMM(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
