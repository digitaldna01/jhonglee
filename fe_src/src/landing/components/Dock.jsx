import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';

const SEEDS = [
  { label: 'machine-learning work', q: 'What machine-learning work have you done?' },
  { label: 'typography & motion', q: 'Show me your typography and motion projects' },
  { label: 'who are you?', q: 'Who are you?' },
];

/* Seed chips + composer. The composer is SHARED between map and chat
   modes — it stays docked at the bottom across the transition. */
/* the composer grows with what is written, up to five lines, then scrolls */
const MAX_LINES = 5;

export default function Dock({ inChat, busy, onAsk, inputRef, readOnly = false, note = 'read only' }) {
  const [value, setValue] = useState('');
  const fieldRef = useRef(null);
  const setField = (el) => {
    fieldRef.current = el;
    if (inputRef) inputRef.current = el; // the page focuses it ("ask below")
  };

  // fit the box to its lines: one line at rest, like a plain input
  useLayoutEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const line = parseFloat(getComputedStyle(el).lineHeight);
    const pad = parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
    el.style.height = `${Math.min(el.scrollHeight, line * MAX_LINES + pad)}px`;
  }, [value]);

  const submit = (q) => {
    if (!q.trim() || busy) return;
    onAsk(q);
    setValue('');
  };

  return (
    <div className="dock">
      <div className={`seeds${inChat ? ' gone' : ''}`}>
        {SEEDS.map(({ label, q }) => (
          <button key={label} type="button" className="seed" onClick={() => submit(q)}>
            {label}
          </button>
        ))}
      </div>

      {readOnly ? (
        <div className="composer is-readonly" role="note">
          <span>{note}</span>
          <Link to="/">
            ask your own <Icon name="arrow-right" />
          </Link>
        </div>
      ) : (
      <div className="composer">
        <textarea
          ref={setField}
          rows={1}
          autoComplete="off"
          spellCheck="false"
          enterKeyHint="send"
          placeholder="Ask anything about me or my work…"
          aria-label="Ask about me or my work"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            // the Enter that ends a Korean (IME) syllable is not a send: without
            // this, the question goes out a syllable short, or twice
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            // Enter sends; Shift+Enter is a new line, as in every chat
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit(value);
            }
          }}
        />
        <button
          type="button"
          className={`send${busy ? ' busy' : ''}`}
          aria-label="Send"
          disabled={busy || !value.trim()}
          onClick={() => submit(value)}
        >
          <Icon name="arrow-up" size={16} />
        </button>
      </div>
      )}
    </div>
  );
}
