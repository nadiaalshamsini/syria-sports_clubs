"use client";

import { useActionState, useState } from "react";
import { saveClub } from "@/lib/actions";
import { areas, days, sports } from "@/lib/catalog";
import type { Club, DayKey } from "@/lib/types";

type SlotDraft = {
  day: DayKey;
  start: string;
  end: string;
  activityAr: string;
  activityEn: string;
};

function toDraft(club?: Club): SlotDraft[] {
  if (!club) return [];
  return club.schedule.map((slot) => ({
    day: slot.day,
    start: slot.start,
    end: slot.end,
    activityAr: slot.activity.ar,
    activityEn: slot.activity.en,
  }));
}

export function ClubForm({ club }: { club?: Club }) {
  const [state, action, pending] = useActionState(saveClub, { error: "" });
  const [slots, setSlots] = useState<SlotDraft[]>(toDraft(club));

  function updateSlot(index: number, patch: Partial<SlotDraft>) {
    setSlots((current) => current.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)));
  }

  return (
    <form action={action} className="space-y-5">
      {club ? <input type="hidden" name="id" value={club.id} /> : null}
      <input type="hidden" name="schedule" value={JSON.stringify(slots)} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="الاسم بالعربي" name="nameAr" defaultValue={club?.name.ar} />
        <Field label="الاسم بالإنجليزي" name="nameEn" defaultValue={club?.name.en} />
        <label className="block text-sm">
          المنطقة
          <select
            name="area"
            defaultValue={club?.area ?? "ghouta"}
            className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2"
          >
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.ar}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          اللعبة
          <select
            name="sport"
            defaultValue={club?.sport ?? "football"}
            className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2"
          >
            {sports.map((sport) => (
              <option key={sport.id} value={sport.id}>
                {sport.ar}
              </option>
            ))}
          </select>
        </label>
        <Field label="العنوان بالعربي" name="addressAr" defaultValue={club?.address.ar} />
        <Field label="العنوان بالإنجليزي" name="addressEn" defaultValue={club?.address.en} />
        <Field label="الهاتف" name="phone" defaultValue={club?.phone} />
        <Field label="واتساب بدون +" name="whatsapp" defaultValue={club?.whatsapp} />
        <Field label="السعر بالعربي" name="priceAr" defaultValue={club?.priceNote.ar} />
        <Field label="السعر بالإنجليزي" name="priceEn" defaultValue={club?.priceNote.en} />
      </div>

      <label className="block text-sm">
        الوصف بالعربي
        <textarea
          name="descriptionAr"
          defaultValue={club?.description.ar}
          rows={4}
          className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        الوصف بالإنجليزي
        <textarea
          name="descriptionEn"
          defaultValue={club?.description.en}
          rows={4}
          className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2"
        />
      </label>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={club?.featured} />
          نادي مميز
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" defaultChecked={club?.published ?? true} />
          منشور للزوار
        </label>
      </div>

      <section className="rounded-3xl border border-line bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">المواعيد</h2>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm"
            onClick={() =>
              setSlots((current) => [
                ...current,
                { day: "sat", start: "16:00", end: "17:30", activityAr: "", activityEn: "" },
              ])
            }
          >
            إضافة موعد
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {slots.map((slot, index) => (
            <div key={`${slot.day}-${index}`} className="grid gap-2 rounded-2xl bg-sand p-3 sm:grid-cols-5">
              <select
                value={slot.day}
                onChange={(event) => updateSlot(index, { day: event.target.value as DayKey })}
                className="rounded-xl border border-line px-2 py-2"
              >
                {days.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.ar}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={slot.start}
                onChange={(event) => updateSlot(index, { start: event.target.value })}
                className="rounded-xl border border-line px-2 py-2"
              />
              <input
                type="time"
                value={slot.end}
                onChange={(event) => updateSlot(index, { end: event.target.value })}
                className="rounded-xl border border-line px-2 py-2"
              />
              <input
                value={slot.activityAr}
                onChange={(event) => updateSlot(index, { activityAr: event.target.value })}
                placeholder="الحصة بالعربي"
                className="rounded-xl border border-line px-2 py-2"
              />
              <div className="flex gap-2">
                <input
                  value={slot.activityEn}
                  onChange={(event) => updateSlot(index, { activityEn: event.target.value })}
                  placeholder="Session in English"
                  className="w-full rounded-xl border border-line px-2 py-2"
                />
                <button
                  type="button"
                  className="text-sm text-red-700"
                  onClick={() => setSlots((current) => current.filter((_, i) => i !== index))}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {state.error ? <p className="text-sm text-red-700">{state.error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-pine px-5 py-3 text-sand disabled:opacity-60"
      >
        {pending ? "جارٍ الحفظ..." : "حفظ النادي"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue?: string;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2"
      />
    </label>
  );
}
