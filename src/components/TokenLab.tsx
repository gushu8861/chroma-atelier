import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ActivePalette, PaletteRole } from '../data/pigments';
import {
  SHADE_STEPS,
  generateShadeRamp,
  getReadableInk,
  hexToOklchString,
  isValidHex,
  normalizeHex,
} from '../utils/color';

interface TokenLabProps {
  palette: ActivePalette;
  onChangeRole: (role: PaletteRole, hex: string) => void;
  onChangeName: (name: string) => void;
  onReset: () => void;
  onCopy: (text: string, label: string) => void;
}

const ROLE_META: { role: PaletteRole; title: string; desc: string }[] = [
  { role: 'primary', title: '主色 Primary', desc: '核心品牌、主按钮、激活态与重点标题' },
  { role: 'secondary', title: '辅色 Secondary', desc: '次级按钮、导航徽标与辅助结构' },
  { role: 'accent', title: '点缀 Accent', desc: '强调提示、数据高亮与装饰细节' },
  { role: 'surface', title: '画布底色 Surface', desc: '浅色页面背景与宣纸留白基调' },
];

export function TokenLab({
  palette,
  onChangeRole,
  onChangeName,
  onReset,
  onCopy,
}: TokenLabProps) {
  const [draftHex, setDraftHex] = useState<Partial<Record<PaletteRole, string>>>({});

  const handleHexInput = (role: PaletteRole, value: string) => {
    setDraftHex((prev) => ({ ...prev, [role]: value }));
    if (isValidHex(value)) {
      onChangeRole(role, normalizeHex(value));
    }
  };

  const handleBlur = (role: PaletteRole) => {
    setDraftHex((prev) => {
      const next = { ...prev };
      delete next[role];
      return next;
    });
  };

  const ramps: { label: string; token: string; base: string }[] = [
    { label: 'Primary 主色阶', token: 'primary', base: palette.primary },
    { label: 'Secondary 辅色阶', token: 'secondary', base: palette.secondary },
    { label: 'Accent 点缀色阶', token: 'accent', base: palette.accent },
  ];

  return (
    <section id="lab" className="section section-alt">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 · SHADE RAMP &amp; TOKEN LAB</p>
            <h2>实时色阶与令牌工坊</h2>
            <p className="section-desc">
              自由调节四个语义槽位，实时生成 50–950 十一阶色梯。点击任意色块即可复制 HEX 值。
            </p>
          </div>
          <div className="lab-name-bar">
            <label className="sr-only" htmlFor="palette-name-input">
              方案名称
            </label>
            <input
              id="palette-name-input"
              type="text"
              className="name-input"
              value={palette.name}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="输入方案名称..."
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>
              <RotateCcw size={14} /> 重置
            </button>
          </div>
        </div>

        <div className="slot-grid">
          {ROLE_META.map(({ role, title, desc }) => {
            const hex = palette[role];
            const displayVal = draftHex[role] ?? hex;
            return (
              <div key={role} className="slot-card">
                <div className="slot-top">
                  <label className="color-picker-wrap" style={{ background: hex }}>
                    <input
                      type="color"
                      value={normalizeHex(hex)}
                      onChange={(e) => onChangeRole(role, e.target.value.toUpperCase())}
                      aria-label={`选择${title}`}
                    />
                  </label>
                  <div className="slot-info">
                    <strong>{title}</strong>
                    <p>{desc}</p>
                  </div>
                </div>
                <div className="slot-input-row">
                  <input
                    type="text"
                    className="mono hex-input"
                    value={displayVal}
                    onChange={(e) => handleHexInput(role, e.target.value)}
                    onBlur={() => handleBlur(role)}
                    spellCheck={false}
                    aria-label={`${title} HEX 值`}
                  />
                  <span className="slot-oklch mono">{hexToOklchString(hex)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="ramps-wrap">
          {ramps.map(({ label, token, base }) => {
            const ramp = generateShadeRamp(base);
            return (
              <div key={token} className="ramp-block">
                <div className="ramp-header">
                  <h3>{label}</h3>
                  <span className="mono muted">
                    --color-{token}-50 ... --color-{token}-950
                  </span>
                </div>
                <div className="ramp-strip">
                  {SHADE_STEPS.map((step) => {
                    const hex = ramp[step];
                    const ink = getReadableInk(hex);
                    const isBase = step === 500;
                    return (
                      <button
                        key={step}
                        type="button"
                        className={`ramp-step ${isBase ? 'is-base' : ''}`}
                        style={{ background: hex, color: ink }}
                        onClick={() => onCopy(hex, `${token}-${step}`)}
                        title={`点击复制 ${token}-${step}: ${hex}`}
                      >
                        <span className="step-num">{step}</span>
                        <span className="step-hex mono">{hex}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
