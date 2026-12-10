import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { VideoEmbed } from '@/components/VideoEmbed';
import { VideoSchema } from '@/components/VideoSchema';
import RelatedPosts from '@/components/RelatedPosts';
import { BreadcrumbSchema } from '@/components/BreadcrumbSchema';
import type { Metadata } from 'next';
import localBlogPosts from '@/data/blog-index.json';
import { sanitizeContentHtml } from '@/lib/sanitize-content-html';
import { hubFetch } from '@/lib/hub-fetch';
import { BLOG_REVIEW, BLOG_REVIEW_SCOPE, reviewStatusLabel, formatTargetDate } from '@/lib/blog-review';
import type { BlogItem } from '@/lib/blog-types';

const HUB_API = process.env.HUB_API_URL || 'http://localhost:3000';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

function extractFaqSchema(html: string) {
  const h2Regex = /<h2[^>]*>([\s\S]*?)<\/h2>/g;
  const headings: { text: string; index: number; end: number }[] = [];
  let match;
  while ((match = h2Regex.exec(html)) !== null) {
    headings.push({
      text: match[0].replace(/<[^>]+>/g, '').trim(),
      index: match.index,
      end: match.index + match[0].length,
    });
  }
  const entries = headings.slice(0, 6).map((h, i) => {
    const q = h.text;
    const nextStart = i + 1 < headings.length ? headings[i + 1].index : html.length;
    const answerHtml = html.slice(h.end, nextStart);
    const text = answerHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return {
      '@type': 'Question',
      name: q.endsWith('?') ? q : q + '?',
      acceptedAnswer: { '@type': 'Answer', text },
    };
  });
  if (entries.length < 2) return null;
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: entries };
}

function buildArticleSchema(item: BlogItem, slug: string, pubDate: string) {
  const headline = (item.seo?.title || item.title || '').replace(/ \| Decoded Ops$|: Decoded Ops$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline,
        datePublished: pubDate,
        dateModified: pubDate,
        author: { '@id': '/#craig' },
        publisher: {
          '@type': 'Organization', name: 'Decoded Ops', url: 'https://decodedops.co.uk',
          logo: { '@type': 'ImageObject', url: 'https://decodedops.co.uk/logo.png', width: 512, height: 512 },
          address: { '@type': 'PostalAddress', addressLocality: 'Worthing', addressRegion: 'West Sussex', addressCountry: 'GB' },
        },
        image: item.featuredImage ? `https://decodedops.co.uk${item.featuredImage}` : 'https://decodedops.co.uk/opengraph-image',
        url: `https://decodedops.co.uk/blog/${slug}`,
        mainEntityOfPage: `https://decodedops.co.uk/blog/${slug}`,
        description: item.seo?.description || item.excerpt || item.title,
        wordCount: (item.html || '').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length,
        articleSection: 'Operations',
        keywords: item.primary_keyword || (item.title || '').toLowerCase().split(' ').slice(0, 8).join(', '),
      },
    ],
  };
}

