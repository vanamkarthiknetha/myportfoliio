/* eslint-disable @next/next/no-img-element */
import Head from "next/head";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote";
import { HiOutlineArrowLeft } from "react-icons/hi2";
import BlogLayout from "@/components/v2/blog/BlogLayout";
import TableOfContents from "@/components/v2/blog/TableOfContents";
import PostActions from "@/components/v2/blog/PostActions";
import PostNav from "@/components/v2/blog/PostNav";
import mdxComponents from "@/components/v2/blog/mdxComponents";
import { formatDate, resolveImageSrc } from "@/components/v2/blog/format";
import { SITE_URL } from "@/components/v2/lib/constants";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

export default function BlogPost({ meta, mdxSource, toc, rawContent, prev, next, posts }) {
  const url = `${SITE_URL}/blog/${meta.slug}`;
  const cover = resolveImageSrc(meta.cover);
  const ogImage = cover
    ? cover.startsWith("http")
      ? cover
      : `${SITE_URL}${cover}`
    : `${SITE_URL}/avatars/prof_pic_trimmed.jpg`;

  return (
    <>
      <Head>
        <title>{`${meta.title} · Karthik Vanam`}</title>
        <meta name="description" content={meta.summary} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.summary} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={ogImage} />
        {meta.date && (
          <meta property="article:published_time" content={meta.date} />
        )}
        {meta.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={meta.title} />
        <meta name="twitter:description" content={meta.summary} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="theme-color" content="#000000" />
      </Head>

      <BlogLayout posts={posts}>
        <div className="mx-auto w-full max-w-7xl px-6">
          <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[15rem_minmax(0,1fr)_13rem]">
            {/* Left rail: every post, like the docs sidebar */}
            <aside className="hidden border-r border-lk-sep1 lg:block">
              <nav aria-label="All posts" className="sticky top-16 max-h-[calc(100vh_-_4rem)] overflow-y-auto py-10 pr-5">
                <Link
                  href="/blog"
                  className="mb-4 flex items-center gap-1.5 font-mono text-xxs font-bold uppercase tracking-wider text-lk-fg3 transition-colors hover:text-lk-fg0"
                >
                  <HiOutlineArrowLeft />
                  All writing
                </Link>
                <ul className="space-y-0.5">
                  {posts.map((p) => {
                    const on = p.slug === meta.slug;
                    return (
                      <li key={p.slug}>
                        <Link
                          href={`/blog/${p.slug}`}
                          aria-current={on ? "page" : undefined}
                          className={`block rounded-md px-2.5 py-2 text-[13px] leading-snug transition-colors ${
                            on
                              ? "bg-lk-bg2 font-semibold text-lk-fg0"
                              : "text-lk-fg3 hover:bg-lk-bg1 hover:text-lk-fg1"
                          }`}
                        >
                          {p.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>

            {/* Article */}
            <article className="min-w-0 py-10 lg:py-12">
              <div className="mx-auto max-w-[46rem]">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xxs uppercase tracking-wider text-lk-fg4">
                  <Link href="/blog" className="transition-colors hover:text-lk-fg0">
                    Writing
                  </Link>
                  {meta.tags?.[0] && (
                    <>
                      <span>/</span>
                      <span className="text-lk-fg3">{meta.tags[0]}</span>
                    </>
                  )}
                </nav>

                <header className="mt-5">
                  <h1 className="text-balance font-display text-4xl font-light leading-[1.1] tracking-tight text-lk-fg0 sm:text-5xl">
                    {meta.title}
                  </h1>
                  {meta.summary && (
                    <p className="mt-5 text-balance text-base leading-relaxed text-lk-fg2 lg:text-lg">
                      {meta.summary}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-lk-sep1 py-3">
                    <span className="flex items-center gap-2 font-mono text-xxs uppercase tracking-wider text-lk-fg3">
                      <time dateTime={meta.date || undefined}>{formatDate(meta.date)}</time>
                      {meta.readingTime && (
                        <>
                          <span className="text-lk-fg4">·</span>
                          <span>{meta.readingTime} min read</span>
                        </>
                      )}
                    </span>
                    {meta.tags?.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {meta.tags.map((tag) => (
                          <span key={tag} className="chip">
                            {tag}
                          </span>
                        ))}
                      </span>
                    )}
                    <PostActions
                      url={url}
                      title={meta.title}
                      rawContent={rawContent}
                      next={next}
                      className="ml-auto xl:hidden"
                    />
                  </div>
                </header>

                {cover && (
                  <div className="mt-8 overflow-hidden rounded-lg border border-lk-sep1">
                    <img src={cover} alt="" className="w-full object-cover" />
                  </div>
                )}

                <div className="blog-prose mt-10">
                  <MDXRemote {...mdxSource} components={mdxComponents} />
                </div>

                <PostNav prev={prev} next={next} />
              </div>
            </article>

            {/* Right rail: on this page + actions */}
            <aside className="hidden xl:block">
              <div className="sticky top-16 flex max-h-[calc(100vh_-_4rem)] flex-col py-12">
                <div className="min-h-0 overflow-y-auto pr-1">
                  <TableOfContents toc={toc} />
                </div>
                <div className="mt-6 shrink-0 border-t border-lk-sep1 pt-5">
                  <PostActions url={url} title={meta.title} rawContent={rawContent} next={next} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </BlogLayout>
    </>
  );
}

export function getStaticPaths() {
  return {
    paths: getAllPosts().map((post) => ({ params: { slug: post.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const { meta, content } = getPostBySlug(params.slug);

  // Adjacent posts for the "keep reading" cards + next-post arrow. getAllPosts()
  // is newest-first, so the newer post is at index-1 and the older at index+1.
  const posts = getAllPosts();
  const i = posts.findIndex((p) => p.slug === params.slug);
  const next = i > 0 ? posts[i - 1] : null;
  const prev = i >= 0 && i < posts.length - 1 ? posts[i + 1] : null;

  // These plugins are ESM-only; importing them lazily inside getStaticProps
  // (build-time only) sidesteps CJS/ESM interop headaches in the Next bundle.
  const { serialize } = await import("next-mdx-remote/serialize");
  const { default: remarkGfm } = await import("remark-gfm");
  const { default: remarkUnwrapImages } = await import("remark-unwrap-images");
  const { default: rehypeSlug } = await import("rehype-slug");
  const { default: rehypeAutolinkHeadings } = await import(
    "rehype-autolink-headings"
  );
  const { default: rehypePrettyCode } = await import("rehype-pretty-code");

  // Collect the h2–h4 headings (with their rehype-slug ids) into `toc` for the
  // "On this page" rail. Runs last so the ids added by rehype-slug are present.
  const toc = [];
  const nodeText = (node) =>
    node.type === "text"
      ? node.value
      : (node.children || []).map(nodeText).join("");
  const rehypeCollectToc = () => (tree) => {
    const walk = (node) => {
      if (
        node.type === "element" &&
        /^h[2-4]$/.test(node.tagName || "") &&
        node.properties?.id
      ) {
        toc.push({
          depth: Number(node.tagName[1]),
          id: String(node.properties.id),
          text: nodeText(node).trim(),
        });
      }
      (node.children || []).forEach(walk);
    };
    walk(tree);
  };

  // Rewrite ```mermaid code blocks into a <mermaid> element BEFORE
  // rehype-pretty-code sees them, so they render as diagrams (client-side via
  // the Mermaid component) instead of highlighted text.
  const rehypeMermaid = () => (tree) => {
    const walk = (node) => {
      const children = node.children;
      if (!Array.isArray(children)) return;
      for (let i = 0; i < children.length; i++) {
        const pre = children[i];
        if (pre.type === "element" && pre.tagName === "pre") {
          const code = (pre.children || []).find(
            (c) => c.type === "element" && c.tagName === "code"
          );
          const cls = code?.properties?.className;
          const classes = Array.isArray(cls) ? cls : cls ? [cls] : [];
          const isMermaid = classes.some((c) =>
            String(c).toLowerCase().includes("language-mermaid")
          );
          if (code && isMermaid) {
            children[i] = {
              type: "element",
              tagName: "mermaid",
              properties: {},
              children: [{ type: "text", value: nodeText(code) }],
            };
            continue;
          }
        }
        walk(pre);
      }
    };
    walk(tree);
  };

  const mdxSource = await serialize(content, {
    parseFrontmatter: false,
    mdxOptions: {
      // remarkUnwrapImages strips the <p> wrapper around standalone images so a
      // block-level <figure> (BlogImage) is never nested in a <p> (invalid HTML
      // → hydration mismatch).
      remarkPlugins: [remarkGfm, remarkUnwrapImages],
      rehypePlugins: [
        rehypeMermaid,
        rehypeSlug,
        [rehypeAutolinkHeadings, { behavior: "wrap" }],
        [
          rehypePrettyCode,
          {
            theme: "github-dark-dimmed",
            keepBackground: false,
            defaultLang: "plaintext",
          },
        ],
        rehypeCollectToc,
      ],
    },
  });

  return { props: { meta, mdxSource, toc, rawContent: content, prev, next, posts } };
}
