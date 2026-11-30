import { api, getSite } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
import { DemoForm } from '@/features/forms/DemoForm';
export const revalidate = 60;
export const metadata = buildMetadata({ title: 'Contact', description: 'Contact United For Tech Supplies in Nasr City, Cairo.', path: '/contact' });

export default async function Contact() {
  const [{ site }, products, industries] = await Promise.all([getSite(), api.products(), api.industries()]);
  return (
    <>
      <PageHero eyebrow="Contact" title="Let us build what is next together." />
      <div className="wrap grid gap-14 py-14 lg:grid-cols-[1fr_1.4fr]">
        <address className="space-y-6 not-italic">
          <div><div className="eyebrow">Email</div><a className="text-xl hover:text-signal" href={`mailto:${site.email}`}>{site.email}</a></div>
          <div><div className="eyebrow">Phone</div><a className="text-xl hover:text-signal" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></div>
          <div><div className="eyebrow">Address</div><div className="text-xl">{site.address}</div></div>
        </address>
        <DemoForm kind="contact" products={products.map((p) => ({ value: p.slug, label: p.name }))} industries={industries.map((i) => ({ value: i.slug, label: i.name }))} />
      </div>
    </>
  );
}
