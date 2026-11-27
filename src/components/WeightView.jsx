import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  Ruler,
  Scale,
  Trash2,
  TrendingDown
} from 'lucide-react';
import { addDays, formatShortMonthDay, toDateStr, uid } from '../utils/dateUtils';
import { convertFromKg, convertToKg, unitLabel } from '../utils/storage';
import { computeWeightsWithMovingAvg } from '../utils/exportUtils';

const QUICK_TAGS = ['晨起空腹', '睡眠好', '外食偏咸', '生理期水肿'];

export default function WeightView({
  weights,
  weightUnit,
  onChangeWeightUnit,
  onUpsertWeight,
  onDeleteWeight,
  showToast
}) {
  const today = toDateStr();
  const [date, setDate] = useState(today);
  const [inputVal, setInputVal] = useState('');
  const [note, setNote] = useState('');
  const [showMeasure, setShowMeasure] = useState(false);
  const [waistCm, setWaistCm] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [thighCm, setThighCm] = useState('');

  const [rangeDays, setRangeDays] = useState(30);
  const [selectedPointId, setSelectedPointId] = useState(null);

  const enriched = useMemo(() => computeWeightsWithMovingAvg(weights), [weights]);

  const filteredPoints = useMemo(() => {
    if (!rangeDays || rangeDays <= 0) return enriched;
    const cutoff = addDays(today, -(rangeDays - 1));
    const res = enriched.filter((w) => w.date >= cutoff);
    return res.length > 0 ? res : enriched.slice(-Math.min(10, enriched.length));
  }, [enriched, rangeDays, today]);

  const latest = enriched.length > 0 ? enriched[enriched.length - 1] : null;
  const first = enriched.length > 0 ? enriched[0] : null;
  const totalDiffKg =
    latest && first ? +(latest.weightKg - first.weightKg).toFixed(2) : 0;

  const uLabel = unitLabel(weightUnit);

  const handleSave = (e) => {
    e.preventDefault();
    const kg = convertToKg(inputVal, weightUnit);
    if (!kg || kg < 25 || kg > 300) {
      showToast?.('请输入有效的体重数值');
      return;
    }

    const existing = weights.find((w) => w.date === date);
    onUpsertWeight({
      id: existing ? existing.id : uid('w'),
      date,
      weightKg: kg,
      note: note.trim(),
      waistCm: waistCm.trim(),
      chestCm: chestCm.trim(),
      hipCm: hipCm.trim(),
      thighCm: thighCm.trim()
    });

    setInputVal('');
    setNote('');
    showToast?.(existing ? `已更新 ${date} 体重` : `已记录 ${date} 体重`);
  };

  const handleEdit = (entry) => {
    setDate(entry.date);
    setInputVal(String(convertFromKg(entry.weightKg, weightUnit)));
    setNote(entry.note || '');
    setWaistCm(entry.waistCm || '');
    setChestCm(entry.chestCm || '');
    setHipCm(entry.hipCm || '');
    setThighCm(entry.thighCm || '');
    if (entry.waistCm || entry.chestCm || entry.hipCm || entry.thighCm) {
      setShowMeasure(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTag = (tag) => {
    if (note.includes(tag)) {
      setNote(note.replace(tag, '').replace(/\s+/g, ' ').trim());
    } else {
      setNote((p) => (p ? `${p} ${tag}` : tag));
    }
  };

  return (
    <div className="day-page-wrap">
      {/* Weight Hero Summary */}
      <div className="ios-card weight-hero-v2">
        <div className="wh2-top">
          <div>
            <div className="wh2-eyebrow">最新体重</div>
            <div className="wh2-number">
              {latest ? convertFromKg(latest.weightKg, weightUnit) : '--'}
              <span>{uLabel}</span>
            </div>
            {latest && (
              <div className="wh2-equiv">
                {convertFromKg(latest.weightKg, 'kg')} kg ·{' '}
                {convertFromKg(latest.weightKg, 'jin')} 斤 ·{' '}
                {convertFromKg(latest.weightKg, 'lbs')} lbs
              </div>
            )}
          </div>

          <div className="mini-unit-seg">
            {['kg', 'jin', 'lbs'].map((u) => (
              <button
                type="button"
                key={u}
                className={weightUnit === u ? 'active' : ''}
                onClick={() => onChangeWeightUnit(u)}
              >
                {unitLabel(u)}
              </button>
            ))}
          </div>
        </div>

        <div className="wh2-stats-row">
          <div className="wh2-stat highlight">
            <span>7日移动均线</span>
            <strong>
              {latest ? `${convertFromKg(latest.avg7dKg, weightUnit)} ${uLabel}` : '--'}
            </strong>
          </div>
          <div className="wh2-stat">
            <span>累计变化</span>
            <strong className={totalDiffKg < 0 ? 'down' : ''}>
              {latest
                ? `${totalDiffKg > 0 ? '+' : ''}${convertFromKg(
                    totalDiffKg,
                    weightUnit
                  )} ${uLabel}`
                : '--'}
            </strong>
          </div>
          <div className="wh2-stat">
            <span>已记录</span>
            <strong>{enriched.length} 次</strong>
          </div>
        </div>
      </div>

      {/* Add Weight Form */}
      <form className="ios-card" onSubmit={handleSave}>
        <div className="card-h-title" style={{ marginBottom: 10 }}>
          <Scale size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          记录体重与围度
        </div>

        <div className="w-entry-grid">
          <input
            type="date"
            className="ios-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            className="ios-input"
            placeholder={`体重 (${uLabel})`}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            required
          />
          <button type="submit" className="ios-primary-btn">
            <Check size={16} /> 保存
          </button>
        </div>

        <div className="w-tags-line">
          {QUICK_TAGS.map((t) => (
            <button
              type="button"
              key={t}
              className={`meal-chip-btn ${note.includes(t) ? 'selected' : ''}`}
              onClick={() => toggleTag(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="ios-input"
          style={{ marginTop: 8 }}
          placeholder="备注（选填）"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button
          type="button"
          className="measure-fold-btn"
          onClick={() => setShowMeasure((v) => !v)}
        >
          <span>
            <Ruler size={14} /> 记录腰围 / 胸围 / 臂围 / 臀围（每周日测一次最准）
          </span>
          {showMeasure ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showMeasure && (
          <div className="measure-inputs-2x2">
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              className="ios-input"
              placeholder="肚脐腰围 (cm)"
              value={waistCm}
              onChange={(e) => setWaistCm(e.target.value)}
            />
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              className="ios-input"
              placeholder="胸围 (cm)"
              value={chestCm}
              onChange={(e) => setChestCm(e.target.value)}
            />
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              className="ios-input"
              placeholder="上臂最粗处围 (cm)"
              value={thighCm}
              onChange={(e) => setThighCm(e.target.value)}
            />
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              className="ios-input"
              placeholder="臀围 (cm)"
              value={hipCm}
              onChange={(e) => setHipCm(e.target.value)}
            />
          </div>
        )}
      </form>

      {/* SVG Trend Chart */}
      <div className="ios-card">
        <div className="chart-head-v2">
          <div className="card-h-title">
            <TrendingDown size={16} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            体重与 7 日均线
          </div>

          <div className="mini-unit-seg">
            {[
              { d: 14, l: '14天' },
              { d: 30, l: '30天' },
              { d: 90, l: '90天' },
              { d: 0, l: '全部' }
            ].map((o) => (
              <button
                type="button"
                key={o.d}
                className={rangeDays === o.d ? 'active' : ''}
                onClick={() => setRangeDays(o.d)}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <TrendSvg
          points={filteredPoints}
          unit={weightUnit}
          selectedPointId={selectedPointId}
          onSelectPoint={setSelectedPointId}
        />
      </div>

      {/* History List */}
      <div className="ios-card">
        <div className="card-h-title" style={{ marginBottom: 10 }}>
          历史明细
        </div>
        {enriched.length === 0 ? (
          <div className="empty-state-mini">记录第一条体重后即可查看变化趋势</div>
        ) : (
          <div className="w-history-stack">
            {[...enriched].reverse().map((item) => {
              const meas = [
                item.waistCm ? `腰${item.waistCm}` : '',
                item.chestCm ? `胸${item.chestCm}` : '',
                item.hipCm ? `臀${item.hipCm}` : '',
                item.thighCm ? `腿${item.thighCm}` : ''
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <div key={item.id} className="wh-item">
                  <div>
                    <div className="wh-item-top">
                      <strong>{item.date}</strong>
                      <span className="wh-avg-pill">
                        7日均线 {convertFromKg(item.avg7dKg, weightUnit)} {uLabel}
                      </span>
                    </div>
                    {(meas || item.note) && (
                      <div className="wh-item-sub">
                        {[meas ? `${meas} cm` : '', item.note].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>

                  <div className="wh-item-right">
                    <span className="wh-item-val">
                      {convertFromKg(item.weightKg, weightUnit)} <small>{uLabel}</small>
                    </span>
                    <button
                      type="button"
                      className="wh-icon-btn"
                      onClick={() => handleEdit(item)}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="wh-icon-btn danger"
                      onClick={() => onDeleteWeight(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function TrendSvg({ points, unit, selectedPointId, onSelectPoint }) {
  const uLabel = unitLabel(unit);
  if (!points || points.length === 0) {
    return <div className="empty-state-mini">暂无数据点</div>;
  }

  const width = 340;
  const height = 180;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const daily = points.map((p) => convertFromKg(p.weightKg, unit));
  const avg = points.map((p) => convertFromKg(p.avg7dKg, unit));
  const all = [...daily, ...avg];
  const minRaw = Math.min(...all);
  const maxRaw = Math.max(...all);
  const span = Math.max(1.2, maxRaw - minRaw);
  const minVal = Math.floor((minRaw - span * 0.2) * 2) / 2;
  const maxVal = Math.ceil((maxRaw + span * 0.2) * 2) / 2;
  const range = Math.max(0.5, maxVal - minVal);

  const getX = (i) =>
    points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
  const getY = (v) => padT + plotH - ((v - minVal) / range) * plotH;

  const dCoords = points.map((p, i) => ({
    x: getX(i),
    y: getY(daily[i]),
    val: daily[i],
    avg: avg[i],
    raw: p
  }));
  const aCoords = points.map((_, i) => ({ x: getX(i), y: getY(avg[i]) }));

  const avgPath =
    aCoords.length > 1
      ? aCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
      : '';
  const areaPath =
    aCoords.length > 1
      ? `${avgPath} L ${aCoords[aCoords.length - 1].x.toFixed(1)} ${padT + plotH} L ${aCoords[0].x.toFixed(1)} ${padT + plotH} Z`
      : '';
  const dailyPath =
    dCoords.length > 1
      ? dCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
      : '';

  const sel =
    dCoords.find((c) => c.raw.id === selectedPointId) || dCoords[dCoords.length - 1];
  const ticks = [minVal, +(minVal + range / 2).toFixed(1), maxVal];

  return (
    <div style={{ marginTop: 10 }}>
      {sel && (
        <div className="chart-readout-pill">
          <span>{sel.raw.date}</span>
          <span>
            当日 <strong>{sel.val}</strong> {uLabel}
          </span>
          <span style={{ color: '#059669' }}>
            7日均线 <strong>{sel.avg}</strong> {uLabel}
          </span>
        </div>
      )}

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {ticks.map((tk, i) => {
          const y = getY(tk);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#EEF2F6" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#94A3B8">
                {tk}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#emeraldGrad)" />}
        {dailyPath && (
          <path
            d={dailyPath}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        )}
        {avgPath && (
          <path
            d={avgPath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}

        {dCoords.map((c) => {
          const active = sel?.raw.id === c.raw.id;
          return (
            <g
              key={c.raw.id}
              onClick={() => onSelectPoint(c.raw.id)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={c.x} cy={c.y} r={12} fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={active ? 5 : 3.2}
                fill={active ? '#10B981' : '#FFFFFF'}
                stroke={active ? '#059669' : '#94A3B8'}
                strokeWidth="2"
              />
            </g>
          );
        })}

        <text x={padL} y={height - 5} fontSize="10" fill="#94A3B8">
          {formatShortMonthDay(points[0].date)}
        </text>
        {points.length > 1 && (
          <text
            x={width - padR}
            y={height - 5}
            textAnchor="end"
            fontSize="10"
            fill="#94A3B8"
          >
            {formatShortMonthDay(points[points.length - 1].date)}
          </text>
        )}
      </svg>
    </div>
  );
}
