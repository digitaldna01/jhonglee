import { Link } from 'react-router-dom';
import Icon from './Icon';
import './BackLink.css';

/* `to` → a route link (post → WORK); no `to` → a button (chat → map).
   `inFlow` lets the link drop into the page flow on narrow screens. */
export default function BackLink({ to, onClick, inFlow = false, children }) {
  const cls = `back-link${inFlow ? ' in-flow' : ''}`;
  const body = (
    <>
      <Icon name="chevron-left" />
      {children}
    </>
  );
  return to ? (
    <Link to={to} className={cls} onClick={onClick}>{body}</Link>
  ) : (
    <button type="button" className={cls} onClick={onClick}>{body}</button>
  );
}
