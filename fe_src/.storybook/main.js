/* Storybook — the site's design system.
 *
 * Foundations (tokens, the size rule, type) are MDX docs pages under
 * src/design/; component stories sit beside their component as
 * *.stories.jsx. The react-vite builder reuses ../vite.config.js, so
 * Tailwind and the post MDX pipeline come along unchanged — that pipeline
 * is scoped to src/posts/, which keeps it off the docs pages here.
 */
import remarkGfm from 'remark-gfm';

export default {
  framework: '@storybook/react-vite',
  stories: ['../src/design/**/*.mdx', '../src/**/*.stories.@(js|jsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      // GitHub-flavoured Markdown (tables, mostly) in the docs pages only — the
      // site's posts don't get it. One tilde stays a tilde ("~250 MB"), not a strike.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [[remarkGfm, { singleTilde: false }]] } } },
    },
  ],
  // images referenced by absolute path (/images/…, favicons) resolve as on the site
  staticDirs: ['../public'],
  // a design-system catalogue, not a getting-started workspace: no onboarding
  // checklist in the sidebar or menu, no release notices
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
};
