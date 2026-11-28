import BackLink from './BackLink';

export default {
  title: 'Components/BackLink',
  component: BackLink,
  args: { children: 'back to work' },
};

/* `to` → a route link (post → WORK) */
export const ToRoute = { args: { to: '/work' } };

/* no `to` → a button (chat → map) */
export const AsButton = { args: { children: 'back to map' } };
