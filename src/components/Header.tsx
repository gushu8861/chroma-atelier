import { Moon, Sun, Shuffle, BookmarkPlus, Palette, Flame, Headphones, Gamepad2, Keyboard, Sparkles } from 'lucide-react';
import { ActivePalette } from '../data/pigments';

export type AppId = 'chroma' | 'sand' | 'ambient' | 'breaker' | 'typing' | 'kaleido';

export const HUB_APPS: { id: AppId; label: string; shortLabel: string; icon: typeof Palette }[] = [
  { id: 'chroma', label: '色韵工坊', shortLabel: '色韵工坊', icon: Palette },
  { id: 'sand', label: '流沙沙盒', shortLabel: '流沙', icon: Flame },
  { id: 'ambient', label: '声景专注', shortLabel: '声景', icon: Headphones },
  { id: 'breaker', label: '光影破砖', shortLabel: '破砖', icon: Gamepad2 },
  { id: 'typing', label: '指尖律动', shortLabel: '打字', icon: Keyboard },
  { id: 'kaleido', label: '万象画境', shortLabel: '画境', icon: Sparkles },
];

interface HeaderProps {
  activeApp: AppId;
  onSelectApp: (id: AppId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  palette: ActivePalette;
  onShuffle: () => void;
  onSavePalette: () => void;
}

export function Header({ activeApp, onSelectApp, theme, onToggleTheme, palette, onShuffle, onSavePalette }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand brand-btn" onClick={() => onSelectApp('chroma')} aria-label="返回色韵工坊游艺厅首页">
          <span className="brand-mark" aria-hidden="true">
            <span style={{ background: palette.primary }} />
            <span style={{ background: palette.accent }} />
            <span style={{ background: palette.secondary }} />
            <span style={{ background: theme === 'dark' ? '#F2EFE9' : '#1C1A17' }} />
          </span>
          <span className="brand-text">
            <strong>色韵工坊</strong>
            <small>Creative Playground · 6 Apps</small>
          </span>
        </button>

        <nav className="hub-switcher" aria-label="应用切换">
          {HUB_APPS.map((app) => {
            const Icon = app.icon;
            return (
              <button key={app.id} type="button" className={`hub-tab ${activeApp === app.id ? 'is-active' : ''}`} onClick={() => { onSelectApp(app.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <Icon size={14} /><span>{app.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          {activeApp === 'chroma' && (
            <>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onShuffle} title="随机切换一组情绪配色">
                <Shuffle size={15} /><span className="hide-mobile">随机</span>
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onSavePalette} title="收藏当前方案到本地">
                <BookmarkPlus size={15} /><span className="hide-mobile">收藏</span>
              </button>
            </>
          )}
          <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'} title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>

      <div className="mobile-hub-strip" role="tablist" aria-label="移动端应用切换">
        {HUB_APPS.map((app) => {
          const Icon = app.icon;
          const isActive = activeApp === app.id;
          return (
            <button key={app.id} type="button" role="tab" aria-selected={isActive} className={`hub-tab ${isActive ? 'is-active' : ''}`} onClick={() => { onSelectApp(app.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              <Icon size={13} /><span>{app.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
