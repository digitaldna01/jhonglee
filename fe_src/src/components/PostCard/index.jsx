import { Link } from 'react-router-dom';
import { pad2, fmtDate } from '../../utils/format';
import { OnwardArrow } from '../Icon';
import './PostCard.css';

/* One post as a card (WORK grid) or a row (WORK list).
 *
 * `post` is the post's frontmatter as plain JSON ({ slug, title, date,
 * category, subcategory, medium, thumbnail, excerpt, keywords }), so the same
 * card renders on WORK, in Storybook and — later — from a chat tool call
 * that names a slug. Both are real links: they open in a new tab and carry
 * router `state` (e.g. the way back to a chat).
 *
 *   number    the "— 01" label; leave it out where order means nothing
 *   featured  the wide first card on WORK
 */

const kindClasses = (post) =>
  ` is-${post.subcategory ?? 'blog'} is-${post.medium ?? 'figure'}${post.thumbnail ? '' : ' is-noimage'}`;

const keywordsOf = (post) => post.keywords?.filter((k) => k.trim()) ?? [];

export default function PostCard({ post, number, featured = false, linkState }) {
  const keywords = keywordsOf(post);
  return (
    <Link
      to={`/posts/${post.slug}`}
      state={linkState}
      className={`proj-card${kindClasses(post)}${featured ? ' is-featured' : ''}`}
    >
      <div className="proj-card-body">
        <div className="proj-card-thumb">
          {/* the title is read from the heading below; the picture, the number,
              the kind and the press are for the eye */}
          {post.thumbnail && <img className="proj-card-thumb-img" src={post.thumbnail} alt="" />}
          {number != null && <span className="proj-card-index" aria-hidden="true">— {pad2(number)}</span>}
          <span className="proj-card-hemi" aria-hidden="true">
            <span className="proj-card-hemi-dot" />
            {post.category}
          </span>
          <div className="proj-card-overlay" aria-hidden="true">
            <span className="proj-card-cta">
              Read Post
              <OnwardArrow className="proj-card-cta-arrow" />
            </span>
          </div>
        </div>
        <div className="proj-card-meta-block">
          <p className="proj-card-meta">
            {fmtDate(post.date)}
            <span className="proj-card-meta-divider" />
            {post.category}
          </p>
          <h2 className="proj-card-title">{post.title}</h2>
          {post.excerpt && <p className="proj-card-excerpt">{post.excerpt}</p>}
          {keywords.length > 0 && (
            <div className="proj-card-keywords">
              {keywords.map((kw, i) => (
                <span key={i} className="proj-card-keyword">{kw}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export function PostRow({ post, number, linkState }) {
  return (
    <Link to={`/posts/${post.slug}`} state={linkState} className={`proj-row${kindClasses(post)}`}>
      <span className="proj-row-index" aria-hidden="true">{number != null && `— ${pad2(number)}`}</span>
      <div className="proj-row-thumb">
        {post.thumbnail && <img src={post.thumbnail} alt="" />}
      </div>
      <div className="proj-row-titlebox">
        <p className="proj-row-title">{post.title}</p>
        {post.excerpt && <p className="proj-row-sub">{post.excerpt}</p>}
      </div>
      <div className="proj-row-keywords">{keywordsOf(post).slice(0, 2).join(' · ')}</div>
      <div className="proj-row-date">{fmtDate(post.date)}</div>
      <div className="proj-row-arrow" aria-hidden="true">
        <OnwardArrow />
      </div>
    </Link>
  );
}
