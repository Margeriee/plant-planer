import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";

async function createPlant(formData: FormData) {
  "use server";

  const name = formData.get("name") as string;
  if (!name?.trim()) return;

  // Generowanie kodu R001, R002...
  const lastPlant = await db.plant.findFirst({
    where: { code: { not: null } },
    orderBy: { id: "desc" },
    select: { code: true },
  });

  let nextNumber = 1;
  if (lastPlant?.code) {
    nextNumber = parseInt(lastPlant.code.slice(1)) + 1;
  }
  const code = `R${String(nextNumber).padStart(3, "0")}`;

  const locationId = formData.get("locationId") as string;
  const sunlightScale = formData.get("sunlightScale") as string;

  await db.plant.create({
    data: {
      code,
      name: name.trim(),
      nameLatin: (formData.get("nameLatin") as string)?.trim() || null,
      type: (formData.get("type") as string) || "OTHER",
      priority: (formData.get("priority") as string) || "OK",
      locationId: locationId ? parseInt(locationId) : null,
      wateringInfo: (formData.get("wateringInfo") as string)?.trim() || null,
      fertilizingInfo: (formData.get("fertilizingInfo") as string)?.trim() || null,
      sunlightInfo: (formData.get("sunlightInfo") as string)?.trim() || null,
      sunlightScale: sunlightScale || null,
      soilInfo: (formData.get("soilInfo") as string)?.trim() || null,
      careNotes: (formData.get("careNotes") as string)?.trim() || null,
      userNotes: (formData.get("userNotes") as string)?.trim() || null,
    },
  });

  redirect("/");
}

const plantTypes = [
  { value: "SUCCULENT", label: "Sukulenty" },
  { value: "CACTUS", label: "Kaktusy" },
  { value: "TROPICAL", label: "Tropikalne" },
  { value: "HERB", label: "Zioła" },
  { value: "FERN", label: "Paprocie" },
  { value: "ORCHID", label: "Storczyki" },
  { value: "OTHER", label: "Inne" },
];

const sunlightOptions = [
  { value: "FULL_SUN", label: "Pełne słońce" },
  { value: "GENTLE_SUN", label: "Łagodne słońce" },
  { value: "BRIGHT_INDIRECT", label: "Jasne rozproszone" },
  { value: "PARTIAL_SHADE", label: "Półcień" },
  { value: "SHADE", label: "Cień" },
];

const priorityOptions = [
  { value: "OK", label: "OK — dobra kondycja" },
  { value: "WATCH", label: "Obserwuj — coś wymaga uwagi" },
  { value: "URGENT", label: "Pilne — wymaga działania" },
];

export default async function NewPlantPage() {
  const locations = await db.location.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <Link href="/" className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← Wróć
        </Link>
        <h1 className="text-2xl font-bold text-stone-800 mt-2">Dodaj roślinę</h1>
      </div>

      <form action={createPlant} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* Lewa kolumna: podstawowe informacje */}
        <div className="space-y-5 bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Podstawowe informacje</h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Nazwa własna <span className="text-red-400">*</span>
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="np. Fikus przy oknie"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Nazwa łacińska (opcjonalnie)
            </label>
            <input
              name="nameLatin"
              type="text"
              placeholder="np. Ficus benjamina"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Typ rośliny <span className="text-red-400">*</span>
            </label>
            <select
              name="type"
              required
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              {plantTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Stanowisko (opcjonalnie)
            </label>
            <select
              name="locationId"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              <option value="">— brak stanowiska —</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>{loc.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Priorytet opieki
            </label>
            <select
              name="priority"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              {priorityOptions.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Skala nasłonecznienia (opcjonalnie)
            </label>
            <select
              name="sunlightScale"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              <option value="">— nie określono —</option>
              {sunlightOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Prawa kolumna: pielęgnacja i notatki */}
        <div className="space-y-5 bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Pielęgnacja</h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Podlewanie</label>
            <textarea
              name="wateringInfo"
              rows={2}
              placeholder="np. Raz w tygodniu, lubi lekko wysychającą ziemię"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nawożenie</label>
            <textarea
              name="fertilizingInfo"
              rows={2}
              placeholder="np. Co 2 tygodnie wiosną i latem"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nasłonecznienie (opis)</label>
            <textarea
              name="sunlightInfo"
              rows={2}
              placeholder="np. Lubi jasne, rozproszone światło, nie lubi bezpośredniego słońca"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Podłoże</label>
            <textarea
              name="soilInfo"
              rows={2}
              placeholder="np. Przepuszczalna ziemia, dobrze zdrenowany doniczka"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Ogólne wskazówki</label>
            <textarea
              name="careNotes"
              rows={2}
              placeholder="np. Najczęstszy błąd: przelanie. Lubi spryskiwanie liści."
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Moje notatki</label>
            <textarea
              name="userNotes"
              rows={2}
              placeholder="Twoje obserwacje, plany, historia..."
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
          >
            Zapisz roślinę
          </button>
        </div>

      </form>
    </main>
  );
}
