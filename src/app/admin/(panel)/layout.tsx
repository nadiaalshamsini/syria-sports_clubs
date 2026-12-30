import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/actions";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-pine text-sand">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs text-gold-soft">نوادي حمص</p>
            <Link href="/admin" className="text-lg font-semibold">
              إدارة النوادي
            </Link>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/ar" className="underline">
              عرض الموقع
            </Link>
            <form action={logout}>
              <button type="submit" className="rounded-full border border-gold/40 px-3 py-1">
                خروج
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </div>
  );
}
