-- CreateTable
CREATE TABLE "DataUpload" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataDate" DATETIME NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fileName" TEXT NOT NULL,
    "fileHash" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DataUpload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UploadedInstallation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "installations" INTEGER NOT NULL,
    "dataUploadId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    CONSTRAINT "UploadedInstallation_dataUploadId_fkey" FOREIGN KEY ("dataUploadId") REFERENCES "DataUpload" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UploadedInstallation_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "DataUpload_dataDate_idx" ON "DataUpload"("dataDate");

-- CreateIndex
CREATE UNIQUE INDEX "UploadedInstallation_dataUploadId_productId_key" ON "UploadedInstallation"("dataUploadId", "productId");
