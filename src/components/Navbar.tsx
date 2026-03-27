"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  return (
    <header className="bg-stone-900 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 h-15 flex items-center justify-between">
        <Link
          href="/"
          className="text-stone-100 font-semibold text-base tracking-tight"
        >
          Plant Manager
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              isActive("/")
                ? "bg-stone-700 text-stone-100"
                : "text-stone-400 hover:text-stone-100 hover:bg-stone-800"
            }`}
          >
            Rośliny
          </Link>
          <Link
            href="/locations"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              isActive("/locations")
                ? "bg-stone-700 text-stone-100"
                : "text-stone-400 hover:text-stone-100 hover:bg-stone-800"
            }`}
          >
            Stanowiska
          </Link>
          <Link
            href="/plants/new"
            className="ml-3 bg-emerald-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-emerald-600 transition-colors"
          >
            + Dodaj roślinę
          </Link>
        </nav>
      </div>
    </header>
  );
}
