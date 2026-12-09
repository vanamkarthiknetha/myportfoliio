/* eslint-disable @next/next/no-img-element */
import { resolveImageSrc } from "@/components/v2/blog/format";

/**
 * Content image with optional caption. Plain <img> on purpose: the site is a
 * static export with `images.unoptimized`, so next/image buys nothing here.
 * Google Drive share links are converted to a direct image URL.
 */
const BlogImage = ({ src, alt = "", caption, className = "" }) => (
  <figure className="my-8">
    <img
      src={resolveImageSrc(src)}
      alt={alt}
      loading="lazy"
      className={`w-full rounded-lg border border-lk-sep1 bg-lk-bg1 ${className}`}
    />
    {caption && (
      <figcaption className="mt-3 text-center font-mono text-xs text-lk-fg4">{caption}</figcaption>
    )}
  </figure>
);

export default BlogImage;
