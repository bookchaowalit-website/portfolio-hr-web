import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-50 to-cyan-50 px-4 text-center">
      <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="text-base text-gray-700">The page you are looking for does not exist.</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-md px-4 py-2 font-semibold underline" style={{color: "#0e7490"}}>
        Back to home
      </Link>
    </main>
  );
}
