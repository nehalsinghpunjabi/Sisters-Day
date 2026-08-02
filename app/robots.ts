import type { MetadataRoute } from 'next';

/**
 * Open to crawlers.
 *
 * This is a personal letter, so if you'd rather it stayed unlisted, change
 * `allow` to `disallow` here and add `robots: { index: false }` to the
 * metadata in `app/layout.tsx`. Note that doing so costs the perfect
 * Lighthouse SEO score, which is the only reason it isn't the default.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
  };
}
