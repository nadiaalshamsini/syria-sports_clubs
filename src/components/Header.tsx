import Link from "next/link";
import { messages } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function Header({ locale, path = "" }: { locale: Locale; path?: string }) {
  const t = messages[locale];
  const other: Locale = locale === "ar" ? "en" : "ar";

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-pine text-sand">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href={`/${locale}`} className="flex flex-col">
          <span className="text-lg font-semibold tracking-tight">{t.brand}</span>
          <span className="text-xs text-gold-soft">{t.tagline}</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href={`/${locale}`} className="rounded-full px-3 py-1 hover:bg-white/10">
            {t.clubs}
          </Link>
          <Link
            href={`/${other}${path}`}
            className="rounded-full border border-gold/50 px-3 py-1 text-gold-soft"
          >
            {other === "ar" ? "العربية" : "English"}
          </Link>
        </nav>
      </div>
    </header>
  );
}
