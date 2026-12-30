// The footer year, as the apertis.ai footer counts it (web/next/lib/currentYear.ts): it turns at midnight UTC+8.
export function currentYear(now: Date = new Date()): number {
  return new Date(now.getTime() + 8 * 60 * 60 * 1000).getUTCFullYear();
}
