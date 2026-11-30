import type { PrismaClient } from '@prisma/client';

const features = [
  { key: 'live-tracking', title: 'Live vehicle tracking', description: 'See every vehicle on one map, with trip and route history.', icon: 'map-pin' },
  { key: 'driver-perf', title: 'Driver and vehicle performance', description: 'Speed, idle time and utilization per driver and per vehicle.', icon: 'gauge' },
  { key: 'visits', title: 'Visit and task scheduling', description: 'Managers plan visits, reps follow the plan from the mobile app.', icon: 'calendar-check' },
  { key: 'offline', title: 'Offline work with auto-sync', description: 'Field teams keep working without signal. Data syncs when they reconnect.', icon: 'wifi-off' },
  { key: 'workorders', title: 'Maintenance and work orders', description: 'From call center request to technician, spare parts and closure.', icon: 'wrench' },
  { key: 'devices', title: 'Machine and device monitoring', description: 'Connect machines, production lines and sensors to one platform.', icon: 'cpu' },
  { key: 'predictive', title: 'Failure prediction', description: 'Spot abnormal readings early, before the machine stops.', icon: 'activity' },
  { key: 'assets', title: 'Asset registry and lifecycle', description: 'Every asset, its history, its next inspection.', icon: 'boxes' },
  { key: 'video', title: 'AI video analytics', description: 'Detect people, vehicles and objects, and raise alerts from rules.', icon: 'scan-eye' },
  { key: 'reports', title: 'Dashboards and reports', description: 'The same numbers for the field and the office.', icon: 'bar-chart-3' },
  { key: 'shelf', title: 'Shelf execution audits', description: 'Availability, visibility, share of shelf, planogram, price and promotion.', icon: 'layout-list' },
  { key: 'saas-onprem', title: 'SaaS or on-premise', description: 'Deploy where your security and infrastructure require.', icon: 'server' },
];

const products = [
  { slug: 'agentlink', name: 'AgentLink', order: 1, tagline: 'Run your field workforce from one place.',
    summary: 'A web dashboard for managers and a mobile app for field reps and technicians. Plan visits, track the team, collect results, report.',
    description: '<p>AgentLink connects the people who plan the work with the people who do it. Managers set visits and plans and follow sales reps and technicians on a map. Reps use the mobile app to check in, complete tasks and capture results, even offline.</p><p>It covers sales and distribution management, maintenance and after-sales workflows, coordinators and retail operations support.</p>',
    useCase: 'A distributor plans daily visits for 80 reps, sees who is late, and gets the day report without calling anyone.',
    ctaLabel: 'Request a demo', ctaUrl: '/request-demo?product=agentlink', f: ['visits', 'live-tracking', 'offline', 'workorders', 'reports'] },
  { slug: 'fleet-iot', name: 'Fleet & IoT', order: 2, tagline: 'Know where every vehicle and machine is, and how it is doing.',
    summary: 'SFMS tracks fleets, trips and drivers. EdgeOS connects machines, production lines and devices. One view for moving and fixed assets.',
    description: '<p><strong>SFMS (Smart Fleet Management System)</strong> gives real-time fleet visibility, trip and route tracking, driver and vehicle performance, and utilization insight for operational control.</p><p><strong>EdgeOS</strong> is the IoT platform for machines, production lines and connected devices. Add and manage machines, collect operational data, and support monitoring, productivity analysis and failure prediction.</p>',
    useCase: 'A service company sees which vehicle is closest to an urgent job, sends it, and tracks the trip to completion.',
    ctaLabel: 'Request a demo', ctaUrl: '/request-demo?product=fleet-iot', f: ['live-tracking', 'driver-perf', 'devices', 'predictive', 'reports'] },
  { slug: 'united-vms', name: 'Nexora VMS', order: 3, tagline: 'Video that tells you what matters.',
    summary: 'A video management system with AI analytics, alert rules and people tracking.',
    description: '<p>Nexora VMS is a complete AI video analytics platform on top of a full video management system. Set rules, get alerts, and track people, vehicles and objects across cameras.</p>',
    useCase: 'A site gets an alert when a vehicle enters a restricted zone after hours.',
    ctaLabel: 'Request a demo', ctaUrl: '/request-demo?product=united-vms', f: ['video', 'reports'] },
  { slug: 'retail-execution', name: 'Retail Execution', order: 4, tagline: 'Check the shelf, not the report.',
    summary: 'Field audits for availability, visibility, share of shelf, planogram, price and promotion, built on AgentLink.',
    description: '<p>Retail Execution is the AgentLink module for FMCG and retail teams. Reps audit the shelf in the store, capture photos and prices, and managers see compliance by store, route and rep.</p><ul><li>Availability</li><li>Visibility</li><li>Share of shelf</li><li>Planogram and placement</li><li>Price</li><li>POSM and promotion</li></ul>',
    useCase: 'A beverage brand finds which stores lost shelf space this week and sends a rep the same day.',
    ctaLabel: 'Request a demo', ctaUrl: '/request-demo?product=retail-execution', f: ['shelf', 'visits', 'offline', 'reports'] },
  { slug: 'facility-management', name: 'Facility Management', order: 5, tagline: 'Keep assets working and maintenance on schedule.',
    summary: 'AssetOS manages assets and maintenance. It works with AgentLink for technicians and EdgeOS for connected equipment.',
    description: '<p><strong>AssetOS</strong> is asset management for maintenance-driven organizations: asset registry and lifecycle visibility, periodic maintenance and inspection management, and technician workflows through AgentLink. With EdgeOS it can follow machine, HVAC and lighting systems.</p>',
    useCase: 'A facility team schedules preventive maintenance for every asset and closes work orders from the technician app.',
    ctaLabel: 'Request a demo', ctaUrl: '/request-demo?product=facility-management', f: ['assets', 'workorders', 'predictive', 'reports'] },
  { slug: 'custom-saas', name: 'Custom SaaS', order: 6, tagline: 'When your operation does not fit a package.',
    summary: 'Custom software, SaaS or on-premise, built by the same engineers who build our products.',
    description: '<p>We build custom and ready-made enterprise software for performance, scalability and operational visibility. Deploy it as SaaS or on-premise. We also cover hardware design, firmware and AI applications when the solution needs devices.</p>',
    useCase: 'A manufacturer needs a connected product with firmware, a dashboard and a service app.',
    ctaLabel: 'Talk to us', ctaUrl: '/request-demo?product=custom-saas', f: ['saas-onprem', 'reports'] },
];

