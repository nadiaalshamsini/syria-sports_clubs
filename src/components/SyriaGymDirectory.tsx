'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AREA_LABELS,
  DAY_LABELS,
  INITIAL_CLUBS,
  SPORT_LABELS,
  SYRIA_NEIGHBORHOODS,
  SYRIAN_CITIES,
  type ClubItem,
  type SyrianCity,
} from '@/data/gyms';
import { fetchApprovedClubs } from '@/lib/clubs';
import { adaptDbClubToLegacy } from '@/lib/clubAdapter';

const ADMIN_WHATSAPP = '96383108225'; // استبدله برقم الواتساب الخاص بك

const FAQ_PLAYERS = [
  {
    q: 'كيف يعمل اشتراك النادي الواحد (Syria Pass)؟',
    a: 'باشتراك شهري واحد يمكنك الدخول إلى أي نادٍ شريك في الشبكة داخل حمص أو باقي المدن المفعّلة بدون الحاجة لاشتراك منفصل في كل صالة.',
  },
  {
    q: 'هل يمكنني الاستفسار عن نادٍ محدد فقط؟',
    a: 'نعم، يمكنك تصفح الدليل الكامل والتواصل مباشرة مع أي نادٍ عبر زر واتساب لمعرفة أسعاره الفردية وأوقات دوامه.',
  },
  {
    q: 'أين أجد مواعيد كل نادٍ؟',
    a: 'بمجرد الضغط على زر "التفاصيل والمواعيد" في بطاقة أي نادٍ، ستظهر لك أوقات التدريب الأسبوعية والتجهيزات المتوفرة.',
  },
];

const FAQ_OWNERS = [
  {
    q: 'ما الذي يستفيده النادي من الانضمام؟',
    a: 'وصول مباشر لمئات المتدربين في مدينتك، وظهور احترافي على خريطة النوادي في سوريا مع إمكانية تفعيل اشتراكات الباقة الموحدة.',
  },
  {
    q: 'هل يلزم تغيير أسعار النادي الأصلية؟',
    a: 'لا إطلاقاً، يحتفظ النادي بأسعاره واشتراكاته الخاصة كما هي داخل الدليل، وتكون الباقة الموحدة خياراً إضافياً لجذب مشتركين جدد.',
  },
  {
    q: 'ما خطوات الانضمام للشبكة؟',
    a: 'املأ نموذج "ناديك ما زال مطفأً على الخريطة" بالأسفل، وسيصلك رد مباشر من فريقنا عبر واتساب لتفعيل ناديك.',
  },
];

