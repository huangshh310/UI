import type { DateRange, DateRangePreset } from "@matt-ui/motion";

export const DEMO_TODAY = new Date(2026, 11, 25);

export const DEMO_SPRINT_INITIAL: DateRange = {
  start: new Date(2026, 11, 12),
  end: new Date(2026, 11, 25),
};

function addDaysLocal(base: Date, delta: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);
}

function startOfQuarterLocal(base: Date): Date {
  return new Date(base.getFullYear(), Math.floor(base.getMonth() / 3) * 3, 1);
}

export const DEMO_SPRINT_PRESETS: readonly DateRangePreset[] = [
  {
    id: "current-sprint",
    label: "当前冲刺（14 天）",
    range: (today) => ({ start: addDaysLocal(today, -13), end: today }),
  },
  {
    id: "previous-sprint",
    label: "上一冲刺（14 天）",
    range: (today) => ({
      start: addDaysLocal(today, -27),
      end: addDaysLocal(today, -14),
    }),
  },
  {
    id: "this-quarter",
    label: "本季度至今",
    range: (today) => ({ start: startOfQuarterLocal(today), end: today }),
  },
  {
    id: "previous-quarter",
    label: "上个完整季度",
    range: (today) => {
      const qStart = startOfQuarterLocal(today);
      const prevEnd = addDaysLocal(qStart, -1);
      return { start: startOfQuarterLocal(prevEnd), end: prevEnd };
    },
  },
];
