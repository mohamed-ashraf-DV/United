import Image from 'next/image';

/** Real company mark (public/brand/logo-mark.png) with a typeset wordmark beside it. */
export function Brand({ suffix, size = 36 }: { suffix?: string; size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/brand/logo-mark.png" alt="" width={Math.round(size * 1.26)} height={size} priority className="h-auto" style={{ height: size, width: 'auto' }} />
      <span className="leading-none">
        <span className="block font-display text-[19px] font-extrabold tracking-[-0.02em] text-ink">UNITED</span>
        <span className="mt-0.5 block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink-2/70">Tech Supplies{suffix ? ` · ${suffix}` : ''}</span>
      </span>
    </span>
  );
}
