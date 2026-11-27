import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  GripVertical,
  HelpCircle,
  Moon,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  X
} from 'lucide-react';
import {
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  addDays,
  parseLocalDate,
  uid
} from '../utils/dateUtils';
import { PILLAR_META } from '../utils/workoutCatalog';
import {
  CYCLE_PHASES,
  MEAL_ROTATION_POOL,
  WEEKLY_COACH_WORKOUTS,
  buildFullDayChecklist,
  getPhaseByWeekNum
} from '../utils/planEngine';
import { convertFromKg, convertToKg, unitLabel } from '../utils/storage';
import AddWorkoutSheet from './AddWorkoutSheet';
import ExerciseGuideSheet from './ExerciseGuideSheet';

function getDayKeyFromDate(dateStr) {
  const jsDay = parseLocalDate(dateStr).getDay();
  return jsDay === 0 ? 'sun' : WEEKDAY_KEYS[jsDay - 1];
}

function getStepStyle(card) {
  if (card.stepType === 'meal') {
    return {
      badge:
        card.mealSlot === 'breakfast'
          ? '🌅 营养早餐'
          : card.mealSlot === 'lunch'
            ? '☀️ 减脂午餐'
            : '🌙 轻盈晚餐',
      color: '#16A34A',
      bg: '#DCFCE7',
      borderLeft: '#22C55E'
    };
  }
  if (card.stepType === 'wakeup') {
    return {
      badge: '⚖️ 晨起唤醒',
      color: '#0284C7',
      bg: '#E0F2FE',
      borderLeft: '#0EA5E9'
    };
  }
  if (card.stepType === 'habit') {
    return {
      badge: '💧 补水体态',
      color: '#0284C7',
      bg: '#E0F2FE',
      borderLeft: '#38BDF8'
    };
  }
  if (card.stepType === 'commute') {
    return {
      badge: '🚶‍♀️ 步行通勤',
      color: '#D97706',
      bg: '#FEF3C7',
      borderLeft: '#F59E0B'
    };
  }
  if (card.stepType === 'sleep') {
    return {
      badge: '🛌 护胸好眠',
      color: '#7C3AED',
      bg: '#F3E8FF',
      borderLeft: '#8B5CF6'
    };
  }
  const pm = PILLAR_META[card.pillar] || PILLAR_META.anaerobic;
  return {
    badge: `${pm.emoji} ${pm.short}`,
    color: pm.color,
    bg: pm.bg,
    borderLeft: pm.color
  };
}

