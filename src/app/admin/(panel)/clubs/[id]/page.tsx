import Link from "next/link";
import { notFound } from "next/navigation";
import { ClubForm } from "@/components/admin/ClubForm";
import { getClubById } from "@/lib/clubs";

export default async function EditClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const club = getClubById(id);
  if (!club) notFound();

  return (
    <main>
      <Link href="/admin" className="text-sm text-muted underline">
        رجوع
      </Link>
      <h1 className="mt-3 text-3xl font-semibold">تعديل {club.name.ar}</h1>
      <div className="mt-6">
        <ClubForm club={club} />
      </div>
    </main>
  );
}
