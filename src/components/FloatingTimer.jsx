import React, { useEffect, useState } from 'react';
import { Pause, Play, CheckCircle2, X, Timer } from 'lucide-react';

function formatClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function FloatingTimer({
  timer,
  onTogglePause,
  onStartRest,
  onFinishAndSave,
  onCancel
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!timer) return undefined;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [timer]);

  if (!timer) return null;

  const elapsedMs =
    (timer.pausedElapsedMs || 0) +
    (timer.isRunning && timer.startedAt ? Math.max(0, now - timer.startedAt) : 0);

  const restRemainingSec =
    timer.restEndAt && timer.restEndAt > now
      ? Math.ceil((timer.restEndAt - now) / 1000)
      : 0;

  const handleComplete = () => {
    const minutes = Math.max(1, Math.round(elapsedMs / 60000));
    onFinishAndSave(minutes);
  };

  return (
    <div className="floating-timer">
      <div className="floating-timer-top">
        <div className="floating-timer-info">
          <span className={`live-dot ${timer.isRunning ? 'running' : 'paused'}`} />
          <span className="floating-timer-title">{timer.cardTitle}</span>
        </div>
        <div className="floating-timer-clock">{formatClock(elapsedMs)}</div>
      </div>

      <div className="floating-timer-actions">
        <div className="rest-pills">
          <span className="rest-label">
            <Timer size={13} />
            {restRemainingSec > 0 ? `休息 ${restRemainingSec}s` : '组间休息'}
          </span>
          {[60, 90, 120].map((sec) => (
            <button
              key={sec}
              className={`rest-pill-btn ${
                restRemainingSec > 0 && timer.lastRestSec === sec ? 'active' : ''
              }`}
              onClick={() => onStartRest(sec)}
            >
              {sec}s
            </button>
          ))}
        </div>

        <div className="timer-ctrl-btns">
          <button
            className="timer-icon-btn"
            onClick={onTogglePause}
            title={timer.isRunning ? '暂停' : '继续'}
          >
            {timer.isRunning ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="timer-finish-btn" onClick={handleComplete}>
            <CheckCircle2 size={15} /> 完成并记时
          </button>
          <button className="timer-cancel-btn" onClick={onCancel} title="关闭计时">
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
