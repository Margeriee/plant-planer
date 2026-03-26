import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";

async function createPlant(formData: FormData) {
  "use server";

  const name = formData.get("name") as string;
  const species = formData.get("species") as string;
  const notes = formData.get("notes") as string;
  const locationId = formData.get("locationId") as string;

  if (!name?.trim()) return;

  await db.plant.create({
    data: {
      name: name.trim(),
      species: species?.trim() || null,
      notes: notes?.trim() || null,
      locationId: locationId ? parseInt(locationId) : null,
    },
  });

  redirect("/");
}

export default async function NewPlantPage() {
  const locations = await db.location.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <main className="min-h-screen bg-green-50 p-8">
      <div className="max-w-lg mx-auto">

        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-green-700 hover:underline text-sm">
            ← Wróć
          </Link>
          <h1 className="text-2xl font-bold text-green-800">Dodaj roślinę</h1>
        </div>

        <form action={createPlant} className="bg-white rounded-xl p-6 shadow-sm space-y-4">

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Nazwa własna <span className="text-red-400">*</span>
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="np. Fikus przy oknie"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Gatunek (opcjonalnie)
            </label>
            <input
              name="species"
              type="text"
              placeholder="np. Ficus benjamina"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Stanowisko (opcjonalnie)
            </label>
            <select
              name="locationId"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400 bg-white"
            >
              <option value="">— brak stanowiska —</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Notatki (opcjonalnie)
            </label>
            <textarea
              name="notes"
              rows={3}
              placeholder="np. Lubi dużo słońca, podlewać raz w tygodniu"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Zapisz roślinę
          </button>
        </form>
      </div>
    </main>
  );
}
