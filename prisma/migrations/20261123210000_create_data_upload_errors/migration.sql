-- CreateTable
CREATE TABLE "DataUploadError" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "row" INTEGER NOT NULL,
    "column" TEXT NOT NULL,
    "problem" TEXT NOT NULL,
    "dataUploadId" INTEGER NOT NULL,
    CONSTRAINT "DataUploadError_dataUploadId_fkey" FOREIGN KEY ("dataUploadId") REFERENCES "DataUpload" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

