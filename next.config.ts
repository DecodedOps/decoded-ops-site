import type { NextConfig } from "next";
import { locations } from "./data/locations";

const SUSSEX_SURREY_COUNTIES = new Set(['West Sussex', 'East Sussex', 'Surrey']);

function buildLocationRedirects() {
  const redirects: { source: string; destination: string; permanent: boolean }[] = [];

  // /locations/fractional-cto -> /locations/sussex-surrey
  redirects.push({ source: '/locations/fractional-cto', destination: '/locations/sussex-surrey', permanent: true });

  for (const loc of locations) {
    const isSussexSurrey = SUSSEX_SURREY_COUNTIES.has(loc.county);
    const dest = loc.slug === 'manchester'
      ? '/locations/manchester'
      : loc.slug === 'london'
        ? '/locations/tech-audit'
        : isSussexSurrey
          ? '/locations/sussex-surrey'
          : '/locations/tech-audit';

    redirects.push({ source: `/locations/fractional-cto/${loc.slug}`, destination: dest, permanent: true });
    redirects.push({ source: `/locations/tech-audit/${loc.slug}`, destination: dest, permanent: true });
  }

  return redirects;
}

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // middleware.ts reads request bodies; the 10 MB default would cut off a
    // portal ticket raised with several screenshots (up to 20 MB, card #440).
    proxyClientMaxBodySize: '25mb',
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      ...buildLocationRedirects(),
      { source: '/audit', destination: '/clarity', permanent: true },
      { source: '/fractional', destination: '/retained', permanent: true },
      { source: '/:path*', destination: 'https://decodedops.co.uk/:path*', permanent: true, has: [{ type: 'host', value: 'www.decodedops.co.uk' }] },
      { source: '/client-docs/:path*', destination: '/clients/login', permanent: false },
      // DS implementation work order (2026-07-31), Lane 0: old URLs being
      // retired in favour of new DS-ported routes built by later lanes.
      // Targets don't exist yet — that's expected, the other lanes build
      // them; the redirect just needs to be ready ahead of that landing.
      { source: '/decoded-data-app', destination: '/apps/works', permanent: true },
      { source: '/resources/software-reviews', destination: '/resources', permanent: true },
      { source: '/decoded-method', destination: '/resources/decoded-method', permanent: true },
      { source: '/tools/ai-readiness-check', destination: '/tools/ops-health-score', permanent: true },
      { source: '/problems/systems-dont-talk-video', destination: '/problems/systems-dont-talk', permanent: true },
      { source: '/sectors/workwear-teamwear', destination: '/sectors/workwear', permanent: true },
      { source: '/case-studies/hanicks', destination: '/case-studies/case-study-01', permanent: true },
      { source: '/case-studies/tacklebag', destination: '/case-studies/case-study-02', permanent: true },
      { source: '/case-studies/cobra-workwear', destination: '/case-studies/case-study-03', permanent: true },
      { source: '/apps/crm', destination: '/apps/proof#crm', permanent: true },
      { source: '/apps/data-app', destination: '/apps/works', permanent: true },
      { source: '/apps/artwork-manager', destination: '/apps/proof', permanent: true },
      // BUG-WEB-017: blog slugs renamed during relaunch — preserve Search Console equity
      { source: '/blog/artwork-approval-process', destination: '/blog/artwork-approval-workflow-brief-to-sign-off-24-hours', permanent: true },
      { source: '/blog/embroidery-quality-standards', destination: '/blog/embroidery-stitch-density-quality-speed-cost', permanent: true },
      // 4 Nov 2026 blog rewrite (Craig): merged posts 301 to the post that absorbed them; local SEO retired.
      { source: '/blog/how-to-evaluate-an-ai-tool-without-getting-sold-to', destination: '/blog/ai-isnt-your-problem-your-processes-are', permanent: true },
      { source: '/blog/b2b-portal-down-on-christmas-jumper-day-cartoon', destination: '/blog/what-happens-when-your-systems-go-down', permanent: true },
      { source: '/blog/embroidery-quality-standards-stitch-density-thread-durability', destination: '/blog/embroidery-stitch-density-quality-speed-cost', permanent: true },
      { source: '/blog/local-seo-print-shop', destination: '/blog', permanent: true },
      { source: '/blog/orderwise-what-it-does-well-what-it-doesn-t', destination: '/blog/erp-gaps-decorated-goods-business', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '0' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=(), midi=(), sync-xhr=(), microphone=(), camera=(), display-capture=(), publickey-credentials-get=()' },
          {
            key: 'Content-Security-Policy',
            // 'unsafe-eval' is added in development ONLY. Webpack dev mode (`next dev --webpack`)
            // uses eval for HMR and source maps, and without this React never hydrates locally,
            // which makes every interactive component look broken while testing. Production
            // headers are unchanged.
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://analytics.ahrefs.com https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https:; font-src 'self' https://fonts.gstatic.com data:; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://analytics.ahrefs.com; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'`,
          },
        ],
      },
      {
        source: '/client-docs/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
  poweredByHeader: false,
};

export default nextConfig;
