import { ActivePalette } from '../data/pigments';
import {
  SHADE_STEPS,
  generateShadeRamp,
  getReadableInk,
  hexToOklchString,
  normalizeHex,
} from './color';

export type ExportFormat = 'css' | 'tailwind' | 'json';

export function buildCssTokens(palette: ActivePalette): string {
  const primaryRamp = generateShadeRamp(palette.primary);
  const secondaryRamp = generateShadeRamp(palette.secondary);
  const accentRamp = generateShadeRamp(palette.accent);
  const neutralRamp = generateShadeRamp(palette.surface);

  const lines: string[] = [
    `/* 色韵工坊 · Pigment & Token Lab — ${palette.name} */`,
    `:root {`,
    `  /* Semantic Colors */`,
    `  --color-primary: ${normalizeHex(palette.primary)};`,
    `  --color-primary-ink: ${getReadableInk(palette.primary)};`,
    `  --color-secondary: ${normalizeHex(palette.secondary)};`,
    `  --color-secondary-ink: ${getReadableInk(palette.secondary)};`,
    `  --color-accent: ${normalizeHex(palette.accent)};`,
    `  --color-accent-ink: ${getReadableInk(palette.accent)};`,
    `  --color-surface: ${normalizeHex(palette.surface)};`,
    `  --color-surface-elevated: #FFFFFF;`,
    `  --color-ink: ${getReadableInk(palette.surface, '#F4F2ED', '#1C1A17')};`,
    `  --color-ink-muted: #5C574F;`,
    `  --color-border: ${neutralRamp[200]};`,
    ``,
    `  /* Primary Ramp (OKLCH base: ${hexToOklchString(palette.primary)}) */`,
    ...SHADE_STEPS.map((s) => `  --color-primary-${s}: ${primaryRamp[s]};`),
    ``,
    `  /* Secondary Ramp */`,
    ...SHADE_STEPS.map((s) => `  --color-secondary-${s}: ${secondaryRamp[s]};`),
    ``,
    `  /* Accent Ramp */`,
    ...SHADE_STEPS.map((s) => `  --color-accent-${s}: ${accentRamp[s]};`),
    `}`,
    ``,
    `[data-theme="dark"] {`,
    `  --color-surface: #12110F;`,
    `  --color-surface-elevated: #1C1A17;`,
    `  --color-ink: #F2EFE9;`,
    `  --color-ink-muted: #ABA49A;`,
    `  --color-border: #2E2B26;`,
    `}`,
  ];
  return lines.join('\n');
}

export function buildTailwindConfig(palette: ActivePalette): string {
  const primaryRamp = generateShadeRamp(palette.primary);
  const secondaryRamp = generateShadeRamp(palette.secondary);
  const accentRamp = generateShadeRamp(palette.accent);

  const fmtRamp = (ramp: Record<number, string>) =>
    SHADE_STEPS.map((s) => `          ${s}: '${ramp[s]}',`).join('\n');

  return `// tailwind.config.js — ${palette.name}
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '${normalizeHex(palette.primary)}',
${fmtRamp(primaryRamp)}
        },
        secondary: {
          DEFAULT: '${normalizeHex(palette.secondary)}',
${fmtRamp(secondaryRamp)}
        },
        accent: {
          DEFAULT: '${normalizeHex(palette.accent)}',
${fmtRamp(accentRamp)}
        },
        surface: {
          DEFAULT: '${normalizeHex(palette.surface)}',
          elevated: '#FFFFFF',
          dark: '#12110F',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Songti SC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
};`;
}

export function buildJsonTokens(palette: ActivePalette): string {
  const toTokenGroup = (baseHex: string) => {
    const ramp = generateShadeRamp(baseHex);
    const out: Record<string, { $value: string; $type: string }> = {
      base: { $value: normalizeHex(baseHex), $type: 'color' },
    };
    for (const s of SHADE_STEPS) {
      out[String(s)] = { $value: ramp[s], $type: 'color' };
    }
    return out;
  };

  const tokenDoc = {
    $schema: 'https://tr.designtokens.org/format/',
    $description: `色韵工坊 · Pigment & Token Lab — ${palette.name}`,
    color: {
      primary: toTokenGroup(palette.primary),
      secondary: toTokenGroup(palette.secondary),
      accent: toTokenGroup(palette.accent),
      surface: {
        light: { $value: normalizeHex(palette.surface), $type: 'color' },
        dark: { $value: '#12110F', $type: 'color' },
      },
    },
  };

  return JSON.stringify(tokenDoc, null, 2);
}

export function generateExportContent(palette: ActivePalette, format: ExportFormat): string {
  switch (format) {
    case 'css':
      return buildCssTokens(palette);
    case 'tailwind':
      return buildTailwindConfig(palette);
    case 'json':
      return buildJsonTokens(palette);
  }
}

export function getExportFilename(paletteName: string, format: ExportFormat): string {
  const slug = paletteName.replace(/\s+/g, '-').toLowerCase() || 'palette';
  if (format === 'css') return `${slug}-tokens.css`;
  if (format === 'tailwind') return `tailwind.config.js`;
  return `${slug}-tokens.json`;
}