const industries = [
  { slug: 'fmcg-retail', name: 'FMCG & Retail', order: 1, summary: 'Sales rep control, shelf audits and distribution visibility.', p: ['agentlink', 'retail-execution'], f: ['visits', 'shelf', 'offline'] },
  { slug: 'logistics', name: 'Logistics', order: 2, summary: 'Fleet visibility, route control and on-time delivery.', p: ['fleet-iot', 'agentlink'], f: ['live-tracking', 'driver-perf', 'reports'] },
  { slug: 'pharmaceuticals', name: 'Pharmaceuticals', order: 3, summary: 'Field teams, distribution tracking and controlled-environment monitoring.', p: ['agentlink', 'fleet-iot'], f: ['visits', 'live-tracking', 'devices'] },
  { slug: 'facility-management', name: 'Facility Management', order: 4, summary: 'Assets, inspections and technicians in one flow.', p: ['facility-management', 'agentlink'], f: ['assets', 'workorders', 'predictive'] },
  { slug: 'maintenance', name: 'Maintenance', order: 5, summary: 'Corrective and preventive maintenance with technician workflows.', p: ['facility-management', 'fleet-iot'], f: ['workorders', 'predictive', 'devices'] },
  { slug: 'security', name: 'Security', order: 6, summary: 'Video analytics, alerts and field response.', p: ['united-vms', 'agentlink'], f: ['video', 'reports'] },
];

const services = [
  ['Software Development & Implementation', 'Custom and ready-made enterprise solutions built for performance, scalability and operational visibility.', 'code-2'],
  ['SaaS & On-Premise Platforms', 'Flexible deployment models tailored to security, infrastructure and business requirements.', 'cloud'],
  ['Hardware Design & Implementation', 'Design, prototyping, implementation and integration of hardware systems for real business environments.', 'circuit-board'],
  ['Firmware Engineering', 'Embedded software for connected devices, machines and smart systems.', 'cpu'],
  ['Maintenance & Technical Support', 'Corrective, preventive and ongoing support to keep systems efficient and available.', 'wrench'],
  ['Manufacturing & Product Design', 'From concept to execution, turning technical ideas into deployable products.', 'factory'],
  ['AI Solutions for Business', 'Practical AI that improves monitoring, decision-making, productivity and automation.', 'brain-circuit'],
];

