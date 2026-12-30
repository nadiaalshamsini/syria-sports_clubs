'use client';

import React, { useMemo, useState } from 'react';
import {
  AREA_LABELS,
  DAY_LABELS,
  INITIAL_CLUBS,
  SPORT_LABELS,
  SPORTS_CATEGORIES,
  SYRIA_NEIGHBORHOODS,
  SYRIAN_CITIES,
  type ClubItem,
  type GenderPolicy,
  type SyrianCity,
} from '@/data/gyms';

type ActiveTab = 'home' | 'explore' | 'categories' | 'partner';

const ADMIN_WHATSAPP = '963983108225'; // استبدله برقم واتساب الإدارة

const GENDER_BADGE_STYLES: Record<GenderPolicy, string> = {
  سيدات: 'bg-pink-500/95 text-white',
  رجال: 'bg-blue-600/95 text-white',
  'أوقات منفصلة': 'bg-purple-600/95 text-white',
};

export function SyriaGymDirectory() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // فلاتر الاستكشاف
  const [selectedCity, setSelectedCity] = useState<SyrianCity>('حمص');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('الكل');
  const [selectedSport, setSelectedSport] = useState<string>('الكل');
  const [selectedGender, setSelectedGender] = useState<'الكل' | GenderPolicy>('الكل');
  const [onlySolar, setOnlySolar] = useState(false);
  const [onlyAC, setOnlyAC] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // نافذة التفاصيل
  const [selectedClub, setSelectedClub] = useState<ClubItem | null>(null);

  // نموذج "أضف ناديك"
  const [partnerCity, setPartnerCity] = useState<SyrianCity>('حمص');
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    neighborhood: '',
    sport: 'fitness',
    gender: 'رجال' as GenderPolicy,
    phone: '',
    price: '',
    hasAC: false,
    hasSolar: false,
    notes: '',
  });

  const neighborhoods = SYRIA_NEIGHBORHOODS[selectedCity] || [];

  const clubsInCity = useMemo(
    () => INITIAL_CLUBS.filter((club) => club.city === selectedCity),
    [selectedCity]
  );

  const featuredClubs = useMemo(
    () => INITIAL_CLUBS.filter((club) => club.featured).slice(0, 3),
    []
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
      if (selectedGender !== 'الكل' && club.gender !== selectedGender) {
        return false;
      }
      if (onlySolar && !club.hasSolar) return false;
      if (onlyAC && !club.hasAC) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesName =
          club.name.ar.toLowerCase().includes(q) ||
          club.name.en.toLowerCase().includes(q);
        const matchesArea = areaAr.toLowerCase().includes(q);
        const matchesSport = (SPORT_LABELS[club.sport] || club.sport)
          .toLowerCase()
          .includes(q);
        if (!matchesName && !matchesArea && !matchesSport) return false;
      }
      return true;
    });
  }, [
    clubsInCity,
    selectedNeighborhood,
    selectedSport,
    selectedGender,
    onlySolar,
    onlyAC,
    searchQuery,
  ]);

  const handleCityChange = (city: SyrianCity) => {
    setSelectedCity(city);
    setSelectedNeighborhood('الكل');
  };

  const openPartnerForCity = (city: SyrianCity) => {
    setPartnerCity(city);
    setActiveTab('partner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategorySelect = (sportId: string, genderFilter?: GenderPolicy) => {
    setSelectedSport(sportId);
    setSelectedGender(genderFilter ?? 'الكل');
    setSelectedCity('حمص');
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomeSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      'مرحباً، أرغب بإضافة نادي رياضي جديد في دليل نوادي سوريا:',
      `• اسم النادي: ${partnerForm.name}`,
      `• المحافظة: ${partnerCity}`,
      `• الحي / المنطقة: ${partnerForm.neighborhood}`,
      `• القسم الرياضي: ${SPORT_LABELS[partnerForm.sport] || partnerForm.sport}`,
      `• الفئة: ${partnerForm.gender}`,
      `• السعر التقريبي: ${partnerForm.price || 'غير محدد'}`,
      `• تكييف (AC): ${partnerForm.hasAC ? 'نعم' : 'لا'}`,
      `• طاقة شمسية / كهرباء: ${partnerForm.hasSolar ? 'نعم' : 'لا'}`,
      `• رقم التواصل: ${partnerForm.phone}`,
      partnerForm.notes ? `• ملاحظات إضافية: ${partnerForm.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  const resetFilters = () => {
    setSelectedNeighborhood('الكل');
    setSelectedSport('الكل');
    setSelectedGender('الكل');
    setOnlySolar(false);
    setOnlyAC(false);
    setSearchQuery('');
  };

  const renderClubCard = (club: ClubItem) => {
    const areaAr = AREA_LABELS[club.area] || club.area;
    return (
      <article
        key={club.id}
        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
      >
        {/* 16:9 Image with Overlay Badges */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <img
            src={club.image}
            alt={club.name.ar}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-slate-900/20" />

          {/* Neighborhood Badge (Top Right) */}
          <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm backdrop-blur-sm">
            📍 {areaAr}
          </span>

          {/* Gender Badge (Top Left) */}
          <span
            className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-xs font-medium shadow-sm ${GENDER_BADGE_STYLES[club.gender]}`}
          >
            {club.gender}
          </span>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                {SPORT_LABELS[club.sport] || club.sport}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {club.name.ar}
              </h3>
            </div>
          </div>

          <p className="mt-2 line-clamp-2 text-sm text-slate-600">
            {club.description.ar}
          </p>

          {/* Price Pill */}
          <div className="mt-4">
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
              {club.priceNote.ar}
            </span>
          </div>

          {/* Amenity Icons */}
          <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                club.hasAC ? 'bg-sky-50 text-sky-700' : 'bg-slate-50 text-slate-400'
              }`}
            >
              ❄️ {club.hasAC ? 'تكييف' : 'بدون تكييف'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                club.hasSolar
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-50 text-slate-400'
              }`}
            >
              ☀️ {club.hasSolar ? 'طاقة شمسية' : 'كهرباء نظامية'}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-auto grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
            <a
              href={`https://wa.me/${club.whatsapp}?text=${encodeURIComponent(
                `مرحباً، وصلت إليكم عبر دليل نوادي سوريا وأرغب بالاستفسار عن الاشتراك في ${club.name.ar}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center rounded-xl bg-emerald-500 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
            >
              واتساب
            </a>
            <button
              onClick={() => setSelectedClub(club)}
              className="flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
            >
              التفاصيل والمواعيد
            </button>
          </div>
        </div>
      </article>
    );
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'explore', label: 'استكشف النوادي' },
    { id: 'categories', label: 'الأقسام الرياضية' },
    { id: 'partner', label: 'أضف ناديك' },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Glassmorphic Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand */}
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 text-right"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg text-emerald-400 shadow-sm">
                ⚡
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-slate-900 sm:text-lg">
                    دليل نوادي سوريا
                  </span>
                  <span className="hidden rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 sm:inline-block">
                    انطلاقة حمص 🚀
                  </span>
                </div>
              </div>
            </button>

            {/* Desktop Navigation Tabs */}
            <div className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    activeTab === item.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Quick CTA */}
            <button
              onClick={() => openPartnerForCity(selectedCity)}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600 sm:text-sm"
            >
              + سجّل ناديك
            </button>
          </div>

          {/* Mobile Tabs Bar */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3 md:hidden">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
                  activeTab === item.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ==================== TAB 1: HOME ==================== */}
      {activeTab === 'home' && (
        <main>
          {/* Modern Hero Section */}
          <section className="relative overflow-hidden bg-slate-900 text-white">
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80"
              alt="Sports Club Background"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/75 to-slate-900/60" />

            <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
              <div className="mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-medium text-emerald-300">
                  انطلاقة حمص 🚀 • قريباً في باقي المحافظات
                </span>

                <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-5xl">
                  منصّتك الأولى لاكتشاف{' '}
                  <span className="text-emerald-400">النوادي الرياضية</span> في سوريا
                </h1>

                <p className="mt-4 text-base text-slate-300 sm:text-lg">
                  قارن الأسعار، التكييف، الطاقة الشمسية، وأوقات التدريب للنوادي الرياضية في مدينتك، وتواصل معهم مباشرة عبر واتساب.
                </p>

                {/* Live Search Bar */}
                <form
                  onSubmit={handleHomeSearchSubmit}
                  className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم النادي، الحي (الوعر، الإنشاءات...) أو الرياضة..."
                    className="flex-1 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
                  >
                    استكشف النوادي
                  </button>
                </form>

                {/* Quick Stats Bar */}
                <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-xl font-bold text-emerald-400">+30 نادٍ</p>
                    <p className="mt-1 text-xs text-slate-200">في مدينة حمص وقيد التوسع</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-xl font-bold text-white">تحديث أسبوعي</p>
                    <p className="mt-1 text-xs text-slate-200">للأسعار وأوقات التدريب</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-xl font-bold text-emerald-400">مباشر ومجاني</p>
                    <p className="mt-1 text-xs text-slate-200">تواصل فوري عبر واتساب</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Gyms Section */}
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  النوادي المميزة في حمص
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  مختارات من أبرز الصالات والأكاديميات الرياضية المعتمدة
                </p>
              </div>
              <button
                onClick={() => setActiveTab('explore')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
              >
                عرض جميع النوادي ←
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredClubs.map(renderClubCard)}
            </div>
          </section>

          {/* 3-Step Visual Guide */}
          <section className="border-t border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="mx-auto mb-12 max-w-2xl text-center">
                <h2 className="text-2xl font-bold text-slate-900">كيف يعمل الدليل؟</h2>
                <p className="mt-2 text-sm text-slate-600">
                  ثلاث خطوات بسيطة للوصول إلى النادي الأنسب لهدفك وميزانيتك
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    step: '01',
                    title: 'اختر المحافظة والحي',
                    desc: 'حدد منطقتك واستخدم فلاتر الرياضة، الفئة، التكييف والطاقة الشمسية.',
                  },
                  {
                    step: '02',
                    title: 'قارن التفاصيل والأسعار',
                    desc: 'اطلع على أوقات التدريب، الأسعار الشهرية، وتجهيزات كل نادي بوضوح.',
                  },
                  {
                    step: '03',
                    title: 'تواصل مباشرة عبر واتساب',
                    desc: 'احجز تجربتك الأولى أو استفسر عن العروض بدون أي عمولات أو وسطاء.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:shadow-md"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-emerald-400">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ==================== TAB 2: EXPLORE ==================== */}
      {activeTab === 'explore' && (
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              استكشف النوادي الرياضية
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              استخدم الفلاتر للوصول إلى النادي المناسب لك في {selectedCity}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar Filters */}
            <aside className="lg:col-span-3">
              <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">تصفية النتائج</h2>
                  <button
                    onClick={resetFilters}
                    className="text-xs font-medium text-emerald-600 hover:underline"
                  >
                    إعادة ضبط
                  </button>
                </div>

                {/* Governorate */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    المحافظة
                  </label>
                  <select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value as SyrianCity)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    {SYRIAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city} {SYRIA_NEIGHBORHOODS[city].length === 0 ? '(قريباً)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    بحث سريع
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="اسم النادي أو الحي..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Neighborhood */}
                {neighborhoods.length > 0 && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      الحي
                    </label>
                    <select
                      value={selectedNeighborhood}
                      onChange={(e) => setSelectedNeighborhood(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="الكل">كل الأحياء</option>
                      {neighborhoods.map((hood) => (
                        <option key={hood} value={hood}>
                          {hood}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Sport Type */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    نوع الرياضة
                  </label>
                  <select
                    value={selectedSport}
                    onChange={(e) => setSelectedSport(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="الكل">كل الرياضات</option>
                    {Object.entries(SPORT_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-700">
                    الفئة
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['الكل', 'رجال', 'سيدات', 'أوقات منفصلة'] as const).map((g) => (
                      <button
                        key={g}
                        onClick={() => setSelectedGender(g)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          selectedGender === g
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Utility Toggles */}
                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
                    <span className="font-medium">☀️ طاقة شمسية / كهرباء</span>
                    <input
                      type="checkbox"
                      checked={onlySolar}
                      onChange={(e) => setOnlySolar(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
                    <span className="font-medium">❄️ تكييف</span>
                    <input
                      type="checkbox"
                      checked={onlyAC}
                      onChange={(e) => setOnlyAC(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>
                </div>
              </div>
            </aside>

            {/* Results Grid */}
            <section className="lg:col-span-9">
              {clubsInCity.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-300 bg-white p-12 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                    🚀
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    قريباً في {selectedCity}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    نركز حالياً على تغطية مدينة حمص كمرحلة انطلاق أولى، و{selectedCity} ضمن خطة التوسع القادمة. هل تمتلك نادياً هناك؟
                  </p>
                  <button
                    onClick={() => openPartnerForCity(selectedCity)}
                    className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
                  >
                    سجّل ناديك في {selectedCity}
                  </button>
                </div>
              ) : filteredClubs.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900">
                    لا توجد نوادي مطابقة للفلاتر المختارة
                  </h3>
                  <button
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    عرض جميع نوادي {selectedCity}
                  </button>
                </div>
              ) : (
                <>
                  <p className="mb-4 text-sm font-medium text-slate-600">
                    عرض <span className="font-bold text-slate-900">{filteredClubs.length}</span> نادي في {selectedCity}
                  </p>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {filteredClubs.map(renderClubCard)}
                  </div>
                </>
              )}
            </section>
          </div>
        </main>
      )}

      {/* ==================== TAB 3: CATEGORIES ==================== */}
      {activeTab === 'categories' && (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              الأقسام الرياضية
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              اختر رياضتك المفضلة ليتم نقلك مباشرة إلى النوادي المتخصصة بها في حمص
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SPORTS_CATEGORIES.map((cat) => (
              <button
                key={cat.title}
                onClick={() => handleCategorySelect(cat.id, cat.genderFilter)}
                className="group relative aspect-video overflow-hidden rounded-2xl border border-slate-200 text-right shadow-sm transition hover:shadow-md"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent" />
                <div className="absolute bottom-0 right-0 left-0 p-6">
                  <h3 className="text-xl font-bold text-white">{cat.title}</h3>
                  <p className="mt-1 text-xs text-slate-200">{cat.subtitle}</p>
                  <span className="mt-3 inline-block rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
                    تصفح النوادي ←
                  </span>
                </div>
              </button>
            ))}
          </div>
        </main>
      )}

      {/* ==================== TAB 4: PARTNER WITH US ==================== */}
      {activeTab === 'partner' && (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Benefits Column */}
            <div className="lg:col-span-5">
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                مجاني بالكامل لأصحاب النوادي
              </span>
              <h1 className="mt-4 text-3xl font-bold text-slate-900">
                أضف ناديك إلى دليل نوادي سوريا
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                ساعد الآلاف من الباحثين عن الرياضة في حمص وباقي المحافظات على الوصول إلى ناديك بسهولة وبدون أي عمولات.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    title: 'وصول مباشر للعملاء',
                    desc: 'يتواصل معك المشترك مباشرة عبر رقم الواتساب الخاص بناديك.',
                  },
                  {
                    title: 'عرض احترافي للخدمات',
                    desc: 'أبرز ميزات ناديك من تكييف، طاقة شمسية، أوقات تدريب، وأسعار.',
                  },
                  {
                    title: 'تغطية مستقبلية لكل سوريا',
                    desc: 'سجّل الآن من أي محافظة لتكون ضمن الدفعة الأولى عند الإطلاق.',
                  },
                ].map((b) => (
                  <div
                    key={b.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-sm font-bold text-slate-900">✓ {b.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Submission Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handlePartnerSubmit}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <h2 className="text-xl font-bold text-slate-900">
                  بيانات النادي الرياضي
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      المحافظة *
                    </label>
                    <select
                      value={partnerCity}
                      onChange={(e) => setPartnerCity(e.target.value as SyrianCity)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-emerald-500 focus:outline-none"
                    >
                      {SYRIAN_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      الحي / المنطقة *
                    </label>
                    <input
                      required
                      value={partnerForm.neighborhood}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, neighborhood: e.target.value })
                      }
                      placeholder="مثال: الإنشاءات، المزة..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    اسم النادي *
                  </label>
                  <input
                    required
                    value={partnerForm.name}
                    onChange={(e) =>
                      setPartnerForm({ ...partnerForm, name: e.target.value })
                    }
                    placeholder="أدخل الاسم الرسمي للنادي"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      القسم الرياضي
                    </label>
                    <select
                      value={partnerForm.sport}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, sport: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    >
                      {Object.entries(SPORT_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      الفئة
                    </label>
                    <select
                      value={partnerForm.gender}
                      onChange={(e) =>
                        setPartnerForm({
                          ...partnerForm,
                          gender: e.target.value as GenderPolicy,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="رجال">رجال</option>
                      <option value="سيدات">سيدات</option>
                      <option value="أوقات منفصلة">أوقات منفصلة</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      رقم التواصل (واتساب) *
                    </label>
                    <input
                      required
                      value={partnerForm.phone}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, phone: e.target.value })
                      }
                      placeholder="09xxxxxxxx"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      السعر الشهري التقريبي
                    </label>
                    <input
                      value={partnerForm.price}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, price: e.target.value })
                      }
                      placeholder="مثال: 150,000 ل.س"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-1 text-sm font-medium text-slate-700">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={partnerForm.hasAC}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, hasAC: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />
                    يوجد تكييف (AC)
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={partnerForm.hasSolar}
                      onChange={(e) =>
                        setPartnerForm({ ...partnerForm, hasSolar: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />
                    يوجد طاقة شمسية / كهرباء
                  </label>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    ملاحظات أو أوقات الدوام
                  </label>
                  <textarea
                    rows={3}
                    value={partnerForm.notes}
                    onChange={(e) =>
                      setPartnerForm({ ...partnerForm, notes: e.target.value })
                    }
                    placeholder="اكتب أي تفاصيل إضافية عن النادي أو العروض..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-500 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
                >
                  إرسال بيانات النادي عبر WhatsApp
                </button>
              </form>
            </div>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-center">
        <p className="text-sm font-bold text-slate-900">
          دليل نوادي سوريا | انطلاقة حمص 🚀
        </p>
        <p className="mt-1 text-xs text-slate-500">
          © {new Date().getFullYear()} — جميع الحقوق محفوظة
        </p>
      </footer>

      {/* Rich Details Modal */}
      {selectedClub && (
        <div
          onClick={() => setSelectedClub(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="relative aspect-video w-full">
              <img
                src={selectedClub.image}
                alt={selectedClub.name.ar}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => setSelectedClub(null)}
                className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-sm font-bold text-slate-900 shadow"
              >
                ✕
              </button>
              <span
                className={`absolute right-4 top-4 rounded-lg px-3 py-1 text-xs font-medium shadow ${GENDER_BADGE_STYLES[selectedClub.gender]}`}
              >
                {selectedClub.gender}
              </span>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedClub.name.ar}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    📍 {selectedClub.address.ar}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                  {selectedClub.priceNote.ar}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {selectedClub.description.ar}
              </p>

              {/* Schedule */}
              {selectedClub.schedule.length > 0 && (
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="mb-3 text-xs font-bold text-slate-900">
                    أوقات التدريب والدوام
                  </h4>
                  <div className="space-y-2 text-xs">
                    {selectedClub.schedule.map((slot, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-slate-700"
                      >
                        <span className="font-medium">
                          {DAY_LABELS[slot.day] || slot.day}: {slot.activity.ar}
                        </span>
                        <span className="font-bold text-slate-900">
                          {slot.start} – {slot.end}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <a
                  href={`https://wa.me/${selectedClub.whatsapp}?text=${encodeURIComponent(
                    `مرحباً، أرغب بالاستفسار عن الاشتراك في ${selectedClub.name.ar}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-xl bg-emerald-500 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-600"
                >
                  تواصل عبر WhatsApp
                </a>
                <a
                  href={`tel:${selectedClub.phone}`}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
                >
                  اتصال
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
