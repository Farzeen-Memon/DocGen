/**
 * Lumina Nexus — DocGen AI Design System
 *
 * Auto-generated from Stitch project: DocGen AI Platform Design
 * Project ID: 4778783750372332926
 * Design System Asset: assets/d38654f027bf425fa154cbaf4e8472eb
 *
 * DO NOT EDIT by hand. Re-import from Stitch to refresh.
 */

// ─── Color Tokens ──────────────────────────────────────────────────────────────

export const colors = {
  // Surfaces (deep oceanic teal, dark-mode)
  surface:                 '#001718',
  'surface-dim':           '#001718',
  'surface-bright':        '#004042',
  'surface-container-lowest': '#001112',
  'surface-container-low': '#002021',
  'surface-container':     '#002425',
  'surface-container-high':'#003031',
  'surface-container-highest': '#003b3d',
  'surface-tint':          '#00e1a4',
  'surface-variant':       '#003b3d',

  // On-surface
  'on-surface':            '#b5edee',
  'on-surface-variant':    '#bacbc0',
  'inverse-surface':       '#b5edee',
  'inverse-on-surface':    '#003738',

  // Outline
  outline:                 '#84948b',
  'outline-variant':       '#3b4a42',

  // Primary (#37f4b5 Electric Mint)
  primary:                 '#d2ffe7',
  'primary-container':     '#37f4b5',
  'on-primary':            '#003826',
  'on-primary-container':  '#006c4c',
  'inverse-primary':       '#006c4d',
  'primary-fixed':         '#47ffbf',
  'primary-fixed-dim':     '#00e1a4',
  'on-primary-fixed':      '#002115',
  'on-primary-fixed-variant': '#005139',

  // Secondary
  secondary:               '#98cfdb',
  'secondary-container':   '#0e4e58',
  'on-secondary':          '#00363e',
  'on-secondary-container':'#87bec9',
  'secondary-fixed':       '#b4ecf8',
  'secondary-fixed-dim':   '#98cfdb',
  'on-secondary-fixed':    '#001f25',
  'on-secondary-fixed-variant': '#0e4e58',

  // Tertiary
  tertiary:                '#defaff',
  'tertiary-container':    '#b8dfe7',
  'on-tertiary':           '#0b363c',
  'on-tertiary-container': '#3e646a',
  'tertiary-fixed':        '#c2e9f1',
  'tertiary-fixed-dim':    '#a6cdd5',
  'on-tertiary-fixed':     '#001f24',
  'on-tertiary-fixed-variant': '#264c53',

  // Background
  background:              '#001718',
  'on-background':         '#b5edee',

  // Error
  error:                   '#ffb4ab',
  'error-container':       '#93000a',
  'on-error':              '#690005',
  'on-error-container':    '#ffdad6',
} as const;

export type ColorToken = keyof typeof colors;

// ─── Typography Tokens ─────────────────────────────────────────────────────────

export const typography = {
  'display-lg': {
    fontFamily: 'Geist, Inter, sans-serif',
    fontSize:   '48px',
    fontWeight: '700',
    lineHeight: '56px',
    letterSpacing: '-0.02em',
  },
  'headline-lg': {
    fontFamily: 'Geist, Inter, sans-serif',
    fontSize:   '32px',
    fontWeight: '600',
    lineHeight: '40px',
    letterSpacing: '-0.01em',
  },
  'headline-lg-mobile': {
    fontFamily: 'Geist, Inter, sans-serif',
    fontSize:   '24px',
    fontWeight: '600',
    lineHeight: '32px',
  },
  'body-md': {
    fontFamily: 'Geist, Inter, sans-serif',
    fontSize:   '16px',
    fontWeight: '400',
    lineHeight: '24px',
  },
  'code-sm': {
    fontFamily: 'JetBrains Mono, monospace',
    fontSize:   '14px',
    fontWeight: '400',
    lineHeight: '20px',
  },
  'label-xs': {
    fontFamily: 'JetBrains Mono, monospace',
    fontSize:   '12px',
    fontWeight: '500',
    lineHeight: '16px',
    letterSpacing: '0.05em',
  },
} as const;

export type TypographyToken = keyof typeof typography;

// ─── Spacing Tokens ────────────────────────────────────────────────────────────

