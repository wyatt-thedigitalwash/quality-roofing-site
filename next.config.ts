import type { NextConfig } from "next";

// Old WordPress URLs (from the live site's sitemap, Dec 2026) mapped to their new pages.
// Order matters: the first match wins, so specific paths come before the /archives catch-all.
// /services and /manufacturers kept their URLs and need no redirect.
const LEGACY_REDIRECTS: [source: string, destination: string][] = [
  ['/about-us', '/about'],
  ['/contact-us', '/contact'],
  ['/sales-support', '/contact'],
  ['/completed-projects', '/projects'],
  ['/archives/category/completed-projects/:rest*', '/projects'],
  ['/archives/category/home-page-slider/:rest*', '/'],
  ['/archives/author/:rest*', '/about'],
  // Homepage slider posts
  ['/archives/29', '/'], // Welcome to Quality Roofing, Inc.
  ['/archives/32', '/about'], // A History in the Community
  ['/archives/35', '/about'], // Supporting Our Military
  ['/archives/529', '/'], // Slide 4
  ['/archives/531', '/'], // Slide 5
  // Every other /archives URL was a completed-project post (all now in the /projects gallery)
  ['/archives/:rest*', '/projects'],
];

// WordPress short links (/?p=ID) for posts that have a better home than the homepage.
// Slider post IDs are left out: they would redirect / to itself, and the homepage is right anyway.
const PROJECT_POST_IDS = '49|53|56|59|63|66|69|72|75|78|81|84|87|91|94|97|100';

const nextConfig: NextConfig = {
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  async redirects() {
    return [
      // The old site served everything from the bare domain; keep www pointing there.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.quality-roofing.com' }],
        destination: 'https://quality-roofing.com/:path*',
        permanent: true,
      },
      { source: '/', has: [{ type: 'query', key: 'p', value: `(${PROJECT_POST_IDS})` }], destination: '/projects', permanent: true },
      { source: '/', has: [{ type: 'query', key: 'p', value: '(32|35)' }], destination: '/about', permanent: true },
      ...LEGACY_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    // Photos and logos: cached for a year. Rename a file when replacing it, or returning
    // visitors keep the old copy. Root icons and the share image use a day, since their
    // names can't change.
    const longCache = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    const dayCache = [{ key: 'Cache-Control', value: 'public, max-age=86400' }];
    return [
      { source: '/assets/:path*', headers: longCache },
      { source: '/certificates/:path*', headers: longCache },
      { source: '/:file(favicon\\.ico|apple-touch-icon\\.png|android-chrome-.*\\.png|og-image\\.png|site\\.webmanifest)', headers: dayCache },
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
