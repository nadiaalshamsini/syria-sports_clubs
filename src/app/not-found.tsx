import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold">الصفحة غير موجودة</h1>
      <p className="mt-3 text-muted">This page does not exist.</p>
      <div className="mt-6 flex gap-3">
        <Link className="rounded-full bg-pine px-4 py-2 text-sand" href="/ar">
          العربية
        </Link>
        <Link className="rounded-full border border-line px-4 py-2" href="/en">
          English
        </Link>
      </div>
    </main>
  );
}