const S = (key: string, value: unknown, group = 'public') => ({ key, value, group });
const settings = [
  S('site', { name: 'United For Tech Supplies', shortName: 'United', tagline: 'Supplying a smarter tomorrow', email: 'info@united-gs.org', phone: '02 23848408', address: '90th Tayran, Nasr City, Cairo, Egypt', website: 'https://www.united-gs.org', founded: 2012 }),
  S('cinematic_hero', {
    headline: 'Move smarter. Operate better.',
    description: 'United helps companies track and manage operations, vehicles and field teams from one platform.',
    primaryCta: { label: 'Explore the Platform', url: '/products/fleet-iot' },
    secondaryCta: { label: 'Request a Demo', url: '/request-demo' },
    videoEnabled: true, fallbackImageUrl: '/images/fleet-hero-poster.webp', videoUrl: '/videos/fleet-hero.mp4', videoWebmUrl: '', mobileVideoUrl: '/videos/fleet-hero-mobile.mp4',
    posterUrl: '/images/fleet-hero-poster.webp', overlayOpacity: 0.5,
    playback: { autoplay: true, loop: true, muted: true }, showTelemetry: true, vehicleId: '024',
  }),
  S('home.hero', { eyebrow: 'Fleet, IoT and field operations', headline: 'See the whole operation. Act while it matters.', description: 'Vehicles, machines, technicians and sales teams on one platform, with the same numbers in the field and in the office.' }),
  S('home.stats', [
    { value: 2012, label: 'Serving Egypt since', format: 'year' }, { value: 500, suffix: '+', label: 'Clients in Egypt' },
    { value: 100, suffix: '+', label: 'Clients in Saudi Arabia' }, { value: 99, suffix: '%', label: 'On-time delivery' },
  ]),
  S('home.cta', { headline: 'Tell us about your operation.', description: 'We will show you the platform on your own use case.', cta: { label: 'Request a Demo', url: '/request-demo' } }),
  S('footer', { blurb: 'Software, hardware and IoT for operations that move.', legal: 'United For Tech Supplies. All rights reserved.' }),
  S('presence', [
    { region: 'Egypt', note: 'Since 2012, software house' }, { region: 'Saudi Arabia', note: 'Since 2023' },
    { region: 'Nigeria', note: 'Distribution partner' }, { region: 'Panama', note: 'Distribution partner' }, { region: 'USA', note: 'Strategic partner, Nexora Labs' },
  ]),

];

const nav = [
  ['Products', '/products', 'HEADER', 1], ['Industries', '/industries', 'HEADER', 2], ['About', '/about', 'HEADER', 3], ['Contact', '/contact', 'HEADER', 4],
  ['Privacy', '/privacy', 'FOOTER', 1], ['Terms', '/terms', 'FOOTER', 2], ['Request a demo', '/request-demo', 'FOOTER', 3],
] as const;

const pages = [
  ['about', 'About United', '<h2>Who we are</h2><p>United For Tech Supplies has served the Egyptian market since 2012 as a software house, delivering scalable digital solutions and industry-focused platforms. In 2023 the company expanded into Saudi Arabia.</p><p>Our products connect operations, maintenance, assets, devices and analytics in one flow, and each can also run on its own.</p>'],
  ['privacy', 'Privacy Policy', '<p>Sample text. Replace with your privacy policy in the admin.</p>'],
  ['terms', 'Terms', '<p>Sample text. Replace with your terms in the admin.</p>'],
] as const;

export async function content(prisma: PrismaClient) {
  if ((await prisma.product.count()) > 0) return; // idempotent: never overwrite edited content
  const fid: Record<string, number> = {};
  for (const [i, f] of features.entries()) fid[f.key] = (await prisma.feature.create({ data: { title: f.title, description: f.description, icon: f.icon, order: i } })).id;
  const pid: Record<string, number> = {};
  for (const p of products) {
    const { f, ...rest } = p;
    pid[p.slug] = (await prisma.product.create({ data: { ...rest, features: { create: f.map((k, order) => ({ featureId: fid[k], order })) } } })).id;
  }
  for (const i of industries) {
    const { p, f, ...rest } = i;
    await prisma.industry.create({ data: { ...rest, features: { create: f.map((k, order) => ({ featureId: fid[k], order })) }, products: { create: p.map((s) => ({ productId: pid[s] })) } } });
  }
  for (const [i, s] of services.entries()) await prisma.service.create({ data: { title: s[0], description: s[1], icon: s[2], order: i } });
  const cl = [["L'Azurde", 'lazurde'], ['Unionaire', 'unionaire'], ['Sphinx Glass', 'sphinx-glass'], ['Edita Food Industries', 'edita'], ['Pharco Pharmaceuticals', 'pharco'], ['Egyptian Armed Forces', 'egyptian-armed-forces'], ['Eva Pharma', 'eva-pharma']];
  for (const [i, [name, f]] of cl.entries()) await prisma.client.create({ data: { name, logoUrl: `/clients/${f}.png`, order: i } });
  for (const s of settings) await prisma.setting.upsert({ where: { key: s.key }, create: { key: s.key, value: s.value as any, group: s.group }, update: {} });
  for (const [label, url, location, order] of nav) await prisma.navigationItem.create({ data: { label, url, location, order } });
  for (const [slug, title, body] of pages) await prisma.page.create({ data: { slug, title, content: body, status: 'PUBLISHED', publishedAt: new Date() } });
}
