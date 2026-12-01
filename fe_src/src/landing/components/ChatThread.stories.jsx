import ChatThread from './ChatThread';
import '../../styles/landing.css';

/* The ChatThread page (src/design/components/landing/ChatThread.mdx) shows
   these together, with the site's own posts as sources. On the landing the
   thread fills the screen and leaves 116px above and below for the back link
   and the docked composer; here each box is short and the gap is small. */
export default {
  title: 'Components/Landing/ChatThread',
  component: ChatThread,
  tags: ['!dev'],
  parameters: { route: '/' },
};

const SRC = {
  kmeans: { id: 'kmeansVisualizer', kind: 'post', title: 'KMeans Clustering', url: '/posts/kmeansVisualizer' },
  svd: { id: 'svdCompression', kind: 'post', title: 'SVD Compression', url: '/posts/svdCompression' },
  lsa: { id: 'lsaSearch', kind: 'post', title: 'LSA Search', url: '/posts/lsaSearch' },
  interests: { id: 'interests', kind: 'interests', title: 'Interests', url: null }, // a source with no page of its own
};
const FOOT = { retrievalMs: 104, retrievalModel: 'paraphrase-multilingual-MiniLM-L12-v2', model: 'claude-haiku-4-5' };

const ANSWER =
  'Most of the machine-learning work here is built to be played with. KMeans Clustering runs Lloyd’s algorithm step by step on data you choose, and SVD Compression rebuilds one photograph from fewer and fewer singular values.\n\nBoth run in the browser; the search behind LSA Search runs on the server.';

const STYLE = '.sb-thread .thread { padding: 20px var(--gutter); }';
const Box = ({ children, height = 380 }) => (
  <div className="sb-thread flex flex-col overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--ground)]" style={{ height }}>
    <style>{STYLE}</style>
    {children}
  </div>
);
const noop = () => {};

export const Conversation = {
  render: () => (
    <Box>
      <ChatThread
        sid="demo"
        onCiteHover={noop}
        messages={[
          { id: 1, role: 'user', text: 'What machine-learning work have you done?' },
          { id: 2, role: 'bot', text: ANSWER, sources: [SRC.kmeans, SRC.svd, SRC.lsa], foot: FOOT },
        ]}
      />
    </Box>
  ),
};

/* a citation in the text and its source light together (pointer over either, or its node on the map) */
export const Cited = {
  render: () => (
    <Box height={300}>
      <ChatThread
        sid="demo"
        onCiteHover={noop}
        activeCite="svdCompression"
        messages={[{ id: 2, role: 'bot', text: ANSWER, sources: [SRC.kmeans, SRC.svd, SRC.lsa], foot: FOOT }]}
      />
    </Box>
  ),
};

/* a question written over lines (Shift+Enter) keeps them */
export const LongQuestion = {
  name: 'A question over lines',
  render: () => (
    <Box height={200}>
      <ChatThread
        sid="demo"
        onCiteHover={noop}
        messages={[{ id: 1, role: 'user', text: 'I build data tools and interfaces.\nWhich of your projects used machine learning,\nand what did you learn from it?' }]}
      />
    </Box>
  ),
};

export const Streaming = {
  render: () => (
    <Box height={300}>
      <ChatThread
        sid="demo"
        onCiteHover={noop}
        messages={[
          { id: 1, role: 'user', text: 'Who are you?' },
          { id: 2, role: 'bot', text: '', sources: null, streaming: true, foot: {} },
          { id: 3, role: 'user', text: 'And the SVD posts?' },
          { id: 4, role: 'bot', text: 'There are two: one compresses a photograph, the other', sources: [SRC.svd], streaming: true, foot: { retrievalMs: 98 } },
        ]}
      />
    </Box>
  ),
};

/* nothing in the work matched well, and a source without a page (Interests, All projects) */
export const NoMatch = {
  name: 'No match, and a page-less source',
  render: () => (
    <Box height={260}>
      <ChatThread
        sid="demo"
        onCiteHover={noop}
        messages={[
          { id: 1, role: 'bot', text: 'I haven’t written about that here.', sources: [], foot: FOOT },
          { id: 2, role: 'bot', text: '(An answer drawn from the interests notes, which have no page of their own.)', sources: [SRC.interests], foot: FOOT },
        ]}
      />
    </Box>
  ),
};

export const Missing = {
  name: 'No conversation at this address',
  render: () => (
    <Box height={120}>
      <ChatThread sid="gone" missing onCiteHover={noop} messages={[]} />
    </Box>
  ),
};
