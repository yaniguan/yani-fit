import React, { useEffect, useRef, useState } from 'react';
import { Check, Droplets, Minus, Plus, Scale, Utensils } from 'lucide-react';
import { addDays, uid } from '../utils/dateUtils';
import { convertFromKg, convertToKg, unitLabel } from '../utils/storage';

const MEAL_SLOTS = [
  {
    key: 'breakfast',
    icon: '🌅',
    label: '早餐',
    placeholder: '例如：水煮蛋2颗 + 黑咖啡 + 全麦吐司',
    chips: ['水煮蛋', '煎蛋', '黑咖啡', '牛奶/豆浆', '希腊酸奶', '燕麦/全麦面包']
  },
  {
    key: 'lunch',
    icon: '☀️',
    label: '午餐',
    placeholder: '例如：卤牛肉 + 炒西兰花 + 半碗杂粮饭',
    chips: ['煎牛排', '卤牛肉', '炒牛肉', '西兰花', '绿叶蔬菜', '鸡胸肉', '杂粮饭']
  },
  {
    key: 'dinner',
    icon: '🌙',
    label: '晚餐',
    placeholder: '例如：清炒虾仁 + 大份蔬菜沙拉 + 玉米',
    chips: ['瘦牛肉', '鱼虾海鲜', '大份烫青菜', '沙拉菜', '豆腐', '红薯/玉米']
  },
  {
    key: 'snack',
    icon: '🍎',
    label: '加餐 / 其他',
    placeholder: '例如：蓝莓 / 蛋白粉 / 一小把坚果',
    chips: ['无糖酸奶', '蛋白粉', '水果', '坚果一小把', '无糖茶']
  }
];

