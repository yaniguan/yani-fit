import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  HelpCircle,
  Lightbulb,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  X
} from 'lucide-react';
import {
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  addDays,
  parseLocalDate
} from '../utils/dateUtils';
import {
  DAILY_RECOMMENDED_COMBOS,
  GOLDEN_FORMULA_TIPS,
  PILLAR_META,
  createScheduleCardFromCatalog
} from '../utils/workoutCatalog';
import AddWorkoutSheet from './AddWorkoutSheet';
import ExerciseGuideSheet from './ExerciseGuideSheet';

function getDayKeyFromDate(dateStr) {
  const jsDay = parseLocalDate(dateStr).getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 'sun' : WEEKDAY_KEYS[jsDay - 1];
}

export default function ScheduleView({
  selectedDate,
  onSelectDate,
  weekDaysData,
  onUpdateWeekDays,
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

  const [expandedId, setExpandedId] = useState(null);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [addDefaultPillar, setAddDefaultPillar] = useState('anaerobic');
  const [guideTarget, setGuideTarget] = useState(null); // { catalogId, card }
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [dragUI, setDragUI] = useState(null);

  const listRef = useRef(null);
  const dragRef = useRef(null);
  const touchSwipeRef = useRef(null);

  // Day breakdown by 無氧 / 有氧 / 拉伸
  const summary = useMemo(() => {
    const res = {
      anaerobic: 0,
      aerobic: 0,
      stretch: 0,
      totalMin: 0,
      doneCount: 0,
      totalCount: cards.length
    };
    cards.forEach((c) => {
      const m = Number(c.durationMin) || 0;
      const p = res[c.pillar] !== undefined ? c.pillar : 'anaerobic';
      res[p] += m;
      res.totalMin += m;
      if (c.completed) res.doneCount += 1;
    });
    return res;
  }, [cards]);

  // Horizontal swipe left/right to switch previous/next day (Apple Calendar feel)
  const handleTouchStart = (e) => {
    if (dragRef.current) return;
    const t = e.touches?.[0];
    if (!t) return;
    touchSwipeRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchSwipeRef.current || dragRef.current) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - touchSwipeRef.current.x;
    const dy = t.clientY - touchSwipeRef.current.y;
    touchSwipeRef.current = null;
    if (Math.abs(dx) > 68 && Math.abs(dy) < 42) {
      if (dx < 0) {
        onSelectDate(addDays(selectedDate, 1));
      } else {
        onSelectDate(addDays(selectedDate, -1));
      }
    }
  };

  // Card mutations
  const updateDayCards = (nextList) => {
    onUpdateWeekDays({
      ...weekDaysData,
      [dayKey]: nextList
    });
  };

  const handleToggleDone = (cardId, e) => {
    e.stopPropagation();
    const next = cards.map((c) => {
      if (c.id !== cardId) return c;
      const completed = !c.completed;
      if (completed && navigator.vibrate) navigator.vibrate(12);
      return {
        ...c,
        completed,
        completedAt: completed ? new Date().toISOString() : null
      };
    });
    updateDayCards(next);
  };

  const handlePatchCard = (cardId, patch) => {
    updateDayCards(cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)));
  };

  const handleDeleteCard = (cardId) => {
    updateDayCards(cards.filter((c) => c.id !== cardId));
    showToast?.('已删除该项运动');
  };

  const handleMoveCardToDay = (cardId, targetDayKey) => {
    if (targetDayKey === dayKey) return;
    const moving = cards.find((c) => c.id === cardId);
    if (!moving) return;
    const nextCurrent = cards.filter((c) => c.id !== cardId);
    const nextDest = [...(weekDaysData[targetDayKey] || []), moving].sort((a, b) =>
      (a.plannedTime || '99:99').localeCompare(b.plannedTime || '99:99')
    );
    onUpdateWeekDays({
      ...weekDaysData,
      [dayKey]: nextCurrent,
      [targetDayKey]: nextDest
    });
    showToast?.(`已移至 ${WEEKDAY_LABELS[targetDayKey].short}`);
  };

  const handleAddCard = (newCard) => {
    const next = [...cards, newCard];
    updateDayCards(next);
    showToast?.(`已加入「${newCard.title}」`);
  };

  const handleResetRecommendedToday = () => {
    const rec = DAILY_RECOMMENDED_COMBOS[dayKey] || DAILY_RECOMMENDED_COMBOS.mon;
    const fresh = rec.items
      .map((it) => createScheduleCardFromCatalog(it.id, it.time, it.dur))
      .filter(Boolean);
    updateDayCards(fresh);
    setShowFormulaModal(false);
    showToast?.(`已填入${dayLabel}科学推荐组合`);
  };

  // =========================================================
  // Drag & Drop:
  // 1) Up/Down within Today's Timeline to reorder
  // 2) Drag UP onto Apple Calendar's Top Day Circles to move to another day!
  // =========================================================
  const evaluateDragPosition = (clientX, clientY, draggedCardId) => {
    // Check if pointer is over any Apple Calendar day button [data-cal-day-key]
    const dayBtns = Array.from(document.querySelectorAll('[data-cal-day-key]'));
    for (let i = 0; i < dayBtns.length; i += 1) {
      const r = dayBtns[i].getBoundingClientRect();
      if (
        clientX >= r.left - 4 &&
        clientX <= r.right + 4 &&
        clientY >= r.top - 8 &&
        clientY <= r.bottom + 10
      ) {
        const hoverKey = dayBtns[i].getAttribute('data-cal-day-key');
        return { hoverDayKey: hoverKey, insertIndex: null };
      }
    }

    // Otherwise compute insertion index within today's card list
    const container = listRef.current;
    if (!container) return { hoverDayKey: null, insertIndex: 0 };
    const slotNodes = Array.from(
      container.querySelectorAll('[data-timeline-card-id]')
    ).filter((n) => n.getAttribute('data-timeline-card-id') !== draggedCardId);

    let insertIndex = slotNodes.length;
    for (let i = 0; i < slotNodes.length; i += 1) {
      const r = slotNodes[i].getBoundingClientRect();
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

      // Case 1: Dropped onto another weekday circle in the Apple Calendar top bar!
      if (d.hoverDayKey && d.hoverDayKey !== dayKey) {
        const nextCurrent = cards.filter((c) => c.id !== d.card.id);
        const nextDest = [...(weekDaysData[d.hoverDayKey] || []), d.card];
        onUpdateWeekDays({
          ...weekDaysData,
          [dayKey]: nextCurrent,
          [d.hoverDayKey]: nextDest
        });
        if (navigator.vibrate) navigator.vibrate(16);
        showToast?.(`已移至 ${WEEKDAY_LABELS[d.hoverDayKey].short}`);
        return;
      }

      // Case 2: Reordered within today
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
          if (navigator.vibrate) navigator.vibrate(12);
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

  const openPickerForPillar = (pillarKey) => {
    setAddDefaultPillar(pillarKey);
    setShowAddSheet(true);
  };

  const remainingForDrop = dragUI
    ? cards.filter((c) => c.id !== dragUI.card.id)
    : cards;

  return (
    <div
      className="day-page-wrap"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Today's Modular Combo Summary Card */}
      <div className="combo-overview-card">
        <div className="combo-overview-top">
          <div>
            <div className="combo-day-theme">
              {DAILY_RECOMMENDED_COMBOS[dayKey]?.theme || '今日自由组合训练'}
            </div>
            <div className="combo-progress-line">
              已完成 <strong>{summary.doneCount}</strong>/{summary.totalCount} 项 · 共约{' '}
              <strong>{summary.totalMin}</strong> 分钟
            </div>
          </div>

          <button
            type="button"
            className="formula-tip-btn"
            onClick={() => setShowFormulaModal(true)}
          >
            <Lightbulb size={14} /> 搭配指南
          </button>
        </div>

        {/* Quick 3-Pillar Building Blocks (Tap to quickly add 无氧 / 有氧 / 拉伸!) */}
        <div className="pillar-blocks-grid">
          {(['anaerobic', 'aerobic', 'stretch']).map((pKey) => {
            const m = PILLAR_META[pKey];
            const mins = summary[pKey];
            return (
              <button
                type="button"
                key={pKey}
                className="pillar-quick-card"
                style={{ background: m.bg, borderColor: m.border }}
                onClick={() => openPickerForPillar(pKey)}
              >
                <div className="pqc-top">
                  <span className="pqc-emoji">{m.emoji}</span>
                  <span className="pqc-add" style={{ color: m.color }}>
                    +加{m.short}
                  </span>
                </div>
                <div className="pqc-name" style={{ color: m.color }}>
                  {m.short}
                </div>
                <div className="pqc-mins">{mins > 0 ? `${mins} 分钟` : '点击挑选'}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Apple Calendar Style Single-Day Timeline */}
      <div className="timeline-header-bar">
        <span className="timeline-title">{dayLabel}日程安排</span>
        <span className="timeline-hint">按住 ⠿ 可排序或拖到顶部星期换天</span>
      </div>

      <div className="apple-timeline-list" ref={listRef}>
        {cards.length === 0 && (
          <div className="empty-day-card">
            <p className="empty-day-title">今天还没有安排运动</p>
            <p className="empty-day-sub">
              点击上方「+加无氧 / +加有氧 / +加拉伸」自由组合，或一键加载推荐方案
            </p>
            <div className="empty-day-btns">
              <button
                type="button"
                className="ios-primary-btn"
                onClick={() => openPickerForPillar('anaerobic')}
              >
                <Plus size={16} /> 自由挑选运动
              </button>
              <button
                type="button"
                className="ios-secondary-btn"
                onClick={handleResetRecommendedToday}
              >
                ✨ 填入推荐组合
              </button>
            </div>
          </div>
        )}

        {cards.map((card, idx) => {
          const meta = PILLAR_META[card.pillar] || PILLAR_META.anaerobic;
          const isExpanded = expandedId === card.id;
          const isDraggingThis = dragUI?.card.id === card.id;
          const isTimerRunning = activeTimer?.cardId === card.id;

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
                {/* Left Apple Calendar Time Column */}
                <div className="timeline-time-col">
                  <span className="tl-time-txt">{card.plannedTime || '10:00'}</span>
                  <span className="tl-dur-txt">{card.durationMin}m</span>
                  <div className="tl-vert-line" />
                </div>

                {/* Right Event Card */}
                <div
                  className={`tl-event-card ${isTimerRunning ? 'timer-glow' : ''}`}
                  style={{ borderLeftColor: meta.color }}
                >
                  <div
                    className="tl-card-face"
                    onClick={() => setExpandedId(isExpanded ? null : card.id)}
                  >
                    <button
                      type="button"
                      className={`ios-check-btn ${card.completed ? 'checked' : ''}`}
                      onClick={(e) => handleToggleDone(card.id, e)}
                      aria-label={card.completed ? '取消完成' : '标记完成'}
                    >
                      {card.completed && <Check size={15} strokeWidth={3} />}
                    </button>

                    <div className="tl-card-mid">
                      <div className="tl-badges-line">
                        <span
                          className="tl-pillar-badge"
                          style={{ color: meta.color, background: meta.bg }}
                        >
                          {meta.emoji} {meta.short}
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

                      <button
                        type="button"
                        className="tl-drag-grip"
                        onPointerDown={(e) => handleDragStart(e, idx, card)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label="拖拽调整"
                      >
                        <GripVertical size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Clean Expanded Controls */}
                  {isExpanded && (
                    <div className="tl-card-drawer">
                      <div className="tl-drawer-row">
                        <div className="tl-mini-field">
                          <label>时间</label>
                          <input
                            type="time"
                            value={card.plannedTime || '10:00'}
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
                            <span>{card.durationMin || 15}</span>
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
                      </div>

                      {card.pillar === 'anaerobic' && (
                        <div className="tl-weight-input-row">
                          <input
                            type="text"
                            placeholder={`记录器械重量/组数（选填，如 20 ${exerciseUnit} × 12次）`}
                            value={card.weightLog || ''}
                            onChange={(e) =>
                              handlePatchCard(card.id, { weightLog: e.target.value })
                            }
                          />
                          <button type="button" onClick={onToggleExerciseUnit}>
                            {exerciseUnit}
                          </button>
                        </div>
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

      {cards.length > 0 && (
        <button
          type="button"
          className="bottom-dashed-add-btn"
          onClick={() => openPickerForPillar('anaerobic')}
        >
          <Plus size={16} /> 继续添加运动（无氧 / 有氧 / 拉伸）
        </button>
      )}

      {/* Dragging Floating Card */}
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
              : '上下拖动调整顺序（或拖到顶部星期换天）'}
          </div>
          <div className="ghost-title">{dragUI.card.title}</div>
        </div>
      )}

      {/* Add Workout Sheet */}
      <AddWorkoutSheet
        isOpen={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        dayLabel={dayLabel}
        defaultPillar={addDefaultPillar}
        onAddCard={handleAddCard}
        onOpenGuide={(cid) => setGuideTarget({ catalogId: cid, card: null })}
      />

      {/* Visual Exercise Guide Sheet */}
      {guideTarget && (
        <ExerciseGuideSheet
          catalogId={guideTarget.catalogId}
          fallbackCard={guideTarget.card}
          onClose={() => setGuideTarget(null)}
        />
      )}

      {/* Golden Formula Explanation Modal */}
      {showFormulaModal && (
        <div className="ios-backdrop" onClick={() => setShowFormulaModal(false)}>
          <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ios-sheet-grabber" />
            <div className="sheet-head-row">
              <div>
                <h3 className="ios-sheet-title">{GOLDEN_FORMULA_TIPS.title}</h3>
                <p className="ios-sheet-sub">科学减脂、改善体态且不伤腰膝</p>
              </div>
              <button
                className="ios-close-circle"
                onClick={() => setShowFormulaModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="ios-sheet-scroll">
              <div className="formula-banner-box">{GOLDEN_FORMULA_TIPS.formula}</div>

              <div className="formula-reasons-list">
                {GOLDEN_FORMULA_TIPS.reasons.map((r, i) => (
                  <div key={i} className="formula-reason-card">
                    <div className="fr-badge">{r.badge}</div>
                    <p>{r.text}</p>
                  </div>
                ))}
              </div>

              <div className="formula-actions-stack">
                <button
                  type="button"
                  className="ios-secondary-btn full-w"
                  onClick={handleResetRecommendedToday}
                >
                  <RotateCcw size={15} /> 一键恢复{dayLabel}默认科学组合
                </button>
                <button
                  type="button"
                  className="ios-primary-btn full-w"
                  onClick={() => setShowFormulaModal(false)}
                >
                  明白啦
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
