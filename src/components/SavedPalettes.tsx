import { Trash2, ArrowRight } from 'lucide-react';
import { ActivePalette } from '../data/pigments';

export interface SavedPalette extends ActivePalette {
  id: string;
  savedAt: string;
}

interface SavedPalettesProps {
  items: SavedPalette[];
  onLoad: (palette: ActivePalette) => void;
  onDelete: (id: string) => void;
}

export function SavedPalettes({ items, onLoad, onDelete }: SavedPalettesProps) {
  if (items.length === 0) return null;

  return (
    <section className="section section-alt">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">SAVED PALETTES</p>
            <h2>我的收藏方案</h2>
            <p className="section-desc">保存在当前浏览器本地存储中，随时一键载入继续调试。</p>
          </div>
        </div>
        <div className="saved-grid">
          {items.map((item) => (
            <div key={item.id} className="saved-card">
              <div className="saved-swatches">
                <span style={{ background: item.primary }} />
                <span style={{ background: item.secondary }} />
                <span style={{ background: item.accent }} />
                <span style={{ background: item.surface }} />
              </div>
              <div className="saved-meta">
                <div>
                  <strong>{item.name}</strong>
                  <span className="muted mono">{item.primary} · {item.accent}</span>
                </div>
                <div className="saved-btns">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      onLoad({
                        name: item.name,
                        primary: item.primary,
                        secondary: item.secondary,
                        accent: item.accent,
                        surface: item.surface,
                      })
                    }
                  >
                    载入 <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm"
                    onClick={() => onDelete(item.id)}
                    aria-label={`删除收藏 ${item.name}`}
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
