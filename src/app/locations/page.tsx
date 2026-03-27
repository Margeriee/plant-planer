import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import DeleteButton from "@/components/DeleteButton";

async function deleteLocation(locationId: number, _formData: FormData) {
  "use server";
  await db.location.delete({ where: { id: locationId } });
  revalidatePath("/locations");
}

async function addLocation(formData: FormData) {
  "use server";

  const name = formData.get("name") as string;
  if (!name?.trim()) return;

  await db.location.create({
    data: {
      name: name.trim(),
      direction: (formData.get("direction") as string)?.trim() || null,
      sunlightDescription: (formData.get("sunlightDescription") as string)?.trim() || null,
    },
  });

  revalidatePath("/locations");
}

const directionOptions = [
  { value: "wschodnie", label: "Wschodnie" },
  { value: "zachodnie", label: "Zachodnie" },
  { value: "południowe", label: "Południowe" },
  { value: "północne", label: "Północne" },
];

export default async function LocationsPage() {
  const locations = await db.location.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { plants: true } } },
  });

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-800">Stanowiska</h1>
        <p className="text-sm text-stone-400 mt-1">
          Miejsca w mieszkaniu, do których przypisujesz rośliny
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Formularz dodawania */}
        <div className="lg:col-span-1">
          <form
            action={addLocation}
            className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm"
          >
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-5">
              Dodaj stanowisko
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Nazwa <span className="text-red-400">*</span>
              </label>
              <input
                name="name"
                type="text"
                required
                placeholder="np. Parapet wschodni"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Kierunek świata
              </label>
              <select
                name="direction"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
              >
                <option value="">— nie określono —</option>
                {directionOptions.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Nasłonecznienie (opis)
              </label>
              <input
                name="sunlightDescription"
                type="text"
                placeholder="np. Dużo słońca rano, cień od południa"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
            >
              Dodaj stanowisko
            </button>
          </form>
        </div>

        {/* Lista stanowisk */}
        <div className="lg:col-span-2">
          {locations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 text-center py-16 px-8">
              <p className="text-stone-400 text-sm">
                Brak stanowisk. Dodaj pierwsze za pomocą formularza.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {locations.map((loc) => (
                <li
                  key={loc.id}
                  className="bg-white rounded-2xl px-5 py-4 border border-stone-200 border-l-4 border-l-amber-600 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-800">{loc.name}</p>
                    {loc.direction && (
                      <p className="text-xs text-stone-400 mt-0.5">{loc.direction}</p>
                    )}
                    {loc.sunlightDescription && (
                      <p className="text-sm text-stone-500 mt-1">{loc.sunlightDescription}</p>
                    )}
                  </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-xs text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                      {loc._count.plants}{" "}
                      {loc._count.plants === 1 ? "roślina" : "roślin"}
                    </span>
                    <DeleteButton
                      formAction={deleteLocation.bind(null, loc.id)}
                      confirmMessage={`Usunąć stanowisko "${loc.name}"? Rośliny przypisane do tego stanowiska zostaną bez stanowiska.`}
                      className="text-xs text-red-500 hover:text-red-700 transition-colors"
                    >
                      Usuń
                    </DeleteButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
