import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckSquare, Utensils, Scale, BarChart3, Smartphone } from 'lucide-react';
import {
  formatCurrentHHMM,
  getMondayOfDate,
  toDateStr
} from './utils/dateUtils';
import { buildFullWeekChecklist, getPhaseByWeekNum } from './utils/planEngine';
import {
  ensureWeekData,
  getDietForDate,
  loadAppState,
  saveAppState
} from './utils/storage';
import AppleDayStrip from './components/AppleDayStrip';
import ScheduleView from './components/ScheduleView';
import DietView from './components/DietView';
import WeightView from './components/WeightView';
import ExportView from './components/ExportView';
import FloatingTimer from './components/FloatingTimer';
import InstallGuideModal from './components/InstallGuideModal';

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [activeTab, setActiveTab] = useState('schedule');
  const [selectedDate, setSelectedDate] = useState(() => toDateStr());
  const [hoverDropDayKey, setHoverDropDayKey] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);

  const selectedMonday = getMondayOfDate(selectedDate);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  }, []);

  useEffect(() => {
    setAppState((prev) => {
      if (prev.weeks && prev.weeks[selectedMonday]) return prev;
      const ensured = ensureWeekData(prev, selectedMonday);
      return {
        ...prev,
        weeks: {
          ...(prev.weeks || {}),
          [selectedMonday]: ensured
        }
      };
    });
  }, [selectedMonday]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const currentWeekObj =
    appState.weeks?.[selectedMonday] || ensureWeekData(appState, selectedMonday);

  const handleUpdateWeekDays = useCallback(
    (nextDays) => {
      setAppState((prev) => ({
        ...prev,
        weeks: {
          ...(prev.weeks || {}),
          [selectedMonday]: {
            ...(prev.weeks?.[selectedMonday] || {}),
            monday: selectedMonday,
            days: nextDays
          }
        }
      }));
    },
    [selectedMonday]
  );

  // Auto-sync water, beef, eggs, veggies, and meal journal when checking/unchecking daily steps!
  const handleToggleStepEffects = useCallback((dateStr, card, isNowCompleted) => {
    const sign = isNowCompleted ? 1 : -1;
    const hasWater = Number(card.waterMl) > 0;
    const af = card.autoFood;

    if (!hasWater && !af) return;

    setAppState((prev) => {
      const curDiet = getDietForDate(prev, dateStr);
      const phase = getPhaseByWeekNum(prev.cycleWeek || 1);
      const nextDiet = {
        ...curDiet,
        waterGoalMl: phase.waterTargetMl || 2300,
        meals: { ...curDiet.meals }
      };

      if (hasWater) {
        nextDiet.waterMl = Math.max(
          0,
          (Number(curDiet.waterMl) || 0) + sign * Number(card.waterMl)
        );
      }

      if (af) {
        if (af.beef) {
          nextDiet.beefPortions = Math.max(
            0,
            +((Number(curDiet.beefPortions) || 0) + sign * af.beef).toFixed(1)
          );
        }
        if (af.eggs) {
          nextDiet.eggsCount = Math.max(
            0,
            +((Number(curDiet.eggsCount) || 0) + sign * af.eggs).toFixed(1)
          );
        }
        if (af.veg) {
          nextDiet.vegPortions = Math.max(
            0,
            +((Number(curDiet.vegPortions) || 0) + sign * af.veg).toFixed(1)
          );
        }
        if (af.slot && isNowCompleted) {
          const cleanMealText = (card.title || '').replace(/^(早餐|午餐|练后晚餐|晚餐)：/, '');
          nextDiet.meals[af.slot] = cleanMealText;
        }
      }

      return {
        ...prev,
        dietLogs: {
          ...(prev.dietLogs || {}),
          [dateStr]: nextDiet
        }
      };
    });
  }, []);

  const handleChangeCycleSettings = useCallback(
    ({ cycleWeek, scheduleMode }) => {
      setAppState((prev) => {
        const rebuiltWeekDays = buildFullWeekChecklist({ cycleWeek, scheduleMode });
        return {
          ...prev,
          cycleWeek,
          scheduleMode,
          weeks: {
            ...(prev.weeks || {}),
            [selectedMonday]: {
              monday: selectedMonday,
              cycleWeek,
              scheduleMode,
              days:
                cycleWeek !== prev.cycleWeek
                  ? rebuiltWeekDays
                  : prev.weeks?.[selectedMonday]?.days || rebuiltWeekDays
            }
          }
        };
      });
    },
    [selectedMonday]
  );

  const handleUpdateDiet = useCallback((dateStr, nextDayDiet) => {
    setAppState((prev) => ({
      ...prev,
      dietLogs: {
        ...(prev.dietLogs || {}),
        [dateStr]: nextDayDiet
      }
    }));
  }, []);

  const handleUpsertWeight = useCallback((entry) => {
    setAppState((prev) => {
      const others = (prev.weights || []).filter(
        (w) => w.id !== entry.id && w.date !== entry.date
      );
      const next = [...others, entry].sort((a, b) => a.date.localeCompare(b.date));
      return { ...prev, weights: next };
    });
  }, []);

  const handleDeleteWeight = useCallback(
    (id) => {
      setAppState((prev) => ({
        ...prev,
        weights: (prev.weights || []).filter((w) => w.id !== id)
      }));
      showToast('已删除该条体重记录');
    },
    [showToast]
  );

  // Workout Timer
  const handleStartTimer = useCallback(
    ({ cardId, dayKey, dateStr, cardTitle }) => {
      const wkMonday = getMondayOfDate(dateStr);
      setAppState((prev) => {
        if (prev.activeTimer?.cardId === cardId) return prev;
        return {
          ...prev,
          activeTimer: {
            cardId,
            weekMonday: wkMonday,
            dayKey,
            cardTitle,
            startedAt: Date.now(),
            pausedElapsedMs: 0,
            isRunning: true,
            restEndAt: null,
            lastRestSec: null,
            clockInHHMM: formatCurrentHHMM()
          }
        };
      });
      showToast(`开始计时：${cardTitle}`);
    },
    [showToast]
  );

  const handleTogglePauseTimer = useCallback(() => {
    setAppState((prev) => {
      const t = prev.activeTimer;
      if (!t) return prev;
      if (t.isRunning) {
        const extra = t.startedAt ? Math.max(0, Date.now() - t.startedAt) : 0;
        return {
          ...prev,
          activeTimer: {
            ...t,
            isRunning: false,
            startedAt: null,
            pausedElapsedMs: (t.pausedElapsedMs || 0) + extra
          }
        };
      }
      return {
        ...prev,
        activeTimer: {
          ...t,
          isRunning: true,
          startedAt: Date.now()
        }
      };
    });
  }, []);

  const handleStartRest = useCallback((sec) => {
    setAppState((prev) => {
      const t = prev.activeTimer;
      if (!t) return prev;
      return {
        ...prev,
        activeTimer: {
          ...t,
          restEndAt: Date.now() + sec * 1000,
          lastRestSec: sec
        }
      };
    });
  }, []);

  const handleFinishTimer = useCallback(
    (actualMinutes) => {
      setAppState((prev) => {
        const t = prev.activeTimer;
        if (!t) return prev;
        const wk = prev.weeks?.[t.weekMonday];
        if (!wk) return { ...prev, activeTimer: null };
        const nextDayArr = (wk.days[t.dayKey] || []).map((c) => {
          if (c.id !== t.cardId) return c;
          return {
            ...c,
            durationMin: actualMinutes,
            plannedTime: t.clockInHHMM || c.plannedTime,
            completed: true,
            completedAt: new Date().toISOString()
          };
        });
        return {
          ...prev,
          activeTimer: null,
          weeks: {
            ...prev.weeks,
            [t.weekMonday]: {
              ...wk,
              days: {
                ...wk.days,
                [t.dayKey]: nextDayArr
              }
            }
          }
        };
      });
      showToast(`已完成并自动记入 ${actualMinutes} 分钟`);
    },
    [showToast]
  );

  const handleImportBackup = useCallback(
    (obj) => {
      const backup =
        obj?.yani_fit_v3_backup || obj?.yani_fit_v2_backup || obj?.yani_fit_backup || obj;
      if (backup && (backup.weeks || backup.weights || backup.dietLogs)) {
        setAppState((prev) => ({
          ...prev,
          ...backup
        }));
        showToast('已恢复备份记录！');
      } else {
        showToast('未识别该备份文件');
      }
    },
    [showToast]
  );

  const showTopCalendar = activeTab === 'schedule' || activeTab === 'diet';
  const dayWeightEntry = (appState.weights || []).find((w) => w.date === selectedDate);
  const currentDiet = getDietForDate(appState, selectedDate);

  return (
    <div className={`ios-app-shell ${appState.activeTimer ? 'with-timer' : ''}`}>
      <header className="ios-sticky-top">
        <div className="ios-brand-row">
          <div className="ios-brand-left">
            <span className="ios-logo-dot" />
            <span className="ios-app-name">Yani Fit · 专属私教跟做版</span>
          </div>

          <button
            type="button"
            className="ios-install-btn"
            onClick={() => setShowInstallModal(true)}
          >
            <Smartphone size={13} /> 桌面安装
          </button>
        </div>

        {showTopCalendar && (
          <AppleDayStrip
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            weekDaysData={currentWeekObj.days}
            dietLogs={appState.dietLogs}
            hoverDropDayKey={hoverDropDayKey}
          />
        )}
      </header>

      <main className="ios-main-area">
        {activeTab === 'schedule' && (
          <ScheduleView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            weekDaysData={currentWeekObj.days}
            cycleWeek={appState.cycleWeek || 1}
            scheduleMode={appState.scheduleMode || 'morning'}
            onChangeCycleSettings={handleChangeCycleSettings}
            onUpdateWeekDays={handleUpdateWeekDays}
            onToggleStepEffects={handleToggleStepEffects}
            dayWeightEntry={dayWeightEntry}
            weightUnit={appState.weightUnit || 'jin'}
            onChangeWeightUnit={(u) => setAppState((p) => ({ ...p, weightUnit: u }))}
            onUpsertWeight={handleUpsertWeight}
            dietData={currentDiet}
            onHoverDropDayChange={setHoverDropDayKey}
            onStartTimer={handleStartTimer}
            activeTimer={appState.activeTimer}
            exerciseUnit={appState.exerciseUnit || 'lbs'}
            onToggleExerciseUnit={() =>
              setAppState((p) => ({
                ...p,
                exerciseUnit: p.exerciseUnit === 'kg' ? 'lbs' : 'kg'
              }))
            }
            showToast={showToast}
          />
        )}

        {activeTab === 'diet' && (
          <DietView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            dietData={currentDiet}
            onUpdateDiet={handleUpdateDiet}
            dayWeightEntry={dayWeightEntry}
            weightUnit={appState.weightUnit || 'jin'}
            onChangeWeightUnit={(u) => setAppState((p) => ({ ...p, weightUnit: u }))}
            onUpsertWeight={handleUpsertWeight}
            showToast={showToast}
          />
        )}

        {activeTab === 'weight' && (
          <WeightView
            weights={appState.weights || []}
            weightUnit={appState.weightUnit || 'jin'}
            onChangeWeightUnit={(u) => setAppState((p) => ({ ...p, weightUnit: u }))}
            onUpsertWeight={handleUpsertWeight}
            onDeleteWeight={handleDeleteWeight}
            showToast={showToast}
          />
        )}

        {activeTab === 'export' && (
          <ExportView
            appState={appState}
            onImportBackup={handleImportBackup}
            showToast={showToast}
          />
        )}
      </main>

      {toastMsg && <div className="ios-toast">{toastMsg}</div>}

      <FloatingTimer
        timer={appState.activeTimer}
        onTogglePause={handleTogglePauseTimer}
        onStartRest={handleStartRest}
        onFinishAndSave={handleFinishTimer}
        onCancel={() => setAppState((p) => ({ ...p, activeTimer: null }))}
      />

      <nav className="ios-tabbar">
        <button
          type="button"
          className={`ios-tab-item ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          <CheckSquare size={21} />
          <span>今日跟做</span>
        </button>

        <button
          type="button"
          className={`ios-tab-item ${activeTab === 'diet' ? 'active' : ''}`}
          onClick={() => setActiveTab('diet')}
        >
          <Utensils size={21} />
          <span>饮食饮水</span>
        </button>

        <button
          type="button"
          className={`ios-tab-item ${activeTab === 'weight' ? 'active' : ''}`}
          onClick={() => setActiveTab('weight')}
        >
          <Scale size={21} />
          <span>体重腰围</span>
        </button>

        <button
          type="button"
          className={`ios-tab-item ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          <BarChart3 size={21} />
          <span>汇总导出</span>
        </button>
      </nav>

      <InstallGuideModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />
    </div>
  );
}
