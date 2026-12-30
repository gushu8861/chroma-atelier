import { useMemo, useState } from 'react';
import { Search, Check, Copy } from 'lucide-react';
import {
  ActivePalette,
  MOOD_COLLECTIONS,
  PIGMENTS,
  PaletteRole,
  Pigment,
} from '../data/pigments';
import { formatRgbString, getReadableInk, hexToOklchString } from '../utils/color';

interface PigmentLibraryProps {
  activePalette: ActivePalette;
  onApplyCollection: (palette: ActivePalette) => void;
  onAssignColor: (role: PaletteRole, hex: string, name?: string) => void;
  onCopy: (text: string, label: string) => void;
}

const ROLE_LABELS: Record<PaletteRole, string> = {
  primary: '主色',
  secondary: '辅色',
  accent: '点缀',
  surface: '底色',
};

export function PigmentLibrary({
  activePalette,
  onApplyCollection,
  onAssignColor,
  onCopy,
}: PigmentLibraryProps) {
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PIGMENTS.filter((p) => {
      if (selectedCollection !== 'all' && p.collectionId !== selectedCollection) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.pinyin.toLowerCase().includes(q) ||
        p.english.toLowerCase().includes(q) ||
        p.hex.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCollection, query]);

  const handleAssign = (pigment: Pigment, role: PaletteRole) => {
    onAssignColor(role, pigment.hex, pigment.name);
  };

  return (
    <section id="library" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">01 · PIGMENT LIBRARY</p>
            <h2>传统色库与情绪专辑</h2>
            <p className="section-desc">
              精选 36 种东方传统矿物与植物色，归纳为 6 组编辑级情绪色盘。点击专辑可整套套用，点击单色可分配至任意令牌槽位。
            </p>
          </div>
          <div className="search-box">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索色名、拼音、HEX 或标签..."
              aria-label="搜索色库"
            />
          </div>
        </div>

        <div className="collection-grid" role="list" aria-label="情绪色盘专辑">
          {MOOD_COLLECTIONS.map((col) => {
            const isActive = activePalette.name === col.title;
            return (
              <button
                key={col.id}
                type="button"
                className={`collection-card ${isActive ? 'is-active' : ''}`}
                onClick={() => onApplyCollection(col.palette)}
              >
                <div className="collection-swatches" aria-hidden="true">
                  <span style={{ background: col.palette.primary }} />
                  <span style={{ background: col.palette.secondary }} />
                  <span style={{ background: col.palette.accent }} />
                  <span style={{ background: col.palette.surface }} />
                </div>
                <div className="collection-meta">
                  <div className="collection-title-row">
                    <strong>{col.title}</strong>
                    {isActive ? (
                      <span className="pill-active">
                        <Check size={12} /> 已套用
                      </span>
                    ) : (
                      <span className="collection-sub">{col.subtitle}</span>
                    )}
                  </div>
                  <p>{col.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="filter-bar" role="tablist" aria-label="按专辑筛选">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCollection === 'all'}
            className={`filter-chip ${selectedCollection === 'all' ? 'is-selected' : ''}`}
            onClick={() => setSelectedCollection('all')}
          >
            全部 ({PIGMENTS.length})
          </button>
          {MOOD_COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              role="tab"
              aria-selected={selectedCollection === col.id}
              className={`filter-chip ${selectedCollection === col.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedCollection(col.id)}
            >
              <span className="dot" style={{ background: col.palette.primary }} />
              {col.title}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            未找到匹配「{query}」的色样，试试搜索“青”“朱砂”或“#2E5E63”。
          </div>
        ) : (
          <div className="pigment-grid">
            {filtered.map((pigment) => {
              const ink = getReadableInk(pigment.hex);
              return (
                <article key={pigment.id} className="pigment-card">
                  <div
                    className="pigment-swatch"
                    style={{ background: pigment.hex, color: ink }}
                  >
                    <span className="pigment-hex mono">{pigment.hex}</span>
                    <button
                      type="button"
                      className="swatch-copy-btn"
                      style={{ color: ink, borderColor: `${ink}38` }}
                      onClick={() => onCopy(pigment.hex, `${pigment.name} HEX`)}
                      title={`复制 ${pigment.hex}`}
                    >
                      <Copy size={12} />
                    </button>
                    <div className="pigment-name-overlay">
                      <h3>{pigment.name}</h3>
                      <span>{pigment.pinyin}</span>
                    </div>
                  </div>
                  <div className="pigment-body">
                    <div className="pigment-en-row">
                      <span className="pigment-en">{pigment.english}</span>
                      <span className="pigment-role-hint">建议：{ROLE_LABELS[pigment.roleHint]}</span>
                    </div>
                    <p className="pigment-note">{pigment.note}</p>
                    <div className="pigment-codes mono">
                      <span>{formatRgbString(pigment.hex)}</span>
                      <span>{hexToOklchString(pigment.hex)}</span>
                    </div>
                    <div className="role-assign-row">
                      {(['primary', 'secondary', 'accent', 'surface'] as PaletteRole[]).map(
                        (role) => (
                          <button
                            key={role}
                            type="button"
                            className="role-btn"
                            onClick={() => handleAssign(pigment, role)}
                          >
                            设为{ROLE_LABELS[role]}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
