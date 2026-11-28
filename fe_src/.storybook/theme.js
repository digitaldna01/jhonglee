import { create } from 'storybook/theming/create';

/* Storybook's own chrome in the site's palette. Storybook can't read
   src/index.css, so these few values are the one copy in the design system —
   the site's tokens as of 2026-11-29. The swatches on the docs pages read the CSS.

   light: --accent #1a47d6 · --ground #f3f4f7 · plates #fff · --fg-1 #16181f ·
          --fg-2 #5b5f6c · --line rgba(22,24,40,.12)
   dark:  --accent #6f9bff · --ground #11151c · plates #181d26 · --fg-1 #e9ebf0 ·
          --fg-2 #9aa0ae · --line rgba(233,235,240,.13) */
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
  appBg: '#f3f4f7',
  appContentBg: '#ffffff',
  appPreviewBg: '#f3f4f7',
  appBorderColor: 'rgba(22,24,40,0.12)',
  textColor: '#16181f',
  textMutedColor: '#5b5f6c',
  barBg: '#ffffff',
  barTextColor: '#5b5f6c',
  barSelectedColor: '#1a47d6',
  barHoverColor: '#1a47d6',
  inputBg: '#ffffff',
  inputBorder: 'rgba(22,24,40,0.12)',
  inputTextColor: '#16181f',
});

export const dark = create({
  ...shared,
  base: 'dark',
  colorPrimary: '#6f9bff',
  colorSecondary: '#6f9bff',
  appBg: '#11151c',
  appContentBg: '#181d26',
  appPreviewBg: '#11151c',
  appBorderColor: 'rgba(233,235,240,0.13)',
  textColor: '#e9ebf0',
  textMutedColor: '#9aa0ae',
  barBg: '#181d26',
  barTextColor: '#9aa0ae',
  barSelectedColor: '#6f9bff',
  barHoverColor: '#6f9bff',
  inputBg: '#181d26',
  inputBorder: 'rgba(233,235,240,0.13)',
  inputTextColor: '#e9ebf0',
});

export default light;
