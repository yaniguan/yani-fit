import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  FileJson,
  FileSpreadsheet,
  Share2,
  Upload
} from 'lucide-react';
import {
  addDays,
  formatMonthLabel,
  formatWeekRange,
  getMondayOfDate,
  getMonthKey,
  shiftMonthKey,
  toDateStr
} from '../utils/dateUtils';
import {
  buildAllInOneCsv,
  buildMonthReportData,
  buildWeekReportData,
  buildWeightsCsv,
  computeWeightsWithMovingAvg,
  formatReadableReport,
  formatWeightOnlyReport,
  shareOrDownloadFile
} from '../utils/exportUtils';
import { convertFromKg, unitLabel } from '../utils/storage';

export default function ExportView({ appState, onImportBackup, showToast }) {
  const today = toDateStr();
  const [scope, setScope] = useState('weekly'); // 'weekly' | 'monthly' | 'weight'
  const [exportMonday, setExportMonday] = useState(getMondayOfDate(today));
  const [exportMonth, setExportMonth] = useState(getMonthKey(today));
  const [showTextPreview, setShowTextPreview] = useState(false);

  const fileRef = useRef(null);
  const unit = appState.weightUnit || 'kg';
  const uLabel = unitLabel(unit);

  const weekReport = useMemo(
    () => buildWeekReportData(appState, exportMonday),
    [appState, exportMonday]
  );
  const monthReport = useMemo(
    () => buildMonthReportData(appState, exportMonth),
    [appState, exportMonth]
  );
  const allWeights = useMemo(
    () => computeWeightsWithMovingAvg(appState.weights || []),
    [appState.weights]
  );

  const activeReport = scope === 'weekly' ? weekReport : monthReport;

  const reportText = useMemo(() => {
    if (scope === 'weight') return formatWeightOnlyReport(allWeights, unit);
    return formatReadableReport(activeReport, unit);
  }, [scope, activeReport, allWeights, unit]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      showToast?.('已复制总结，可直接粘贴发微信或存备忘录');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = reportText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast?.('已复制总结');
    }
  };

  const handleShareReport = async () => {
    const tag =
      scope === 'weekly'
        ? `周报_${exportMonday}`
        : scope === 'monthly'
          ? `月报_${exportMonth}`
          : `体重记录_${today}`;

    if (navigator.share && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      try {
        await navigator.share({ title: `Yani Fit ${tag}`, text: reportText });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }

    const res = await shareOrDownloadFile({
      content: reportText,
      filename: `YaniFit_${tag}.md`,
      mimeType: 'text/markdown;charset=utf-8'
    });
    if (res.ok) showToast?.('已导出文字总结');
  };

  const handleExportRecordsCsv = async () => {
    const tag = scope === 'weekly' ? exportMonday : exportMonth;
    const csv = buildAllInOneCsv(activeReport);
    const res = await shareOrDownloadFile({
      content: csv,
      filename: `YaniFit_运动与饮食_${tag}.csv`,
      mimeType: 'text/csv;charset=utf-8'
    });
    if (res.ok) showToast?.('已导出运动与饮食 CSV 表格');
  };

  const handleExportWeightCsv = async () => {
    const list = scope === 'weight' ? allWeights : activeReport.periodWeights;
    const csv = buildWeightsCsv(list.length > 0 ? list : allWeights);
    const res = await shareOrDownloadFile({
      content: csv,
      filename: `YaniFit_体重变化_${today}.csv`,
      mimeType: 'text/csv;charset=utf-8'
    });
    if (res.ok) showToast?.('已导出体重 CSV 表格');
  };

  const handleExportBackupJson = async () => {
    const json = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        yani_fit_v2_backup: appState
      },
      null,
      2
    );
    const res = await shareOrDownloadFile({
      content: json,
      filename: `YaniFit_完整备份_${today}.json`,
      mimeType: 'application/json;charset=utf-8'
    });
    if (res.ok) showToast?.('已导出备份文件');
  };

  const handleImportFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const obj = JSON.parse(String(ev.target?.result || ''));
        onImportBackup(obj);
      } catch {
        showToast?.('文件格式无法解析');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  };

  return (
    <div className="day-page-wrap">
      <div className="ios-card">
        <div className="pillar-seg-bar" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <button
            type="button"
            className={`pillar-seg-btn ${scope === 'weekly' ? 'active' : ''}`}
            onClick={() => setScope('weekly')}
          >
            每周汇总
          </button>
          <button
            type="button"
            className={`pillar-seg-btn ${scope === 'monthly' ? 'active' : ''}`}
            onClick={() => setScope('monthly')}
          >
            每月汇总
          </button>
          <button
            type="button"
            className={`pillar-seg-btn ${scope === 'weight' ? 'active' : ''}`}
            onClick={() => setScope('weight')}
          >
            体重变化
          </button>
        </div>

        {scope === 'weekly' && (
          <div className="export-range-nav">
            <button
              type="button"
              className="cal-week-arrow"
              onClick={() => setExportMonday(addDays(exportMonday, -7))}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>{formatWeekRange(exportMonday)}</strong>
            <button
              type="button"
              className="cal-week-arrow"
              onClick={() => setExportMonday(addDays(exportMonday, 7))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {scope === 'monthly' && (
          <div className="export-range-nav">
            <button
              type="button"
              className="cal-week-arrow"
              onClick={() => setExportMonth(shiftMonthKey(exportMonth, -1))}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>{formatMonthLabel(exportMonth)}</strong>
            <button
              type="button"
              className="cal-week-arrow"
              onClick={() => setExportMonth(shiftMonthKey(exportMonth, 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {scope !== 'weight' ? (
          <>
            <div className="exp-stats-3col">
              <div className="exp-stat-box">
                <span>完成运动</span>
                <strong>
                  {activeReport.completedCount}/{activeReport.totalCount}
                </strong>
                <small>{activeReport.totalMinutes} 分钟</small>
              </div>
              <div className="exp-stat-box">
                <span>日均喝水</span>
                <strong>{activeReport.dietSummary.avgWaterMl}</strong>
                <small>ml / 天</small>
              </div>
              <div className="exp-stat-box">
                <span>区间体重</span>
                <strong
                  className={activeReport.weightSummary?.changeKg < 0 ? 'down' : ''}
                >
                  {activeReport.weightSummary
                    ? `${activeReport.weightSummary.changeKg > 0 ? '+' : ''}${convertFromKg(
                        activeReport.weightSummary.changeKg,
                        unit
                      )} ${uLabel}`
                    : '--'}
                </strong>
                <small>
                  {activeReport.weightSummary
                    ? `均线 ${convertFromKg(
                        activeReport.weightSummary.endAvg7dKg,
                        unit
                      )}`
                    : '暂无称重'}
                </small>
              </div>
            </div>

            <div className="exp-food-summary-strip">
              <span>🥩 牛肉 {activeReport.dietSummary.totalBeef} 份</span>
              <span>🥚 鸡蛋 {activeReport.dietSummary.totalEggs} 颗</span>
              <span>🥦 蔬菜 {activeReport.dietSummary.totalVeg} 份</span>
            </div>
          </>
        ) : (
          <div className="exp-stats-3col" style={{ marginTop: 12 }}>
            <div className="exp-stat-box">
              <span>称重次数</span>
              <strong>{allWeights.length}</strong>
              <small>条记录</small>
            </div>
            <div className="exp-stat-box">
              <span>最新均线</span>
              <strong>
                {allWeights.length
                  ? `${convertFromKg(
                      allWeights[allWeights.length - 1].avg7dKg,
                      unit
                    )} ${uLabel}`
                  : '--'}
              </strong>
              <small>7日移动平均</small>
            </div>
            <div className="exp-stat-box">
              <span>总变化</span>
              <strong
                className={
                  allWeights.length &&
                  allWeights[allWeights.length - 1].diffFromStartKg < 0
                    ? 'down'
                    : ''
                }
              >
                {allWeights.length
                  ? `${
                      allWeights[allWeights.length - 1].diffFromStartKg > 0 ? '+' : ''
                    }${convertFromKg(
                      allWeights[allWeights.length - 1].diffFromStartKg,
                      unit
                    )} ${uLabel}`
                  : '--'}
              </strong>
              <small>较首条记录</small>
            </div>
          </div>
        )}
      </div>

      {/* Export Buttons */}
      <div className="ios-card">
        <div className="card-h-title" style={{ marginBottom: 12 }}>
          导出与分享
        </div>

        <div className="exp-btns-col">
          <button type="button" className="ios-primary-btn full-w" onClick={handleShareReport}>
            <Share2 size={16} /> 分享 / 保存可读总结报告
          </button>

          <button type="button" className="ios-secondary-btn full-w" onClick={handleCopy}>
            <Copy size={16} /> 一键复制文字总结
          </button>

          <div className="exp-btns-2col">
            {scope !== 'weight' && (
              <button
                type="button"
                className="ios-secondary-btn"
                onClick={handleExportRecordsCsv}
              >
                <FileSpreadsheet size={15} /> 运动+饮食 CSV
              </button>
            )}
            <button
              type="button"
              className="ios-secondary-btn"
              style={scope === 'weight' ? { gridColumn: '1 / -1' } : {}}
              onClick={handleExportWeightCsv}
            >
              <FileSpreadsheet size={15} /> 体重变化 CSV
            </button>
          </div>

          <button
            type="button"
            className="ios-secondary-btn full-w"
            onClick={handleExportBackupJson}
          >
            <FileJson size={15} /> 导出完整数据备份 (.json)
          </button>
        </div>

        <button
          type="button"
          className="text-preview-toggle"
          onClick={() => setShowTextPreview((v) => !v)}
        >
          {showTextPreview ? '收起报告文字预览 ▲' : '展开查看报告预览 ▼'}
        </button>

        {showTextPreview && <pre className="ios-code-preview">{reportText}</pre>}
      </div>

      {/* Restore Backup */}
      <div className="ios-card">
        <div className="card-h-title" style={{ marginBottom: 4 }}>
          恢复备份数据
        </div>
        <div className="card-h-sub" style={{ marginBottom: 12 }}>
          所有记录保存在你的手机本地，换设备时可导入上方备份的 JSON 文件恢复。
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleImportFile}
        />
        <button
          type="button"
          className="ios-secondary-btn full-w"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={15} /> 选择备份 JSON 文件恢复
        </button>
      </div>
    </div>
  );
}