export const spacing = {
  base:            '4px',
  xs:              '8px',
  sm:              '16px',
  md:              '24px',
  lg:              '40px',
  xl:              '64px',
  gutter:          '24px',
  'margin-mobile': '16px',
  'margin-desktop':'48px',
  'container-max': '1440px',
  'sidebar-width': '280px',
} as const;

export type SpacingToken = keyof typeof spacing;

// ─── Border Radius Tokens ──────────────────────────────────────────────────────

export const rounded = {
  sm:      '0.25rem',
  DEFAULT: '0.5rem',
  md:      '0.75rem',
  lg:      '1rem',
  xl:      '1.5rem',
  full:    '9999px',
} as const;

// ─── Elevation / Glass Layers ──────────────────────────────────────────────────

export const elevation = {
  /** Level 0: Base background */
  base: {
    background: colors.background,
  },
  /** Level 1: Cards / Panels */
  card: {
    background:     'rgba(6, 50, 56, 0.6)',
    backdropFilter: 'blur(24px)',
    border:         '1px solid rgba(55, 244, 181, 0.15)',
    borderRadius:   '20px',
  },
  /** Level 2: Popovers / Modals */
  modal: {
    background:     'rgba(1, 71, 81, 0.8)',
    backdropFilter: 'blur(20px)',
    border:         '1px solid rgba(55, 244, 181, 0.25)',
    borderRadius:   '20px',
    boxShadow:      '0 0 40px rgba(55, 244, 181, 0.08)',
  },
} as const;

// ─── Component Recipes ─────────────────────────────────────────────────────────

export const components = {
  /** Primary CTA button */
  buttonPrimary: {
    backgroundColor: colors['primary-container'],  // #37f4b5
    color:           colors['on-primary'],          // #003826
    fontWeight:      '700',
    borderRadius:    rounded.md,
    hover: {
      boxShadow: '0 0 24px rgba(55, 244, 181, 0.4)',
    },
  },
  /** Secondary / ghost button */
  buttonSecondary: {
    background:     'rgba(6, 50, 56, 0.6)',
    backdropFilter: 'blur(12px)',
    border:         `1px solid rgba(55, 244, 181, 0.3)`,
    color:          colors['primary-container'],
    fontWeight:     '700',
    borderRadius:   rounded.md,
    hover: {
      backgroundColor: 'rgba(55, 244, 181, 0.1)',
      boxShadow:       '0 0 16px rgba(55, 244, 181, 0.15)',
    },
  },
  /** AI pulsing status dot */
  aiPulseDot: {
    backgroundColor: colors['primary-container'],
    borderRadius:    rounded.full,
    animation:       'aiPulseGlow 2s ease-in-out infinite',
  },
  /** Code block */
  codeBlock: {
    background:   colors['surface-container-lowest'],
    border:       `1px solid rgba(55, 244, 181, 0.08)`,
    borderRadius: rounded.lg,
    ...typography['code-sm'],
  },
  /** Background grid overlay */
  bgGrid: {
    backgroundImage: [
      'linear-gradient(to right,  rgba(55,244,181,0.03) 1px, transparent 1px)',
      'linear-gradient(to bottom, rgba(55,244,181,0.03) 1px, transparent 1px)',
    ].join(', '),
    backgroundSize: '32px 32px',
  },
} as const;

// ─── CSS Custom Properties helper ─────────────────────────────────────────────

/**
 * Returns a CSS variable declaration block you can inject into a <style> tag
 * or a CSS-in-JS global styles sheet.
 */
export function generateCSSVariables(): string {
  const lines: string[] = ['  /* Lumina Nexus — DocGen AI Design System */'];

  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --color-${key}: ${value};`);
  }
  for (const [key, value] of Object.entries(spacing)) {
    lines.push(`  --spacing-${key}: ${value};`);
  }
  for (const [key, value] of Object.entries(rounded)) {
    lines.push(`  --radius-${key}: ${value};`);
  }

  return `:root {\n${lines.join('\n')}\n}`;
}

// ─── Tailwind-compatible token export ─────────────────────────────────────────

/**
 * Pass these directly into tailwind.config.js > theme.extend.colors
 * to add all Lumina Nexus tokens under the `ds-*` prefix.
 * e.g. bg-ds-primary-container, text-ds-on-surface, etc.
 */
export const tailwindColors = Object.fromEntries(
  Object.entries(colors).map(([k, v]) => [`ds-${k}`, v])
) as Record<string, string>;
