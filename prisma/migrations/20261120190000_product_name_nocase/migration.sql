-- Nombre de producto sin distinguir mayúsculas. Prisma no modela la intercalación en SQLite, así que una migración que vuelva a crear esta tabla debe conservar COLLATE NOCASE.
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_Product" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL COLLATE NOCASE,
    "paymentType" TEXT,
    "authorization" TEXT,
    "installations" INTEGER NOT NULL DEFAULT 0,
    "brandId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("id", "name", "paymentType", "authorization", "installations", "brandId", "createdAt", "updatedAt")
SELECT "id", "name", "paymentType", "authorization", "installations", "brandId", "createdAt", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_name_key" ON "Product"("name");

PRAGMA foreign_keys=ON;
