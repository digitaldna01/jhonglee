import { ALL_POSTS } from '../../posts';
import PostCard, { PostRow } from './index';

/* The PostCard page (src/design/components/PostCard.mdx) shows these together,
   with the site's own posts. The featured card (from 1024px) and the row's
   columns (from 768px) read the viewport, so their boxes apply those rules'
   own declarations — inline, they keep the toolbar's theme at any docs width. */
export default {
  title: 'Components/PostCard',
  component: PostCard,
  tags: ['!dev'],
  parameters: { route: '/work' },
};

const post = (slug) => ALL_POSTS.find((p) => p.slug === slug);
const noImage = { ...post('quantumSimulator'), thumbnail: undefined };

const WIDE = `
.sb-wide .proj-card.is-featured .proj-card-body { grid-template-columns: 1.2fr 1fr; gap: 56px; align-items: center; }
.sb-wide .proj-card.is-featured .proj-card-thumb { aspect-ratio: 16 / 11; }
.sb-wide .proj-card.is-featured .proj-card-title { font-size: var(--h2); line-height: 1.15; }
.sb-wide .proj-row { grid-template-columns: 64px 96px 1.4fr 1fr 120px 56px; gap: 24px; padding: 28px 0; }
.sb-wide .proj-row-thumb, .sb-wide .proj-row-keywords, .sb-wide .proj-row-date { display: block; }
`;
/* a card as a pointer over it (or keyboard focus on it) shows it — the rules' declarations, held on */
const PRESS = `
.sb-press .proj-card-overlay { opacity: 1; }
.sb-press .proj-card-cta { transform: none; opacity: 1; }
.sb-press .proj-card-title { color: var(--accent-hover); }
.sb-press .proj-card-keyword { border-color: var(--fg-3); color: var(--fg-1); }
.sb-press .proj-card-thumb-img { transform: scale(1.06); }
`;

const Grid = ({ children, className = '' }) => (
  <div className={`grid grid-cols-3 gap-6 ${className}`}>{children}</div>
);

/* the three kinds of picture: a figure (a plate, never cropped), an artwork (the work, edge to edge), none */
export const Kinds = {
  render: () => (
    <Grid>
      <PostCard post={post('lsaSearch')} number={4} />
      <PostCard post={post('cogsAndGears')} number={2} />
      <PostCard post={noImage} number={9} />
    </Grid>
  ),
};

/* the first card on WORK, wide from 1024px */
export const Featured = {
  render: () => (
    <div className="sb-wide">
      <style>{WIDE}</style>
      <PostCard post={post('smartfactoryDashboard')} number={1} featured />
    </div>
  ),
};

export const Pressed = {
  render: () => (
    <Grid className="sb-press">
      <style>{PRESS}</style>
      <PostCard post={post('cogsAndGears')} number={2} />
      <PostCard post={post('lsaSearch')} number={4} />
    </Grid>
  ),
};

/* WORK's list view, its columns from 768px */
export const Rows = {
  render: () => (
    <div className="sb-wide">
      <style>{WIDE}</style>
      {['cogsAndGears', 'georgiaWinter', 'lsaSearch'].map((slug, i) => (
        <PostRow key={slug} post={post(slug)} number={i + 2} />
      ))}
      <PostRow post={noImage} number={9} />
    </div>
  ),
};
