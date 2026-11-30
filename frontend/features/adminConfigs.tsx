import type { ResourceConfig } from '@/components/admin/ResourceManager';

const vis = { key: 'visible', label: 'Visible', render: (r: any) => (r.visible ? 'Yes' : 'Hidden') };
const seoForm = (r: any) => ({ title: r.seo?.title ?? '', description: r.seo?.description ?? '', ogImageId: r.seo?.ogImageId ?? null, noindex: !!r.seo?.noindex });

export const configs: Record<string, ResourceConfig> = {
  products: {
    path: '/products', permission: 'products', title: 'Products', singular: 'product', seo: true, slugFrom: 'name',
    columns: [{ key: 'order', label: '#' }, { key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, vis],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Lowercase, numbers, hyphens. Becomes /products/slug' },
      { name: 'tagline', label: 'Tagline', type: 'text' }, { name: 'summary', label: 'Short description', type: 'textarea' },
      { name: 'description', label: 'Description', type: 'richtext' }, { name: 'useCase', label: 'Use case', type: 'textarea' },
      { name: 'imageId', label: 'Image', type: 'media' }, { name: 'ctaLabel', label: 'CTA label', type: 'text' }, { name: 'ctaUrl', label: 'CTA link', type: 'text' },
      { name: 'featureIds', label: 'Features', type: 'multi', source: 'features', labelKey: 'title' },
      { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible on site', type: 'checkbox' },
    ],
    toForm: (r) => ({ ...r, featureIds: (r.features ?? []).map((f: any) => f.featureId ?? f.feature?.id), seo: seoForm(r) }),
  },
  industries: {
    path: '/industries', permission: 'industries', title: 'Industries', singular: 'industry', seo: true, slugFrom: 'name',
    columns: [{ key: 'order', label: '#' }, { key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, vis],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' }, { name: 'description', label: 'Description', type: 'richtext' }, { name: 'imageId', label: 'Image', type: 'media' },
      { name: 'featureIds', label: 'Features', type: 'multi', source: 'features', labelKey: 'title' },
      { name: 'productIds', label: 'Products', type: 'multi', source: 'products', labelKey: 'name' },
      { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible on site', type: 'checkbox' },
    ],
    toForm: (r) => ({ ...r, featureIds: (r.features ?? []).map((f: any) => f.featureId), productIds: (r.products ?? []).map((p: any) => p.productId), seo: seoForm(r) }),
  },
  features: {
    path: '/features', permission: 'features', title: 'Features', singular: 'feature',
    columns: [{ key: 'order', label: '#' }, { key: 'title', label: 'Title' }, { key: 'icon', label: 'Icon' }, vis],
    fields: [{ name: 'title', label: 'Title', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'icon', label: 'Icon name', type: 'text', hint: 'e.g. map-pin, gauge, wrench, cpu' }, { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible', type: 'checkbox' }],
  },
  services: {
    path: '/services', permission: 'services', title: 'Services', singular: 'service',
    columns: [{ key: 'order', label: '#' }, { key: 'title', label: 'Title' }, vis],
    fields: [{ name: 'title', label: 'Title', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'icon', label: 'Icon name', type: 'text' }, { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible', type: 'checkbox' }],
  },
  testimonials: {
    path: '/testimonials', permission: 'testimonials', title: 'Testimonials', singular: 'testimonial',
    columns: [{ key: 'author', label: 'Author' }, { key: 'company', label: 'Company' }, vis],
    fields: [{ name: 'author', label: 'Author', type: 'text', required: true }, { name: 'role', label: 'Role', type: 'text' }, { name: 'company', label: 'Company', type: 'text' }, { name: 'quote', label: 'Quote', type: 'textarea', required: true }, { name: 'avatarId', label: 'Photo', type: 'media' }, { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible', type: 'checkbox' }],
  },
  clients: {
    path: '/clients', permission: 'clients', title: 'Client logos', singular: 'client',
    columns: [
      { key: 'logo', label: 'Logo', render: (r: any) => { const u = r.logo ? `/uploads/${r.logo.storedName}` : r.logoUrl; return u ? <img src={u} alt={r.name} className="h-9 w-20 object-contain" /> : <span className="text-mute">No logo</span>; } },
      { key: 'order', label: '#' }, { key: 'name', label: 'Name' },
      { key: 'visible', label: 'Active', render: (r: any) => (r.visible ? 'Active' : 'Hidden') },
    ],
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true },
      { name: 'logoId', label: 'Upload logo', type: 'media' },
      { name: 'logoUrl', label: 'or logo URL', type: 'text', hint: 'Used when no logo is uploaded. Starts with https:// or /' },
      { name: 'websiteUrl', label: 'Website link (optional)', type: 'text' },
      { name: 'order', label: 'Display order', type: 'number' }, { name: 'visible', label: 'Active (shown on site)', type: 'checkbox' },
    ],
  },
  pages: {
    path: '/pages', permission: 'pages', title: 'Pages', singular: 'page', seo: true, slugFrom: 'title',
    columns: [{ key: 'title', label: 'Title' }, { key: 'slug', label: 'Slug' }, { key: 'status', label: 'Status' }],
    fields: [{ name: 'title', label: 'Title', type: 'text', required: true }, { name: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Published at /p/slug (about is shown at /about)' }, { name: 'status', label: 'Status', type: 'select', options: ['DRAFT', 'PUBLISHED'] }, { name: 'content', label: 'Content', type: 'richtext' }],
    toForm: (r) => ({ ...r, seo: seoForm(r) }),
  },
  navigation: {
    path: '/navigation', permission: 'navigation', title: 'Navigation', singular: 'menu item',
    columns: [{ key: 'location', label: 'Menu' }, { key: 'order', label: '#' }, { key: 'label', label: 'Label' }, { key: 'url', label: 'Link' }, { key: 'parentId', label: 'Parent id', render: (r) => r.parentId ?? '' }, vis],
    fields: [{ name: 'label', label: 'Label', type: 'text', required: true }, { name: 'url', label: 'Link', type: 'text', required: true }, { name: 'location', label: 'Menu', type: 'select', options: ['HEADER', 'FOOTER'] }, { name: 'parentId', label: 'Parent item id (for dropdowns)', type: 'number' }, { name: 'order', label: 'Order', type: 'number' }, { name: 'visible', label: 'Visible', type: 'checkbox' }],
    toBody: (f) => ({ ...f, parentId: f.parentId ? Number(f.parentId) : null }),
  },
  users: {
    path: '/users', permission: 'users', title: 'Users', singular: 'user',
    columns: [{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'email', label: 'Email', type: 'email', required: true, createOnly: true },
      { name: 'password', label: 'Password', type: 'password', hint: 'At least 10 characters with upper case, lower case and a number. Leave empty to keep the current one.' },
      { name: 'role', label: 'Role', type: 'select', options: ['VIEWER', 'EDITOR', 'ADMIN', 'SUPER_ADMIN'] }, { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
};
