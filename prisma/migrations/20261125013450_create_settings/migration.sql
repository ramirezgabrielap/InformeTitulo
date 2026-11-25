-- CreateTable
CREATE TABLE "Setting" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "value" INTEGER NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- Valor inicial: la base parte sin semilla
INSERT INTO "Setting" ("key", "value", "updatedAt") VALUES ('complianceMinimum', 90, CURRENT_TIMESTAMP);
