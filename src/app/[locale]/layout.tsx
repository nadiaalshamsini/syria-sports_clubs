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
      <p className="bg-gold-soft px-4 py-2 text-center text-sm text-pine-deep">
        {messages[locale].sample}
      </p>
      {children}
      <Footer locale={locale} />
    </>
  );
}
