import Link from "next/link";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi2";
import { formatDate } from "@/components/v2/blog/format";

/**
 * Previous / next cards at the end of a post, like the pager at the bottom of
 * docs.livekit.io pages. `prev` is the older post, `next` the newer one.
 */
const PostNav = ({ prev, next }) => {
  if (!prev && !next) return null;
  return (
    <nav aria-label="More posts" className="mt-16 grid gap-3 sm:grid-cols-2">
      {prev ? <NavCard post={prev} dir="prev" /> : <span className="hidden sm:block" />}
      {next ? <NavCard post={next} dir="next" /> : <span className="hidden sm:block" />}
    </nav>
  );
};

const NavCard = ({ post, dir }) => {
  const isNext = dir === "next";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group card card-hover flex h-full flex-col p-4 ${isNext ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className={`flex items-center gap-1.5 font-mono text-xxs uppercase tracking-wider text-lk-fg4 ${isNext ? "sm:flex-row-reverse" : ""}`}>
        {isNext ? <HiOutlineArrowRight /> : <HiOutlineArrowLeft />}
        {isNext ? "Next" : "Previous"}
      </span>
      <p className="mt-2 line-clamp-2 text-sm font-semibold text-lk-fg0 transition-colors group-hover:text-lk-accent">
        {post.title}
      </p>
      {post.date && <span className="mt-auto pt-3 font-mono text-xxs text-lk-fg4">{formatDate(post.date)}</span>}
    </Link>
  );
};

export default PostNav;
