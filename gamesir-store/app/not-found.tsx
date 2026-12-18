import Link from "next/link";
export default function NotFound() { return <div className="wrap py-32 text-center"><h1 className="font-display text-7xl font-bold">404</h1><p className="mt-3 text-zinc-400">Page not found.</p><Link href="/" className="btn-primary mt-8">Back home</Link></div>; }
