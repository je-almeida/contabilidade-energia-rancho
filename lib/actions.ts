"use server";

import * as periods from "./repositories/periods";
import * as residents from "./repositories/residents";
import * as settings from "./repositories/settings";
import { exportBackup, restoreBackup } from "./backup";
import { loadDemoData, removeDemoData } from "./demo";
import { requireAdmin, requireAuth, hashPassword, login as loginUser, logout as logoutUser, changePassword, type AuthUser } from "./auth";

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
  setResidentAdmin: residents.setResidentAdmin,
  resetResidentPassword: residents.resetResidentPassword,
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
    const adminOperations = new Set<keyof ActionMap>([
      "addResident", "updateResident", "setResidentStatus", "setResidentAdmin", "resetResidentPassword",
      "updateSettings", "exportBackup", "restoreBackup", "loadDemoData", "removeDemoData",
    ]);
    const actor: AuthUser = await (adminOperations.has(name) ? requireAdmin() : requireAuth());

    if (!actor.isAdmin) {
      if (name === "residentPeriodView" || name === "submitResidentReading") {
        const requestedResidentId = name === "residentPeriodView" ? args[0] : (args[0] as { residentId?: string })?.residentId;
        if (requestedResidentId !== actor.id) throw new Error("Você só pode acessar os dados do seu rancho.");
      }
      if (!["residentPeriodView", "submitResidentReading"].includes(name)) {
        throw new Error("Esta funcionalidade está disponível apenas para administradores.");
      }
    }

    if (actor.isAdmin && (name === "residentPeriodView" || name === "submitResidentReading")) {
      throw new Error("O usuário administrador não possui uma residência para lançar medições.");
    }

    if (name === "resetResidentPassword") args = [args[0], hashPassword(String(args[1] ?? ""))];
    if (name === "addResident") args = [{ ...(args[0] as object), passwordHash: hashPassword(String((args[0] as { password?: string }).password ?? "")) }];
    const operation = operations[name] as (...values: unknown[]) => Promise<unknown>;
    return { ok: true as const, value: await operation(...args) };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Falha na operação." };
  }
}

export async function loginAction(username: string, password: string) { return loginUser(username, password); }
export async function logoutAction() { return logoutUser(); }
export async function currentUserAction() { return requireAuth(); }
export async function changeOwnPasswordAction(currentPassword: string, nextPassword: string, confirmation: string) {
  const user = await requireAuth();
  if (nextPassword !== confirmation) throw new Error("A confirmação da nova senha não confere.");
  await changePassword(user.id, currentPassword, nextPassword);
}
