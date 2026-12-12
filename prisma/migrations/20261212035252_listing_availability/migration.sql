-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Listing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "typeId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "price" INTEGER,
    "priceNegotiable" BOOLEAN NOT NULL DEFAULT true,
    "minOrderQuantity" REAL,
    "moisture" REAL,
    "packaging" TEXT,
    "supplyFrequency" TEXT,
    "applications" TEXT,
    "province" TEXT NOT NULL,
    "district" TEXT,
    "deliveryNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "availability" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "moderationStatus" TEXT NOT NULL DEFAULT 'VISIBLE',
    "moderationNote" TEXT,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Listing_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Listing_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MaterialCategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Listing_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "MaterialType" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Listing" ("applications", "categoryId", "createdAt", "deliveryNote", "description", "district", "id", "minOrderQuantity", "moderationNote", "moderationStatus", "moisture", "packaging", "price", "priceNegotiable", "province", "publishedAt", "quantity", "status", "supplierId", "supplyFrequency", "title", "typeId", "unit", "updatedAt", "viewCount") SELECT "applications", "categoryId", "createdAt", "deliveryNote", "description", "district", "id", "minOrderQuantity", "moderationNote", "moderationStatus", "moisture", "packaging", "price", "priceNegotiable", "province", "publishedAt", "quantity", "status", "supplierId", "supplyFrequency", "title", "typeId", "unit", "updatedAt", "viewCount" FROM "Listing";
DROP TABLE "Listing";
ALTER TABLE "new_Listing" RENAME TO "Listing";
CREATE INDEX "Listing_status_moderationStatus_idx" ON "Listing"("status", "moderationStatus");
CREATE INDEX "Listing_supplierId_idx" ON "Listing"("supplierId");
CREATE INDEX "Listing_categoryId_idx" ON "Listing"("categoryId");
CREATE INDEX "Listing_province_idx" ON "Listing"("province");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
