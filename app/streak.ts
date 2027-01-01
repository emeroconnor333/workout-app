import type { Data } from "./model";

export function streak({ history, schedules }: Data, today: string): number {
  const trained = new Set(
    history.map((log) => log.date).filter((date) => date <= today),
  );
  let earliest = Infinity;
  for (const key of trained) {
    const timestamp = Date.parse(key + "T00:00:00Z");
    if (timestamp < earliest) earliest = timestamp;
  }
  let schedule = schedules.length - 1;
  let count = 0;

  // Treat local date keys as calendar days, independent of daylight saving.
  const date = new Date(today + "T00:00:00Z");
  while (date.getTime() >= earliest) {
    const key = date.toISOString().slice(0, 10);
    while (schedule >= 0 && schedules[schedule].from > key) schedule--;
    const weekday = (date.getUTCDay() + 6) % 7;
    if (trained.has(key)) {
      count++;
    } else if (key !== today && schedules[schedule]?.days[weekday]) {
      break;
    }
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return count;
}
