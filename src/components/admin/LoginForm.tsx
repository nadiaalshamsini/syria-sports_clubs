"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });

  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block text-sm">
        كلمة المرور
        <input
          type="password"
          name="password"
          required
          className="mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3"
        />
      </label>
      {state.error ? <p className="text-sm text-red-700">{state.error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-pine px-4 py-3 text-sand disabled:opacity-60"
      >
        {pending ? "جارٍ الدخول..." : "دخول"}
      </button>
    </form>
  );
}
