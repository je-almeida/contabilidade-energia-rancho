-- CreateTable
CREATE TABLE "Resident" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "isDemo" BOOLEAN
);

-- CreateTable
CREATE TABLE "Competency" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "energyBillCents" INTEGER NOT NULL,
    "wellCurrentReading" REAL NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "closedAt" TEXT,
    "cancelledAt" TEXT,
    "reopenedAt" TEXT,
    "cancelReason" TEXT,
    "isDemo" BOOLEAN
);

-- CreateTable
CREATE TABLE "Reading" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competencyId" TEXT NOT NULL,
    "residentId" TEXT NOT NULL,
    "energyCurrent" REAL NOT NULL,
    "waterCurrent" REAL NOT NULL,
    "adjustmentCents" INTEGER NOT NULL,
    "energyPrevious" REAL NOT NULL,
    "waterPrevious" REAL NOT NULL,
    "energyConsumption" REAL NOT NULL,
    "waterConsumption" REAL NOT NULL,
    "energyCostCents" INTEGER,
    "waterCostCents" INTEGER,
    "totalCents" INTEGER,
    "isDemo" BOOLEAN,
    CONSTRAINT "Reading_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Reading_residentId_fkey" FOREIGN KEY ("residentId") REFERENCES "Resident" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WellReading" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competencyId" TEXT NOT NULL,
    "current" REAL NOT NULL,
    "previous" REAL NOT NULL,
    "consumption" REAL NOT NULL,
    "costCents" INTEGER,
    "isDemo" BOOLEAN,
    CONSTRAINT "WellReading_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompetencySnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competencyId" TEXT NOT NULL,
    "energyBillCents" INTEGER NOT NULL,
    "totalEnergyConsumption" REAL NOT NULL,
    "rateKwh" REAL,
    "wellConsumption" REAL NOT NULL,
    "wellCostCents" INTEGER,
    "totalWaterConsumption" REAL NOT NULL,
    "rateM3" REAL,
    "residentCount" INTEGER NOT NULL,
    "grandTotalCents" INTEGER,
    "calcError" TEXT,
    "isDemo" BOOLEAN,
    CONSTRAINT "CompetencySnapshot_competencyId_fkey" FOREIGN KEY ("competencyId") REFERENCES "Competency" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyName" TEXT NOT NULL,
    "rateDecimalPlaces" INTEGER NOT NULL,
    "updatedAt" TEXT NOT NULL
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
