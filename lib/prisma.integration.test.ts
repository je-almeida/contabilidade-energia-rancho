import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

const testUrl = process.env.TEST_DATABASE_URL;

describe.runIf(Boolean(testUrl))("integração PostgreSQL", () => {
  const schema = `test_${randomUUID().replaceAll("-", "")}`;
  let client: pg.Client;
  let disconnect: (() => Promise<void>) | undefined;
  let schemaCreated = false;

  beforeAll(async () => {
    const url = new URL(testUrl!);
    url.searchParams.delete("schema");
    client = new pg.Client({ connectionString: url.toString() });
    await client.connect();
    await client.query(`CREATE SCHEMA "${schema}"`);
    schemaCreated = true;
    await client.query("BEGIN");
    try {
      await client.query(`SET LOCAL search_path TO "${schema}"`);
      await client.query(readFileSync("prisma/migrations/20261221000000_init/migration.sql", "utf8"));
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    url.searchParams.set("schema", schema);
    vi.stubEnv("DATABASE_URL", url.toString());
    const { prisma } = await import("./prisma");
    disconnect = () => prisma.$disconnect();
  });

  afterAll(async () => {
    await disconnect?.();
    vi.unstubAllEnvs();
    if (schemaCreated) await client.query(`DROP SCHEMA "${schema}" CASCADE`);
    await client?.end();
  });

  test("persiste moradores e restaura o backup", async () => {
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
});
