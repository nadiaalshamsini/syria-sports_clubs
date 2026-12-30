import Link from "next/link";
import { areas, messages, sports, labelOf } from "@/lib/catalog";
import type { Club, Locale } from "@/lib/types";

export function whatsappHref(club: Club, locale: Locale) {
  const text =
    locale === "ar"
      ? `مرحباً، أود الاستفسار عن ${club.name.ar}`
      : `Hello, I would like to ask about ${club.name.en}`;
  return `https://wa.me/${club.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function ClubCard({ club, locale }: { club: Club; locale: Locale }) {
  const t = messages[locale];

  return (
    <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="rounded-full bg-pine/10 px-2.5 py-1 text-pine">
          {labelOf(sports, club.sport, locale)}
        </span>
        <span className="text-muted">{labelOf(areas, club.area, locale)}</span>
      </div>
      <h2 className="mt-4 text-xl font-semibold">
        <Link href={`/${locale}/clubs/${club.slug}`}>{club.name[locale]}</Link>
      </h2>
      {club.featured ? (
        <p className="mt-2 text-xs font-medium text-gold">{t.featured}</p>
      ) : null}
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{club.description[locale]}</p>
      <p className="mt-4 text-sm font-medium">{club.priceNote[locale]}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/${locale}/clubs/${club.slug}`}
          className="rounded-full bg-pine px-3 py-1.5 text-sm text-sand"
        >
          {t.details}
        </Link>
        {club.whatsapp ? (
          <a
            href={whatsappHref(club, locale)}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-line px-3 py-1.5 text-sm"
          >
            {t.whatsapp}
          </a>
        ) : null}
        {club.phone ? (
          <a href={`tel:${club.phone}`} className="rounded-full border border-line px-3 py-1.5 text-sm">
            {t.call}
          </a>
        ) : null}
      </div>
    </article>
  );
}
