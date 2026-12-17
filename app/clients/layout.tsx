import { Metadata } from 'next';
import Link from 'next/link';
import { getPreview } from '@/lib/portal-preview';

export const metadata: Metadata = {
  title: 'Client Portal — Decoded Ops',
  description: 'Secure client portal — proposals, documents, and project resources.',
  robots: { index: false, follow: false },
};

export default async function ClientsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const preview = await getPreview();
  return (
    <>
      {preview && (
        <div
          role="status"
          style={{ background: '#FFB703', color: '#023047', padding: '10px 16px', fontSize: 14, fontWeight: 600, textAlign: 'center' }}
        >
          Viewing as {preview.n}: nothing you do here reaches them.{' '}
          <Link href="/clients/preview/exit" prefetch={false} style={{ textDecoration: 'underline', marginLeft: 8 }}>Exit preview</Link>
        </div>
      )}
      {children}
    </>
  );
}
