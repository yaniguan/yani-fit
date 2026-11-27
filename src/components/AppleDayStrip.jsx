import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  addDays,
  getMondayOfDate,
  getWeekDatesMap,
  parseLocalDate,
  toDateStr
} from '../utils/dateUtils';

const FULL_WEEKDAY_ZH = [
  '星期日',
  '星期一',
  '星期二',
  '星期三',
  '星期四',
  '星期五',
  '星期六'
];

/**
 * Apple Calendar iOS 风格顶部日期选择器：
 * - 显示当前年月 + 左/右切周 + 「今天」快速定位
 * - 一排 7 个星期与日期圆圈，底部带小圆点（绿色=有训练完成，蓝色=有饮食饮水记录）
 * - 支持将训练卡片直接拖拽到某个星期圆圈上实现跨天移动（hoverDropDayKey）
 */
export default function AppleDayStrip({
  selectedDate,
  onSelectDate,
  weekDaysData,
  dietLogs,
  hoverDropDayKey = null
}) {
  const todayStr = toDateStr();
  const mondayStr = getMondayOfDate(selectedDate);
  const weekDates = getWeekDatesMap(mondayStr);

  const selDt = parseLocalDate(selectedDate);
  const yearMonthTitle = `${selDt.getFullYear()}年 ${selDt.getMonth() + 1}月`;
  const fullDateSub = `${selDt.getMonth() + 1}月${selDt.getDate()}日 ${
    FULL_WEEKDAY_ZH[selDt.getDay()]
  }`;

  return (
    <div className="apple-cal-bar">
      <div className="apple-cal-top">
        <div className="apple-cal-month-group">
          <span className="apple-cal-month">{yearMonthTitle}</span>
          <span className="apple-cal-date-sub">{fullDateSub}</span>
        </div>

        <div className="apple-cal-nav">
          {selectedDate !== todayStr && (
            <button
              type="button"
              className="cal-today-pill"
              onClick={() => onSelectDate(todayStr)}
            >
              今天
            </button>
          )}
          <button
            type="button"
            className="cal-week-arrow"
            onClick={() => onSelectDate(addDays(selectedDate, -7))}
            aria-label="上一周"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="cal-week-arrow"
            onClick={() => onSelectDate(addDays(selectedDate, 7))}
            aria-label="下一周"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="apple-week-row">
        {WEEKDAY_KEYS.map((dayKey) => {
          const dStr = weekDates[dayKey];
          const dayNum = Number(dStr.split('-')[2]);
          const isSelected = dStr === selectedDate;
          const isToday = dStr === todayStr;
          const isDropHover = hoverDropDayKey === dayKey;

          const cards = weekDaysData?.[dayKey] || [];
          const doneCount = cards.filter((c) => c.completed).length;
          const allWorkoutDone = cards.length > 0 && doneCount === cards.length;
          const someWorkoutDone = doneCount > 0 && !allWorkoutDone;

          const diet = dietLogs?.[dStr];
          const hasDiet =
            diet &&
            (diet.waterMl > 0 ||
              diet.beefPortions > 0 ||
              diet.eggsCount > 0 ||
              diet.vegPortions > 0 ||
              diet.meals?.breakfast ||
              diet.meals?.lunch ||
              diet.meals?.dinner ||
              diet.meals?.snack);

          return (
            <button
              type="button"
              key={dayKey}
              data-cal-day-key={dayKey}
              data-cal-date={dStr}
              className={`apple-day-cell ${isSelected ? 'selected' : ''} ${
                isToday ? 'today' : ''
              } ${isDropHover ? 'drop-hover' : ''}`}
              onClick={() => onSelectDate(dStr)}
            >
              <span className="apple-weekday-lbl">{WEEKDAY_LABELS[dayKey].tiny}</span>
              <span className="apple-day-circle">{dayNum}</span>
              <span className="apple-dots-row">
                <span
                  className={`cal-dot ${
                    allWorkoutDone
                      ? 'workout-done'
                      : someWorkoutDone
                        ? 'workout-part'
                        : ''
                  }`}
                />
                {hasDiet && <span className="cal-dot diet-logged" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
