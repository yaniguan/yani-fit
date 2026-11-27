import React from 'react';
import { X, Share, PlusSquare, Sparkles, ShieldCheck } from 'lucide-react';

export default function InstallGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches;

  return (
    <div className="ios-backdrop" onClick={onClose}>
      <div className="ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ios-sheet-grabber" />

        <div className="sheet-head-row">
          <div>
            <h3 className="ios-sheet-title">添加到 iPhone 主屏幕</h3>
            <p className="ios-sheet-sub">免开发者账号 · 全屏体验 · 自动同步最新版本</p>
          </div>
          <button className="ios-close-circle" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        <div className="ios-sheet-scroll">
          {isStandalone && (
            <div className="installed-ok-box">
              <ShieldCheck size={18} />
              <span>已安装为独立桌面 App！每次代码更新后重新打开即自动生效。</span>
            </div>
          )}

          <div className="formula-reasons-list">
            <div className="formula-reason-card">
              <div className="fr-badge">1. 用 Safari 打开专属链接</div>
              <p>在 iPhone 自带的 Safari 浏览器打开线上部署网址。</p>
            </div>

            <div className="formula-reason-card">
              <div className="fr-badge">2. 点击底部「分享」图标</div>
              <p>
                点屏幕下方中间的 <Share size={15} style={{ verticalAlign: '-2px' }} />{' '}
                按钮，向下滑动菜单。
              </p>
            </div>

            <div className="formula-reason-card">
              <div className="fr-badge">3. 点「添加到主屏幕」</div>
              <p>
                选择{' '}
                <PlusSquare size={15} style={{ verticalAlign: '-2px' }} />{' '}
                <strong>添加到主屏幕 (Add to Home Screen)</strong>，点右上角添加即可。
              </p>
            </div>

            <div className="formula-reason-card">
              <div className="fr-badge">
                <Sparkles size={13} style={{ verticalAlign: '-1px' }} /> 自动更新说明
              </div>
              <p>
                已接入 GitHub 自动构建：以后每次修改功能并推送后，约 30 秒云端自动更新完成，你在手机上重新点开图标即可看到最新界面，本地打卡记录不会丢失。
              </p>
            </div>
          </div>

          <button
            type="button"
            className="ios-primary-btn full-w"
            style={{ marginTop: 14 }}
            onClick={onClose}
          >
            知道啦
          </button>
        </div>
      </div>
    </div>
  );
}
