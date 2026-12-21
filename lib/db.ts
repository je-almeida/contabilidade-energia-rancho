import { AsyncLocalStorage } from "node:async_hooks";
import type { Prisma } from "../generated/prisma/client";
import { prisma } from "./prisma";
import type { Competency, CompetencySnapshot, Reading, Resident, Settings, WellReading } from "./types";
import { SETTINGS_ID } from "./types";
import { nowIso } from "./ids";

// Keep the transaction scoped to the current request while repositories use the same tables.
const transactions = new AsyncLocalStorage<Prisma.TransactionClient>();
type ModelName = "resident" | "competency" | "reading" | "wellReading" | "competencySnapshot" | "settings";
type Delegate = {
  findMany(): Promise<unknown[]>;
  findUnique(args: { where: { id: string } }): Promise<unknown | null>;
  create(args: { data: object }): Promise<unknown>;
  upsert(args: { where: { id: string }; create: object; update: object }): Promise<unknown>;
  updateMany(args: { where: { id: string }; data: object }): Promise<{ count: number }>;
  deleteMany(args?: { where: { id: { in: string[] } } }): Promise<{ count: number }>;
};

function normalize<T>(row: unknown): T {
  const result = { ...(row as Record<string, unknown>) };
  for (const key of ["isDemo", "closedAt", "cancelledAt", "reopenedAt", "cancelReason", "calcError"]) {
    if (result[key] === null) delete result[key];
  }
  return result as T;
}

class Table<T extends { id: string }> {
  constructor(private readonly name: ModelName) {}

  private get model(): Delegate {
    const connection = transactions.getStore() ?? prisma;
    return connection[this.name] as unknown as Delegate;
  }

  async toArray(): Promise<T[]> {
    return (await this.model.findMany()).map((row) => normalize<T>(row));
  }

  async get(id: string): Promise<T | undefined> {
    const row = await this.model.findUnique({ where: { id } });
    return row ? normalize<T>(row) : undefined;
  }

  async count(): Promise<number> {
    return (await this.toArray()).length;
  }

  async add(data: T): Promise<void> { await this.model.create({ data }); }
  async bulkAdd(rows: T[]): Promise<void> { for (const row of rows) await this.add(row); }
  async put(data: T): Promise<void> {
    await this.model.upsert({ where: { id: data.id }, create: data, update: data });
  }
  async update(id: string, data: Partial<T>): Promise<number> {
    return (await this.model.updateMany({ where: { id }, data })).count;
  }
  async clear(): Promise<void> { await this.model.deleteMany(); }

  filter(predicate: (row: T) => boolean) {
    const rows = async () => (await this.toArray()).filter(predicate);
    return {
      toArray: rows,
      count: async () => (await rows()).length,
      first: async () => (await rows())[0],
      delete: async () => {
        const ids = (await rows()).map((row) => row.id);
        return (await this.model.deleteMany({ where: { id: { in: ids } } })).count;
      },
    };
  }

  where(key: string) {
    return {
      equals: (value: string | number[]) => this.filter((row) => {
        const record = row as unknown as Record<string, unknown>;
        return key === "[year+month]"
          ? Array.isArray(value) && record.year === value[0] && record.month === value[1]
          : record[key] === value;
      }),
    };
  }
}

export const db = {
  residents: new Table<Resident>("resident"),
  competencies: new Table<Competency>("competency"),
  readings: new Table<Reading>("reading"),
  wellReadings: new Table<WellReading>("wellReading"),
  snapshots: new Table<CompetencySnapshot>("competencySnapshot"),
  settings: new Table<Settings>("settings"),
  async lockCompetency(id: string): Promise<void> {
    if (!transactions.getStore()) throw new Error("Transação necessária.");
    await this.competencies.update(id, { updatedAt: nowIso() });
  },
  async transaction(...args: unknown[]): Promise<void> {
    const work = args[args.length - 1] as () => Promise<void>;
    if (transactions.getStore()) return work();
    await prisma.$transaction((tx) => transactions.run(tx, work));
  },
};

export async function ensureSettings(): Promise<Settings> {
  const existing = await db.settings.get(SETTINGS_ID);
  if (existing) return existing;
  const settings: Settings = {
    id: SETTINGS_ID,
    propertyName: "Propriedade",
    rateDecimalPlaces: 6,
    updatedAt: nowIso(),
  };
  await db.settings.put(settings);
  return settings;
}
