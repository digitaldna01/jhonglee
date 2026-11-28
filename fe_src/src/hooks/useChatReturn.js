import { useLocation } from 'react-router-dom';

/* The way back to a conversation. A page opened from the chat (a citation,
   a source link, a dot on the map) gets this as its router `state`, and the
   page it lands on offers "‹ back to chat" to that address. Both sides go
   through this file, so a new way into a page from the chat only has to pass
   `chatReturnState(sid)` (PostCard takes it as `linkState`).

   sid is the conversation's address; before the first question there is
   none, and the way back is the map at "/". */
export const chatReturnState = (sid) => ({ from: 'chat', sid });

/* The address to go back to, or null when the page wasn't opened from the chat. */
export default function useChatReturn() {
  const state = useLocation().state;
  if (state?.from !== 'chat') return null;
  return state.sid ? `/chat/${state.sid}` : '/';
}
