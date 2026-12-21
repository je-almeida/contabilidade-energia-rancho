-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Resident" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "isDemo" BOOLEAN,

    CONSTRAINT "Resident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competency" (
    "id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "energyBillCents" INTEGER NOT NULL,
    "wellCurrentReading" DOUBLE PRECISION NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "closedAt" TEXT,
    "cancelledAt" TEXT,
    "reopenedAt" TEXT,
    "cancelReason" TEXT,
    "isDemo" BOOLEAN,

    CONSTRAINT "Competency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reading" (
    "id" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,
    "residentId" TEXT NOT NULL,
    "energyCurrent" DOUBLE PRECISION NOT NULL,
    "waterCurrent" DOUBLE PRECISION NOT NULL,
    "adjustmentCents" INTEGER NOT NULL,
    "energyPrevious" DOUBLE PRECISION NOT NULL,
    "waterPrevious" DOUBLE PRECISION NOT NULL,
    "energyConsumption" DOUBLE PRECISION NOT NULL,
    "waterConsumption" DOUBLE PRECISION NOT NULL,
    "energyCostCents" INTEGER,
    "waterCostCents" INTEGER,
    "totalCents" INTEGER,
    "isDemo" BOOLEAN,

    CONSTRAINT "Reading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WellReading" (
    "id" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,
    "current" DOUBLE PRECISION NOT NULL,
    "previous" DOUBLE PRECISION NOT NULL,
    "consumption" DOUBLE PRECISION NOT NULL,
    "costCents" INTEGER,
    "isDemo" BOOLEAN,

    CONSTRAINT "WellReading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompetencySnapshot" (
    "id" TEXT NOT NULL,
    "competencyId" TEXT NOT NULL,
    "energyBillCents" INTEGER NOT NULL,
    "totalEnergyConsumption" DOUBLE PRECISION NOT NULL,
    "rateKwh" DOUBLE PRECISION,
    "wellConsumption" DOUBLE PRECISION NOT NULL,
    "wellCostCents" INTEGER,
    "totalWaterConsumption" DOUBLE PRECISION NOT NULL,
    "rateM3" DOUBLE PRECISION,
    "residentCount" INTEGER NOT NULL,
    "grandTotalCents" INTEGER,
    "calcError" TEXT,
    "isDemo" BOOLEAN,

    CONSTRAINT "CompetencySnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL,
    "propertyName" TEXT NOT NULL,
    "rateDecimalPlaces" INTEGER NOT NULL,
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Competency_year_month_key" ON "Competency"("year", "month");

-- CreateIndex
CREATE INDEX "Reading_residentId_idx" ON "Reading"("residentId");

-- CreateIndex
CREATE UNIQUE INDEX "Reading_competencyId_residentId_key" ON "Reading"("competencyId", "residentId");

-- CreateIndex
CREATE UNIQUE INDEX "WellReading_competencyId_key" ON "WellReading"("competencyId");

-- CreateIndex
CREATE UNIQUE INDEX "CompetencySnapshot_competencyId_key" ON "CompetencySnapshot"("competencyId");

-- AddForeignKey
ALTER TABLE "Reading" ADD CONSTRAINT "Reading_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reading" ADD CONSTRAINT "Reading_residentId_fkey" FOREIGN KEY ("residentId") REFERENCES "Resident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WellReading" ADD CONSTRAINT "WellReading_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompetencySnapshot" ADD CONSTRAINT "CompetencySnapshot_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency"("id") ON DELETE CASCADE ON UPDATE CASCADE;