async function fetchBlogPost(slug: string, preview?: string) {
  try {
    const url = `${HUB_API}/api/content/detail?slug=${encodeURIComponent(slug)}${preview ? `&preview=${encodeURIComponent(preview)}` : ''}${BLOG_REVIEW_SCOPE ? `&${BLOG_REVIEW_SCOPE}` : ''}`;
    const res = await hubFetch(url, preview || BLOG_REVIEW ? { cache: 'no-store' } : { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json();
    // Review mode gets preview:true for every keyed response; only an unpublished post is a preview.
    return data.item ? { ...data.item, _preview: !!data.preview && data.item.status !== 'published' } : null;
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const res = await hubFetch(`${HUB_API}/api/content/index`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const data = await res.json();
      return (data.items || []).map((item: BlogItem) => ({ slug: item.slug }));
    }
  } catch {}
  return (localBlogPosts.items || []).map((item: BlogItem) => ({ slug: item.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const item = await fetchBlogPost(slug, preview);
  if (!item) return { title: 'Blog Post Not Found' };

  const pubDate = item.publishedDate ? new Date(item.publishedDate).toISOString() : new Date().toISOString();
  const title = item.seo?.title || `${item.title}: Decoded Ops`;
  const description = item.seo?.description || item.excerpt || item.title;

  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    ...(item._preview ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: 'article',
      publishedTime: pubDate,
      authors: ['https://decodedops.co.uk/about'],
      section: 'Operations',
      title,
      description,
      url: `https://decodedops.co.uk/blog/${slug}`,
      images: [{ url: item.featuredImage || '/opengraph-image', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function BlogPost({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const item = await fetchBlogPost(slug, preview);

  if (!item || item.status === 'archived') {
    notFound();
  }

  const isPreview = !!item._preview;

  const pubDate = item.publishedDate ? new Date(item.publishedDate).toISOString() : new Date().toISOString();
  const displayDate = item.publishedDate
    ? new Date(item.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const wordCount = (item.html || '').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.round(wordCount / 200));

  const articleSchema = buildArticleSchema(item, slug, pubDate);
  const faqSchema = extractFaqSchema(item.html || '');

  const schemas: Record<string, unknown>[] = [articleSchema];
  if (faqSchema) schemas.push(faqSchema);

  const video = (item as Record<string, unknown>).video as {
    youtubeId?: string;
    title?: string;
    closeLine?: string;
    app?: 'Decoded Works' | 'Decoded Proof';
    durationSec?: number;
    uploadDate?: string;
    playlistUrl?: string;
  } | undefined;

  const hasVideo = !!(video?.youtubeId && video?.title && video?.closeLine && video?.app && video?.durationSec && video?.uploadDate && video?.playlistUrl);

  return (
    <>
      {schemas.map((s, i) => <JsonLd key={i} data={s} />)}
      {hasVideo && (
        <VideoSchema
          name={video!.title!}
          description={video!.closeLine!}
          youtubeId={video!.youtubeId!}
          uploadDate={video!.uploadDate!}
          durationSec={video!.durationSec!}
        />
      )}
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://decodedops.co.uk/' },
        { name: 'Insights', url: 'https://decodedops.co.uk/blog' },
        { name: item.title, url: `https://decodedops.co.uk/blog/${slug}` },
      ]} />

      {isPreview && (
        <div className="w-full px-6 py-4 text-center" style={{ background: '#FFB703', color: '#023047' }}>
          <p className="font-semibold text-sm uppercase tracking-wider">Not published{item.status && item.status !== 'published' ? ` · ${reviewStatusLabel(item.status)}` : ''}{item.targetDate ? ` · due ${formatTargetDate(item.targetDate)}` : ''}</p>
          <p className="text-xs mt-1" style={{ color: '#023047cc' }}>{BLOG_REVIEW && !preview ? 'Shown on staging for review only. It does not appear on the live site.' : 'This link expires in 24 hours. Do not share.'}</p>
        </div>
      )}

      {/* Article header */}
      <section className="g-off" data-od-id="header">
        <div className="wrap post-header">
          <Link href="/blog" className="back-link">
            <ArrowLeft size={16} /> Back to Insights
          </Link>
          <span className="eyebrow">{item.category || 'Insights'}</span>
          <h1 className="h1">{item.title}</h1>
          {item.excerpt && <p className="lede">{item.excerpt}</p>}
          <div className="post-meta" data-od-id="post-meta">
            <span>Craig Blackman</span>
            <span>{displayDate}</span>
            <span>{readTime} min read</span>
          </div>
        </div>
      </section>

      {/* Inline video or image 1 */}
      {hasVideo ? (
        <section className="g-white" data-od-id="video-embed">
          <div className="wrap">
            <VideoEmbed
              youtubeId={video!.youtubeId!}
              title={video!.title!}
              closeLine={video!.closeLine!}
              app={video!.app!}
              durationSec={video!.durationSec!}
              playlistUrl={video!.playlistUrl!}
            />
          </div>
        </section>
      ) : item.images?.[0] ? (
        <section className="g-white">
          <div className="wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.images[0]}
              alt=""
              width={1200}
              height={675}
              className="rounded-2xl shadow-sm"
              style={{
                border: '1px solid var(--do-border-subtle)',
                width: '100%',
                maxWidth: 960,
                display: 'block',
                marginInline: 'auto',
                aspectRatio: '16 / 9',
                objectFit: 'cover',
                height: 'auto',
              }}
              loading="lazy"
            />
          </div>
        </section>
      ) : null}

      {/* Article body */}
      <section className="g-white" data-od-id="article">
        <div className="wrap prose">
          <div
            className="do-blog-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(item.html) }}
          />

          {/* Inline image 2 — when video is present, image[0] moves here */}
          {(hasVideo ? item.images?.[0] : item.images?.[1]) && (
            <div className="mt-12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hasVideo ? item.images[0] : item.images[1]}
                alt=""
                className="w-full rounded-2xl shadow-sm"
                style={{ border: '1px solid var(--do-border-subtle)' }}
                loading="lazy"
              />
            </div>
          )}

          {/* CTA box */}
          <div className="post-cta" data-od-id="post-cta">
            <h3 className="h3">Plain English. No jargon. No commission.</h3>
            <p>
              A Clarity Audit maps your operations, finds the changes that will make the biggest difference, and gives you a plan you can act on. No reports you&apos;ll never read. No recommendations you can&apos;t implement.
            </p>
            <Link href="/clarity" className="btn btn--primary">
              See Clarity <ArrowRight size={18} />
            </Link>
          </div>

          {/* Related posts by cluster */}
          <RelatedPosts currentSlug={slug} cluster={item.cluster} />
        </div>
      </section>
    </>
  );
}
