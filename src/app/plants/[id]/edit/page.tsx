import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";

async function updatePlant(plantId: number, formData: FormData) {
  "use server";

  const name = formData.get("name") as string;
  if (!name?.trim()) return;

  const locationId = formData.get("locationId") as string;
  const sunlightScale = formData.get("sunlightScale") as string;

  await db.plant.update({
    where: { id: plantId },
    data: {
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

  redirect(`/plants/${plantId}`);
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

export default async function EditPlantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plant = await db.plant.findUnique({
    where: { id: parseInt(id) },
  });

  if (!plant) notFound();

  const locations = await db.location.findMany({ orderBy: { name: "asc" } });
  const updatePlantForId = updatePlant.bind(null, plant.id);

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <Link
          href={`/plants/${plant.id}`}
          className="text-sm text-stone-400 hover:text-stone-600 transition-colors"
        >
          ← Wróć
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-2xl font-bold text-stone-800">Edytuj roślinę</h1>
          {plant.code && (
            <span className="text-sm font-mono text-stone-400 bg-stone-100 px-2 py-0.5 rounded">
              {plant.code}
            </span>
          )}
        </div>
      </div>

      <form action={updatePlantForId} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* Lewa kolumna */}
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
              defaultValue={plant.name}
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
              defaultValue={plant.nameLatin ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Typ rośliny</label>
            <select
              name="type"
              defaultValue={plant.type}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              {plantTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Stanowisko</label>
            <select
              name="locationId"
              defaultValue={plant.locationId ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              <option value="">— brak stanowiska —</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>{loc.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Priorytet opieki</label>
            <select
              name="priority"
              defaultValue={plant.priority}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              {priorityOptions.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Skala nasłonecznienia</label>
            <select
              name="sunlightScale"
              defaultValue={plant.sunlightScale ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
            >
              <option value="">— nie określono —</option>
              {sunlightOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Prawa kolumna */}
        <div className="space-y-5 bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Pielęgnacja</h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Podlewanie</label>
            <textarea name="wateringInfo" rows={2} defaultValue={plant.wateringInfo ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nawożenie</label>
            <textarea name="fertilizingInfo" rows={2} defaultValue={plant.fertilizingInfo ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nasłonecznienie (opis)</label>
            <textarea name="sunlightInfo" rows={2} defaultValue={plant.sunlightInfo ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Podłoże</label>
            <textarea name="soilInfo" rows={2} defaultValue={plant.soilInfo ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Ogólne wskazówki</label>
            <textarea name="careNotes" rows={2} defaultValue={plant.careNotes ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Moje notatki</label>
            <textarea name="userNotes" rows={2} defaultValue={plant.userNotes ?? ""}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none" />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
          >
            Zapisz zmiany
          </button>
        </div>

      </form>
    </main>
  );
}
