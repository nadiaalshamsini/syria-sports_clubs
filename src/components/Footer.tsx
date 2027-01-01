import Link from "next/link";
import { messages } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function Footer({ locale }: { locale: Locale }) {
  const t = messages[locale];
  return (
    <footer className="mt-auto border-t border-line bg-pine-deep text-sand">
     
    </footer>
  );
}
