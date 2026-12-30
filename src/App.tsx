import { useEffect, useState, useCallback } from 'react';
import { ArrowDownRight, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  ActivePalette,
  MOOD_COLLECTIONS,
  PaletteRole,
} from './data/pigments';
import { Header } from './components/Header';
import { PigmentLibrary } from './components/PigmentLibrary';
import { TokenLab } from './components/TokenLab';
import { ContrastChecker } from './components/ContrastChecker';
import { LivePreview } from './components/LivePreview';
import { ExportPanel } from './components/ExportPanel';
import { SavedPalette, SavedPalettes } from './components/SavedPalettes';
import { getReadableInk } from './utils/color';

const DEFAULT_PALETTE: ActivePalette = MOOD_COLLECTIONS[0].palette;
const STORAGE_KEY_SAVED = 'chroma-atelier:saved-palettes';
const STORAGE_KEY_THEME = 'chroma-atelier:theme';

function loadSavedPalettes(): SavedPalette[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [palette, setPalette] = useState<ActivePalette>(DEFAULT_PALETTE);
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(loadSavedPalettes);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-brand', palette.primary);
    document.documentElement.style.setProperty('--accent-brand-ink', getReadableInk(palette.primary));
    document.documentElement.style.setProperty('--accent-highlight', palette.accent);
  }, [palette]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(savedPalettes));
  }, [savedPalettes]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      if (!text) {
        showToast(label);
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showToast(`已复制 ${label}`);
      } catch {
        showToast(`请手动复制 ${label}`);
      }
    },
    [showToast]
  );

  const handleShuffle = () => {
    const currentIndex = MOOD_COLLECTIONS.findIndex((c) => c.title === palette.name);
    const nextIndex = (currentIndex + 1) % MOOD_COLLECTIONS.length;
    const next = MOOD_COLLECTIONS[nextIndex];
    setPalette({ ...next.palette });
    showToast(`已切换至「${next.title}」`);
  };

  const handleSavePalette = () => {
    const entry: SavedPalette = {
      ...palette,
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    setSavedPalettes((prev) => [entry, ...prev].slice(0, 12));
    showToast(`已收藏「${palette.name}」`);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedPalettes((prev) => prev.filter((item) => item.id !== id));
    showToast('已移除收藏');
  };

  const handleAssignColor = (role: PaletteRole, hex: string, name?: string) => {
    setPalette((prev) => ({
      ...prev,
      [role]: hex,
      name: name ? `${prev.name.split(' · ')[0]} · ${name}` : prev.name,
    }));
    const labels: Record<PaletteRole, string> = {
      primary: '主色',
      secondary: '辅色',
      accent: '点缀色',
      surface: '底色',
    };
    showToast(`已将 ${name ?? hex} 设为${labels[role]}`);
  };

  const handleChangeRole = (role: PaletteRole, hex: string) => {
    setPalette((prev) => ({ ...prev, [role]: hex }));
  };

  return (
    <div id="top" className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        palette={palette}
        onShuffle={handleShuffle}
        onSavePalette={handleSavePalette}
      />

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <Sparkles size={13} /> 东方传统色 × 现代设计系统
              </p>
              <h1>
                色韵工坊
                <span className="hero-sub">Pigment &amp; Token Lab</span>
              </h1>
              <p className="hero-desc">
                精选东方矿物与植物色样，实时生成 50–950 阶梯色板、校验 WCAG 2.1 无障碍对比度，并在明暗 UI 实景中一键导出 CSS Variables、Tailwind 与 W3C JSON 设计令牌。
              </p>
              <div className="hero-cta-row">
                <a href="#lab" className="btn btn-primary">
                  进入色阶工坊 <ArrowDownRight size={16} />
                </a>
                <a href="#library" className="btn btn-outline">
                  浏览传统色库
                </a>
              </div>
              <dl className="hero-stats">
                <div>
                  <dt>精选色样</dt>
                  <dd className="mono">36</dd>
                </div>
                <div>
                  <dt>情绪专辑</dt>
                  <dd className="mono">06</dd>
                </div>
                <div>
                  <dt>色阶精度</dt>
                  <dd className="mono">50–950</dd>
                </div>
                <div>
                  <dt>导出格式</dt>
                  <dd className="mono">CSS / TW / JSON</dd>
                </div>
              </dl>
            </div>

            <div className="hero-specimen" aria-label="当前激活色盘预览卡">
              <div className="specimen-top">
                <span className="mono">ACTIVE SPECIMEN</span>
                <strong>{palette.name}</strong>
              </div>
              <div className="specimen-bars">
                <div style={{ background: palette.primary, color: getReadableInk(palette.primary) }}>
                  <span>主色 Primary</span>
                  <span className="mono">{palette.primary}</span>
                </div>
                <div style={{ background: palette.secondary, color: getReadableInk(palette.secondary) }}>
                  <span>辅色 Secondary</span>
                  <span className="mono">{palette.secondary}</span>
                </div>
                <div style={{ background: palette.accent, color: getReadableInk(palette.accent) }}>
                  <span>点缀 Accent</span>
                  <span className="mono">{palette.accent}</span>
                </div>
                <div style={{ background: palette.surface, color: getReadableInk(palette.surface) }}>
                  <span>画布 Surface</span>
                  <span className="mono">{palette.surface}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PigmentLibrary
          activePalette={palette}
          onApplyCollection={(next) => {
            setPalette({ ...next });
            showToast(`已套用「${next.name}」`);
          }}
          onAssignColor={handleAssignColor}
          onCopy={handleCopy}
        />

        <TokenLab
          palette={palette}
          onChangeRole={handleChangeRole}
          onChangeName={(name) => setPalette((p) => ({ ...p, name }))}
          onReset={() => {
            setPalette({ ...DEFAULT_PALETTE });
            showToast('已重置为「青瓷烟雨」');
          }}
          onCopy={handleCopy}
        />

        <ContrastChecker palette={palette} />

        <LivePreview palette={palette} globalTheme={theme} />

        <ExportPanel palette={palette} onCopy={handleCopy} />

        <SavedPalettes
          items={savedPalettes}
          onLoad={(next) => {
            setPalette(next);
            showToast(`已载入「${next.name}」`);
          }}
          onDelete={handleDeleteSaved}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>色韵工坊 · Pigment &amp; Token Lab</strong>
            <p className="muted">纯静态构建 · 零后端依赖 · 支持本地存储与多格式令牌导出</p>
          </div>
          <div className="footer-links">
            <a href="#library">传统色库</a>
            <a href="#lab">色阶工坊</a>
            <a href="#contrast">对比度</a>
            <a href="#export">导出令牌</a>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
