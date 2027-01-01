import Link from "next/link";
import { DailyQRPass } from "@/components/DailyQRPass";

export default function PassPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#0a0a0c] px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/ar"
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10"
          >
            ← العودة للدليل
          </Link>
          <span className="text-sm font-extrabold">
            سوريا <span className="text-rose-500">باس</span>
          </span>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold">بطاقة الدخول اليومية (QR)</h1>
          <p className="mt-2 text-sm text-zinc-400">
            هذه البطاقة تتجدد كل 24 ساعة وتسمح بدخول واحد يومياً لأي نادٍ شريك.
          </p>
        </div>

        <DailyQRPass userId="user-101" userName="ناديا (حساب تجريبي)" />
      </div>
    </main>
  );
}
