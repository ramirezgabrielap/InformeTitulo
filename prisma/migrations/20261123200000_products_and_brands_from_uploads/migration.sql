-- Conserva COLLATE NOCASE en Product.name (ver 20261120190000_product_name_nocase)
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Brand" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "administration" TEXT,
    "logo" TEXT,
    "specialistId" INTEGER,
    "createdInUploadId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Brand_specialistId_fkey" FOREIGN KEY ("specialistId") REFERENCES "Specialist" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Brand_createdInUploadId_fkey" FOREIGN KEY ("createdInUploadId") REFERENCES "DataUpload" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Brand" ("administration", "createdAt", "id", "logo", "name", "specialistId", "updatedAt") SELECT "administration", "createdAt", "id", "logo", "name", "specialistId", "updatedAt" FROM "Brand";
DROP TABLE "Brand";
ALTER TABLE "new_Brand" RENAME TO "Brand";
CREATE UNIQUE INDEX "Brand_name_key" ON "Brand"("name");
CREATE TABLE "new_Product" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL COLLATE NOCASE,
    "paymentType" TEXT,
    "authorization" TEXT,
    "brandId" INTEGER NOT NULL,
    "createdInUploadId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_createdInUploadId_fkey" FOREIGN KEY ("createdInUploadId") REFERENCES "DataUpload" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("authorization", "brandId", "createdAt", "id", "name", "paymentType", "updatedAt") SELECT "authorization", "brandId", "createdAt", "id", "name", "paymentType", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_name_key" ON "Product"("name");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

