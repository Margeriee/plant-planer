"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type Location = { id: number; name: string };

const plantTypes = [
  { value: "SUCCULENT", label: "Sukulenty" },
  { value: "CACTUS", label: "Kaktusy" },
  { value: "TROPICAL", label: "Tropikalne" },
  { value: "HERB", label: "Zioła" },
  { value: "FERN", label: "Paprocie" },
  { value: "ORCHID", label: "Storczyki" },
  { value: "OTHER", label: "Inne" },
];

const priorityOptions = [
  { value: "OK", label: "OK" },
  { value: "WATCH", label: "Obserwuj" },
  { value: "URGENT", label: "Pilne" },
];

const sunlightOptions = [
  { value: "FULL_SUN", label: "Pełne słońce" },
  { value: "GENTLE_SUN", label: "Łagodne słońce" },
  { value: "BRIGHT_INDIRECT", label: "Jasne rozproszone" },
  { value: "PARTIAL_SHADE", label: "Półcień" },
  { value: "SHADE", label: "Cień" },
];

export default function PlantFilters({ locations }: { locations: Location[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/?${params.toString()}`);
    },
    [router, searchParams]
  );

  const hasActiveFilters =
    searchParams.has("type") ||
    searchParams.has("locationId") ||
    searchParams.has("priority") ||
    searchParams.has("sunlightScale");

  const selectClass =
    "border border-stone-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-emerald-400 text-stone-600 cursor-pointer";

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <select
        value={searchParams.get("type") ?? ""}
        onChange={(e) => updateFilter("type", e.target.value)}
        className={selectClass}
      >
        <option value="">Wszystkie typy</option>
        {plantTypes.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>

      <select
        value={searchParams.get("locationId") ?? ""}
        onChange={(e) => updateFilter("locationId", e.target.value)}
        className={selectClass}
      >
        <option value="">Wszystkie stanowiska</option>
        {locations.map((loc) => (
          <option key={loc.id} value={loc.id}>{loc.name}</option>
        ))}
      </select>

      <select
        value={searchParams.get("priority") ?? ""}
        onChange={(e) => updateFilter("priority", e.target.value)}
        className={selectClass}
      >
        <option value="">Każdy priorytet</option>
        {priorityOptions.map((p) => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>

      <select
        value={searchParams.get("sunlightScale") ?? ""}
        onChange={(e) => updateFilter("sunlightScale", e.target.value)}
        className={selectClass}
      >
        <option value="">Każde nasłonecznienie</option>
        {sunlightOptions.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          onClick={() => router.push("/")}
          className="text-sm text-stone-400 hover:text-stone-700 transition-colors px-2 py-1.5 underline underline-offset-2"
        >
          Wyczyść filtry
        </button>
      )}
    </div>
  );
}
