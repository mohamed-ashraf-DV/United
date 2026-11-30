'use client';
import { useEffect, useState } from 'react';
export function usePrefersReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    setR(m.matches);
    const h = () => setR(m.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);
  return r;
}
export function useMediaQuery(q: string) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    setV(m.matches);
    const h = () => setV(m.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, [q]);
  return v;
}
