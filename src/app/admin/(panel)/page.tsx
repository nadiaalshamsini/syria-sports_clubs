import Link from "next/link";
import { DeleteClubButton } from "@/components/admin/DeleteClubButton";
import { areas, labelOf, sports } from "@/lib/catalog";
import { getClubs } from "@/lib/clubs";

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const clubs = getClubs();

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">النوادي</h1>
          <p className="mt-1 text-sm text-muted">{clubs.length} نادي في الدليل، بما فيها المسودات.</p>
        </div>
        <Link href="/admin/clubs/new" className="rounded-full bg-pine px-4 py-2 text-sand">
          إضافة نادي
        </Link>
      </div>

      {params.saved ? (
        <p className="mt-4 rounded-2xl bg-gold-soft px-4 py-3 text-sm">تم حفظ النادي.</p>
      ) : null}
      {params.deleted ? (
        <p className="mt-4 rounded-2xl bg-gold-soft px-4 py-3 text-sm">تم حذف النادي.</p>
      ) : null}

      <div className="mt-6 space-y-3">
        {clubs.map((club) => (
          <article
            key={club.id}
            className="flex flex-col gap-3 rounded-2xl border border-line bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="font-semibold">{club.name.ar}</h2>
              <p className="mt-1 text-sm text-muted">
                {labelOf(sports, club.sport, "ar")} · {labelOf(areas, club.area, "ar")} ·{" "}
                {club.published ? "منشور" : "مسودة"}
                {club.featured ? " · مميز" : ""}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {club.published ? (
                <Link href={`/ar/clubs/${club.slug}`} className="text-sm underline">
                  عرض
                </Link>
              ) : null}
              <Link href={`/admin/clubs/${club.id}`} className="text-sm underline">
                تعديل
              </Link>
              <DeleteClubButton id={club.id} name={club.name.ar} />
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
