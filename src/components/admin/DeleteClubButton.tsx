"use client";

import { deleteClub } from "@/lib/actions";

export function DeleteClubButton({ id, name }: { id: string; name: string }) {
  return (
    <button
      type="button"
      className="text-sm text-red-700 underline"
      onClick={() => {
        if (window.confirm(`حذف ${name}؟`)) {
          void deleteClub(id);
        }
      }}
    >
      حذف
    </button>
  );
}
