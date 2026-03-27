import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { db } from "@/lib/db";
import PlantFilters from "@/components/PlantFilters";

const priorityBadge: Record<string, { label: string; className: string }> = {
  OK:     { label: "OK",       className: "bg-emerald-50 text-emerald-700" },
  WATCH:  { label: "Obserwuj", className: "bg-amber-50 text-amber-700" },
  URGENT: { label: "Pilne",    className: "bg-red-50 text-red-600" },
};

const plantTypeLabel: Record<string, string> = {
  SUCCULENT: "Sukulenty",
  CACTUS:    "Kaktusy",
  TROPICAL:  "Tropikalne",
  HERB:      "Zioła",
  FERN:      "Paprocie",
  ORCHID:    "Storczyki",
  OTHER:     "Inne",
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;

  const where = {
    ...(params.type ? { type: params.type } : {}),
    ...(params.locationId ? { locationId: parseInt(params.locationId) } : {}),
    ...(params.priority ? { priority: params.priority } : {}),
    ...(params.sunlightScale ? { sunlightScale: params.sunlightScale } : {}),
  };

  const [plants, locations] = await Promise.all([
    db.plant.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        location: true,
        photos: { where: { isMain: true }, take: 1 },
      },
    }),
    db.location.findMany({ orderBy: { name: "asc" } }),
  ]);

  const hasActiveFilters =
    params.type || params.locationId || params.priority || params.sunlightScale;

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Moje rośliny</h1>
          <p className="text-sm text-stone-400 mt-1">
            {plants.length === 0
              ? hasActiveFilters ? "Brak wyników dla wybranych filtrów" : "Brak roślin"
              : `${plants.length} ${
                  plants.length === 1 ? "roślina" : plants.length < 5 ? "rośliny" : "roślin"
                }${hasActiveFilters ? " (filtrowane)" : " w kolekcji"}`}
          </p>
        </div>
      </div>

      {/* Filtry — w Suspense bo używają useSearchParams (hook kliencki) */}
      <Suspense fallback={null}>
        <PlantFilters locations={locations} />
      </Suspense>

      {plants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 text-center py-28 px-8">
          {hasActiveFilters ? (
            <>
              <p className="text-stone-400 mb-4">Żadna roślina nie pasuje do wybranych filtrów.</p>
              <Link href="/" className="text-sm text-emerald-700 hover:underline">
                Wyczyść filtry
              </Link>
            </>
          ) : (
            <>
              <p className="text-stone-400 mb-4 text-base">Twoja kolekcja jest pusta.</p>
              <Link
                href="/plants/new"
                className="inline-block bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-emerald-600 transition-colors"
              >
                Dodaj pierwszą roślinę
              </Link>
            </>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant: (typeof plants)[number]) => {
            const badge = priorityBadge[plant.priority] ?? priorityBadge.OK;
            return (
              <li key={plant.id}>
                <Link
                  href={`/plants/${plant.id}`}
                  className="group flex flex-col h-full bg-white rounded-2xl border border-stone-200 border-l-4 border-l-emerald-700 shadow-sm hover:shadow-md hover:border-stone-300 transition-all overflow-hidden"
                >
                  {/* Zdjęcie główne */}
                  {plant.photos[0]?.url ? (
                    <div className="relative h-40 w-full bg-stone-100 shrink-0">
                      <Image
                        src={plant.photos[0].url}
                        alt={plant.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-40 w-full bg-stone-100 flex items-center justify-center shrink-0">
                      <span className="text-stone-300 text-3xl">✿</span>
                    </div>
                  )}

                  {/* Treść kafelka */}
                  <div className="flex flex-col justify-between flex-1 p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-semibold text-stone-800 text-base leading-snug group-hover:text-emerald-800 transition-colors">
                          {plant.name}
                        </p>
                        {plant.priority !== "OK" && (
                          <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${badge.className}`}>
                            {badge.label}
                          </span>
                        )}
                      </div>
                      {plant.nameLatin && (
                        <p className="text-sm text-stone-400 italic">{plant.nameLatin}</p>
                      )}
                      <p className="text-xs text-stone-400 mt-1">{plantTypeLabel[plant.type]}</p>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      {plant.code && (
                        <span className="text-xs font-mono text-stone-400">{plant.code}</span>
                      )}
                      {plant.location && (
                        <span className="text-xs text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full ml-auto">
                          {plant.location.name}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
