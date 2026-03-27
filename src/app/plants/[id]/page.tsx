import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import Image from "next/image";
import DeleteButton from "@/components/DeleteButton";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";

async function uploadPhoto(plantId: number, formData: FormData) {
  "use server";

  const file = formData.get("photo") as File;
  if (!file || file.size === 0) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) return;

  const plant = await db.plant.findUnique({
    where: { id: plantId },
    select: { code: true, _count: { select: { photos: true } } },
  });

  if ((plant?._count.photos ?? 0) >= 4) return;

  const code = plant?.code ?? `plant-${plantId}`;
  const photoNumber = (plant?._count.photos ?? 0) + 1;
  const ext = file.name.split(".").pop() ?? "jpg";
  const filename = `${code}-${photoNumber}.${ext}`;

  const url = await uploadToCloudinary(file, filename);

  const isFirst = plant?._count.photos === 0;
  await db.plantPhoto.create({
    data: { plantId, filename, url, isMain: isFirst },
  });

  revalidatePath(`/plants/${plantId}`);
}

async function deletePhoto(photoId: number, plantId: number, _formData: FormData) {
  "use server";

  const photo = await db.plantPhoto.findUnique({ where: { id: photoId } });
  if (!photo) return;

  if (photo.url) {
    const publicId = photo.filename.replace(/\.[^/.]+$/, "");
    await deleteFromCloudinary(publicId);
  }

  await db.plantPhoto.delete({ where: { id: photoId } });

  // Jeśli usunięto główne zdjęcie, ustaw pierwsze pozostałe jako główne
  if (photo.isMain) {
    const next = await db.plantPhoto.findFirst({ where: { plantId } });
    if (next) {
      await db.plantPhoto.update({ where: { id: next.id }, data: { isMain: true } });
    }
  }

  revalidatePath(`/plants/${plantId}`);
}

async function setMainPhoto(photoId: number, plantId: number, _formData: FormData) {
  "use server";

  await db.plantPhoto.updateMany({ where: { plantId }, data: { isMain: false } });
  await db.plantPhoto.update({ where: { id: photoId }, data: { isMain: true } });

  revalidatePath(`/plants/${plantId}`);
}

async function deletePlant(plantId: number, _formData: FormData) {
  "use server";
  await db.plant.delete({ where: { id: plantId } });
  redirect("/");
}

async function updateNotes(plantId: number, formData: FormData) {
  "use server";
  const userNotes = formData.get("userNotes") as string;
  await db.plant.update({
    where: { id: plantId },
    data: { userNotes: userNotes?.trim() || null },
  });
  revalidatePath(`/plants/${plantId}`);
}

const plantTypeLabel: Record<string, string> = {
  SUCCULENT: "Sukulenty",
  CACTUS:    "Kaktusy",
  TROPICAL:  "Tropikalne",
  HERB:      "Zioła",
  FERN:      "Paprocie",
  ORCHID:    "Storczyki",
  OTHER:     "Inne",
};

const sunlightLabel: Record<string, string> = {
  FULL_SUN:        "Pełne słońce",
  GENTLE_SUN:      "Łagodne słońce",
  BRIGHT_INDIRECT: "Jasne rozproszone",
  PARTIAL_SHADE:   "Półcień",
  SHADE:           "Cień",
};

