"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { areas, messages, sports } from "@/lib/catalog";
import type { Club, Locale } from "@/lib/types";
import { ClubCard } from "./ClubCard";

type Filters = {
  q: string;
  sport: string;
  area: string;
};

export function ClubExplorer({
  clubs,
  locale,
  initial,
}: {
  clubs: Club[];
  locale: Locale;
  initial: Filters;
}) {
  const t = messages[locale];
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [sport, setSport] = useState(initial.sport);
  const [area, setArea] = useState(initial.area);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return clubs.filter((club) => {
      const haystack = [
        club.name.ar,
        club.name.en,
        club.address.ar,
        club.address.en,
        club.description.ar,
        club.description.en,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!query || haystack.includes(query)) &&
        (!sport || club.sport === sport) &&
        (!area || club.area === area)
      );
    });
  }, [area, clubs, q, sport]);

  function sync(next: Filters) {
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.sport) params.set("sport", next.sport);
    if (next.area) params.set("area", next.area);
    const query = params.toString();
    router.replace(query ? `/${locale}?${query}` : `/${locale}`, { scroll: false });
  }

  function update(next: Partial<Filters>) {
    const merged = { q, sport, area, ...next };
    setQ(merged.q);
    setSport(merged.sport);
    setArea(merged.area);
    sync(merged);
  }

  return (
    <div>
      <section className="overflow-hidden rounded-[2rem] bg-pine px-5 py-10 text-sand sm:px-8">
        <p className="text-sm text-gold-soft">{t.tagline}</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">{t.hero}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-sand/80">{t.subtitle}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="sr-only">{t.search}</span>
            <input
              value={q}
              onChange={(event) => update({ q: event.target.value })}
              placeholder={t.search}
              className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sand placeholder:text-sand/60"
            />
          </label>
          <select
            value={area}
            onChange={(event) => update({ area: event.target.value })}
            className="rounded-2xl border border-white/10 bg-pine-deep px-4 py-3"
          >
            <option value="">{t.allAreas}</option>
            {areas.map((item) => (
              <option key={item.id} value={item.id}>
                {item[locale]}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => update({ sport: "" })}
            className={`rounded-full px-3 py-1.5 text-sm ${sport === "" ? "bg-gold text-pine-deep" : "bg-white/10"}`}
          >
            {t.allSports}
          </button>
          {sports.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ sport: item.id })}
              className={`rounded-full px-3 py-1.5 text-sm ${sport === item.id ? "bg-gold text-pine-deep" : "bg-white/10"}`}
            >
              {item[locale]}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {[t.step1, t.step2, t.step3].map((step, index) => (
          <div key={step} className="rounded-2xl border border-line bg-card px-4 py-4">
            <p className="text-xs text-gold">{String(index + 1).padStart(2, "0")}</p>
            <p className="mt-2 text-sm font-medium">{step}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold">{t.clubs}</h2>
        <p className="text-sm text-muted">
          {filtered.length} {t.results}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-line bg-card px-4 py-8 text-center text-muted">
          {t.noResults}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((club) => (
            <ClubCard key={club.id} club={club} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
