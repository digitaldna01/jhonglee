import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import tailwindcss from "@tailwindcss/vite";
import { readFile } from "node:fs/promises";
import { parse as parseYaml } from "yaml";

const rehypePrettyCodeOptions = {
  theme: "github-dark-default",
  keepBackground: true,
};

/* `post.mdx?meta` → only that post's frontmatter, as a plain-object module.
   The post list (src/posts/index.js) imports these instead of the MDX, so no
   post body is bundled with the site; each body stays in its own chunk that
   only the post page loads. Parsed with `yaml` — the parser
   remark-mdx-frontmatter uses for the MDX's own `metadata` — so both agree. */
function postMeta() {
  return {
    name: "post-meta",
    enforce: "pre",
    async load(id) {
      const [file, query = ""] = id.split("?");
      if (!file.endsWith(".mdx") || !new URLSearchParams(query).has("meta")) return null;
      this.addWatchFile(file);
      const frontmatter = (await readFile(file, "utf8")).match(/^---\r?\n([\s\S]*?)\r?\n---/);
      return `export default ${JSON.stringify(frontmatter ? parseYaml(frontmatter[1]) : {})};`;
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    postMeta(),
    react(),
    mdx({
      // Posts are the only MDX this pipeline owns. Storybook's docs pages
      // (src/design/*.mdx) are compiled by @storybook/addon-docs instead;
      // without this scope both plugins would compile them and collide.
      include: /\/src\/posts\/[^/]+\.mdx$/,
      // YAML frontmatter is the single source of post metadata; it is
      // exported as `metadata` so pages keep their existing contract,
      // and the corpus build script reads the same YAML for the RAG side.
      remarkPlugins: [
        remarkFrontmatter,
        [remarkMdxFrontmatter, { name: "metadata" }],
        remarkMath,
      ],
      rehypePlugins: [[rehypePrettyCode, rehypePrettyCodeOptions], rehypeKatex],
    }),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // Dev: forward API calls to the be_src backend. Host dev defaults to
      // uvicorn on :8000; inside docker-compose.dev.yml it points at the
      // `backend` service via VITE_API_PROXY.
      "/api": process.env.VITE_API_PROXY ?? "http://localhost:8000",
    },
    // macOS Docker bind mounts don't emit native fs events, so HMR needs
    // polling to notice edits. Opt-in via env so host dev is unaffected.
    ...(process.env.VITE_USE_POLLING ? { watch: { usePolling: true } } : {}),
  },
});
