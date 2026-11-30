import Link from 'next/link';
export default function NotFound() {
  return (<div className="wrap py-32"><p className="eyebrow">404</p><h1 className="h-display mt-3 text-6xl">Page not found.</h1><Link href="/" className="btn-ink mt-8">Back home</Link></div>);
}
