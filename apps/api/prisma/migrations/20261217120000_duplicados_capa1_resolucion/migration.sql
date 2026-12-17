-- Hito 6: duplicados Capa 1 (reglas) + decisión humana en el comparador.
-- Migración ADITIVA (regla #5): agrega el enum de resolución, las columnas de resolución
-- en duplicate_flags y la llave única por par para que la detección por reglas sea idempotente.

-- CreateEnum
CREATE TYPE "DuplicateResolution" AS ENUM ('CONFIRMED', 'DISMISSED');

-- AlterTable
ALTER TABLE "duplicate_flags"
    ADD COLUMN "resolution" "DuplicateResolution",
    ADD COLUMN "resolvedAt" TIMESTAMP(3);

-- CreateIndex (una marca por par postulación→candidata y capa; detección re-analizable sin duplicar filas)
CREATE UNIQUE INDEX "duplicate_flags_applicationId_matchedApplicationId_layer_key"
    ON "duplicate_flags"("applicationId", "matchedApplicationId", "layer");
