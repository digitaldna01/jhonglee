import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';

const SEEDS = [
  { label: 'machine-learning work', q: 'What machine-learning work have you done?' },
  { label: 'typography & motion', q: 'Show me your typography and motion projects' },
  { label: 'who are you?', q: 'Who are you?' },
];

/* Seed chips + composer. The composer is SHARED between map and chat
   modes — it stays docked at the bottom across the transition. */
export default function Dock({ inChat, busy, onAsk, inputRef, readOnly = false, note = 'read only' }) {
  const [value, setValue] = useState('');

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
        <span className="glyph" aria-hidden="true">
          <Icon name="search" size={16} />
        </span>
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          spellCheck="false"
          placeholder="Ask anything about me or my work…"
          aria-label="Ask about me or my work"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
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
