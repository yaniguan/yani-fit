import React from 'react';
import { X, MapPin, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PILLAR_META, getCatalogMap } from '../utils/workoutCatalog';

export default function ExerciseGuideSheet({ catalogId, fallbackCard, onClose }) {
  if (!catalogId && !fallbackCard) return null;

  const map = getCatalogMap();
  const item = (catalogId && map[catalogId]) || null;
  const pillarKey = item?.pillar || fallbackCard?.pillar || 'anaerobic';
  const meta = PILLAR_META[pillarKey] || PILLAR_META.anaerobic;

  const title = item?.name || fallbackCard?.title || '训练说明';
  const alias = item?.alias || '';
  const benefit = item?.benefit || fallbackCard?.benefit || '均衡锻炼身体，提升活力';
  const machineEn = item?.machineEn || fallbackCard?.machineEn || '自由选择舒适场地';
  const steps = item?.steps || [
    '保持自然均匀呼吸，不要憋气。',
    '循序渐进，注意力集中在目标发力部位。'
  ];
  const caution = item?.caution || '动作全程若有刺痛或关节不适，请立即停下调整。';

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ios-sheet-grabber" />

        <div className="guide-sheet-top">
          <div>
            <span
              className="pillar-pill"
              style={{ color: meta.color, background: meta.bg }}
            >
              {meta.emoji} {meta.label}
            </span>
            <h3 className="guide-main-title">{title}</h3>
            {alias && <div className="guide-alias">{alias}</div>}
          </div>
          <button className="ios-close-circle" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        <div className="ios-sheet-scroll">
          {/* Vector Illustration Card */}
          <div className="pose-illustration-card" style={{ background: meta.bg }}>
            <PoseSvg poseType={item?.poseType || 'squat'} color={meta.color} />
            <div className="pose-spec-pill">{item?.defaultSpec || fallbackCard?.spec || ''}</div>
          </div>

          {/* Where to find machine */}
          <div className="guide-info-block">
            <div className="guide-block-label">
              <MapPin size={15} color={meta.color} /> 去哪找器械 / 场地（中英对照）
            </div>
            <div className="guide-block-text strong">{machineEn}</div>
          </div>

          {/* Benefit */}
          <div className="guide-info-block">
            <div className="guide-block-label">
              <Sparkles size={15} color="#10B981" /> 练哪里 · 有什么效果
            </div>
            <div className="guide-block-text">{benefit}</div>
          </div>

          {/* Step-by-step */}
          <div className="guide-info-block">
            <div className="guide-block-label">
              <CheckCircle2 size={15} color="#3B82F6" /> 怎么做（大白话步骤）
            </div>
            <ol className="guide-steps-list">
              {steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>

          {/* Caution */}
          <div className="guide-caution-box">
            <AlertCircle size={16} className="caution-icon" />
            <div>
              <strong>防受伤提醒：</strong>
              {caution}
            </div>
          </div>

          <button
            type="button"
            className="ios-primary-btn full-w"
            onClick={onClose}
            style={{ marginTop: 14 }}
          >
            看懂啦
          </button>
        </div>
      </div>
    </div>
  );
}

