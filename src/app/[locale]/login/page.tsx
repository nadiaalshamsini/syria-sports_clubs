'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function MemberLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // مؤقتاً للعرض: حفظ الاسم والانتقال مباشرة إلى بطاقة الـ QR
    if (typeof window !== 'undefined') {
      localStorage.setItem('syriapass_user', name || phone || 'متدرب');
    }
    router.push('/ar/');
  };

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#0a0a0c] px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900 p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-extrabold">
            {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب متدرب'}
          </h1>
          <Link href="/ar" className="text-xs text-zinc-400 hover:text-white">
            العودة للرئيسية
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-black/50 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'login' ? 'bg-rose-600 text-white' : 'text-zinc-400'
            }`}
          >
            تسجيل دخول
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'signup' ? 'bg-rose-600 text-white' : 'text-zinc-400'
            }`}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="الاسم الكامل"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          )}

          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="رقم الهاتف أو البريد الإلكتروني"
            className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-rose-500 focus:outline-none"
          />

          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-rose-500 focus:outline-none"
          />

          <button
            type="submit"
            className="w-full rounded-xl bg-rose-600 py-3.5 text-sm font-bold text-white transition hover:bg-rose-500"
          >
            {mode === 'login' ? 'دخول وعرض بطاقة QR' : 'إنشاء الحساب'}
          </button>
        </form>
      </div>
    </main>
  );
}
