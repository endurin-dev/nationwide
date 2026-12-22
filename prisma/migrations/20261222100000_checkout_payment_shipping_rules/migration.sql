ALTER TABLE "Product"
ADD COLUMN "weightGrams" INTEGER NOT NULL DEFAULT 1000,
ADD COLUMN "allowedPaymentMethods" TEXT[] NOT NULL DEFAULT ARRAY['COD', 'BANK_TRANSFER']::TEXT[];

CREATE TABLE "DeliveryRate" (
    "id" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "minWeightGrams" INTEGER NOT NULL,
    "maxWeightGrams" INTEGER,
    "amount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DeliveryRate_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "DeliveryRate_weight_range_check" CHECK ("maxWeightGrams" IS NULL OR "maxWeightGrams" > "minWeightGrams"),
    CONSTRAINT "DeliveryRate_nonnegative_check" CHECK ("minWeightGrams" >= 0 AND "amount" >= 0)
);

CREATE UNIQUE INDEX "DeliveryRate_province_minWeightGrams_key"
ON "DeliveryRate"("province", "minWeightGrams");
