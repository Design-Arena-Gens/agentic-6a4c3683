import Link from "next/link";
import { getNav } from "@/lib/content";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Navbar({ locale }: { locale: string }) {
  const nav = getNav(locale);
  return (
    <header className="w-full sticky top-0 z-40 border-b border-white/5 bg-[color:var(--bg)]/70 backdrop-blur">
      <div className="container-max flex items-center justify-between h-16">
        <Link className="text-xl font-semibold text-white" href={{ pathname: "/", query: {}, hash: "" }} locale={locale}>
          Finbridge
        </Link>
        <nav className="hidden md:flex gap-6">
          {nav.slice(0, 6).map((item) => (
            <Link
              key={item.path}
              href={{ pathname: item.path }}
              locale={locale}
              className="text-sm text-white/80 hover:text-white transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} />
        </div>
      </div>
    </header>
  );
}

