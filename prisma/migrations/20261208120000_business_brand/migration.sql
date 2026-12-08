-- Marca del comercio: colores/estilo (JSON) + logo en tabla aparte.
ALTER TABLE "Business"
ADD COLUMN "brand" TEXT,
ADD COLUMN "logoUpdatedAt" TIMESTAMP(3);

CREATE TABLE "BusinessLogo" (
    "businessId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessLogo_pkey" PRIMARY KEY ("businessId")
);

ALTER TABLE "BusinessLogo" ADD CONSTRAINT "BusinessLogo_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
