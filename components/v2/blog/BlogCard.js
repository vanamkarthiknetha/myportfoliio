/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { motion } from "framer-motion";
import { HiOutlineArrowRight } from "react-icons/hi2";
import { formatDate, resolveImageSrc } from "@/components/v2/blog/format";

// Post card, LiveKit blog style: framed cover, mono date line, light display
// title. `featured` lays it out horizontally for the top of the blog index.
const BlogCard = ({ post, index = 0, featured = false }) => {
  const { slug, title, summary, date, tags = [], cover, readingTime } = post;
  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className={featured ? "md:col-span-2 lg:col-span-3" : ""}
    >
      <Link
        href={`/blog/${slug}`}
        className={`group card card-hover flex h-full overflow-hidden ${featured ? "flex-col md:flex-row" : "flex-col"}`}
      >
        <div className={`relative overflow-hidden border-lk-sep1 bg-lk-bg0 ${featured ? "aspect-[16/9] border-b md:aspect-auto md:w-[55%] md:flex-none md:border-b-0 md:border-r" : "aspect-[16/9] border-b"}`}>
          {cover ? (
            <img
              src={resolveImageSrc(cover)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="dot-grid absolute inset-0" />
          )}
        </div>
        <div className={`flex flex-1 flex-col ${featured ? "p-6 md:p-8" : "p-5"}`}>
          <div className="flex items-center gap-2 font-mono text-xxs uppercase tracking-wider text-lk-fg4">
            {featured && <span className="text-lk-accent">Latest</span>}
            {featured && <span>·</span>}
            <time dateTime={date || undefined}>{formatDate(date)}</time>
            {readingTime && (
              <>
                <span>·</span>
                <span>{readingTime} min read</span>
              </>
            )}
          </div>
          <h3 className={`mt-3 font-display font-light tracking-tight text-lk-fg0 ${featured ? "text-2xl lg:text-3xl" : "text-xl"}`}>
            {title}
          </h3>
          {summary && (
            <p className={`mt-2 text-sm leading-relaxed text-lk-fg2 ${featured ? "" : "line-clamp-2"}`}>{summary}</p>
          )}
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tags.slice(0, 4).map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
          )}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-lk-fg1 transition-colors group-hover:text-lk-accent">
            Read post
            <HiOutlineArrowRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </motion.li>
  );
};

export default BlogCard;
