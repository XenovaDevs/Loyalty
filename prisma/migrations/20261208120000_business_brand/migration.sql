-- Marca del comercio: estilo (JSON) + imágenes (logo, sello, fondos) en tabla aparte.
ALTER TABLE "Business" ADD COLUMN "brand" TEXT;

CREATE TABLE "BusinessAsset" (
    "businessId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessAsset_pkey" PRIMARY KEY ("businessId","kind")
);

ALTER TABLE "BusinessAsset" ADD CONSTRAINT "BusinessAsset_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
