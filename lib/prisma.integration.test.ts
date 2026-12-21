import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

const directory = mkdtempSync(join(tmpdir(), "energia-test-"));
const databasePath = join(directory, "test.db");
let disconnect: () => Promise<void>;

beforeAll(async () => {
  const sqlite = new Database(databasePath);
  sqlite.exec(readFileSync("prisma/migrations/20261221000000_init/migration.sql", "utf8"));
  sqlite.close();
  vi.stubEnv("DATABASE_URL", `file:${databasePath.replaceAll("\\", "/")}`);
  const { prisma } = await import("./prisma");
  disconnect = () => prisma.$disconnect();
});

afterAll(async () => {
  await disconnect?.();
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

test("persiste moradores e restaura o backup no SQLite", async () => {
  const { addResident, listResidents, setResidentStatus } = await import("./repositories/residents");
  const { exportBackup, restoreBackup } = await import("./backup");
  const resident = await addResident({ name: "Ana", unit: "Casa 1" });
  const backup = await exportBackup();
  await setResidentStatus(resident.id, "inactive");
  expect((await listResidents())[0].status).toBe("inactive");
  await restoreBackup(backup);
  expect(await listResidents()).toEqual([resident]);
});

test("grava competências e seus cálculos em uma transação", async () => {
  const { listResidents } = await import("./repositories/residents");
  const { savePeriod, getReadings, getSnapshot } = await import("./repositories/periods");
  const [resident] = await listResidents();
  const id = await savePeriod({
    year: 2026, month: 1, energyBillCents: 12000, wellCurrent: 10,
    residents: [{ residentId: resident.id, energyCurrent: 100, waterCurrent: 10, adjustmentCents: 0 }],
  });
  expect(await getReadings(id)).toHaveLength(1);
  expect((await getSnapshot(id))?.energyBillCents).toBe(12000);
  const { exportBackup, restoreBackup } = await import("./backup");
  const backup = await exportBackup();
  await restoreBackup(backup);
  expect(await getReadings(id)).toHaveLength(1);
  expect((await getSnapshot(id))?.energyBillCents).toBe(12000);
});