export default function DietView({
  selectedDate,
  onSelectDate,
  dietData,
  onUpdateDiet,
  dayWeightEntry,
  weightUnit,
  onChangeWeightUnit,
  onUpsertWeight,
  showToast
}) {
  const uLabel = unitLabel(weightUnit);
  const [weightInput, setWeightInput] = useState('');
  const [activeMealChipSlot, setActiveMealChipSlot] = useState('lunch');
  const swipeRef = useRef(null);

  useEffect(() => {
    if (dayWeightEntry) {
      setWeightInput(String(convertFromKg(dayWeightEntry.weightKg, weightUnit)));
    } else {
      setWeightInput('');
    }
  }, [dayWeightEntry, weightUnit, selectedDate]);

  // Horizontal swipe to switch day
  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (t) swipeRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!swipeRef.current) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - swipeRef.current.x;
    const dy = t.clientY - swipeRef.current.y;
    swipeRef.current = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 42) {
      onSelectDate(addDays(selectedDate, dx < 0 ? 1 : -1));
    }
  };

  const patchDiet = (patch) => {
    onUpdateDiet(selectedDate, {
      ...dietData,
      ...patch
    });
  };

  const handleWaterDelta = (deltaMl) => {
    const nextMl = Math.max(0, (Number(dietData.waterMl) || 0) + deltaMl);
    if (deltaMl > 0 && navigator.vibrate) navigator.vibrate(10);
    patchDiet({ waterMl: nextMl });
  };

  const handleMacroDelta = (field, delta) => {
    const cur = Number(dietData[field]) || 0;
    const next = Math.max(0, +(cur + delta).toFixed(1));
    if (delta > 0 && navigator.vibrate) navigator.vibrate(10);
    patchDiet({ [field]: next });
  };

  const handleMealChange = (slotKey, val) => {
    patchDiet({
      meals: {
        ...dietData.meals,
        [slotKey]: val
      }
    });
  };

  const appendChipToMeal = (slotKey, chipText) => {
    const cur = (dietData.meals?.[slotKey] || '').trim();
    if (cur.includes(chipText)) return;
    const next = cur ? `${cur} + ${chipText}` : chipText;
    handleMealChange(slotKey, next);
  };

  const handleSaveDayWeight = (e) => {
    e.preventDefault();
    const kg = convertToKg(weightInput, weightUnit);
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
    showToast?.(`已保存 ${selectedDate} 体重`);
  };

  const waterPct = Math.min(
    100,
    Math.round(((Number(dietData.waterMl) || 0) / (dietData.waterGoalMl || 2000)) * 100)
  );

  // Friendly rough protein estimate from beef + eggs
  const approxProteinG = Math.round(
    (Number(dietData.beefPortions) || 0) * 26 +
      (Number(dietData.eggsCount) || 0) * 6.5 +
      (Number(dietData.vegPortions) || 0) * 2
  );

  return (
    <div
      className="day-page-wrap"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Quick Morning Weight Bar */}
      <form className="ios-card compact-weight-bar" onSubmit={handleSaveDayWeight}>
        <div className="cwb-top">
          <div className="cwb-title">
            <Scale size={16} color="#10B981" />
            <span>当日体重</span>
            {dayWeightEntry && <span className="saved-dot-tag">已记</span>}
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

        <div className="cwb-input-row">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            className="ios-input"
            placeholder={`输入 ${selectedDate.slice(5)} 晨重 (${uLabel})`}
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
          />
          <button type="submit" className="ios-primary-btn">
            <Check size={16} /> 记录
          </button>
        </div>
      </form>

      {/* 2. Hydration Water Card */}
      <div className="ios-card water-card">
        <div className="water-head">
          <div className="water-title-grp">
            <span className="water-icon-badge">
              <Droplets size={18} />
            </span>
            <div>
              <div className="card-h-title">今日喝水</div>
              <div className="card-h-sub">充足饮水能提升新陈代谢、加速减脂</div>
            </div>
          </div>

          <div className="water-readout">
            <strong>{dietData.waterMl || 0}</strong>
            <span>/ {dietData.waterGoalMl || 2000} ml</span>
          </div>
        </div>

        <div className="water-progress-track">
          <div className="water-progress-fill" style={{ width: `${waterPct}%` }} />
        </div>

        <div className="water-quick-btns">
          <button
            type="button"
            className="water-add-btn"
            onClick={() => handleWaterDelta(250)}
          >
            💧 +一杯 (250ml)
          </button>
          <button
            type="button"
            className="water-add-btn"
            onClick={() => handleWaterDelta(500)}
          >
            🍼 +一瓶 (500ml)
          </button>
          <button
            type="button"
            className="water-minus-btn"
            onClick={() => handleWaterDelta(-250)}
            disabled={!dietData.waterMl}
          >
            -250
          </button>
        </div>
      </div>

      {/* 3. Beef, Eggs, Veggies Core Intake Counters */}
      <div className="ios-card">
        <div className="macro-head-row">
          <div>
            <div className="card-h-title">核心食材摄取打卡</div>
            <div className="card-h-sub">点按加减即可，不用繁琐算卡路里</div>
          </div>
          {approxProteinG > 0 && (
            <span className="protein-est-pill">约 {approxProteinG}g 蛋白</span>
          )}
        </div>

        <div className="core-foods-stack">
          {/* Beef */}
          <div className="food-counter-row beef">
            <div className="fc-left">
              <span className="fc-emoji">🥩</span>
              <div>
                <div className="fc-name">牛肉摄取</div>
                <div className="fc-hint">
                  1份 ≈ 掌心大小 (约100g)
                  {dietData.beefPortions > 0
                    ? ` · 已吃约 ${Math.round(dietData.beefPortions * 100)}g`
                    : ''}
                </div>
              </div>
            </div>

            <div className="fc-stepper">
              <button
                type="button"
                className="fc-step-btn"
                onClick={() => handleMacroDelta('beefPortions', -0.5)}
              >
                <Minus size={15} />
              </button>
              <div className="fc-count">
                <strong>{dietData.beefPortions || 0}</strong>
                <small>份</small>
              </div>
              <button
                type="button"
                className="fc-step-btn plus"
                onClick={() => handleMacroDelta('beefPortions', 0.5)}
              >
                +0.5
              </button>
              <button
                type="button"
                className="fc-step-btn plus primary"
                onClick={() => handleMacroDelta('beefPortions', 1)}
              >
                +1份
              </button>
            </div>
          </div>

          {/* Eggs */}
          <div className="food-counter-row egg">
            <div className="fc-left">
              <span className="fc-emoji">🥚</span>
              <div>
                <div className="fc-name">鸡蛋摄取</div>
                <div className="fc-hint">水煮蛋 / 煎蛋 / 蒸蛋（按颗计）</div>
              </div>
            </div>

            <div className="fc-stepper">
              <button
                type="button"
                className="fc-step-btn"
                onClick={() => handleMacroDelta('eggsCount', -1)}
              >
                <Minus size={15} />
              </button>
              <div className="fc-count">
                <strong>{dietData.eggsCount || 0}</strong>
                <small>颗</small>
              </div>
              <button
                type="button"
                className="fc-step-btn plus primary"
                onClick={() => handleMacroDelta('eggsCount', 1)}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          {/* Veggies */}
          <div className="food-counter-row veg">
            <div className="fc-left">
              <span className="fc-emoji">🥦</span>
              <div>
                <div className="fc-name">蔬菜摄取</div>
                <div className="fc-hint">1份 ≈ 1拳头煮熟蔬菜（建议每天3-4份）</div>
              </div>
            </div>

            <div className="fc-stepper">
              <button
                type="button"
                className="fc-step-btn"
                onClick={() => handleMacroDelta('vegPortions', -1)}
              >
                <Minus size={15} />
              </button>
              <div className="fc-count">
                <strong>{dietData.vegPortions || 0}</strong>
                <small>份</small>
              </div>
              <button
                type="button"
                className="fc-step-btn plus primary"
                onClick={() => handleMacroDelta('vegPortions', 1)}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Daily Meals Journal */}
      <div className="ios-card">
        <div className="card-h-title" style={{ marginBottom: 4 }}>
          <Utensils size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          今天吃了什么
        </div>
        <div className="card-h-sub" style={{ marginBottom: 12 }}>
          点下方常见食物标签可秒填，也可自由打字记录
        </div>

        <div className="meals-journal-list">
          {MEAL_SLOTS.map((slot) => {
            const val = dietData.meals?.[slot.key] || '';
            const isFocused = activeMealChipSlot === slot.key;
            return (
              <div key={slot.key} className="meal-slot-box">
                <div className="meal-slot-lbl">
                  <span>{slot.icon}</span>
                  <strong>{slot.label}</strong>
                </div>
                <input
                  type="text"
                  className="ios-input meal-input"
                  placeholder={slot.placeholder}
                  value={val}
                  onFocus={() => setActiveMealChipSlot(slot.key)}
                  onChange={(e) => handleMealChange(slot.key, e.target.value)}
                />
                {isFocused && (
                  <div className="meal-quick-chips">
                    {slot.chips.map((ch) => (
                      <button
                        type="button"
                        key={ch}
                        className="meal-chip-btn"
                        onClick={() => appendChipToMeal(slot.key, ch)}
                      >
                        + {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
