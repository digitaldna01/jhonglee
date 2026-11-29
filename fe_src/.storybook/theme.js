import { create } from 'storybook/theming/create';

/* Storybook's own chrome in the site's palette. Storybook can't read
   src/index.css, so these few values are the one copy in the design system —
   the site's role tokens as of 2026-11-29 (grey and blue palette in place). The swatches on the docs pages read the CSS.

   light: --accent #1a47d6 · --ground #f4f5f8 · plates #fff · --fg-1 #14171f ·
          --fg-2 #5a616e · --line rgba(22,24,40,.12)
   dark:  --accent #6f9bff · --ground #14171f · plates #1a1e27 · --fg-1 #ebedf1 ·
          --fg-2 #caced6 · --line rgba(233,235,240,.13) */
const shared = {
  brandTitle: 'JHL. design system',
  brandUrl: 'https://jhonglee.com',
  brandTarget: '_blank',
  appBorderRadius: 6,
  inputBorderRadius: 6,
  textInverseColor: '#ffffff',
  fontBase: 'Avenir, Inter, Helvetica, Arial, sans-serif',
  fontCode: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
};

export const light = create({
  ...shared,
  base: 'light',
  colorPrimary: '#1a47d6',
  colorSecondary: '#1a47d6',
  appBg: '#f4f5f8',
  appContentBg: '#ffffff',
  appPreviewBg: '#f4f5f8',
  appBorderColor: 'rgba(22,24,40,0.12)',
  textColor: '#14171f',
  textMutedColor: '#5a616e',
  barBg: '#ffffff',
  barTextColor: '#5a616e',
  barSelectedColor: '#1a47d6',
  barHoverColor: '#1a47d6',
  inputBg: '#ffffff',
  inputBorder: 'rgba(22,24,40,0.12)',
  inputTextColor: '#14171f',
});

export const dark = create({
  ...shared,
  base: 'dark',
  colorPrimary: '#6f9bff',
  colorSecondary: '#6f9bff',
  appBg: '#14171f',
  appContentBg: '#1a1e27',
  appPreviewBg: '#14171f',
  appBorderColor: 'rgba(233,235,240,0.13)',
  textColor: '#ebedf1',
  textMutedColor: '#caced6',
  barBg: '#1a1e27',
  barTextColor: '#caced6',
  barSelectedColor: '#6f9bff',
  barHoverColor: '#6f9bff',
  inputBg: '#1a1e27',
  inputBorder: 'rgba(233,235,240,0.13)',
  inputTextColor: '#ebedf1',
});

export default light;
