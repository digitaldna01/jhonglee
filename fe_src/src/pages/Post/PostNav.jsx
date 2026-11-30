import { Link } from 'react-router-dom';

import Icon from '../../components/Icon';

import { ALL_POSTS } from '../../posts';

/* Newer / older by date — the same order as the WORK list, so the two
   links always mean "the one above / below this on that page". */
export default function PostNav({ slug }) {
  const i = ALL_POSTS.findIndex((p) => p.slug === slug);
  if (i === -1) return null;
  const newer = ALL_POSTS[i - 1];
  const older = ALL_POSTS[i + 1];
  return (
    <nav className="post-nav" aria-label="Neighbouring posts">
      {newer ? (
        <Link className="post-nav-link is-newer" to={`/posts/${newer.slug}`}>
          <span className="k">
            <Icon name="arrow-left" size={12} /> Newer
          </span>
          <span className="t">{newer.title}</span>
        </Link>
      ) : <span />}
      {older ? (
        <Link className="post-nav-link is-older" to={`/posts/${older.slug}`}>
          <span className="k">
            Older <Icon name="arrow-right" size={12} />
          </span>
          <span className="t">{older.title}</span>
        </Link>
      ) : <span />}
    </nav>
  );
}

