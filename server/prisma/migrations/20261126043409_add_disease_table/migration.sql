-- CreateTable
CREATE TABLE "Disease" (
    "id" TEXT NOT NULL,
    "conditionId" TEXT NOT NULL,
    "conditionName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "warningSigns" TEXT NOT NULL,
    "generalGuidance" TEXT NOT NULL,
    "careLevel" TEXT NOT NULL,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Disease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Disease_conditionId_key" ON "Disease"("conditionId");

-- CreateIndex
CREATE INDEX "Disease_conditionName_idx" ON "Disease"("conditionName");

-- CreateIndex
CREATE INDEX "Disease_category_idx" ON "Disease"("category");
