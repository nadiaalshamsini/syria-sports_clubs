'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export function DailyQRPass({ userId = 'user-101', userName = 'متدرب تجريبي' }: { userId?: string; userName?: string }) {
  const today = new Date().toISOString().split('T')[0]; // تاريخ اليوم YYYY-MM-DD
  const qrValue = `SYRIAPASS:${userId}:${today}`;

  const [checkedInToday, setCheckedInToday] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const handleSimulateScan = () => {
    if (!checkedInToday) {
      setCheckedInToday(true);
      setStatusMessage({
        type: 'ok',
        text: `✅ مسموح الدخول — تم تسجيل دخول (${userName}) لليوم ${today}`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: '❌ مرفوض — تم استخدام الدخول اليومي مسبقاً (انتظر 24 ساعة)',
      });
    }
  };

  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-white/10 bg-zinc-900 p-6 text-center text-white shadow-2xl">
      <span className="inline-block rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-400">
        بطاقة الدخول اليومية (صالحة لـ 24 ساعة)
      </span>

      <h3 className="mt-3 text-lg font-extrabold">{userName}</h3>
      <p className="text-xs text-zinc-400">التاريخ: {today}</p>

      <div className="mx-auto my-5 w-fit rounded-2xl bg-white p-4">
        <QRCodeSVG value={qrValue} size={170} />
      </div>

      <button
        onClick={handleSimulateScan}
        className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-500"
      >
        محاكاة مسح الكود على باب النادي
      </button>

      {statusMessage && (
        <div
          className={`mt-4 rounded-xl border p-3 text-xs font-bold ${
            statusMessage.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}
    </div>
  );
}
