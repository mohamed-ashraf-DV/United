export interface Media { id: number; url: string; alt?: string | null; width?: number | null; height?: number | null }
export interface Feature { id: number; title: string; description?: string | null; icon?: string | null }
export interface Seo { title?: string | null; description?: string | null; canonicalUrl?: string | null; noindex?: boolean; ogImage?: Media | null }
export interface Product { id: number; slug: string; name: string; tagline?: string | null; summary?: string | null; description?: string | null; useCase?: string | null; ctaLabel?: string | null; ctaUrl?: string | null; image?: Media | null; features: Feature[]; industries?: { slug: string; name: string }[]; seo?: Seo | null }
export interface Industry { id: number; slug: string; name: string; summary?: string | null; description?: string | null; image?: Media | null; features: Feature[]; products: { slug: string; name: string; tagline?: string | null }[]; seo?: Seo | null }
export interface Service { id: number; title: string; description?: string | null; icon?: string | null }
export interface NavItem { id: number; label: string; url: string; children: { id: number; label: string; url: string }[] }
export interface Cta { label: string; url: string }
export interface CinematicHeroConfig {
  headline: string; description: string; primaryCta: Cta; secondaryCta: Cta;
  videoUrl?: string; videoWebmUrl?: string; mobileVideoUrl?: string; posterUrl?: string;
  overlayOpacity: number; playback: { autoplay: boolean; loop: boolean; muted: boolean };
  videoEnabled?: boolean; fallbackImageUrl?: string; showTelemetry: boolean; vehicleId: string; markerX?: number; markerY?: number;
}
export interface SiteSettings { name: string; shortName: string; tagline: string; email: string; phone: string; address: string; website: string; founded: number }
export interface ClientItem { id: number; name: string; logo: string | null; url: string | null }
