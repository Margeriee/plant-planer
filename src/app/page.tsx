import Link from "next/link";
import { db } from "@/lib/db";

export default async function Home() {
  const plants = await db.plant.findMany({
    orderBy: { createdAt: "desc" },
    include: { location: true },
  });

  return (
    <main className="min-h-screen bg-green-50 p-8">
      <div className="max-w-2xl mx-auto">

        {/* Nagłówek */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-green-800">Moje rośliny</h1>
          <div className="flex gap-3">
            <Link
              href="/locations"
              className="text-sm text-green-700 hover:underline"
            >
              Stanowiska
            </Link>
            <Link
              href="/plants/new"
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
            >
              + Dodaj roślinę
            </Link>
          </div>
        </div>

        {/* Lista roślin */}
        {plants.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-16">
            Nie masz jeszcze żadnych roślin.{" "}
            <Link href="/plants/new" className="text-green-600 hover:underline">
              Dodaj pierwszą.
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {plants.map((plant: (typeof plants)[number]) => (
              <li key={plant.id}>
                <Link
                  href={`/plants/${plant.id}`}
                  className="block bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{plant.name}</p>
                      {plant.species && (
                        <p className="text-sm text-gray-400 mt-0.5 italic">
                          {plant.species}
                        </p>
                      )}
                    </div>
                    {plant.location && (
                      <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
                        {plant.location.name}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
