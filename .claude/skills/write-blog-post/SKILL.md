---
name: write-blog-post
description: Write or add a blog post (MDX) to the site's /blog, including frontmatter, cover image, callouts, code blocks and Mermaid diagrams. Use when Karthik asks for a new post or to edit an existing one.
---

# Writing a blog post

The full authoring guide is `docs/BLOG_AUTHORING.md`; read it first. Cover-image prompts are in `docs/THUMBNAIL_PROMPT.md`.

## Steps

1. Create `content/blog/<slug>.mdx`. The file name is the URL slug.
2. Frontmatter: `title`, `date` (YYYY-MM-DD), `summary` (one sentence) are required; `tags` (1–4, lowercase, reuse existing ones), `cover` (`/blog/<slug>/cover.svg|png`), `draft`.
3. Put images in `public/blog/<slug>/`.
4. Available components: `<Callout type="note|tip|warning|important" title="…">`, `<BlogImage src alt caption />`, fenced code with a title (```` ```ts title="file.ts" {2-3} ````), and ```` ```mermaid ```` diagrams.
5. Voice: first person, understated, concrete, short paragraphs. Every technical claim and number must be Karthik's own.
6. The newest post automatically becomes the featured card on `/blog`, a card in the homepage Writing section, and an entry in ⌘K search.
7. Run `npm run build` (MDX errors only show at build time), then use the `verify-site` skill on `/blog/<slug>/`.
