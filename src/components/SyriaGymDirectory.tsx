'use client';

import React, { useMemo, useState } from 'react';
import {
  AREA_LABELS,
  DAY_LABELS,
  INITIAL_CLUBS,
  SPORT_LABELS,
  SYRIA_NEIGHBORHOODS,
  SYRIAN_CITIES,
  type ClubRecord,
  type SyrianCity,
} from '@/data/gyms';

const ADMIN_WHATSAPP = '963944100101';

export function SyriaGymDirectory() {
  const [selectedCity, setSelectedCity] = useState<SyrianCity>('حمص');
  const [selectedArea, setSelectedArea] = useState<string>('الكل');
  const [selectedSport, setSelectedSport] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedClub, setSelectedClub] = useState<
    (ClubRecord & { city: SyrianCity }) | null
  >(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormCity, setAddFormCity] = useState<SyrianCity>('حمص');

  const [formData, setFormData] = useState({
    name: '',
    area: '',
    sport: 'fitness',
    phone: '',
  });

  const cityAreas = SYRIA_NEIGHBORHOODS[selectedCity] || [];

  const clubsInCity = useMemo(
    () => INITIAL_CLUBS.filter((c) => c.city === selectedCity),
    [selectedCity]
  );

  const availableSports = useMemo(() => {
    const sports = Array.from(new Set(clubsInCity.map((c) => c.sport)));
    return sports;
  }, [clubsInCity]);

  const filteredClubs = useMemo(() => {
    return clubsInCity.filter((club) => {
      if (selectedArea !== 'الكل' && club.area !== selectedArea) return false;
      if (selectedSport !== 'الكل' && club.sport !== selectedSport) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchName =
          club.name.ar.toLowerCase().includes(q) ||
          club.name.en.toLowerCase().includes(q);
        const matchArea = (AREA_LABELS[club.area] || club.area)
          .toLowerCase()
          .includes(q);
        if (!matchName && !matchArea) return false;
      }
      return true;
    });
  }, [clubsInCity, selectedArea, selectedSport, searchQuery]);

  const handleCityChange = (city: SyrianCity) => {
    setSelectedCity(city);
    setSelectedArea('الكل');
    setSelectedSport('الكل');
  };

  const openAddModalForCity = (city: SyrianCity) => {
    setAddFormCity(city);
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      `مرحباً، أود إضافة نادي جديد في دليل نوادي سوريا:`,
      `• الاسم: ${formData.name}`,
      `• المحافظة: ${addFormCity}`,
      `• المنطقة/الحي: ${formData.area}`,
      `• الرياضة: ${SPORT_LABELS[formData.sport] || formData.sport}`,
      `• رقم التواصل: ${formData.phone}`,
    ].join('\n');

    window.open(
      `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
    setIsAddModalOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-lg text-white shadow-sm">
              💪
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  دليل نوادي سوريا
                </span>
                <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 sm:inline-block">
                  انطلاقة حمص 🚀
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                البيانات مأخوذة مباشرة من ملف clubs.json
              </p>
            </div>
          </div>

          <button
            onClick={() => openAddModalForCity(selectedCity)}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            + أضف ناديك
          </button>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 md:pb-24 md:pt-14">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
              متاح الآن في مدينة حمص • انطلاقة حمص 🚀
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">
              الدليل الشامل للنوادي الرياضية في{' '}
              <span className="text-emerald-400">سوريا</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              الدليل الشامل والمُحدّث للصالات والنوادي الرياضية في سوريا - متاح حالياً لمدينة حمص وقريباً في باقي المحافظات.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {/* Filters */}
        <section className="relative z-20 -mt-12 rounded-3xl bg-white p-4 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200/80 sm:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <label className="mb-1.5 block text-xs font-bold text-slate-500">
                المحافظة
              </label>
              <select
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value as SyrianCity)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                {SYRIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city} {SYRIA_NEIGHBORHOODS[city].length === 0 ? '(قريباً)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-9">
              <label className="mb-1.5 block text-xs font-bold text-slate-500">
                بحث باسم النادي أو الحي
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="مثال: الغوطة، الإنشاءات، الوعر، سباحة..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {cityAreas.length > 0 && (
            <div className="mt-5">
              <span className="mb-2 block text-xs font-bold text-slate-500">
                الأحياء في {selectedCity}
              </span>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setSelectedArea('الكل')}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                    selectedArea === 'الكل'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  الكل
                </button>
                {cityAreas.map((area) => (
                  <button
                    key={area}
                    onClick={() => setSelectedArea(area)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                      selectedArea === area
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {AREA_LABELS[area] || area}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableSports.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
              <button
                onClick={() => setSelectedSport('الكل')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  selectedSport === 'الكل'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                كل الرياضات
              </button>
              {availableSports.map((sport) => (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    selectedSport === sport
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {SPORT_LABELS[sport] || sport}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Empty state for upcoming cities */}
        {clubsInCity.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-dashed border-emerald-300 bg-white px-6 py-16 text-center shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900">
              قريباً في {selectedCity}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              نركز حالياً على مدينة حمص، و{selectedCity} ضمن خطة التوسع القادمة.
            </p>
            <button
              onClick={() => openAddModalForCity(selectedCity)}
              className="mt-6 rounded-2xl bg-emerald-700 px-7 py-3.5 text-sm font-bold text-white shadow hover:bg-emerald-800"
            >
              أضف ناديك في {selectedCity} لتكون أول المنضمين
            </button>
          </section>
        ) : (
          <section className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredClubs.map((club) => (
              <article
                key={club.id}
                className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      {SPORT_LABELS[club.sport] || club.sport}
                    </span>
                    {club.featured && (
                      <span className="mr-1.5 inline-block rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-800">
                        مميز ★
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {AREA_LABELS[club.area] || club.area}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                  {club.name.ar}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {club.description.ar}
                </p>

                <p className="mt-3 text-xs font-semibold text-slate-600">
                  📍 {club.address.ar}
                </p>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-extrabold text-emerald-700">
                      {club.priceNote.ar}
                    </span>
                    <div className="flex gap-2">
                      <a
                        href={`https://wa.me/${club.whatsapp}?text=${encodeURIComponent(
                          `مرحباً، وصلت إليكم عبر دليل نوادي سوريا وأرغب بالاستفسار عن ${club.name.ar}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        واتساب
                      </a>
                      <button
                        onClick={() => setSelectedClub(club)}
                        className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-900 hover:text-white"
                      >
                        التفاصيل
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {/* Club Details Modal */}
      {selectedClub && (
        <div
          onClick={() => setSelectedClub(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selectedClub.name.ar}
                </h3>
                <p className="text-xs text-slate-500">
                  📍 {selectedClub.address.ar}
                </p>
              </div>
              <button
                onClick={() => setSelectedClub(null)}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-700">
              {selectedClub.description.ar}
            </p>

            <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-4 text-xs">
              <p className="mb-2 font-extrabold text-slate-800">
                أوقات التدريب:
              </p>
              {selectedClub.schedule.map((slot, i) => (
                <div key={i} className="flex justify-between text-slate-600">
                  <span className="font-bold">
                    {DAY_LABELS[slot.day] || slot.day}: {slot.activity.ar}
                  </span>
                  <span>
                    {slot.start} - {slot.end}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex gap-2">
              <a
                href={`https://wa.me/${selectedClub.whatsapp}?text=${encodeURIComponent(
                  `مرحباً، أرغب بالاستفسار عن ${selectedClub.name.ar}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-2xl bg-emerald-600 py-3 text-center text-sm font-bold text-white"
              >
                تواصل عبر WhatsApp
              </a>
              <a
                href={`tel:${selectedClub.phone}`}
                className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-800"
              >
                اتصال
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Add Club Modal */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">أضف ناديك إلى الدليل</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3">
              <select
                value={addFormCity}
                onChange={(e) => setAddFormCity(e.target.value as SyrianCity)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-bold"
              >
                {SYRIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="اسم النادي"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="الحي / المنطقة"
                value={formData.area}
                onChange={(e) =>
                  setFormData({ ...formData, area: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
              <select
                value={formData.sport}
                onChange={(e) =>
                  setFormData({ ...formData, sport: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                {Object.entries(SPORT_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="رقم التواصل (واتساب)"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-emerald-700 py-3 text-sm font-bold text-white"
              >
                إرسال الطلب عبر WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
