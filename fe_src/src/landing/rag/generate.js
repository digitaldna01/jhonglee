/* ============================================================
   Landing — on-device fallback answer
   ------------------------------------------------------------
   answer(question, retrieved) -> Promise<{text, label}>

   The real answer streams from the backend (rag/client.js). This
   runs only when the backend is unreachable: an extractive answer
   composed from the retrieved documents, no model, same message
   shape as a streamed one — the UI never special-cases it.
   ============================================================ */
import { BIO } from '../data/corpus';

/** How many prior turns are carried into a follow-up question. */
export const HISTORY_MAX = 8;

function extractive(question, retrieved) {
  const projects = retrieved.filter((r) => r.doc.kind !== 'bio');
  const bioHit = retrieved.find((r) => r.doc.kind === 'bio');
  /* "who are you?" retrieves only the bio — answer with it, not a shrug */
  if (bioHit && (!projects.length || bioHit.s >= projects[0].s)) return BIO.desc;
  if (!projects.length) {
    return (
      "I'm not sure that's covered here — try asking about my machine-learning, " +
      'typography, or interface work.'
    );
  }
  const top = projects[0].doc;
  const also = projects.slice(1).map((r) => r.doc.title);
  return (
    `Closest in my work is ${top.title} — ${top.desc}` +
    (also.length ? ` Related: ${also.join(', ')}.` : '')
  );
}

/** The fallback answer for a question, from the retrieved documents. */
export function answer(question, retrieved /* , history */) {
  return Promise.resolve({
    text: extractive(question, retrieved),
    label: 'retrieval-only (on-device)',
  });
}
