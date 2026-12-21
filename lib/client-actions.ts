import { executeAction, loginAction, logoutAction, currentUserAction, changeOwnPasswordAction, type ActionMap } from "./actions";
import type { BackupPayload } from "./types";

function bindAction<K extends keyof ActionMap>(name: K) {
  return async (...args: Parameters<ActionMap[K]>): Promise<Awaited<ReturnType<ActionMap[K]>>> => {
    const result = await executeAction(name, args);
    if (!result.ok) throw new Error(result.error);
    return result.value as Awaited<ReturnType<ActionMap[K]>>;
  };
}

export const listCompetencies = bindAction("listCompetencies");
export const getCompetency = bindAction("getCompetency");
export const findCompetencyByMonth = bindAction("findCompetencyByMonth");
export const getReadings = bindAction("getReadings");
export const getWellReading = bindAction("getWellReading");
export const getSnapshot = bindAction("getSnapshot");
export const previousWellReading = bindAction("previousWellReading");
export const previousResidentReadings = bindAction("previousResidentReadings");
export const savePeriod = bindAction("savePeriod");
export const closePeriod = bindAction("closePeriod");
export const reopenPeriod = bindAction("reopenPeriod");
export const cancelPeriod = bindAction("cancelPeriod");
export const latestDashboardCompetency = bindAction("latestDashboardCompetency");
export const residentPeriodView = bindAction("residentPeriodView");
export const submitResidentReading = bindAction("submitResidentReading");
export const listResidents = bindAction("listResidents");
export const listActiveResidents = bindAction("listActiveResidents");
export const getResident = bindAction("getResident");
export const countResidents = bindAction("countResidents");
export const addResident = bindAction("addResident");
export const updateResident = bindAction("updateResident");
export const setResidentStatus = bindAction("setResidentStatus");
export const ensureSettings = bindAction("ensureSettings");
export const updateSettings = bindAction("updateSettings");
export const exportBackup = bindAction("exportBackup");
export const restoreBackup = bindAction("restoreBackup");
export const loadDemoData = bindAction("loadDemoData");
export const removeDemoData = bindAction("removeDemoData");
export const setResidentAdmin = bindAction("setResidentAdmin");
export const resetResidentPassword = bindAction("resetResidentPassword");

export async function login(username: string, password: string) { return loginAction(username, password); }
export async function logout() { return logoutAction(); }
export async function currentUser() { return currentUserAction(); }
export async function changeOwnPassword(currentPassword: string, nextPassword: string, confirmation: string) {
  return changeOwnPasswordAction(currentPassword, nextPassword, confirmation);
}

export function summarizeBackup(data: BackupPayload): string {
  return [
    `${data.residents.length} morador(es)`,
    `${data.competencies.length} competência(s)`,
    `${data.readings.length} leitura(s)`,
    `propriedade: ${data.settings.propertyName}`,
  ].join(" · ");
}
