import Link from "next/link";
import { messages } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function Footer({ locale }: { locale: Locale }) {
  const t = messages[locale];
  return (
    <footer className="mt-auto border-t border-line bg-pine-deep text-sand">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p>{t.footer}</p>
        <Link href="/admin" className="text-gold-soft underline">
          {t.admin}
        </Link>
      </div>
    </footer>
  );
}
