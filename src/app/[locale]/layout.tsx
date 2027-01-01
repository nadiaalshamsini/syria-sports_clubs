import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { LocaleHtml } from "@/components/LocaleHtml";
import { isLocale, messages } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <>
      <LocaleHtml locale={locale} />
      <main className="flex-grow">
        {children}
      </main>
      <Footer locale={locale} />
    </>
  );
}
