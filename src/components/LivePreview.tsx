import { useState } from 'react';
import { ArrowUpRight, Sparkles, Sun, Moon, Layers } from 'lucide-react';
import { ActivePalette } from '../data/pigments';
import { generateShadeRamp, getReadableInk } from '../utils/color';

interface LivePreviewProps {
  palette: ActivePalette;
  globalTheme: 'light' | 'dark';
}

export function LivePreview({ palette, globalTheme }: LivePreviewProps) {
  const [surfaceMode, setSurfaceMode] = useState<'light' | 'dark'>(globalTheme);

  const primaryRamp = generateShadeRamp(palette.primary);
  const accentRamp = generateShadeRamp(palette.accent);
  const neutralRamp = generateShadeRamp(palette.surface);

  const isDark = surfaceMode === 'dark';
  const bg = isDark ? '#12110F' : palette.surface;
  const cardBg = isDark ? '#1C1A17' : '#FFFFFF';
  const ink = isDark ? '#F2EFE9' : '#1C1A17';
  const inkMuted = isDark ? '#ABA49A' : '#5D5850';
  const border = isDark ? '#2E2B26' : neutralRamp[200];

  const primaryInk = getReadableInk(palette.primary);
  const secondaryInk = getReadableInk(palette.secondary);
  const accentInk = getReadableInk(palette.accent);

  return (
    <section id="preview" className="section section-alt">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">04 · LIVE UI PREVIEW</p>
            <h2>实景 UI 与排版预览</h2>
            <p className="section-desc">
              在真实卡片、指标、表单、标签与标题层级中即时审视配色效果，可独立切换浅色或深色画布。
            </p>
          </div>
          <div className="segmented" role="group" aria-label="预览画布主题">
            <button
              type="button"
              className={!isDark ? 'is-active' : ''}
              onClick={() => setSurfaceMode('light')}
            >
              <Sun size={14} /> 浅色画布
            </button>
            <button
              type="button"
              className={isDark ? 'is-active' : ''}
              onClick={() => setSurfaceMode('dark')}
            >
              <Moon size={14} /> 深色画布
            </button>
          </div>
        </div>

        <div
          className="preview-stage"
          style={{
            background: bg,
            color: ink,
            borderColor: border,
          }}
        >
          <div className="pv-topbar" style={{ borderColor: border }}>
            <div className="pv-brand">
              <span className="pv-dot" style={{ background: palette.primary }} />
              <strong>{palette.name}</strong>
              <span style={{ color: inkMuted }}>/ 视觉规范样例</span>
            </div>
            <div className="pv-pills">
              <span
                className="pv-pill"
                style={{
                  background: isDark ? `${palette.primary}35` : primaryRamp[100],
                  color: isDark ? primaryRamp[200] : primaryRamp[800],
                }}
              >
                <Sparkles size={12} /> 推荐配置
              </span>
              <span
                className="pv-pill"
                style={{
                  background: isDark ? `${palette.accent}35` : accentRamp[100],
                  color: isDark ? accentRamp[200] : accentRamp[800],
                }}
              >
                <Layers size={12} /> Design Token
              </span>
            </div>
          </div>

          <div className="pv-grid">
            <article className="pv-card pv-hero-card" style={{ background: cardBg, borderColor: border }}>
              <span
                className="pv-kicker"
                style={{ color: isDark ? accentRamp[300] : palette.accent }}
              >
                季刊 · 第 04 期
              </span>
              <h3 className="pv-serif-title">以东方矿物色阶重塑现代界面呼吸感</h3>
              <p style={{ color: inkMuted }}>
                好的界面配色不必喧哗。当主色承担识别、中性底色留出呼吸空间，点缀色只需落笔一处，整页便自有秩序。
              </p>
              <div className="pv-btn-row">
                <button
                  type="button"
                  className="pv-btn"
                  style={{ background: palette.primary, color: primaryInk }}
                >
                  开始使用 <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="pv-btn"
                  style={{ background: palette.secondary, color: secondaryInk }}
                >
                  查看规范
                </button>
                <button
                  type="button"
                  className="pv-btn pv-btn-outline"
                  style={{ borderColor: border, color: ink }}
                >
                  下载样稿
                </button>
              </div>
            </article>

            <div className="pv-side">
              <div className="pv-metric-row">
                <div className="pv-card pv-metric" style={{ background: cardBg, borderColor: border }}>
                  <span style={{ color: inkMuted }}>令牌覆盖率</span>
                  <strong className="mono" style={{ color: isDark ? primaryRamp[300] : palette.primary }}>
                    98.4%
                  </strong>
                  <div className="pv-bar" style={{ background: border }}>
                    <span style={{ width: '98%', background: palette.primary }} />
                  </div>
                </div>
                <div className="pv-card pv-metric" style={{ background: cardBg, borderColor: border }}>
                  <span style={{ color: inkMuted }}>对比度达标</span>
                  <strong className="mono" style={{ color: isDark ? accentRamp[300] : palette.accent }}>
                    AA / AAA
                  </strong>
                  <div className="pv-bar" style={{ background: border }}>
                    <span style={{ width: '86%', background: palette.accent }} />
                  </div>
                </div>
              </div>

              <div className="pv-card" style={{ background: cardBg, borderColor: border }}>
                <div className="pv-form-row">
                  <input
                    type="text"
                    readOnly
                    value="https://color.example.com/tokens.css"
                    aria-label="示例输入框"
                    style={{
                      background: bg,
                      color: ink,
                      borderColor: border,
                    }}
                  />
                  <span
                    className="pv-badge-solid"
                    style={{ background: palette.accent, color: accentInk }}
                  >
                    已同步
                  </span>
                </div>
                <div className="pv-type-scale" style={{ borderColor: border }}>
                  <div className="pv-type-item">
                    <span className="mono" style={{ color: inkMuted }}>Serif 24px</span>
                    <span className="pv-t-display">山水清音</span>
                  </div>
                  <div className="pv-type-item">
                    <span className="mono" style={{ color: inkMuted }}>Sans 14px</span>
                    <span>克制排版与清晰对比，构建耐读的数字体验。</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
