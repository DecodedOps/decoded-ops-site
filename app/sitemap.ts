import { allWorksPages } from '@/data/works-2027';
import { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import localBlogPosts from '@/data/blog-index.json'
import routeSlugs from '@/data/route-slugs.json'
import { hubFetch } from '@/lib/hub-fetch'
import type { BlogItem } from '@/lib/blog-types';

const BASE_URL = 'https://decodedops.co.uk'
const HUB_API = process.env.HUB_API_URL || 'http://localhost:3000'
const SITE_CONTENT_UPDATED = '2026-11-04'

async function fetchComparePages(): Promise<{ slug: string; updatedAt?: string }[]> {
  try {
    const res = await hubFetch(`${HUB_API}/api/content/index?kind=compare`, { next: { revalidate: 300 } });
    if (res.ok) {
      const items: { slug?: string }[] = (await res.json()).items || [];
      // Only compare-* rows: an older hub ignores kind=compare and returns the blog index.
      return items.filter((c) => typeof c.slug === 'string' && c.slug.startsWith('compare-')) as { slug: string; updatedAt?: string }[];
    }
  } catch {}
  return [];
}

async function fetchBlogPosts() {
  let hubItems: BlogItem[] = [];
  try {
    const res = await hubFetch(`${HUB_API}/api/content/index`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const data = await res.json();
      hubItems = data.items || [];
    }
  } catch {}

  // Merge with local blog-index.json so posts present locally but missing
  // from the hub API index (e.g. orderwise — BUG-WEB-018) still appear.
  const hubSlugs = new Set(hubItems.map((p: BlogItem) => p.slug));
  const localOnly = (localBlogPosts.items || []).filter(
    (p: BlogItem) => !hubSlugs.has(p.slug)
  );
  return [...hubItems, ...localOnly];
}

// Slugs are generated at BUILD time by scripts/generate-route-slugs.mjs (npm prebuild).
//
// Do NOT read the filesystem here. This sitemap is ISR because of the blog fetch above,
// so it re-executes inside the running container, where `output: 'standalone'` means the
// app/ source directory does not exist (the Dockerfile runner copies only public,
// .next/standalone and .next/static). A readdirSync here returns nothing and silently
// drops every problem, sector and tool URL from the sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const host = hdrs.get('host') ?? '';
  // Return empty sitemap on non-production hosts to prevent indexing.
  if (host !== 'decodedops.co.uk' && host !== 'www.decodedops.co.uk') {
    return [];
  }

  const posts = await fetchBlogPosts();
  const comparePosts = await fetchComparePages();

  const problemSlugs = routeSlugs.problems
  const sectorSlugs = routeSlugs.sectors
  const toolSlugs = routeSlugs.tools

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/about`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/clarity`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/cookies`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/deliver`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/apps`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    ...allWorksPages().map((p) => ({ url: `${BASE_URL}${p.path}`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly' as const, priority: p.path === '/works' ? 0.9 : 0.8 })),
    { url: `${BASE_URL}/apps/works`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/apps/proof`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/apps/commerce`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/apps/catalogue`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/how-i-build`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.7 },

    { url: `${BASE_URL}/process-quality-system`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/problems`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/resources/six-sigma`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.65 },
    { url: `${BASE_URL}/privacy`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/terms`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/pricing`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/resources`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/resources/audit-checklist`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.7 },
    { url: `${BASE_URL}/resources/5-warning-signs`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/resources/sop-template`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.7 },
    { url: `${BASE_URL}/resources/erp-selection-playbook`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.7 },
    { url: `${BASE_URL}/resources/artwork-approval-playbook`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.7 },
    { url: `${BASE_URL}/resources/decoded-method`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'yearly', priority: 0.7 },
    { url: `${BASE_URL}/resources/capacity-planner`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/resources/seasonal-capacity`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.6 },

    { url: `${BASE_URL}/retained`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/fractional-coo`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/small-business`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/transform`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/case-studies`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/case-studies/case-study-01`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/case-studies/case-study-02`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/case-studies/case-study-03`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/case-studies/eternal-fitness`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.8 },
  ]

  // Blog posts
  const blogPages: MetadataRoute.Sitemap = posts.map((post: BlogItem) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.date || post.publishedDate || new Date()),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }))

  // CR-WEB-085: published comparison guides (hub website_page rows, slug compare-*)
  const comparePages: MetadataRoute.Sitemap = comparePosts.length === 0 ? [] : [
    { url: `${BASE_URL}/compare`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly' as const, priority: 0.75 },
    ...comparePosts.map((c) => ({
      url: `${BASE_URL}/compare/${c.slug.replace(/^compare-/, '')}`,
      lastModified: new Date(c.updatedAt || SITE_CONTENT_UPDATED),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]

  const problemPages = problemSlugs.map(slug => ({
    url: `${BASE_URL}/problems/${slug}`,
    lastModified: new Date(SITE_CONTENT_UPDATED),
    changeFrequency: 'yearly' as const,
    priority: 0.65,
  }))

  const sectorPages = sectorSlugs.map(slug => ({
    url: `${BASE_URL}/sectors/${slug}`,
    lastModified: new Date(SITE_CONTENT_UPDATED),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }))

  const toolPages = toolSlugs.map(slug => ({
    url: `${BASE_URL}/tools/${slug}`,
    lastModified: new Date(SITE_CONTENT_UPDATED),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Location pages (3 consolidated pages)
  const locationPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/locations/sussex-surrey`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/locations/manchester`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/locations/tech-audit`, lastModified: new Date(SITE_CONTENT_UPDATED), changeFrequency: 'monthly', priority: 0.75 },
  ]

  return [
    ...staticPages,
    ...blogPages,
    ...comparePages,
    ...problemPages,
    ...sectorPages,
    ...toolPages,
    ...locationPages,
  ]
}
