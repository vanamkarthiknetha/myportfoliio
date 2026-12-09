import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  HiOutlineMagnifyingGlass,
  HiXMark,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import WordHeading from "@/components/v2/ui/WordHeading";
import BlogLayout from "@/components/v2/blog/BlogLayout";
import BlogCard from "@/components/v2/blog/BlogCard";
import { SITE_URL } from "@/components/v2/lib/constants";
import { getAllPosts, getAllTags } from "@/lib/blog";

const PER_PAGE = 7; // one featured + two rows of three

export default function BlogIndex({ posts, tags }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [page, setPage] = useState(1);

  // Search (title + summary + tags) combined with the tag filter. All
  // client-side over metadata that's already in the page — no fetching.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeTag && !p.tags.includes(activeTag)) return false;
      if (!q) return true;
      return `${p.title} ${p.summary} ${p.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [posts, activeTag, query]);

  // Any change to the result set jumps back to page 1.
  useEffect(() => {
    setPage(1);
  }, [query, activeTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  const goToPage = (p) => {
    setPage(p);
    if (typeof window !== "undefined")
      window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtering = Boolean(query.trim() || activeTag);

  const title = "Writing · Karthik Vanam";
  const description =
    "Writing by Karthik Vanam on voice AI, engineering, and life, learning and the things in between.";

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${SITE_URL}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}/blog`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#000000" />
      </Head>

      <BlogLayout posts={posts}>
        <section className="relative overflow-hidden border-b border-lk-sep1">
          <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
          <Container className="relative py-16 sm:py-20">
            <div className="max-w-2xl space-y-4">
              <div className="eyebrow">Writing</div>
              <WordHeading
                as="h1"
                size="large"
                immediate
                text="Notes on code, craft and life"
                highlight={["craft"]}
              />
              <p className="text-sm leading-relaxed text-lk-fg2 lg:text-base">
                Half engineering: voice AI systems, the things I ship, what
                breaks and why. Half everything else: what I&apos;m learning and
                figuring out beyond the editor. I write when something&apos;s
                worth keeping.
              </p>
            </div>

            {/* Search, docs style */}
            <div className="relative mt-8 max-w-xl">
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lk-fg3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts…"
                aria-label="Search posts"
                className="field h-12 rounded-lg bg-lk-bg1 pl-11 pr-24 text-[15px]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-lk-fg3 transition-colors hover:text-lk-fg0"
                >
                  <HiXMark />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-lk-sep1 bg-lk-bg2 px-1.5 py-0.5 font-mono text-xxs text-lk-fg3">
                  {posts.length} posts
                </kbd>
              )}
            </div>
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container>
            {/* Tag tabs */}
            {tags.length > 0 && (
              <div className="hide-scrollbar -mx-6 flex gap-1 overflow-x-auto px-6 lg:mx-0 lg:px-0">
                {[null, ...tags].map((tag) => {
                  const on = activeTag === tag;
                  return (
                    <button
                      key={tag ?? "all"}
                      type="button"
                      onClick={() => setActiveTag(on || tag === null ? null : tag)}
                      className={`relative shrink-0 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                        on ? "text-lk-fg0" : "text-lk-fg3 hover:text-lk-fg1"
                      }`}
                    >
                      {on && (
                        <motion.span
                          layoutId="blog-tag"
                          className="absolute inset-0 rounded-md border border-lk-sep2 bg-lk-bg2"
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        />
                      )}
                      <span className="relative">{tag ?? "All"}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {posts.length > 0 && (
              <p className="mono-caps mt-6 text-xxs font-bold text-lk-fg4">
                {filtered.length === 0
                  ? "No results"
                  : `${filtered.length} ${filtered.length === 1 ? "post" : "posts"}${filtering ? " found" : ""}`}
              </p>
            )}

            {pageItems.length > 0 ? (
              <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pageItems.map((post, idx) => (
                  <BlogCard
                    key={post.slug}
                    post={post}
                    index={idx}
                    featured={!filtering && currentPage === 1 && idx === 0}
                  />
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-lk-sep2 p-10 text-center text-sm text-lk-fg3">
                {posts.length === 0
                  ? "No posts yet. Check back soon."
                  : "Nothing matches. Try a different search or tag."}
              </div>
            )}

            {totalPages > 1 && (
              <Pagination current={currentPage} total={totalPages} onChange={goToPage} />
            )}
          </Container>
        </section>
      </BlogLayout>
    </>
  );
}

/** Page numbers with ellipsis: 1 … 4 5 6 … 20 */
function pageList(current, total) {
  const out = [];
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || (p >= current - 1 && p <= current + 1)) {
      out.push(p);
    } else if (out[out.length - 1] !== "…") {
      out.push("…");
    }
  }
  return out;
}

const Pagination = ({ current, total, onChange }) => (
  <nav
    aria-label="Pagination"
    className="mt-10 flex items-center justify-center gap-1.5"
  >
    <PageArrow
      disabled={current === 1}
      onClick={() => onChange(current - 1)}
      label="Previous page"
    >
      <HiChevronLeft />
    </PageArrow>

    {pageList(current, total).map((p, i) =>
      p === "…" ? (
        <span key={`gap-${i}`} className="px-1 text-lk-fg4">
          …
        </span>
      ) : (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === current ? "page" : undefined}
          className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-md px-2.5 font-mono text-[12px] transition-colors ${
            p === current
              ? "bg-lk-accent text-lk-bg1"
              : "border border-lk-sep1 bg-lk-bg1 text-lk-fg2 hover:border-lk-sep2 hover:text-lk-fg0"
          }`}
        >
          {p}
        </button>
      )
    )}

    <PageArrow
      disabled={current === total}
      onClick={() => onChange(current + 1)}
      label="Next page"
    >
      <HiChevronRight />
    </PageArrow>
  </nav>
);

const PageArrow = ({ children, disabled, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-lk-sep1 bg-lk-bg1 text-lk-fg2 transition-colors hover:border-lk-sep2 hover:text-lk-fg0 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {children}
  </button>
);

export function getStaticProps() {
  return {
    props: {
      posts: getAllPosts(),
      tags: getAllTags(),
    },
  };
}
