import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
import { DemoForm } from '@/features/forms/DemoForm';
export const revalidate = 60;
export const metadata = buildMetadata({ title: 'Request a demo', description: 'See the platform on your own use case.', path: '/request-demo' });

export default async function RequestDemo({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const [products, industries, sp] = await Promise.all([api.products(), api.industries(), searchParams]);
  return (
    <>
      <PageHero eyebrow="Request a demo" title="Tell us about your operation." text="We will show you the platform on your own use case." />
      <div className="wrap max-w-3xl py-14"><DemoForm products={products.map((p) => ({ value: p.slug, label: p.name }))} industries={industries.map((i) => ({ value: i.slug, label: i.name }))} defaultProduct={sp.product} /></div>
    </>
  );
}