export default function ScheduleView({
  selectedDate,
  onSelectDate,
  weekDaysData,
  cycleWeek,
  scheduleMode,
  onChangeCycleSettings,
  onUpdateWeekDays,
  onToggleStepEffects,
  dayWeightEntry,
  weightUnit,
  onChangeWeightUnit,
  onUpsertWeight,
  dietData,
  onHoverDropDayChange,
  onStartTimer,
  activeTimer,
  exerciseUnit,
  onToggleExerciseUnit,
  showToast
}) {
  const dayKey = getDayKeyFromDate(selectedDate);
  const dayLabel = WEEKDAY_LABELS[dayKey]?.short || '今天';
  const cards = weekDaysData?.[dayKey] || [];
  const phaseInfo = getPhaseByWeekNum(cycleWeek);
  const coachDayMeta = WEEKLY_COACH_WORKOUTS[dayKey] || WEEKLY_COACH_WORKOUTS.mon;

  const [expandedId, setExpandedId] = useState(null);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [guideTarget, setGuideTarget] = useState(null);
  const [showCycleModal, setShowCycleModal] = useState(false);
  const [morningWeightInput, setMorningWeightInput] = useState('');
  const [dragUI, setDragUI] = useState(null);

  const listRef = useRef(null);
  const dragRef = useRef(null);
  const swipeRef = useRef(null);

  useEffect(() => {
    if (dayWeightEntry) {
      setMorningWeightInput(String(convertFromKg(dayWeightEntry.weightKg, weightUnit)));
    } else {
      setMorningWeightInput('');
    }
  }, [dayWeightEntry, weightUnit, selectedDate]);

  const progress = useMemo(() => {
    const total = cards.length;
    const done = cards.filter((c) => c.completed).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [cards]);

  // Swipe left/right to switch date
  const handleTouchStart = (e) => {
    if (dragRef.current) return;
    const t = e.touches?.[0];
    if (t) swipeRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!swipeRef.current || dragRef.current) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - swipeRef.current.x;
    const dy = t.clientY - swipeRef.current.y;
    swipeRef.current = null;
    if (Math.abs(dx) > 68 && Math.abs(dy) < 42) {
      onSelectDate(addDays(selectedDate, dx < 0 ? 1 : -1));
    }
  };

  const updateDayCards = (nextList) => {
    onUpdateWeekDays({
      ...weekDaysData,
      [dayKey]: nextList
    });
  };

  // Toggle step completion + auto-sync water / beef / eggs / veggies!
  const handleToggleDone = (card, e) => {
    e?.stopPropagation();
    const nextCompleted = !card.completed;
    if (nextCompleted && navigator.vibrate) navigator.vibrate(14);

    const next = cards.map((c) =>
      c.id === card.id
        ? {
            ...c,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : null
          }
        : c
    );
    updateDayCards(next);
    onToggleStepEffects?.(selectedDate, card, nextCompleted);
  };

  // Rotate meal option ("🔄 换菜谱")
  const handleSwapMeal = (card, e) => {
    e.stopPropagation();
    const slot = card.mealSlot || 'lunch';
    const pool = MEAL_ROTATION_POOL[slot] || MEAL_ROTATION_POOL.lunch;
    const nextIdx = ((card.mealVariantIdx || 0) + 1) % pool.length;
    const picked = pool[nextIdx];
    const prefix =
      slot === 'breakfast' ? '早餐：' : slot === 'lunch' ? '午餐：' : '晚餐：';

    updateDayCards(
      cards.map((c) =>
        c.id === card.id
          ? {
              ...c,
              mealVariantIdx: nextIdx,
              title: `${prefix}${picked.title}`,
              benefit: picked.detail,
              autoFood: picked.autoFood
            }
          : c
      )
    );
    showToast?.('已切换同热量营养食谱');
  };

  const handleQuickMorningWeightSave = (card, e) => {
    e.preventDefault();
    e.stopPropagation();
    const kg = convertToKg(morningWeightInput, weightUnit);
    if (!kg || kg < 25 || kg > 300) {
      showToast?.('请输入有效的体重数字');
      return;
    }
    onUpsertWeight({
      id: dayWeightEntry?.id || uid('w'),
      date: selectedDate,
      weightKg: kg,
      note: dayWeightEntry?.note || '晨起空腹',
      waistCm: dayWeightEntry?.waistCm || '',
      chestCm: dayWeightEntry?.chestCm || '',
      hipCm: dayWeightEntry?.hipCm || '',
      thighCm: dayWeightEntry?.thighCm || ''
    });
    if (!card.completed) {
      handleToggleDone(card);
    } else {
      showToast?.('已更新今日晨重');
    }
  };

  const handlePatchCard = (cardId, patch) => {
    updateDayCards(cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)));
  };

  const handleDeleteCard = (cardId) => {
    updateDayCards(cards.filter((c) => c.id !== cardId));
    showToast?.('已移除该项');
  };

  const handleMoveCardToDay = (cardId, targetDayKey) => {
    if (targetDayKey === dayKey) return;
    const moving = cards.find((c) => c.id === cardId);
    if (!moving) return;
    const nextCur = cards.filter((c) => c.id !== cardId);
    const nextDest = [...(weekDaysData[targetDayKey] || []), moving].sort((a, b) =>
      (a.plannedTime || '99:99').localeCompare(b.plannedTime || '99:99')
    );
    onUpdateWeekDays({
      ...weekDaysData,
      [dayKey]: nextCur,
      [targetDayKey]: nextDest
    });
    showToast?.(`已移至 ${WEEKDAY_LABELS[targetDayKey].short}`);
  };

  const handleSwitchScheduleMode = (newMode) => {
    if (newMode === scheduleMode) return;
    // Rebuild today's (or untouched) checklist with new time layout while preserving completed statuses where titles/types match
    const rebuilt = buildFullDayChecklist({
      dayKey,
      cycleWeek,
      scheduleMode: newMode
    });
    onChangeCycleSettings({ cycleWeek, scheduleMode: newMode });
    updateDayCards(rebuilt);
    showToast?.(
      newMode === 'morning' ? '已切换为「上午去健身房」作息表' : '已切换为「傍晚去健身房」作息表'
    );
  };

  const handleResetDayPlan = () => {
    const fresh = buildFullDayChecklist({ dayKey, cycleWeek, scheduleMode });
    updateDayCards(fresh);
    setShowCycleModal(false);
    showToast?.(`已恢复${dayLabel}完整跟做计划`);
  };

  // Drag & Drop (within today + onto top Apple Calendar weekday circles)
  const evaluateDragPosition = (clientX, clientY, draggedId) => {
    const dayBtns = Array.from(document.querySelectorAll('[data-cal-day-key]'));
    for (let i = 0; i < dayBtns.length; i += 1) {
      const r = dayBtns[i].getBoundingClientRect();
      if (
        clientX >= r.left - 4 &&
        clientX <= r.right + 4 &&
        clientY >= r.top - 8 &&
        clientY <= r.bottom + 10
      ) {
        return {
          hoverDayKey: dayBtns[i].getAttribute('data-cal-day-key'),
          insertIndex: null
        };
      }
    }

    const container = listRef.current;
    if (!container) return { hoverDayKey: null, insertIndex: 0 };
    const nodes = Array.from(
      container.querySelectorAll('[data-timeline-card-id]')
    ).filter((n) => n.getAttribute('data-timeline-card-id') !== draggedId);

    let insertIndex = nodes.length;
    for (let i = 0; i < nodes.length; i += 1) {
      const r = nodes[i].getBoundingClientRect();
      if (clientY < (r.top + r.bottom) / 2) {
        insertIndex = i;
        break;
      }
    }
    return { hoverDayKey: null, insertIndex };
  };

  const handleDragStart = (e, idx, card) => {
    e.preventDefault();
    e.stopPropagation();
    const cardEl = e.currentTarget.closest('[data-timeline-card-id]');
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    if (navigator.vibrate) navigator.vibrate(10);

    const init = {
      sourceIndex: idx,
      card,
      left: rect.left,
      width: rect.width,
      offsetY: e.clientY - rect.top,
      clientX: e.clientX,
      clientY: e.clientY,
      hoverDayKey: null,
      insertIndex: idx
    };
    dragRef.current = init;
    setDragUI(init);
  };

  useEffect(() => {
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      e.preventDefault();
      d.clientX = e.clientX;
      d.clientY = e.clientY;
      const hit = evaluateDragPosition(e.clientX, e.clientY, d.card.id);
      d.hoverDayKey = hit.hoverDayKey;
      d.insertIndex = hit.insertIndex;
      onHoverDropDayChange?.(hit.hoverDayKey);
      setDragUI({ ...d });
    };

    const onEnd = () => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      setDragUI(null);
      onHoverDropDayChange?.(null);

      if (d.hoverDayKey && d.hoverDayKey !== dayKey) {
        const nextCur = cards.filter((c) => c.id !== d.card.id);
        const nextDest = [...(weekDaysData[d.hoverDayKey] || []), d.card];
        onUpdateWeekDays({
          ...weekDaysData,
          [dayKey]: nextCur,
          [d.hoverDayKey]: nextDest
        });
        if (navigator.vibrate) navigator.vibrate(15);
        showToast?.(`已移至 ${WEEKDAY_LABELS[d.hoverDayKey].short}`);
        return;
      }

      if (
        d.insertIndex !== null &&
        d.insertIndex !== undefined &&
        d.insertIndex !== d.sourceIndex
      ) {
        const arr = [...cards];
        const [moved] = arr.splice(d.sourceIndex, 1);
        if (moved) {
          arr.splice(d.insertIndex, 0, moved);
          onUpdateWeekDays({
            ...weekDaysData,
            [dayKey]: arr
          });
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [cards, dayKey, weekDaysData, onUpdateWeekDays, onHoverDropDayChange, showToast]);

  const uLabel = unitLabel(weightUnit);
  const remainingForDrop = dragUI
    ? cards.filter((c) => c.id !== dragUI.card.id)
    : cards;

  return (
    <div
      className="day-page-wrap"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Coach Daily Focus & Progress Card */}
      <div className="coach-hero-card">
        <div className="coach-hero-top">
          <button
            type="button"
            className="cycle-phase-pill"
            onClick={() => setShowCycleModal(true)}
          >
            <Sparkles size={13} />
            <span>
              第 {cycleWeek}/12 周 · {phaseInfo.shortName} (切换)
            </span>
          </button>

          <div className="mode-toggle-mini">
            <button
              type="button"
              className={scheduleMode !== 'evening' ? 'active' : ''}
              onClick={() => handleSwitchScheduleMode('morning')}
            >
              <Sun size={12} /> 上午练
            </button>
            <button
              type="button"
              className={scheduleMode === 'evening' ? 'active' : ''}
              onClick={() => handleSwitchScheduleMode('evening')}
            >
              <Sunset size={12} /> 傍晚练
            </button>
          </div>
        </div>

        <div className="coach-day-headline">{coachDayMeta.dayTheme}</div>
        <div className="coach-day-why">{coachDayMeta.coachWhy}</div>

        {/* Progress Bar */}
        <div className="coach-prog-row">
          <div className="coach-prog-bar">
            <div className="coach-prog-fill" style={{ width: `${progress.pct}%` }} />
          </div>
          <span className="coach-prog-txt">
            今日已 Check <strong>{progress.done}</strong>/{progress.total}
          </span>
        </div>

        {/* Live Daily Snapshot Pills */}
        <div className="coach-live-pills">
          <span>💧 饮水 {dietData?.waterMl || 0}/{phaseInfo.waterTargetMl}ml</span>
          <span>🥩 牛肉 {dietData?.beefPortions || 0}份</span>
          <span>🥚 鸡蛋 {dietData?.eggsCount || 0}颗</span>
          <span>🥦 蔬菜 {dietData?.vegPortions || 0}份</span>
        </div>
      </div>

      {/* Step-by-Step Brainless Checklist */}
      <div className="timeline-header-bar">
        <span className="timeline-title">从早到晚无脑跟做清单</span>
        <span className="timeline-hint">做完一项打勾一项 ✓</span>
      </div>

      <div className="apple-timeline-list" ref={listRef}>
        {cards.map((card, idx) => {
          const styleMeta = getStepStyle(card);
          const isExpanded = expandedId === card.id;
          const isDraggingThis = dragUI?.card.id === card.id;
          const isTimerRunning = activeTimer?.cardId === card.id;
          const isMeal = card.stepType === 'meal';
          const isWorkout = card.stepType === 'workout';
          const isWakeup = card.stepType === 'wakeup';

          const remIdx = remainingForDrop.findIndex((rc) => rc.id === card.id);
          const showDropBefore =
            dragUI &&
            !dragUI.hoverDayKey &&
            remIdx !== -1 &&
            dragUI.insertIndex === remIdx;
          const showDropAfter =
            dragUI &&
            !dragUI.hoverDayKey &&
            remIdx !== -1 &&
            remIdx === remainingForDrop.length - 1 &&
            dragUI.insertIndex === remainingForDrop.length;

          return (
            <React.Fragment key={card.id}>
              {showDropBefore && <div className="ios-drop-line" />}

              <div
                data-timeline-card-id={card.id}
                className={`timeline-row ${card.completed ? 'is-done' : ''} ${
                  isDraggingThis ? 'is-dragging' : ''
                }`}
              >
                {/* Left Time Column */}
                <div className="timeline-time-col">
                  <span className="tl-time-txt">{card.plannedTime || '08:00'}</span>
                  {card.durationMin > 0 && (
                    <span className="tl-dur-txt">{card.durationMin}m</span>
                  )}
                  <div className="tl-vert-line" />
                </div>

                {/* Right Step Card */}
                <div
                  className={`tl-event-card ${isTimerRunning ? 'timer-glow' : ''}`}
                  style={{ borderLeftColor: styleMeta.borderLeft }}
                >
                  <div
                    className="tl-card-face"
                    onClick={() => setExpandedId(isExpanded ? null : card.id)}
                  >
                    <button
                      type="button"
                      className={`ios-check-btn ${card.completed ? 'checked' : ''}`}
                      onClick={(e) => handleToggleDone(card, e)}
                      aria-label={card.completed ? '取消打卡' : '打卡完成'}
                    >
                      {card.completed && <Check size={15} strokeWidth={3} />}
                    </button>

                    <div className="tl-card-mid">
                      <div className="tl-badges-line">
                        <span
                          className="tl-pillar-badge"
                          style={{ color: styleMeta.color, background: styleMeta.bg }}
                        >
                          {styleMeta.badge}
                        </span>
                        {card.spec && <span className="tl-spec-txt">{card.spec}</span>}
                        {card.weightLog && (
                          <span className="tl-weight-chip">{card.weightLog}</span>
                        )}
                      </div>

                      <div className="tl-card-title">{card.title}</div>

                      {card.benefit && (
                        <div className="tl-card-benefit">{card.benefit}</div>
                      )}
                    </div>

                    <div className="tl-card-actions">
                      {isMeal && (
                        <button
                          type="button"
                          className="tl-how-btn swap"
                          onClick={(e) => handleSwapMeal(card, e)}
                          title="换个同热量食谱"
                        >
                          <RefreshCw size={13} />
                          <span>换菜</span>
                        </button>
                      )}

                      {isWorkout && (
                        <button
                          type="button"
                          className="tl-how-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGuideTarget({
                              catalogId: card.catalogId,
                              card
                            });
                          }}
                        >
                          <HelpCircle size={14} />
                          <span>图解</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="tl-drag-grip"
                        onPointerDown={(e) => handleDragStart(e, idx, card)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label="拖拽排序"
                      >
                        <GripVertical size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Inline Morning Weight Quick Box right on Step 1! */}
                  {isWakeup && (
                    <form
                      className="wakeup-inline-weight"
                      onClick={(e) => e.stopPropagation()}
                      onSubmit={(e) => handleQuickMorningWeightSave(card, e)}
                    >
                      <input
                        type="number"
                        step="0.1"
                        inputMode="decimal"
                        placeholder={`顺手填晨重 (${uLabel})`}
                        value={morningWeightInput}
                        onChange={(e) => setMorningWeightInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className=" wakeup-unit-btn"
                        onClick={() =>
                          onChangeWeightUnit(weightUnit === 'jin' ? 'kg' : 'jin')
                        }
                      >
                        {uLabel}
                      </button>
                      <button type="submit" className="wakeup-save-btn">
                        {dayWeightEntry ? '已记✓' : '记体重'}
                      </button>
                    </form>
                  )}

                  {/* Expanded Controls */}
                  {isExpanded && (
                    <div className="tl-card-drawer">
                      <div className="tl-drawer-row">
                        <div className="tl-mini-field">
                          <label>时间</label>
                          <input
                            type="time"
                            value={card.plannedTime || '08:00'}
                            onChange={(e) =>
                              handlePatchCard(card.id, { plannedTime: e.target.value })
                            }
                          />
                        </div>

                        <div className="tl-mini-field">
                          <label>时长(分)</label>
                          <div className="ios-stepper">
                            <button
                              type="button"
                              onClick={() =>
                                handlePatchCard(card.id, {
                                  durationMin: Math.max(
                                    5,
                                    (Number(card.durationMin) || 15) - 5
                                  )
                                })
                              }
                            >
                              -5
                            </button>
                            <span>{card.durationMin || 10}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handlePatchCard(card.id, {
                                  durationMin: (Number(card.durationMin) || 15) + 5
                                })
                              }
                            >
                              +5
                            </button>
                          </div>
                        </div>

                        {(isWorkout || card.stepType === 'commute') && (
                          <button
                            type="button"
                            className={`tl-timer-btn ${isTimerRunning ? 'running' : ''}`}
                            onClick={() =>
                              onStartTimer({
                                cardId: card.id,
                                dayKey,
                                dateStr: selectedDate,
                                cardTitle: card.title
                              })
                            }
                          >
                            <Play size={13} />
                            {isTimerRunning ? '计时中' : '开始计时'}
                          </button>
                        )}
                      </div>

                      {/* Edit meal text or workout weight freely */}
                      {isMeal ? (
                        <div className="tl-weight-input-row">
                          <input
                            type="text"
                            placeholder="如果今天吃了别的，可直接修改内容..."
                            value={card.title}
                            onChange={(e) =>
                              handlePatchCard(card.id, { title: e.target.value })
                            }
                          />
                        </div>
                      ) : (
                        isWorkout &&
                        card.pillar === 'anaerobic' && (
                          <div className="tl-weight-input-row">
                            <input
                              type="text"
                              placeholder={`记录器械重量（选填，如 20 ${exerciseUnit} × 12次）`}
                              value={card.weightLog || ''}
                              onChange={(e) =>
                                handlePatchCard(card.id, { weightLog: e.target.value })
                              }
                            />
                            <button type="button" onClick={onToggleExerciseUnit}>
                              {exerciseUnit}
                            </button>
                          </div>
                        )
                      )}

                      <div className="tl-drawer-footer">
                        <div className="tl-move-week">
                          <span>改到：</span>
                          {WEEKDAY_KEYS.map((wk) => (
                            <button
                              type="button"
                              key={wk}
                              disabled={wk === dayKey}
                              className={wk === dayKey ? 'cur' : ''}
                              onClick={() => handleMoveCardToDay(card.id, wk)}
                            >
                              {WEEKDAY_LABELS[wk].tiny}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="tl-del-btn"
                          onClick={() => handleDeleteCard(card.id)}
                        >
                          <Trash2 size={14} /> 删除
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {showDropAfter && <div className="ios-drop-line" />}
            </React.Fragment>
          );
        })}
      </div>

      <button
        type="button"
        className="bottom-dashed-add-btn"
        onClick={() => setShowAddSheet(true)}
      >
        <Plus size={16} /> 额外添加运动或自定义事项
      </button>

      {/* Dragging Ghost */}
      {dragUI && (
        <div
          className="ios-drag-ghost"
          style={{
            top: `${dragUI.clientY - dragUI.offsetY}px`,
            left: `${dragUI.left}px`,
            width: `${dragUI.width}px`
          }}
        >
          <div className="ghost-badge">
            {dragUI.hoverDayKey
              ? `松手移至 ${WEEKDAY_LABELS[dragUI.hoverDayKey]?.short}`
              : '上下拖动调整时间顺序'}
          </div>
          <div className="ghost-title">{dragUI.card.title}</div>
        </div>
      )}

      {/* Add Extra Workout / Item Sheet */}
      <AddWorkoutSheet
        isOpen={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        dayLabel={dayLabel}
        defaultPillar="anaerobic"
        onAddCard={(newCard) => {
          updateDayCards(
            [...cards, { ...newCard, stepType: 'workout' }].sort((a, b) =>
              (a.plannedTime || '99:99').localeCompare(b.plannedTime || '99:99')
            )
          );
          showToast?.(`已加入「${newCard.title}」`);
        }}
        onOpenGuide={(cid) => setGuideTarget({ catalogId: cid, card: null })}
      />

      {/* Exercise Guide Sheet */}
      {guideTarget && (
        <ExerciseGuideSheet
          catalogId={guideTarget.catalogId}
          fallbackCard={guideTarget.card}
          onClose={() => setGuideTarget(null)}
        />
      )}

      {/* 12-Week Cycle & Coach Settings Modal */}
      {showCycleModal && (
        <div className="ios-backdrop" onClick={() => setShowCycleModal(false)}>
          <div className="ios-sheet tall" onClick={(e) => e.stopPropagation()}>
            <div className="ios-sheet-grabber" />
            <div className="sheet-head-row">
              <div>
                <h3 className="ios-sheet-title">12 周健康减脂周期计划</h3>
                <p className="ios-sheet-sub">
                  每日目标：{phaseInfo.calorieTarget} · 蛋白质 {phaseInfo.proteinTarget} · 饮水{' '}
                  {phaseInfo.waterTargetMl}ml
                </p>
              </div>
              <button
                className="ios-close-circle"
                onClick={() => setShowCycleModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="ios-sheet-scroll">
              <label className="ios-field-label" style={{ display: 'block', marginBottom: 8 }}>
                选择你当前处于第几周（自动调整有氧时长与进阶强度）：
              </label>
              <div className="week-12-grid">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
                  <button
                    type="button"
                    key={w}
                    className={`week-num-btn ${cycleWeek === w ? 'active' : ''}`}
                    onClick={() =>
                      onChangeCycleSettings({ cycleWeek: w, scheduleMode })
                    }
                  >
                    第{w}周
                  </button>
                ))}
              </div>

              <div className="formula-reasons-list" style={{ marginTop: 14 }}>
                {CYCLE_PHASES.map((p) => (
                  <div
                    key={p.phase}
                    className={`formula-reason-card ${
                      phaseInfo.phase === p.phase ? 'active-phase-card' : ''
                    }`}
                  >
                    <div className="fr-badge">{p.name}</div>
                    <p>{p.goal}</p>
                    <p style={{ marginTop: 4, fontSize: 12, color: '#6b7280' }}>
                      💡 {p.setsNote}
                    </p>
                  </div>
                ))}

                <div className="formula-reason-card">
                  <div className="fr-badge">
                    <Moon size={13} style={{ verticalAlign: '-2px' }} /> 护胸止痛与告别手臂挤压要点
                  </div>
                  <p>
                    1. <strong>运动必穿高支撑防震内衣</strong>（哪怕只是爬坡走）；
                    <br />
                    2. <strong>夜晚侧睡胸前抱长枕</strong>，把上方手臂搭在枕头上，胸口立刻不压不疼；
                    <br />
                    3. 随着前 4–6 周减重消脂 + 周一/周四开肩薄背训练，腋下胸侧变薄后，手臂自然下垂就会重新拥有舒适空间！
                  </p>
                </div>
              </div>

              <div className="formula-actions-stack">
                <button
                  type="button"
                  className="ios-secondary-btn full-w"
                  onClick={handleResetDayPlan}
                >
                  <RotateCcw size={15} /> 用第 {cycleWeek} 周标准重新生成{dayLabel}清单
                </button>
                <button
                  type="button"
                  className="ios-primary-btn full-w"
                  onClick={() => setShowCycleModal(false)}
                >
                  继续打卡
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
