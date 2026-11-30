import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
export const revalidate = 60;
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const p = await api.page((await params).slug);
  return p ? buildMetadata({ title: p.title, path: `/p/${p.slug}`, seo: p.seo }) : {};
}
export default async function CmsPage({ params }: P) {
  const p = await api.page((await params).slug);
  if (!p) notFound();
  return (<><PageHero title={p.title} /><div className="wrap max-w-3xl py-12"><div className="prose-cms" dangerouslySetInnerHTML={{ __html: p.content ?? '' }} /></div></>);
}
