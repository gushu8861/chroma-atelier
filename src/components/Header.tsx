import { Moon, Sun, Shuffle, BookmarkPlus } from 'lucide-react';
import { ActivePalette } from '../data/pigments';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  palette: ActivePalette;
  onShuffle: () => void;
  onSavePalette: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  palette,
  onShuffle,
  onSavePalette,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label="色韵工坊首页">
          <span className="brand-mark" aria-hidden="true">
            <span style={{ background: palette.primary }} />
            <span style={{ background: palette.accent }} />
            <span style={{ background: palette.secondary }} />
            <span style={{ background: theme === 'dark' ? '#F2EFE9' : '#1C1A17' }} />
          </span>
          <span className="brand-text">
            <strong>色韵工坊</strong>
            <small>Pigment &amp; Token Lab</small>
          </span>
        </a>

        <nav className="header-nav" aria-label="主导航">
          <a href="#library">色库</a>
          <a href="#lab">色阶工坊</a>
          <a href="#contrast">对比度</a>
          <a href="#preview">实景预览</a>
          <a href="#export">导出令牌</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onShuffle}
            title="随机切换一组情绪配色"
          >
            <Shuffle size={15} />
            <span className="hide-mobile">随机</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onSavePalette}
            title="收藏当前方案到本地"
          >
            <BookmarkPlus size={15} />
            <span className="hide-mobile">收藏</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
            title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
