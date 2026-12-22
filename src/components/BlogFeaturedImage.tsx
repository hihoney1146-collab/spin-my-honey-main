import {
  getBlogFeaturedImageSrc,
  getBlogFeaturedImageWebpSrc,
} from "@/lib/blogFeaturedImages";
import { getBlogFeaturedMeta } from "@/lib/pageImages";

/** Featured assets are about 1200 by 630; keep listing and post hero in sync. */
export const BLOG_FEATURED_ASPECT_CLASS = "aspect-[40/21]";

type BlogFeaturedImageProps = {
  slug: string;
  /** Fallback alt, used only when src/data/pageImages.json has no description for this image. */
  alt: string;
  className?: string;
  imageClassName?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
};

/**
 * A <picture> lets the browser choose WebP or JPEG before downloading, so only one file
 * loads. The old JS swap fetched the JPEG first and the WebP again after hydration.
 */
export function BlogFeaturedImage({
  slug,
  alt,
  className = "",
  imageClassName = "",
  loading = "lazy",
  fetchPriority,
}: BlogFeaturedImageProps) {
  const src = getBlogFeaturedImageSrc(slug);
  const webpSrc = getBlogFeaturedImageWebpSrc(slug);
  if (!src) return null;
  const meta = getBlogFeaturedMeta(slug);

  return (
    <div
      className={`relative ${BLOG_FEATURED_ASPECT_CLASS} w-full overflow-hidden bg-muted/30 ${className}`}
    >
      <picture>
        {webpSrc ? <source srcSet={webpSrc} type="image/webp" /> : null}
        <img
          src={src}
          alt={meta?.alt ?? alt}
          width={meta?.width}
          height={meta?.height}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      </picture>
    </div>
  );
}
