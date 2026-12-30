import { useMemo, useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { ActivePalette } from '../data/pigments';
import {
  ExportFormat,
  generateExportContent,
  getExportFilename,
} from '../utils/exportTokens';

interface ExportPanelProps {
  palette: ActivePalette;
  onCopy: (text: string, label: string) => void;
}

const TABS: { id: ExportFormat; label: string; desc: string }[] = [
  { id: 'css', label: 'CSS Variables', desc: '原生 CSS 自定义属性与深色模式覆写' },
  { id: 'tailwind', label: 'Tailwind Config', desc: '可直接粘贴至 tailwind.config.js' },
  { id: 'json', label: 'JSON Tokens', desc: '兼容 W3C Design Tokens 格式' },
];

export function ExportPanel({ palette, onCopy }: ExportPanelProps) {
  const [format, setFormat] = useState<ExportFormat>('css');
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () => generateExportContent(palette, format),
    [palette, format]
  );

  const handleCopy = () => {
    onCopy(code, TABS.find((t) => t.id === format)?.label ?? '代码');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const filename = getExportFilename(palette.name, format);
    const mime =
      format === 'json'
        ? 'application/json'
        : format === 'css'
          ? 'text/css'
          : 'text/javascript';
    const blob = new Blob([code], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onCopy('', `已下载 ${filename}`);
  };

  return (
    <section id="export" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">05 · EXPORT TOKENS</p>
            <h2>一键导出设计令牌</h2>
            <p className="section-desc">
              自动生成语义色、明暗表面色与完整 50–950 色阶，零配置接入现代前端工程。
            </p>
          </div>
          <div className="export-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={handleDownload}>
              <Download size={14} /> 下载文件
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '已复制' : '复制代码'}
            </button>
          </div>
        </div>

        <div className="export-card">
          <div className="export-tabs" role="tablist" aria-label="导出格式">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={format === tab.id}
                className={`export-tab ${format === tab.id ? 'is-active' : ''}`}
                onClick={() => setFormat(tab.id)}
              >
                <strong>{tab.label}</strong>
                <span>{tab.desc}</span>
              </button>
            ))}
          </div>
          <pre className="code-block mono" aria-label="导出的设计令牌代码">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
