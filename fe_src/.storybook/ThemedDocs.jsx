import { useEffect, useState } from 'react';
import { DocsContainer } from '@storybook/addon-docs/blocks';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { dark, light } from './theme';

/* Docs pages follow the toolbar's Theme as well: the site's data-theme on
   <html> (so anything drawn with the site's tokens switches) and Storybook's
   docs surface around it. Stories get the same from withTheme in preview.jsx. */
export default function ThemedDocs({ context, children }) {
  const [mode, setMode] = useState(() => context.store?.userGlobals?.globals?.theme ?? 'light');
  useEffect(() => {
    const onGlobals = ({ globals }) => setMode(globals?.theme ?? 'light');
    context.channel.on(GLOBALS_UPDATED, onGlobals);
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals);
  }, [context.channel]);
  useEffect(() => document.documentElement.setAttribute('data-theme', mode), [mode]);
  return (
    <DocsContainer context={context} theme={mode === 'dark' ? dark : light}>
      {children}
    </DocsContainer>
  );
}
