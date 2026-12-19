import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { BreadcrumbSchema } from '@/components/BreadcrumbSchema';
import { WorksView } from '@/components/works/WorksView';
import { WalkthroughForm } from '@/components/works/WalkthroughForm';
import { allWorksPages, findWorksPage } from '@/data/works-2027';
import { OG_IMAGE, OG_IMAGE_PATH } from '@/lib/seo';

// Works section (Refs DecodedOps/delivery#872). One catch-all route renders every page in data/works-2027.ts.
type Props = { params: Promise<{ slug?: string[] }> };

const pathOf = (slug?: string[]) => '/works' + (slug && slug.length ? '/' + slug.join('/') : '');

export function generateStaticParams() {
  return allWorksPages().filter((p) => p.path !== '/works').map((p) => ({ slug: p.path.replace(/^\/works\//, '').split('/') }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = findWorksPage(pathOf(slug));
  if (!page) return { title: 'Not found' };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: { type: 'website', title: page.title, description: page.description, url: `https://decodedops.co.uk${page.path}`, images: OG_IMAGE },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: [OG_IMAGE_PATH] },
  };
}

export default async function WorksRoute({ params }: Props) {
  const { slug } = await params;
  const page = findWorksPage(pathOf(slug));
  if (!page) notFound();

  const faq = page.blocks.find((b) => b.t === 'faq');
  const schemas: Record<string, unknown>[] = [];
  if (page.kind === 'home') {
    schemas.push({
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', '@id': 'https://decodedops.co.uk/works#software',
      name: 'Decoded Works', applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
      description: page.description, url: 'https://decodedops.co.uk/works',
      provider: { '@id': 'https://decodedops.co.uk/#organisation' },
    });
  }
  if (faq && faq.t === 'faq') {
    schemas.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.items.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })) });
  }

  return (
    <>
      {schemas.map((s, i) => <JsonLd key={i} data={s} />)}
      <BreadcrumbSchema items={page.crumbs.map((c) => ({ name: c.name, url: `https://decodedops.co.uk${c.href === '/' ? '/' : c.href}` }))} />
      <WorksView page={page}>{page.kind === 'walkthrough' ? <WalkthroughForm /> : null}</WorksView>
    </>
  );
}
