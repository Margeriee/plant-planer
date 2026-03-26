import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { writeFile } from "fs/promises";
import { join } from "path";
import Link from "next/link";
import Image from "next/image";

async function uploadPhoto(plantId: number, formData: FormData) {
  "use server";

  const file = formData.get("photo") as File;
  if (!file || file.size === 0) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) return;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  await writeFile(
    join(process.cwd(), "public", "uploads", filename),
    buffer
  );

  await db.plantPhoto.create({
    data: { plantId, filename },
  });

  revalidatePath(`/plants/${plantId}`);
}

async function updateNotes(plantId: number, formData: FormData) {
  "use server";
  const notes = formData.get("notes") as string;
  await db.plant.update({
    where: { id: plantId },
    data: { notes: notes?.trim() || null },
  });
  revalidatePath(`/plants/${plantId}`);
}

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

  return (
    <main className="min-h-screen bg-green-50 p-8">
      <div className="max-w-lg mx-auto space-y-4">

        {/* Nagłówek */}
        <div className="flex items-center gap-3">
          <Link href="/" className="text-green-700 hover:underline text-sm">
            ← Wróć
          </Link>
        </div>

        {/* Karta rośliny */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">{plant.name}</h1>
          {plant.species && (
            <p className="text-sm text-gray-400 italic mb-3">{plant.species}</p>
          )}
          {plant.location && (
            <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
              {plant.location.name}
            </span>
          )}
        </div>

        {/* Zdjęcia */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-600 mb-4">Zdjęcia</h2>

          {plant.photos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              {plant.photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={`/uploads/${photo.filename}`}
                    alt={plant.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <form action={uploadPhotoForPlant}>
            <label className="block text-sm text-gray-600 mb-2">
              Dodaj zdjęcie
            </label>
            <div className="flex gap-2">
              <input
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                className="flex-1 text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap"
              >
                Wgraj
              </button>
            </div>
          </form>
        </div>

        {/* Notatki */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">Notatki</h2>
          <form action={updateNotesForPlant}>
            <textarea
              name="notes"
              rows={4}
              defaultValue={plant.notes ?? ""}
              placeholder="Dodaj swoje notatki..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400 resize-none mb-3"
            />
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
            >
              Zapisz notatki
            </button>
          </form>
        </div>

      </div>
    </main>
  );
}
