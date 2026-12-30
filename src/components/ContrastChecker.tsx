import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { ActivePalette } from '../data/pigments';
import { evaluateWcag, getReadableInk, normalizeHex } from '../utils/color';

interface ContrastCheckerProps {
  palette: ActivePalette;
}

export function ContrastChecker({ palette }: ContrastCheckerProps) {
  const [customFg, setCustomFg] = useState(palette.primary);
  const [customBg, setCustomBg] = useState(palette.surface);

  const pairs = [
    {
      title: '主色文字 / 浅色画布',
      fg: palette.primary,
      bg: palette.surface,
      sample: '山青水秀，字正腔圆',
    },
    {
      title: '主按钮文字 / 主色',
      fg: getReadableInk(palette.primary),
      bg: palette.primary,
      sample: '立即导出令牌',
    },
    {
      title: '正文墨色 / 浅色画布',
      fg: '#1C1A17',
      bg: palette.surface,
      sample: '正文排版应保持充足对比度',
    },
    {
      title: '点缀文字 / 浅色画布',
      fg: palette.accent,
      bg: palette.surface,
      sample: '2026 春夏专题',
    },
    {
      title: '浅色文字 / 深色画布',
      fg: '#F2EFE9',
      bg: '#12110F',
      sample: '夜间模式保持柔和不刺眼',
    },
    {
      title: '点缀色 / 深色画布',
      fg: palette.accent,
      bg: '#12110F',
      sample: '暗底高亮与状态提示',
    },
  ];

  const customResult = evaluateWcag(customFg, customBg);

  const badgeClass = (label: string) => {
    if (label === 'AAA') return 'badge-aaa';
    if (label === 'AA') return 'badge-aa';
    if (label === 'AA 大字') return 'badge-warn';
    return 'badge-fail';
  };

  return (
    <section id="contrast" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">03 · WCAG CONTRAST</p>
            <h2>对比度与无障碍校验</h2>
            <p className="section-desc">
              遵循 WCAG 2.1 标准（正文 AA ≥ 4.5:1、AAA ≥ 7:1、大字 AA ≥ 3:1），自动评估当前色盘在明暗背景下的可读性。
            </p>
          </div>
        </div>

        <div className="contrast-layout">
          <div className="contrast-grid">
            {pairs.map((pair) => {
              const res = evaluateWcag(pair.fg, pair.bg);
              return (
                <div key={pair.title} className="contrast-card">
                  <div
                    className="contrast-sample"
                    style={{ background: pair.bg, color: pair.fg }}
                  >
                    <span className="sample-lg">{pair.sample}</span>
                    <span className="sample-codes mono">
                      {normalizeHex(pair.fg)} / {normalizeHex(pair.bg)}
                    </span>
                  </div>
                  <div className="contrast-footer">
                    <span className="contrast-title">{pair.title}</span>
                    <div className="contrast-score">
                      <strong className="mono">{res.ratio.toFixed(2)}:1</strong>
                      <span className={`wcag-badge ${badgeClass(res.label)}`}>{res.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="custom-checker-card">
            <h3>自由组合测算</h3>
            <p className="muted">任意挑选前景色与背景色，实时计算对比度。</p>

            <div
              className="custom-preview"
              style={{ background: customBg, color: customFg }}
            >
              <p className="custom-preview-title">Aa 色韵工坊</p>
              <p className="custom-preview-body">
                设计不仅是视觉表达，更是信息在明度与对比中的清晰秩序。
              </p>
            </div>

            <div className="custom-controls">
              <label className="picker-row">
                <span>前景色</span>
                <div className="picker-input-pair">
                  <input
                    type="color"
                    value={normalizeHex(customFg)}
                    onChange={(e) => setCustomFg(e.target.value.toUpperCase())}
                  />
                  <span className="mono">{normalizeHex(customFg)}</span>
                </div>
              </label>

              <button
                type="button"
                className="btn btn-ghost btn-sm swap-btn"
                onClick={() => {
                  setCustomFg(customBg);
                  setCustomBg(customFg);
                }}
              >
                <ArrowLeftRight size={14} /> 互换前景/背景
              </button>

              <label className="picker-row">
                <span>背景色</span>
                <div className="picker-input-pair">
                  <input
                    type="color"
                    value={normalizeHex(customBg)}
                    onChange={(e) => setCustomBg(e.target.value.toUpperCase())}
                  />
                  <span className="mono">{normalizeHex(customBg)}</span>
                </div>
              </label>
            </div>

            <div className="custom-result">
              <div>
                <span className="muted">对比度</span>
                <strong className="mono ratio-big">{customResult.ratio.toFixed(2)}:1</strong>
              </div>
              <span className={`wcag-badge ${badgeClass(customResult.label)}`}>
                {customResult.label}
              </span>
            </div>

            <ul className="check-list">
              <li className={customResult.passAALarge ? 'pass' : 'fail'}>
                AA 大字 / 图标 (≥ 3.0:1)：{customResult.passAALarge ? '通过' : '未通过'}
              </li>
              <li className={customResult.passAA ? 'pass' : 'fail'}>
                AA 正文 (≥ 4.5:1)：{customResult.passAA ? '通过' : '未通过'}
              </li>
              <li className={customResult.passAAA ? 'pass' : 'fail'}>
                AAA 增强正文 (≥ 7.0:1)：{customResult.passAAA ? '通过' : '未通过'}
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
