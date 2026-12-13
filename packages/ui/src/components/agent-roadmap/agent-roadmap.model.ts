import type { RoadmapHealth, RoadmapLane } from "./agent-roadmap.types.js";

const dayMs = 86400000;
export const roadDay = (date: string) => Date.parse(date) / dayMs;
export const localToday = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
};
export function roadDate(day: number) {
  const date = new Date(day * dayMs);
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
}
export const roadRatio = (value: number) => Math.max(0, Math.min(1, value));
export const roadRow = 62;
export const roadTop = 104;

function roadHealth(lane: RoadmapLane, late: number): RoadmapHealth {
  if (lane.health) return lane.health;
  if (lane.progress >= 1) return "done";
  if (lane.needs) return "waiting";
  if (late > 7) return "off-track";
  return late > 0 ? "at-risk" : "on-track";
}

function roadTask(lane: RoadmapLane) {
  const start = roadDay(lane.start);
  const target = roadDay(lane.target);
  const projected = lane.projected ? roadDay(lane.projected) : target;
  const late = Math.max(0, projected - target);
  const delay = late >= 14 && late % 7 === 0 ? `${late / 7} 周` : `${late} 天`;
  const progress = roadRatio(lane.progress);
  const health = roadHealth(lane, late);
  return {
    lane,
    start,
    target,
    projected,
    late,
    delay,
    progress,
    health,
    end: Math.max(target, projected),
    percent: `${Math.round(progress * 100)}%`,
  };
}

function roadTicks(first: number, last: number, daily: boolean) {
  const ticks = [];
  const months = [];
  const step = daily ? 1 : 7;
  const offset = daily ? 0 : (8 - new Date(first * dayMs).getUTCDay()) % 7;
  for (let day = first + offset; day <= last; day += step) {
    ticks.push({ day, label: new Date(day * dayMs).getUTCDate() });
  }
  for (let day = first; day <= last;) {
    const date = new Date(day * dayMs);
    const month = date.getUTCMonth() + 1;
    const year = date.getUTCFullYear();
    const next = Date.UTC(year, month, 1) / dayMs;
    months.push({
      day,
      label: `${month === 1 ? `${year}年` : ""}${month}月`,
      days: Math.min(next, last + 1) - day,
    });
    day = next;
  }
  return { ticks, months };
}

export function roadCalendar(
  lanes: readonly RoadmapLane[],
  from: string | undefined,
  to: string | undefined,
  today: number,
) {
  const tasks = lanes
    .map(roadTask)
    .filter((task) => task.start <= task.target && Number.isFinite(task.end));
  const first = from
    ? roadDay(from)
    : tasks.reduce((day, task) => Math.min(day, task.start), tasks[0]?.start ?? today) - 7;
  const last = to
    ? roadDay(to)
    : tasks.reduce((day, task) => Math.max(day, task.end), tasks[0]?.end ?? today) + 7;
  const days = last - first + 1;
  const daily = days <= 56;
  const visible = days > 0 ? tasks.filter((task) => task.end >= first && task.start <= last) : [];
  return { first, last, days, today, daily, tasks: visible, ...roadTicks(first, last, daily) };
}

export type RoadCalendar = ReturnType<typeof roadCalendar>;

export function roadLayout(calendar: RoadCalendar, width: number) {
  const { first, days, daily, tasks, today } = calendar;
  const unit = Math.max(daily ? 28 : 36 / 7, width / days);
  const x = (day: number) => (day - first) * unit;
  const rows = tasks.map((task, index) => {
    const left = x(task.start);
    const endOffset = daily || task.target === task.start || task.end === first ? 1 : 0;
    const targetX = x(task.target + endOffset);
    const right = x(task.end + endOffset);
    return {
      ...task,
      index,
      left,
      right,
      endOffset,
      targetX,
      y: roadTop + index * roadRow,
      span: right - left,
      startX: Math.max(0, left),
      endX: Math.min(unit * days, right),
    };
  });
  return {
    rows,
    x,
    unit,
    todayX: x(today) + (daily ? unit / 2 : 0),
    width: days * unit,
    height: roadTop + rows.length * roadRow - 12,
  };
}

export type RoadLayout = ReturnType<typeof roadLayout>;
export type RoadRow = RoadLayout["rows"][number];

export function roadLinks(rows: readonly RoadRow[]) {
  const lookup = new Map(rows.map((row) => [row.lane.id, row]));
  return rows.flatMap((child) => {
    const after = child.lane.after;
    const ids = typeof after === "string" ? [after] : (after ?? []);
    return ids.flatMap((id) => {
      const parent = lookup.get(id);
      if (!parent || parent === child) return [];
      const x = child.left;
      const y = child.y + 12;
      const overlap = parent.right >= x;
      const startY = parent.y + 12;
      const sign = Math.sign(y - startY);
      const bend = overlap ? x - 24 : x - Math.min(20, (x - parent.right) / 2);
      const radius = overlap ? 6 : Math.min(6, x - bend);
      const turn = sign * radius;
      const start =
        overlap && parent.left <= bend
          ? `M${bend} ${startY + sign * 12}`
          : `M${parent.right} ${startY} H${bend - radius} q${radius} 0 ${radius} ${turn}`;
      const path = `${start} V${y - turn} q0 ${turn} ${radius} ${turn} H${x}`;
      return [{ parent, child, path, overlap }];
    });
  });
}
