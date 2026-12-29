export const adminPageSize = 50;

export function getListPage(value: string | string[] | undefined) {
  const parsed = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : 1;
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 100000 ? parsed : 1;
}

export function formatAdminDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}
