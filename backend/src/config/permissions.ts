export const RESOURCES = [
  'pages', 'sections', 'products', 'industries', 'features', 'services', 'testimonials', 'clients',
  'navigation', 'media', 'leads', 'users', 'settings', 'audit', 'dashboard',
] as const;
export type Resource = (typeof RESOURCES)[number];
export type Action = 'read' | 'write' | 'delete';

const CONTENT: Resource[] = ['pages', 'sections', 'products', 'industries', 'features', 'services', 'testimonials', 'clients', 'navigation', 'media'];
const k = (r: string, a: Action) => `${r}:${a}`;

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  VIEWER: [...CONTENT, 'leads', 'dashboard', 'settings'].map((r) => k(r, 'read')),
  EDITOR: [
    ...CONTENT.flatMap((r) => [k(r, 'read'), k(r, 'write'), k(r, 'delete')]),
    k('settings', 'read'), k('settings', 'write'), k('leads', 'read'), k('dashboard', 'read'),
  ],
  ADMIN: [
    ...CONTENT.flatMap((r) => [k(r, 'read'), k(r, 'write'), k(r, 'delete')]),
    k('leads', 'read'), k('leads', 'write'), k('leads', 'delete'),
    k('settings', 'read'), k('settings', 'write'),
    k('users', 'read'), k('users', 'write'), k('audit', 'read'), k('dashboard', 'read'),
  ],
  SUPER_ADMIN: RESOURCES.flatMap((r) => [k(r, 'read'), k(r, 'write'), k(r, 'delete')]),
};
export const ALL_PERMISSIONS = Array.from(new Set(Object.values(ROLE_PERMISSIONS).flat()));
export const ROLE_NAMES = ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER'] as const;
export const ROLE_RANK: Record<string, number> = { VIEWER: 1, EDITOR: 2, ADMIN: 3, SUPER_ADMIN: 4 };
