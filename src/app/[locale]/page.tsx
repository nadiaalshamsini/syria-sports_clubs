import { ClubExplorer } from "@/components/ClubExplorer";
import { Header } from "@/components/Header";
import { isLocale, messages } from "@/lib/catalog";
import { getPublicClubs } from "@/lib/clubs";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: messages[locale].tagline,
    description: messages[locale].subtitle,
  };
}

export default async function DirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; sport?: string; area?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const filters = await searchParams;
  const clubs = getPublicClubs();

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <ClubExplorer
          clubs={clubs}
          locale={locale}
          initial={{
            q: filters.q ?? "",
            sport: filters.sport ?? "",
            area: filters.area ?? "",
          }}
        />
      </main>
    </>
  );
}
