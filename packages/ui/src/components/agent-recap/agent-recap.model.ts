import type { RecapEvent } from "./agent-recap.types.js";

export type RecapKind = RecapEvent["kind"];
export interface RecapItem {
  event: RecapEvent;
  date: Date;
  time: string;
  position: number;
  delay: number;
}

export function recapPeriod(start: number, end: number, locale: string) {
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const number = new Intl.NumberFormat(locale);
  const minutes = Math.floor((end - start) / 60000);
  const hours = Math.floor(minutes / 60);
  const duration = [
    hours && `${number.format(hours)} 小时`,
    (!hours || minutes % 60) && `${number.format(minutes % 60)} 分钟`,
  ]
    .filter(Boolean)
    .join(" ");
  return { start, end, clock, number, duration };
}

export type RecapPeriod = ReturnType<typeof recapPeriod>;

export function recapItems(events: readonly RecapEvent[], period: RecapPeriod, replay: number) {
  const items: RecapItem[] = [];
  const { start, end, clock } = period;
  for (const event of events) {
    const date = new Date(event.at);
    const ms = date.getTime();
    if (!(ms >= start && ms <= end)) continue;
    const position = (ms - start) / Math.max(1, end - start);
    // 回放曲线使用 ease-out cubic，反解每个峰值出现的时间。
    const delay = replay * (1 - Math.cbrt(1 - position));
    items.push({ event, date, time: clock.format(date), position, delay });
  }
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 不提供 toSorted，items 为本地新数组。
  return items.sort((a, b) => a.position - b.position);
}

export function recapBoard(
  items: readonly RecapItem[],
  changed: ReadonlyMap<string, RecapKind>,
  limit: number,
) {
  const lanes: Record<RecapKind, RecapItem[]> = { needs: [], failed: [], done: [] };
  const counts = { needs: 0, failed: 0, done: 0 };
  let completed = 0;
  for (const item of items) {
    const { id, kind } = item.event;
    if (lanes[kind].length < limit) lanes[kind].push(item);
    if (changed.get(id) === kind) {
      if (kind !== "done") completed++;
    } else {
      counts[kind]++;
    }
  }
  return { lanes, counts, completed: completed + counts.done };
}
