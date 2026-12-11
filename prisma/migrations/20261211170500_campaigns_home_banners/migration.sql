ALTER TABLE "Product"
    ADD COLUMN "isDeal" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "isNewArrival" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Product_isDeal_status_idx" ON "Product"("isDeal", "status");
CREATE INDEX "Product_isNewArrival_status_idx" ON "Product"("isNewArrival", "status");

CREATE TABLE "StoreBanner" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "altText" TEXT NOT NULL,
    "linkUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreBanner_pkey" PRIMARY KEY ("id")
);
