import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isValidSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const jar = await cookies();
  if (isValidSession(jar.get("admin_session")?.value)) redirect("/admin");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="rounded-[2rem] border border-line bg-card p-6">
        <p className="text-sm text-muted">لوحة الإدارة</p>
        <h1 className="mt-2 text-3xl font-semibold">دخول إدارة النوادي</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          من هنا تضيف النوادي وتعدّل المواعيد والتفاصيل. كلمة المرور التجريبية موجودة في ملف التشغيل.
        </p>
        <LoginForm />
        <Link href="/ar" className="mt-4 inline-block text-sm text-pine underline">
          العودة إلى الموقع
        </Link>
      </div>
    </main>
  );
}
