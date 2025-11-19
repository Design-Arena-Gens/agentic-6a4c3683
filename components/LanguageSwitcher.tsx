"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const locales = [
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" }
];

export function LanguageSwitcher({ locale }: { locale: string }) {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 rounded-md border border-white/10 p-1">
      {locales.map((l) => (
        <Link
          key={l.code}
          href={{ pathname: pathname || "/" }}
          locale={l.code}
          className={`px-2 py-1 text-xs font-medium rounded ${
            l.code === locale ? "bg-white/15 text-white" : "text-white/70 hover:text-white"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}

