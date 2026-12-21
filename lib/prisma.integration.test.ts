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

  test("recebe leituras uma única vez e exibe a conta após o fechamento", async () => {
    const { addResident, listActiveResidents, setResidentStatus } = await import("./repositories/residents");
    for (const resident of await listActiveResidents()) await setResidentStatus(resident.id, "inactive");
    const { currentCompetencyMonth, savePeriod, submitResidentReading, residentPeriodView, closePeriod, getReadings } = await import("./repositories/periods");
    const a = await addResident({ name: "Morador A", unit: "Rancho A" });
    const b = await addResident({ name: "Morador B", unit: "Rancho B" });
    const { year, month } = currentCompetencyMonth();
    const id = await savePeriod({ year, month, energyBillCents: 10000, wellCurrent: 5, residents: [] });
    await expect(closePeriod(id)).rejects.toThrow("Aguarde as leituras");
    await Promise.all([
      submitResidentReading({ residentId: a.id, competencyId: id, energyCurrent: 100, waterCurrent: 10 }),
      submitResidentReading({ residentId: b.id, competencyId: id, energyCurrent: 120, waterCurrent: 12 }),
    ]);
    await expect(submitResidentReading({ residentId: a.id, competencyId: id, energyCurrent: 110, waterCurrent: 11 }))
      .rejects.toThrow("Leituras já enviadas");
    expect(await getReadings(id)).toHaveLength(2);
    await closePeriod(id);
    const view = await residentPeriodView(a.id);
    expect(view.status).toBe("closed");
    expect(view.reading?.totalCents).not.toBeNull();
    await expect(submitResidentReading({ residentId: a.id, competencyId: id, energyCurrent: 110, waterCurrent: 11 }))
      .rejects.toThrow("não está aberto");
  });
});
