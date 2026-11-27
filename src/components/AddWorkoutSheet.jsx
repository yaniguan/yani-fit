import React, { useMemo, useState } from 'react';
import { X, Plus, HelpCircle, Clock, Sparkles } from 'lucide-react';
import {
  PILLAR_META,
  WORKOUT_CATALOG,
  createScheduleCardFromCatalog
} from '../utils/workoutCatalog';
import { uid } from '../utils/dateUtils';

export default function AddWorkoutSheet({
  isOpen,
  onClose,
  dayLabel,
  defaultPillar = 'anaerobic',
  onAddCard,
  onOpenGuide
}) {
  const [pillarTab, setPillarTab] = useState(defaultPillar); // 'anaerobic' | 'aerobic' | 'stretch' | 'custom'
  const [subFilter, setSubFilter] = useState('全部');
  const [plannedTime, setPlannedTime] = useState('10:00');

  // Custom fields
  const [customTitle, setCustomTitle] = useState('');
  const [customPillar, setCustomPillar] = useState('anaerobic');
  const [customDuration, setCustomDuration] = useState('30');
  const [customBenefit, setCustomBenefit] = useState('');

  // Sync initial pillar tab when opened
  React.useEffect(() => {
    if (isOpen && defaultPillar) {
      setPillarTab(defaultPillar);
      setSubFilter('全部');
    }
  }, [isOpen, defaultPillar]);

  const subGroups = useMemo(() => {
    if (pillarTab === 'custom') return [];
    const groups = new Set();
    WORKOUT_CATALOG.filter((i) => i.pillar === pillarTab).forEach((i) =>
      groups.add(i.subGroup)
    );
    return ['全部', ...Array.from(groups)];
  }, [pillarTab]);

  const filteredList = useMemo(() => {
    if (pillarTab === 'custom') return [];
    return WORKOUT_CATALOG.filter((item) => {
      if (item.pillar !== pillarTab) return false;
      if (subFilter !== '全部' && item.subGroup !== subFilter) return false;
      return true;
    });
  }, [pillarTab, subFilter]);

  if (!isOpen) return null;

  const handlePickCatalogItem = (item) => {
    const card = createScheduleCardFromCatalog(item.id, plannedTime);
    if (card) {
      onAddCard(card);
    }
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    onAddCard({
      id: uid('card'),
      catalogId: null,
      pillar: customPillar,
      title,
      subGroup: '自定义运动',
      benefit: customBenefit.trim() || '自由训练记录',
      machineEn: '',
      spec: `${customDuration || 30} 分钟`,
      plannedTime: plannedTime || '10:00',
      durationMin: Math.max(1, Number(customDuration) || 30),
      weightLog: '',
      notes: '',
      completed: false,
      completedAt: null
    });
    setCustomTitle('');
    setCustomBenefit('');
    onClose();
  };

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet tall" onClick={(e) => e.stopPropagation()}>
        <div className="ios-sheet-grabber" />

        <div className="sheet-head-row">
          <div>
            <h3 className="ios-sheet-title">搭积木添加运动 · {dayLabel}</h3>
            <p className="ios-sheet-sub">
              推荐顺序：💪 先无氧 ➔ 🔥 后有氧 ➔ 🧘 最后拉伸
            </p>
          </div>
          <button className="ios-close-circle" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        {/* Time picker bar */}
        <div className="add-time-strip">
          <span className="add-time-lbl">
            <Clock size={15} /> 安排在几点
          </span>
          <input
            type="time"
            className="ios-time-input"
            value={plannedTime}
            onChange={(e) => setPlannedTime(e.target.value)}
          />
        </div>

        {/* 4 Pillar Tabs */}
        <div className="pillar-seg-bar">
          {(['anaerobic', 'aerobic', 'stretch']).map((key) => {
            const m = PILLAR_META[key];
            const active = pillarTab === key;
            return (
              <button
                type="button"
                key={key}
                className={`pillar-seg-btn ${active ? 'active' : ''}`}
                style={active ? { color: m.color } : {}}
                onClick={() => {
                  setPillarTab(key);
                  setSubFilter('全部');
                }}
              >
                <span>{m.emoji}</span>
                <span>{m.short}</span>
              </button>
            );
          })}
          <button
            type="button"
            className={`pillar-seg-btn ${pillarTab === 'custom' ? 'active' : ''}`}
            onClick={() => setPillarTab('custom')}
          >
            <span>✏️</span>
            <span>自定义</span>
          </button>
        </div>

        <div className="ios-sheet-scroll">
          {pillarTab !== 'custom' ? (
            <>
              {subGroups.length > 2 && (
                <div className="subfilter-row">
                  {subGroups.map((sg) => (
                    <button
                      type="button"
                      key={sg}
                      className={`subfilter-chip ${subFilter === sg ? 'active' : ''}`}
                      onClick={() => setSubFilter(sg)}
                    >
                      {sg}
                    </button>
                  ))}
                </div>
              )}

              <div className="catalog-cards-list">
                {filteredList.map((item) => {
                  const meta = PILLAR_META[item.pillar];
                  return (
                    <div key={item.id} className="catalog-card">
                      <div className="catalog-card-body">
                        <div className="catalog-top-tags">
                          <span
                            className="pillar-mini-tag"
                            style={{ color: meta.color, background: meta.bg }}
                          >
                            {item.subGroup}
                          </span>
                          <span className="catalog-dur-tag">
                            约 {item.defaultDuration} 分钟 · {item.defaultSpec}
                          </span>
                        </div>

                        <div className="catalog-name">{item.name}</div>
                        <div className="catalog-benefit">
                          <Sparkles size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>{item.benefit}</span>
                        </div>
                        <div className="catalog-machine">{item.machineEn}</div>
                      </div>

                      <div className="catalog-card-btns">
                        <button
                          type="button"
                          className="catalog-guide-btn"
                          onClick={() => onOpenGuide(item.id)}
                        >
                          <HelpCircle size={14} /> 图解
                        </button>
                        <button
                          type="button"
                          className="catalog-add-btn"
                          onClick={() => handlePickCatalogItem(item)}
                        >
                          <Plus size={15} /> 添加
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <form className="ios-custom-form" onSubmit={handleCreateCustom}>
              <label className="ios-field-label">运动名称</label>
              <input
                type="text"
                className="ios-input"
                placeholder="例如：打羽毛球 / 游泳 / 居家帕梅拉"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                required
              />

              <label className="ios-field-label">属于哪一类</label>
              <div className="custom-pillar-choices">
                {Object.values(PILLAR_META).map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    className={`custom-pillar-btn ${
                      customPillar === m.id ? 'selected' : ''
                    }`}
                    style={
                      customPillar === m.id
                        ? { borderColor: m.color, background: m.bg, color: m.color }
                        : {}
                    }
                    onClick={() => setCustomPillar(m.id)}
                  >
                    {m.emoji} {m.short}
                  </button>
                ))}
              </div>

              <label className="ios-field-label">预计时长（分钟）</label>
              <input
                type="number"
                inputMode="numeric"
                className="ios-input"
                value={customDuration}
                onChange={(e) => setCustomDuration(e.target.value)}
                min="1"
                max="300"
              />

              <label className="ios-field-label">简单备注（选填）</label>
              <input
                type="text"
                className="ios-input"
                placeholder="例如：3组×15次 或 和朋友一起"
                value={customBenefit}
                onChange={(e) => setCustomBenefit(e.target.value)}
              />

              <button
                type="submit"
                className="ios-primary-btn full-w"
                style={{ marginTop: 14 }}
              >
                <Plus size={17} /> 加入 {dayLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
