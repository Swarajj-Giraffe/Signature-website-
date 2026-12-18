import {defineTheme} from '@astryxdesign/core/theme';

/**
 * Fresh2go theme for the Astryx parts of the mockup (the sample form).
 * Light only, in the Fresh2go brand palette (Palette 2) and type (Ristoy / Poppins),
 * so the form reads as part of the page, not a different app.
 */
export const fresh2goTheme = defineTheme({
  name: 'fresh2go',
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Poppins', fallbacks: 'system-ui, sans-serif'},
    heading: {family: 'Ristoy', fallbacks: 'Poppins, system-ui, sans-serif', weight: 'normal'},
  },
  radius: {base: 4, multiplier: 2},
  motion: {tempo: 1, character: 'crisp'},
  tokens: {
    '--color-accent': '#F58126',
    '--color-on-accent': '#000000',
    '--color-background-body': '#F3E4C6',
    '--color-background-surface': '#FBF1DF',
    '--color-background-card': '#FBF1DF',
    '--color-background-popover': '#FBF1DF',
    '--color-background-muted': '#EEDDBB',
    '--color-text-primary': '#000000',
    '--color-text-secondary': '#4F4A3F',
    '--color-border': '#DCC9A3',
    '--color-border-control': '#7A715F',
    '--focus-outline-color': '#294519',
    '--size-element-md': '48px',
    '--size-element-lg': '48px',
  },
  components: {
    button: {
      base: {borderRadius: '8px', fontWeight: 'var(--font-weight-medium)'},
    },
  },
});
