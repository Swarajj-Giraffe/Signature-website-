import {defineTheme} from '@astryxdesign/core/theme';

/**
 * Fresh2go theme for the Astryx parts of the mockup (the sample form).
 * Light only, in the page's dealt palette (flour-terracotta) and type (Instrument Serif / Instrument Sans),
 * so the form reads as part of the page, not a different app.
 */
export const fresh2goTheme = defineTheme({
  name: 'fresh2go',
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Instrument Sans', fallbacks: 'system-ui, sans-serif'},
    heading: {family: 'Instrument Serif', fallbacks: 'Georgia, serif', weight: 'normal'},
  },
  radius: {base: 4, multiplier: 2},
  motion: {tempo: 1, character: 'crisp'},
  tokens: {
    '--color-accent': '#a3472b',
    '--color-on-accent': '#ffffff',
    '--color-background-body': '#ebe3d4',
    '--color-background-surface': '#f6f1e7',
    '--color-background-card': '#f6f1e7',
    '--color-background-popover': '#f6f1e7',
    '--color-background-muted': '#e2d8c6',
    '--color-text-primary': '#2b241e',
    '--color-text-secondary': '#6a5f54',
    '--color-border': '#d6cab6',
    '--color-border-control': '#8a7d6e',
    '--focus-outline-color': '#a3472b',
    '--size-element-md': '48px',
    '--size-element-lg': '48px',
  },
  components: {
    button: {
      base: {borderRadius: '8px', fontWeight: 'var(--font-weight-medium)'},
    },
  },
});