export function SyriaGymDirectory() {
  const [clubs, setClubs] = useState<ClubItem[]>(INITIAL_CLUBS);
  const [dbError, setDbError] = useState<string | null>(null);
  const [loadingClubs, setLoadingClubs] = useState(true);

  const [selectedCity, setSelectedCity] = useState<SyrianCity>('حمص');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('الكل');
  const [selectedSport, setSelectedSport] = useState<string>('الكل');
  const [onlySolar, setOnlySolar] = useState(false);
  const [onlyAC, setOnlyAC] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedClub, setSelectedClub] = useState<ClubItem | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUser(localStorage.getItem('syriapass_user'));
    }
  }, []);

  // useEffect واحد فقط لجلب النوادي المعتمدة من Supabase مع fallback إلى INITIAL_CLUBS
  useEffect(() => {
    let active = true;

    fetchApprovedClubs()
      .then((rows) => {
        if (!active) return;
        if (rows.length === 0) {
          setDbError(
            'لم يتم العثور على نوادي معتمدة في Supabase؛ يتم عرض البيانات الاحتياطية.'
          );
          return;
        }
        setDbError(null);
        setClubs(rows.map(adaptDbClubToLegacy));
      })
      .catch((err) => {
        if (!active) return;
        setDbError(err?.message || 'فشل الاتصال بقاعدة البيانات');
      })
      .finally(() => {
        if (active) setLoadingClubs(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('syriapass_user');
    setCurrentUser(null);
  };

  const [partnerMode, setPartnerMode] = useState<'owner' | 'suggest'>('owner');
  const [partnerCity, setPartnerCity] = useState<SyrianCity>('حمص');
  const [partnerForm, setPartnerForm] = useState({
    clubName: '',
    neighborhood: '',
    senderName: '',
    phone: '',
  });

  const neighborhoods = SYRIA_NEIGHBORHOODS[selectedCity] || [];

  const clubsInCity = useMemo(
    () => clubs.filter((c) => c.city === selectedCity),
    [clubs, selectedCity]
  );

  const filteredClubs = useMemo(() => {
    return clubsInCity.filter((club) => {
      const areaAr = AREA_LABELS[club.area] || club.area;
      if (selectedNeighborhood !== 'الكل' && areaAr !== selectedNeighborhood) {
        return false;
      }
      if (selectedSport !== 'الكل' && club.sport !== selectedSport) {
        return false;
      }
      if (onlySolar && !club.hasSolar) return false;
      if (onlyAC && !club.hasAC) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hitName =
          club.name.ar.toLowerCase().includes(q) ||
          club.name.en.toLowerCase().includes(q);
        const hitArea = areaAr.toLowerCase().includes(q);
        if (!hitName && !hitArea) return false;
      }
      return true;
    });
  }, [
    clubsInCity,
    selectedNeighborhood,
    selectedSport,
    onlySolar,
    onlyAC,
    searchQuery,
  ]);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roleLabel =
      partnerMode === 'owner' ? 'صاحب نادي (طلب انضمام)' : 'متدرب (اقتراح نادي)';
    const msg = [
      'مرحباً، رسالة جديدة من منصة دليل نوادي سوريا:',
      `• النوع: ${roleLabel}`,
      `• اسم النادي: ${partnerForm.clubName}`,
      `• المحافظة: ${partnerCity}`,
      `• الحي/المنطقة: ${partnerForm.neighborhood}`,
      `• الاسم: ${partnerForm.senderName}`,
      `• رقم واتساب: ${partnerForm.phone}`,
    ].join('\n');

    window.open(
      `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(msg)}`,
      '_blank'
    );
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0a0a0c] text-white selection:bg-rose-500 selection:text-white"
    >
      {/* ==================== STICKY NAVBAR ==================== */}
      <nav className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.9)]" />
            <span className="text-lg font-extrabold tracking-tight text-white">
              دليل <span className="text-rose-500">نوادي سوريا</span>
            </span>
          </div>

          <div className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex">
            <button onClick={() => scrollTo('network')} className="hover:text-white">
              الشبكة
            </button>
            <button onClick={() => scrollTo('clubs')} className="hover:text-white">
              النوادي الشريكة
            </button>
            <button onClick={() => scrollTo('how')} className="hover:text-white">
              طريقة الاشتراك
            </button>
            <button onClick={() => scrollTo('partner')} className="hover:text-white">
              انضمام النوادي
            </button>
            <button onClick={() => scrollTo('faq')} className="hover:text-white">
              أسئلة شائعة
            </button>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <a
                  href="/ar/pass"
                  className="rounded-xl border border-rose-500/30 bg-rose-600/20 px-3.5 py-2 text-xs font-bold text-rose-400 transition hover:bg-rose-600/30 sm:text-sm"
                >
                  بطاقة QR
                </a>
                <span className="hidden text-xs font-medium text-zinc-300 sm:inline">
                  أهلاً، {currentUser}
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 transition hover:bg-white/10"
                >
                  خروج
                </button>
              </>
            ) : (
              <a
                href="/ar/login"
                className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm"
              >
                تسجيل الدخول
              </a>
            )}

            <button
              onClick={() => scrollTo('partner')}
              className="hidden rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-500 sm:inline-block sm:text-sm"
            >
              أضف ناديك
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== HERO SECTION ==================== */}
      <header className="relative overflow-hidden border-b border-white/5">
        <img
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80"
          alt="Gym Hero"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/80 to-[#0a0a0c]/60" />
        <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-bold text-rose-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                انطلاقة حمص • شبكة نوادي سوريا
              </span>

              <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-6xl">
                اشتراك واحد
                <span className="mt-1 block text-rose-500">كل النوادي</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
                تصفح أفضل النوادي الرياضية في <strong className="text-white">حمص</strong>{' '}
                وتعرّف على أسعارها ومواعيدها وتجهيزاتها، أو اشترك بـ{' '}
                <strong className="text-white">باقة سوريا باس</strong> للتمرّن في أكثر من
                نادٍ بالشهر بنفس السعر.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => scrollTo('clubs')}
                  className="rounded-xl bg-rose-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(225,29,72,0.4)] transition hover:bg-rose-500"
                >
                  استكشف النوادي الآن
                </button>
                <button
                  onClick={() => scrollTo('partner')}
                  className="rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
                >
                  اطلب إضافة ناديك
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-white/10 bg-zinc-900/80 p-6 shadow-2xl backdrop-blur-xl">
                <div className="absolute -left-3 -top-3 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white shadow-lg">
                  ميزة جديدة
                </div>
                <p className="text-xs font-bold text-rose-400">باقة Syria Pass الشهرية</p>
                <h3 className="mt-2 text-2xl font-extrabold text-white">
                  تدرّب في أي نادٍ شريك بنفس الاشتراك
                </h3>
                <p className="mt-2 text-sm text-zinc-400">
                  بدلاً من تقييد نفسك بصالة واحدة، افتح أبواب كل النوادي الشريكة في حمص
                  ولاحقاً في باقي المحافظات.
                </p>

                <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300">عدد النوادي المتاحة حالياً</span>
                    <span className="font-bold text-white">{clubs.length} نوادي</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300">التحديث</span>
                    <span className="font-bold text-emerald-400">أسبوعي ومباشر</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300">الدخول والتنسيق</span>
                    <span className="font-bold text-white">عبر واتساب / رمز سريع</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MARQUEE TICKER ==================== */}
      <div className="overflow-hidden border-b border-white/10 bg-zinc-950 py-4">
        <div className="animate-marquee-rtl flex gap-4">
          {[...clubs, ...clubs].map((club, idx) => (
            <div
              key={`${club.id}-${idx}`}
              onClick={() => setSelectedClub(club)}
              className="flex shrink-0 cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-2.5 transition hover:border-rose-500/50"
            >
              <img
                src={club.image}
                alt={club.name.ar}
                className="h-9 w-9 rounded-lg object-cover"
              />
              <div>
                <p className="text-xs font-bold text-white">{club.name.ar}</p>
                <p className="text-[11px] text-zinc-400">
                  {club.city} • {AREA_LABELS[club.area] || club.area}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ==================== NETWORK STATS & CITIES ==================== */}
      <section id="network" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-bold text-rose-500">الشبكة</span>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-5xl">
              شبكة تُضيء <span className="text-rose-500">سوريا</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              بدأنا الإطلاق من مدينة <strong className="text-white">حمص</strong>، وكلما
              انضم نادٍ جديد أو فُتحت محافظة جديدة تظهر مباشرة ضمن الدليل.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                <p className="text-3xl font-extrabold text-white">{clubs.length}</p>
                <p className="mt-1 text-xs text-zinc-400">نادٍ شريك في الشبكة</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                <p className="text-3xl font-extrabold text-rose-500">1</p>
                <p className="mt-1 text-xs text-zinc-400">مدينة مضاءة حالياً (حمص)</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {SYRIAN_CITIES.map((city) => {
                const count = clubs.filter((c) => c.city === city).length;
                return (
                  <button
                    key={city}
                    onClick={() => {
                      setSelectedCity(city);
                      setSelectedNeighborhood('الكل');
                      scrollTo('clubs');
                    }}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                      selectedCity === city
                        ? 'border-rose-500 bg-rose-500/20 text-white'
                        : 'border-white/10 bg-zinc-900 text-zinc-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        count > 0
                          ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                          : 'bg-zinc-600'
                      }`}
                    />
                    {city}
                    <span className="text-[10px] text-zinc-400">
                      {count > 0 ? `${count} نوادي` : 'قريباً'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-black p-8 shadow-2xl">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-600/25 blur-[80px]" />
              <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-3">
                {SYRIA_NEIGHBORHOODS['حمص'].map((hood) => (
                  <div
                    key={hood}
                    onClick={() => {
                      setSelectedCity('حمص');
                      setSelectedNeighborhood(hood);
                      scrollTo('clubs');
                    }}
                    className="cursor-pointer rounded-2xl border border-white/10 bg-black/50 p-4 text-center transition hover:border-rose-500/60"
                  >
                    <span className="mx-auto mb-2 block h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_12px_#f43f5e]" />
                    <p className="text-xs font-bold text-white">{hood}</p>
                    <p className="mt-0.5 text-[10px] text-zinc-400">حمص</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLUBS DIRECTORY & FILTERS ==================== */}
      <section id="clubs" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold text-rose-500">النوادي</span>
            <h2 className="mt-1 text-3xl font-extrabold text-white">النوادي الشريكة</h2>
            <p className="mt-1 text-sm text-zinc-400">
              استكشف الصالات حسب المحافظة، الحي، نوع الرياضة، والتجهيزات
              {loadingClubs ? ' • جاري التحديث...' : ''}
            </p>
          </div>
        </div>

        {dbError && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
            {dbError}
          </div>
        )}

        <div className="mb-8 rounded-2xl border border-white/10 bg-zinc-900/70 p-4 backdrop-blur sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <select
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value as SyrianCity);
                setSelectedNeighborhood('الكل');
              }}
              className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm font-bold text-white focus:border-rose-500 focus:outline-none md:col-span-2"
            >
              {SYRIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c} {SYRIA_NEIGHBORHOODS[c].length === 0 ? '(قريباً)' : ''}
                </option>
              ))}
            </select>

            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm font-medium text-white focus:border-rose-500 focus:outline-none md:col-span-3"
            >
              <option value="الكل">كل الرياضات</option>
              {Object.entries(SPORT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم النادي أو الحي..."
              className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none md:col-span-4"
            />

            <div className="flex gap-2 md:col-span-3">
              <button
                onClick={() => setOnlySolar((v) => !v)}
                className={`flex-1 rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                  onlySolar
                    ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                    : 'border-white/10 bg-black/40 text-zinc-400'
                }`}
              >
                طاقة شمسية
              </button>
              <button
                onClick={() => setOnlyAC((v) => !v)}
                className={`flex-1 rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                  onlyAC
                    ? 'border-sky-500 bg-sky-500/20 text-sky-300'
                    : 'border-white/10 bg-black/40 text-zinc-400'
                }`}
              >
                تكييف
              </button>
            </div>
          </div>

          {neighborhoods.length > 0 && (
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
              {['الكل', ...neighborhoods].map((hood) => (
                <button
                  key={hood}
                  onClick={() => setSelectedNeighborhood(hood)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    selectedNeighborhood === hood
                      ? 'bg-rose-600 text-white'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {hood}
                </button>
              ))}
            </div>
          )}
        </div>

        {clubsInCity.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-rose-500/40 bg-zinc-900/50 p-14 text-center">
            <h3 className="text-2xl font-extrabold text-white">قريباً في {selectedCity}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              نركز حالياً على مدينة حمص، و{selectedCity} ضمن خطة التوسع القادمة. سجّل ناديك
              الآن لتكون من أوائل المنضمين.
            </p>
            <button
              onClick={() => {
                setPartnerCity(selectedCity);
                scrollTo('partner');
              }}
              className="mt-6 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-500"
            >
              أضف ناديك في {selectedCity}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredClubs.map((club) => (
              <article
                key={club.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 transition duration-300 hover:-translate-y-1 hover:border-rose-500/50"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={club.image}
                    alt={club.name.ar}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-black/30" />
                  <span className="absolute right-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                    {AREA_LABELS[club.area] || club.area}
                  </span>
                  {club.featured && (
                    <span className="absolute left-3 top-3 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">
                      مميز
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-md bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-400">
                    {SPORT_LABELS[club.sport] || club.sport}
                  </span>
                  <h3 className="mt-2.5 text-lg font-extrabold text-white">
                    {club.name.ar}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">
                    {club.description.ar}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    {club.hasAC && (
                      <span className="rounded-lg bg-sky-500/10 px-2 py-1 text-sky-300">
                        تكييف
                      </span>
                    )}
                    {club.hasSolar && (
                      <span className="rounded-lg bg-amber-500/10 px-2 py-1 text-amber-300">
                        طاقة شمسية
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="mb-3 border-t border-white/10 pt-3">
                      <span className="text-xs font-extrabold text-white">
                        {club.priceNote.ar}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={`https://wa.me/${club.whatsapp}?text=${encodeURIComponent(
                          `مرحباً، وصلت إليكم عبر دليل نوادي سوريا وأرغب بالاستفسار عن ${club.name.ar}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-bold text-white transition hover:bg-emerald-500"
                      >
                        واتساب
                      </a>
                      <button
                        onClick={() => setSelectedClub(club)}
                        className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-white transition hover:bg-white hover:text-black"
                      >
                        التفاصيل والمواعيد
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ==================== 3 STEPS (01 / 02 / 03) ==================== */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <span className="text-xs font-bold text-rose-500">طريقة الاشتراك</span>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-5xl">
          من التصفح <span className="text-rose-500">إلى أول تمرين</span>
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              num: '01',
              title: 'اختر مدينتك وناديك',
              desc: 'تصفح النوادي المتاحة في حمص وقارن الأسعار، التكييف، والطاقة الشمسية.',
            },
            {
              num: '02',
              title: 'اختر الاشتراك المناسب',
              desc: 'اشترك مباشرة في نادٍ واحد أو فعّل باقة النوادي المتعددة في نفس الشهر.',
            },
            {
              num: '03',
              title: 'ابدأ التمرين فوراً',
              desc: 'تواصل مباشرة عبر واتساب لتأكيد اشتراكك وبدء تمرينك بدون أي تعقيدات.',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-3xl border border-white/10 bg-zinc-900/60 p-7"
            >
              <span className="text-4xl font-extrabold text-zinc-700">{step.num}</span>
              <h3 className="mt-4 text-lg font-extrabold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== PARTNER FORM ==================== */}
      <section id="partner" className="border-y border-white/10 bg-zinc-950/90 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-bold text-rose-500">لنُضئ سوريا معاً</span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">
              ناديك ما زال <span className="text-zinc-500">مطفأً</span> على الخريطة؟
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400">
              لأصحاب النوادي الراغبين في الانضمام إلى الشبكة، ولكل من يريد ناديه المفضل
              ضمنها: يكفي اسم النادي ومكانه، ونتولى نحن التواصل عبر واتساب.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form
              onSubmit={handlePartnerSubmit}
              className="rounded-3xl border border-white/10 bg-zinc-900/90 p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-black/50 p-1">
                <button
                  type="button"
                  onClick={() => setPartnerMode('owner')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    partnerMode === 'owner' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
                  }`}
                >
                  لديّ نادي
                </button>
                <button
                  type="button"
                  onClick={() => setPartnerMode('suggest')}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    partnerMode === 'suggest' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
                  }`}
                >
                  أريد أن يكون ناديي معكم
                </button>
              </div>

              <div className="space-y-4">
                <input
                  required
                  value={partnerForm.clubName}
                  onChange={(e) =>
                    setPartnerForm({ ...partnerForm, clubName: e.target.value })
                  }
                  placeholder="اسم النادي"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={partnerCity}
                    onChange={(e) => setPartnerCity(e.target.value as SyrianCity)}
                    className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-rose-500 focus:outline-none"
                  >
                    {SYRIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={partnerForm.neighborhood}
                    onChange={(e) =>
                      setPartnerForm({ ...partnerForm, neighborhood: e.target.value })
                    }
                    placeholder="المنطقة أو الحي"
                    className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={partnerForm.senderName}
                    onChange={(e) =>
                      setPartnerForm({ ...partnerForm, senderName: e.target.value })
                    }
                    placeholder="اسمك"
                    className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
                  />
                  <input
                    required
                    value={partnerForm.phone}
                    onChange={(e) =>
                      setPartnerForm({ ...partnerForm, phone: e.target.value })
                    }
                    placeholder="رقم واتساب (09xx xxx xxx)"
                    className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-rose-600 py-3.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(225,29,72,0.35)] transition hover:bg-rose-500"
                >
                  إرسال طلب الانضمام عبر WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section id="faq" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 text-lg font-extrabold text-white">أسئلة المتدربين</h3>
            <div className="space-y-3">
              {FAQ_PLAYERS.map((item, i) => {
                const key = `p-${i}`;
                const isOpen = openFaq === key;
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : key)}
                      className="flex w-full items-center justify-between text-right text-sm font-bold text-white"
                    >
                      <span>{item.q}</span>
                      <span className="text-rose-500">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-extrabold text-white">أسئلة أصحاب النوادي</h3>
            <div className="space-y-3">
              {FAQ_OWNERS.map((item, i) => {
                const key = `o-${i}`;
                const isOpen = openFaq === key;
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : key)}
                      className="flex w-full items-center justify-between text-right text-sm font-bold text-white"
                    >
                      <span>{item.q}</span>
                      <span className="text-rose-500">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLUB DETAILS MODAL ==================== */}
      {selectedClub && (
        <div
          onClick={() => setSelectedClub(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-zinc-900 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold text-white">
                  {selectedClub.name.ar}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {selectedClub.city} • {AREA_LABELS[selectedClub.area] || selectedClub.area}
                </p>
              </div>
              <button
                onClick={() => setSelectedClub(null)}
                className="rounded-xl border border-white/15 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:bg-white/10"
              >
                إغلاق
              </button>
            </div>

            <img
              src={selectedClub.image}
              alt={selectedClub.name.ar}
              className="mt-4 aspect-video w-full rounded-2xl object-cover"
            />

            <p className="mt-4 text-sm text-zinc-300">{selectedClub.description.ar}</p>

            {selectedClub.schedule && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-black/40 p-4">
                <h4 className="mb-3 text-xs font-bold text-rose-400">أوقات الدوام</h4>
                <div className="space-y-2 text-xs">
                  {Object.entries(DAY_LABELS).map(([dayKey, label]) => {
                    const value =
                      (selectedClub.schedule as Record<string, string>)?.[dayKey] ||
                      'غير محدد';
                    return (
                      <div
                        key={dayKey}
                        className="flex items-center justify-between border-b border-white/5 pb-1.5 last:border-0 last:pb-0"
                      >
                        <span className="font-semibold text-zinc-300">{label}</span>
                        <span
                          dir="ltr"
                          className={
                            value === 'مغلق'
                              ? 'font-bold text-rose-400'
                              : 'text-zinc-100'
                          }
                        >
                          {value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <a
                href={`https://wa.me/${selectedClub.whatsapp}?text=${encodeURIComponent(
                  `مرحباً، أرغب بالاستفسار عن ${selectedClub.name.ar}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white hover:bg-emerald-500"
              >
                تواصل عبر واتساب
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
