-- CreateEnum
CREATE TYPE "CriterionMet" AS ENUM ('CUMPLE', 'PARCIAL', 'NO');

-- CreateEnum
CREATE TYPE "DuplicateLayer" AS ENUM ('RULES', 'AI');

-- CreateTable
CREATE TABLE "scores" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "modelUsed" TEXT NOT NULL,
    "justification" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "score_breakdown" (
    "id" TEXT NOT NULL,
    "scoreId" TEXT NOT NULL,
    "criterion" TEXT NOT NULL,
    "kind" "RubricKind" NOT NULL,
    "met" "CriterionMet" NOT NULL,
    "evidence" TEXT,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "score_breakdown_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duplicate_flags" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "matchedApplicationId" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "evidence" TEXT NOT NULL,
    "layer" "DuplicateLayer" NOT NULL DEFAULT 'RULES',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "duplicate_flags_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "scores_applicationId_key" ON "scores"("applicationId");

-- CreateIndex
CREATE INDEX "scores_companyId_idx" ON "scores"("companyId");

-- CreateIndex
CREATE INDEX "score_breakdown_scoreId_idx" ON "score_breakdown"("scoreId");

-- CreateIndex
CREATE INDEX "duplicate_flags_companyId_idx" ON "duplicate_flags"("companyId");

-- CreateIndex
CREATE INDEX "duplicate_flags_applicationId_idx" ON "duplicate_flags"("applicationId");

-- AddForeignKey
ALTER TABLE "scores" ADD CONSTRAINT "scores_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scores" ADD CONSTRAINT "scores_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "score_breakdown" ADD CONSTRAINT "score_breakdown_scoreId_fkey" FOREIGN KEY ("scoreId") REFERENCES "scores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duplicate_flags" ADD CONSTRAINT "duplicate_flags_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duplicate_flags" ADD CONSTRAINT "duplicate_flags_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
