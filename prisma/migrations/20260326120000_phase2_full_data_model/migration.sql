-- Faza 2: pełny model danych
-- SQLite nie obsługuje ALTER TABLE dla wielu operacji,
-- więc tworzymy nowe tabele, kopiujemy dane, usuwamy stare.

PRAGMA foreign_keys=OFF;

-- ============================================================
-- Location: usuwamy description, dodajemy nowe pola opisowe
-- ============================================================

CREATE TABLE "new_Location" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "direction" TEXT,
    "sunlightDescription" TEXT,
    "temperatureDescription" TEXT,
    "humidityDescription" TEXT,
    "userId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO "new_Location" ("id", "name", "createdAt")
SELECT "id", "name", "createdAt" FROM "Location";

DROP TABLE "Location";
ALTER TABLE "new_Location" RENAME TO "Location";

-- ============================================================
-- Plant: pełny nowy model danych
-- ============================================================

CREATE TABLE "new_Plant" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT,
    "name" TEXT NOT NULL,
    "nameLatin" TEXT,
    "type" TEXT NOT NULL DEFAULT 'OTHER',
    "wateringInfo" TEXT,
    "fertilizingInfo" TEXT,
    "sunlightInfo" TEXT,
    "sunlightScale" TEXT,
    "soilInfo" TEXT,
    "careNotes" TEXT,
    "userNotes" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'OK',
    "locationId" INTEGER,
    "userId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Plant_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "new_Plant" ("id", "name", "createdAt", "updatedAt", "locationId")
SELECT "id", "name", "createdAt", CURRENT_TIMESTAMP, "locationId" FROM "Plant";

DROP TABLE "Plant";
ALTER TABLE "new_Plant" RENAME TO "Plant";

CREATE UNIQUE INDEX "Plant_code_key" ON "Plant"("code");

-- ============================================================
-- PlantPhoto: dodajemy kolumnę url (opcjonalna na razie)
-- ============================================================

ALTER TABLE "PlantPhoto" ADD COLUMN "url" TEXT;

PRAGMA foreign_keys=ON;
