/* The posts, as data — the one place that knows they are ./*.mdx.
 *
 * Lists (WORK, CV, 404, previous/next) read each post's frontmatter through a
 * tiny `?meta` module (the post-meta plugin in vite.config.js), never the MDX
 * itself. A static import of a .mdx anywhere would put every post body back
 * into the main bundle; through here a body is its own chunk that only the
 * post page loads (loadPost).
 */
const metas = import.meta.glob('./*.mdx', { eager: true, query: '?meta', import: 'default' });
const bodies = import.meta.glob('./*.mdx');

const slugOf = (path) => path.slice('./'.length, -'.mdx'.length);

/** Every post with a title, newest first — the order WORK shows. */
export const ALL_POSTS = Object.entries(metas)
  .map(([path, meta]) => ({ slug: slugOf(path), ...meta }))
  .filter((p) => p.title)
  .sort((a, b) => new Date(b.date) - new Date(a.date));

/** The compiled post — { default: Component, metadata } — or null for an unknown slug. */
export const loadPost = (slug) => bodies[`./${slug}.mdx`]?.() ?? null;
