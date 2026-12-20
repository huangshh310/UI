import type { AgentRecapItem, AgentRecapLabels } from "./agent-recap.types.js";

export type RecapKind = AgentRecapItem["kind"];
export interface RecapPoint {
  event: AgentRecapItem;
  date: Date;
  time: string;
  position: number;
  delay: number;
}

interface RecapFormat {
  locale?: string;
  formatDate?: (date: Date) => string;
  labels: AgentRecapLabels;
}

/** 离线区间：时间与数字格式化、时长文案 */
export function recapPeriod(
  start: number,
  end: number,
  { locale, formatDate, labels }: RecapFormat,
) {
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const clock = {
    format: (value: Date | number) =>
      formatDate ? formatDate(new Date(value)) : time.format(value),
  };
  const number = new Intl.NumberFormat(locale);
  const minutes = Math.floor((end - start) / 60000);
  const duration = labels.duration(Math.floor(minutes / 60), minutes % 60);
  return { start, end, clock, number, duration };
}

export type RecapPeriod = ReturnType<typeof recapPeriod>;

export function recapItems(events: readonly AgentRecapItem[], period: RecapPeriod, replay: number) {
  const items: RecapPoint[] = [];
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
  items: readonly RecapPoint[],
  changed: ReadonlyMap<string, RecapKind>,
  limit: number,
) {
  const lanes: Record<RecapKind, RecapPoint[]> = { needs: [], failed: [], done: [] };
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