const priorityBadge: Record<string, { label: string; className: string }> = {
  OK:     { label: "OK",       className: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  WATCH:  { label: "Obserwuj", className: "bg-amber-50 text-amber-700 border border-amber-200" },
  URGENT: { label: "Pilne",    className: "bg-red-50 text-red-600 border border-red-200" },
};

export default async function PlantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plant = await db.plant.findUnique({
    where: { id: parseInt(id) },
    include: {
      location: true,
      photos: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!plant) notFound();

  const uploadPhotoForPlant = uploadPhoto.bind(null, plant.id);
  const updateNotesForPlant = updateNotes.bind(null, plant.id);
  const deletePlantAction = deletePlant.bind(null, plant.id);

  const badge = priorityBadge[plant.priority] ?? priorityBadge.OK;
  const atPhotoLimit = plant.photos.length >= 4;

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← Wróć do listy
        </Link>
        <div className="flex gap-2">
          <Link
            href={`/plants/${plant.id}/edit`}
            className="text-sm font-medium text-stone-600 bg-white border border-stone-200 px-4 py-1.5 rounded-lg hover:bg-stone-50 transition-colors"
          >
            Edytuj
          </Link>
          <DeleteButton
            formAction={deletePlantAction}
            confirmMessage={`Usunąć roślinę "${plant.name}"? Tej operacji nie można cofnąć.`}
            className="text-sm font-medium text-red-600 bg-white border border-red-200 px-4 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            Usuń
          </DeleteButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Lewa kolumna */}
        <div className="lg:col-span-1 space-y-4">

          <div className="bg-white rounded-2xl p-6 border border-stone-200 border-l-4 border-l-emerald-700 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h1 className="text-xl font-bold text-stone-800 leading-tight">{plant.name}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${badge.className}`}>
                {badge.label}
              </span>
            </div>
            {plant.nameLatin && (
              <p className="text-sm text-stone-400 italic mb-3">{plant.nameLatin}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {plant.code && (
                <span className="text-xs font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                  {plant.code}
                </span>
              )}
              <span className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                {plantTypeLabel[plant.type]}
              </span>
              {plant.location && (
                <span className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                  {plant.location.name}
                </span>
              )}
              {plant.sunlightScale && (
                <span className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                  {sunlightLabel[plant.sunlightScale]}
                </span>
              )}
            </div>
          </div>

          {(plant.wateringInfo || plant.fertilizingInfo || plant.sunlightInfo || plant.soilInfo || plant.careNotes) && (
            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
              <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Pielęgnacja</h2>
              {plant.wateringInfo && (
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-0.5">Podlewanie</p>
                  <p className="text-sm text-stone-700">{plant.wateringInfo}</p>
                </div>
              )}
              {plant.fertilizingInfo && (
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-0.5">Nawożenie</p>
                  <p className="text-sm text-stone-700">{plant.fertilizingInfo}</p>
                </div>
              )}
              {plant.sunlightInfo && (
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-0.5">Nasłonecznienie</p>
                  <p className="text-sm text-stone-700">{plant.sunlightInfo}</p>
                </div>
              )}
              {plant.soilInfo && (
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-0.5">Podłoże</p>
                  <p className="text-sm text-stone-700">{plant.soilInfo}</p>
                </div>
              )}
              {plant.careNotes && (
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-0.5">Wskazówki</p>
                  <p className="text-sm text-stone-700">{plant.careNotes}</p>
                </div>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
              Moje notatki
            </h2>
            <form action={updateNotesForPlant}>
              <textarea
                name="userNotes"
                rows={5}
                defaultValue={plant.userNotes ?? ""}
                placeholder="Twoje obserwacje, plany, historia..."
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 bg-stone-50 resize-none mb-3"
              />
              <button
                type="submit"
                className="w-full bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
              >
                Zapisz notatki
              </button>
            </form>
          </div>
        </div>

        {/* Prawa kolumna: zdjęcia */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">
                Zdjęcia
              </h2>
              <span className="text-xs text-stone-400">{plant.photos.length} / 4</span>
            </div>

            {plant.photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {plant.photos.map((photo) => {
                  const deletePhotoAction = deletePhoto.bind(null, photo.id, plant.id);
                  const setMainPhotoAction = setMainPhoto.bind(null, photo.id, plant.id);
                  return (
                    <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-stone-100">
                      {photo.url && (
                        <Image src={photo.url} alt={plant.name} fill className="object-cover" />
                      )}

                      {/* Główne zdjęcie — zielona ramka */}
                      {photo.isMain && (
                        <div className="absolute inset-0 ring-2 ring-emerald-500 ring-inset rounded-xl pointer-events-none" />
                      )}

                      {/* Badge "Główne" */}
                      {photo.isMain && (
                        <span className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                          Główne
                        </span>
                      )}

                      {/* Przycisk usuwania */}
                      <form action={deletePhotoAction} className="absolute top-2 right-2">
                        <button
                          type="submit"
                          className="w-7 h-7 bg-black/50 text-white rounded-full text-base leading-none hover:bg-red-600 transition-colors flex items-center justify-center"
                          title="Usuń zdjęcie"
                        >
                          ×
                        </button>
                      </form>

                      {/* Ustaw jako główne — pojawia się po hover */}
                      {!photo.isMain && (
                        <form
                          action={setMainPhotoAction}
                          className="absolute bottom-0 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <button
                            type="submit"
                            className="w-full bg-black/60 text-white text-xs py-1.5 hover:bg-black/80 transition-colors"
                          >
                            Ustaw jako główne
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center aspect-video rounded-xl bg-stone-50 border border-dashed border-stone-300 mb-6">
                <p className="text-stone-400 text-sm">Brak zdjęć</p>
              </div>
            )}

            {atPhotoLimit ? (
              <p className="text-sm text-stone-400 text-center py-2">
                Osiągnięto limit 4 zdjęć. Usuń jedno, żeby dodać nowe.
              </p>
            ) : (
              <form action={uploadPhotoForPlant}>
                <label className="block text-sm font-medium text-stone-600 mb-2">
                  Dodaj zdjęcie
                </label>
                <div className="flex gap-2">
                  <input
                    name="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    className="flex-1 text-sm text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-stone-100 file:text-stone-700 hover:file:bg-stone-200 file:cursor-pointer"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors whitespace-nowrap"
                  >
                    Wgraj
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
