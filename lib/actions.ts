"use server";

import * as periods from "./repositories/periods";
import * as residents from "./repositories/residents";
import * as settings from "./repositories/settings";
import { exportBackup, restoreBackup } from "./backup";
import { loadDemoData, removeDemoData } from "./demo";

const operations = {
  listCompetencies: periods.listCompetencies,
  getCompetency: periods.getCompetency,
  findCompetencyByMonth: periods.findCompetencyByMonth,
  getReadings: periods.getReadings,
  getWellReading: periods.getWellReading,
  getSnapshot: periods.getSnapshot,
  previousWellReading: periods.previousWellReading,
  previousResidentReadings: periods.previousResidentReadings,
  savePeriod: periods.savePeriod,
  closePeriod: periods.closePeriod,
  reopenPeriod: periods.reopenPeriod,
  cancelPeriod: periods.cancelPeriod,
  latestDashboardCompetency: periods.latestDashboardCompetency,
  residentPeriodView: periods.residentPeriodView,
  submitResidentReading: periods.submitResidentReading,
  listResidents: residents.listResidents,
  listActiveResidents: residents.listActiveResidents,
  getResident: residents.getResident,
  countResidents: residents.countResidents,
  addResident: residents.addResident,
  updateResident: residents.updateResident,
  setResidentStatus: residents.setResidentStatus,
  ensureSettings: settings.ensureSettings,
  updateSettings: settings.updateSettings,
  exportBackup,
  restoreBackup,
  loadDemoData,
  removeDemoData,
};

export type ActionMap = typeof operations;

export async function executeAction(name: keyof ActionMap, args: unknown[]) {
  try {
    if (!Object.hasOwn(operations, name)) throw new Error("Operação inválida.");
    const operation = operations[name] as (...values: unknown[]) => Promise<unknown>;
    return { ok: true as const, value: await operation(...args) };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Falha na operação." };
  }
}
