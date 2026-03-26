import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

async function addLocation(formData: FormData) {
  "use server";

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name?.trim()) return;

  await db.location.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
    },
  });

  revalidatePath("/locations");
}

export default async function LocationsPage() {
  const locations = await db.location.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { plants: true } } },
  });

  return (
    <main className="min-h-screen bg-green-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-green-800 mb-6">Stanowiska</h1>

        {/* Formularz dodawania */}
        <form
          action={addLocation}
          className="bg-white rounded-xl p-6 shadow-sm mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Dodaj stanowisko
          </h2>
          <div className="mb-3">
            <label className="block text-sm text-gray-600 mb-1">
              Nazwa <span className="text-red-400">*</span>
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="np. Parapet wschodni"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">
              Opis (opcjonalnie)
            </label>
            <input
              name="description"
              type="text"
              placeholder="np. Dużo słońca rano"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
            />
          </div>
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Dodaj stanowisko
          </button>
        </form>

        {/* Lista stanowisk */}
        {locations.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">
            Brak stanowisk. Dodaj pierwsze powyżej.
          </p>
        ) : (
          <ul className="space-y-3">
            {locations.map((loc) => (
              <li
                key={loc.id}
                className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-800">{loc.name}</p>
                  {loc.description && (
                    <p className="text-sm text-gray-400 mt-0.5">
                      {loc.description}
                    </p>
                  )}
                </div>
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
                  {loc._count.plants}{" "}
                  {loc._count.plants === 1 ? "roślina" : "roślin"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