function PoseSvg({ poseType, color }) {
  // Minimalist friendly vector diagram showing body posture + force arrow
  return (
    <svg viewBox="0 0 220 115" className="pose-svg">
      {/* Ground line */}
      <line x1="25" y1="98" x2="195" y2="98" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />

      {poseType === 'pull_horizontal' && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Machine Tower */}
          <line x1="168" y1="22" x2="168" y2="98" stroke="#94A3B8" strokeWidth="4" />
          {/* Bench */}
          <line x1="65" y1="74" x2="105" y2="74" stroke="#94A3B8" strokeWidth="4" />
          <line x1="85" y1="74" x2="85" y2="98" stroke="#94A3B8" strokeWidth="3" />
          {/* Seated person pulling cable */}
          <circle cx="84" cy="34" r="8" fill="#fff" />
          <line x1="84" y1="42" x2="84" y2="72" />
          <line x1="84" y1="72" x2="112" y2="72" />
          <line x1="112" y1="72" x2="118" y2="96" />
          {/* Cable & Arm pulling back */}
          <line x1="168" y1="52" x2="106" y2="52" stroke="#64748B" strokeDasharray="3 3" strokeWidth="2" />
          <polyline points="84,48 74,56 104,52" />
          {/* Motion Arrow */}
          <path d="M 138 40 L 114 40 M 120 35 L 114 40 L 120 45" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {poseType === 'pull_down' && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="110" y1="12" x2="110" y2="28" stroke="#64748B" strokeWidth="2" strokeDasharray="3 2" />
          <line x1="80" y1="28" x2="140" y2="28" stroke="#475569" strokeWidth="3.5" />
          <circle cx="110" cy="48" r="8" fill="#fff" />
          <line x1="110" y1="56" x2="110" y2="82" />
          <polyline points="84,28 94,54 110,58" />
          <polyline points="136,28 126,54 110,58" />
          <line x1="92" y1="82" x2="128" y2="82" stroke="#94A3B8" strokeWidth="4" />
          <path d="M 155 24 L 155 50 M 150 44 L 155 50 L 160 44" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {(poseType === 'push_forward' || poseType === 'open_arms') && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="74" y1="28" x2="74" y2="96" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="88" cy="36" r="8" fill="#fff" />
          <line x1="86" y1="44" x2="86" y2="74" />
          <line x1="86" y1="74" x2="110" y2="74" />
          <line x1="110" y1="74" x2="116" y2="96" />
          <line x1="86" y1="50" x2="132" y2="50" />
          <path d="M 118 36 L 146 36 M 140 31 L 146 36 L 140 41" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {(poseType === 'push_up' || poseType === 'curl_arms' || poseType === 'push_down_arms') && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="110" cy="38" r="8" fill="#fff" />
          <line x1="110" y1="46" x2="110" y2="76" />
          <line x1="110" y1="76" x2="98" y2="96" />
          <line x1="110" y1="76" x2="122" y2="96" />
          {poseType === 'push_up' ? (
            <>
              <polyline points="90,22 92,48 110,50" />
              <polyline points="130,22 128,48 110,50" />
              <path d="M 150 48 L 150 22 M 145 28 L 150 22 L 155 28" stroke="#0F172A" strokeWidth="2.2" />
            </>
          ) : (
            <>
              <polyline points="110,50 124,62 136,48" />
              <circle cx="138" cy="46" r="4" fill="#475569" stroke="#475569" />
            </>
          )}
        </g>
      )}

      {poseType === 'leg_press' && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Angled Back Pad & Sled */}
          <line x1="56" y1="54" x2="86" y2="86" stroke="#94A3B8" strokeWidth="4.5" />
          <line x1="146" y1="36" x2="160" y2="70" stroke="#475569" strokeWidth="5" />
          <circle cx="68" cy="44" r="8" fill="#fff" />
          <line x1="72" y1="52" x2="90" y2="80" />
          <polyline points="90,80 116,56 148,54" />
          <path d="M 122 36 L 144 26 M 137 24 L 144 26 L 141 33" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {(poseType === 'squat' || poseType === 'hinge') && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="116" cy="30" r="8" fill="#fff" />
          <line x1="114" y1="38" x2="94" y2="64" />
          <polyline points="94,64 120,72 114,96" />
          <polyline points="112,44 126,52 122,42" />
          <circle cx="126" cy="44" r="4" fill="#475569" stroke="#475569" />
          <path d="M 74 44 L 74 70 M 69 64 L 74 70 L 79 64" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {poseType === 'bridge' && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="66" cy="86" r="7.5" fill="#fff" />
          <line x1="74" y1="88" x2="118" y2="64" />
          <line x1="118" y1="64" x2="146" y2="62" />
          <line x1="146" y1="62" x2="154" y2="95" />
          <path d="M 118 52 L 118 32 M 113 38 L 118 32 L 123 38" stroke="#0F172A" strokeWidth="2.2" />
        </g>
      )}

      {poseType === 'plank' && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="156" cy="62" r="7.5" fill="#fff" />
          <line x1="148" y1="66" x2="66" y2="86" />
          <polyline points="138,70 138,95 150,95" />
          <line x1="66" y1="86" x2="64" y2="96" />
        </g>
      )}

      {(poseType === 'walk_incline' || poseType === 'bike') && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Incline Treadmill Deck */}
          <line x1="56" y1="94" x2="164" y2="70" stroke="#94A3B8" strokeWidth="4.5" />
          <line x1="154" y1="70" x2="146" y2="32" stroke="#94A3B8" strokeWidth="3.5" />
          <circle cx="114" cy="28" r="7.5" fill="#fff" />
          <line x1="114" y1="36" x2="110" y2="60" />
          <line x1="110" y1="60" x2="96" y2="84" />
          <line x1="110" y1="60" x2="126" y2="77" />
          <polyline points="100,48 112,42 126,50" />
        </g>
      )}

      {(poseType === 'stretch_chest' || poseType === 'stretch_hip') && (
        <g stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="110" cy="32" r="8" fill="#fff" />
          <line x1="110" y1="40" x2="110" y2="72" />
          <line x1="110" y1="72" x2="98" y2="96" />
          <line x1="110" y1="72" x2="122" y2="96" />
          {/* Open chest arms */}
          <polyline points="76,36 92,48 110,48 128,48 144,36" />
          <path d="M 86 24 Q 110 14 134 24" stroke="#10B981" strokeWidth="2" strokeDasharray="3 3" />
        </g>
      )}
    </svg>
  );
}
