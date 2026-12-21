ALTER TABLE "Resident" ADD COLUMN "username" TEXT;
ALTER TABLE "Resident" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "Resident" ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "Resident_username_key" ON "Resident"("username");
