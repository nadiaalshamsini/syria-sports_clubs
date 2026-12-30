import Link from "next/link";
import { ClubForm } from "@/components/admin/ClubForm";

export default function NewClubPage() {
  return (
    <main>
      <Link href="/admin" className="text-sm text-muted underline">
        رجوع
      </Link>
      <h1 className="mt-3 text-3xl font-semibold">إضافة نادي</h1>
      <p className="mt-2 text-sm text-muted">املأ البيانات بالعربي والإنجليزي، ثم أضف المواعيد.</p>
      <div className="mt-6">
        <ClubForm />
      </div>
    </main>
  );
}
