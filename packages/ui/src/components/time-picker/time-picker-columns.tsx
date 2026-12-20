"use client";

/**
 * TimePicker 浮层滚动列组：依制式与精度组装时、分、秒与上下午列，
 * 禁用项依据当前已选部分组合判定（时列需全部分钟档位均不可用才灰化）。
 */
import { TimeColumn } from "./time-picker-parts.js";
import type { ColumnKind, TimeColumnItem } from "./time-picker-parts.js";
import { isValidTime, pad2, toDisplayHour, toHour24 } from "./time-utils.js";
import type { TimeOptions, TimeParts } from "./time-utils.js";

interface BuiltColumns {
  hours: TimeColumnItem[];
  minutes: TimeColumnItem[];
  seconds: TimeColumnItem[];
  meridiems: TimeColumnItem[];
  meridiem: "am" | "pm";
}

/** 生成四列选项：禁用判定以「该值与当前其他部分组合后是否可选」为准 */
export const buildColumns = (parts: TimeParts, opts: TimeOptions): BuiltColumns => {
  const meridiem = parts.hour >= 12 ? "pm" : "am";
  const invalid = (next: TimeParts) => !isValidTime(next, opts);
  const minuteStops = Array.from({ length: Math.ceil(60 / opts.step) }, (_, i) => i * opts.step);

  const hoursRaw = Array.from({ length: 24 }, (_, h) => ({
    value: toDisplayHour(h, opts.hourCycle),
    label: pad2(toDisplayHour(h, opts.hourCycle)),
    disabled: minuteStops.every((m) => invalid({ ...parts, hour: h, minute: m })),
  }));
  // 12 小时制下 0-11 与 12-23 显示值重复，去重保留首份
  const hours = hoursRaw.filter(
    (item, index, arr) => arr.findIndex((x) => x.value === item.value) === index,
  );
  const minutes = minuteStops.map((m) => ({
    value: m,
    label: pad2(m),
    disabled: invalid({ ...parts, minute: m }),
  }));
  const seconds = Array.from({ length: 60 }, (_, s) => ({
    value: s,
    label: pad2(s),
    disabled: invalid({ ...parts, second: s }),
  }));
  const meridiems = (["am", "pm"] as const).map((m) => ({
    value: m as string,
    label: opts.labels[m],
    disabled: invalid({ ...parts, hour: toHour24(toDisplayHour(parts.hour, 12), m) }),
  }));
  return { hours, minutes, seconds, meridiems, meridiem };
};

interface TimeColumnsProps {
  parts: TimeParts;
  opts: TimeOptions;
  onCommit: (next: TimeParts) => void;
}

/** 滚动列组：点击或键盘选择后组合出新时间并提交 */
export const TimeColumns = ({ parts, opts, onCommit }: TimeColumnsProps) => {
  const { hours, minutes, seconds, meridiems, meridiem } = buildColumns(parts, opts);

  const handleSelect = (kind: ColumnKind, item: TimeColumnItem) => {
    onCommit(nextPartsForSelect(parts, kind, item, opts.hourCycle, meridiem));
  };

  const selectedHour = toDisplayHour(parts.hour, opts.hourCycle);
  const shared = { onSelect: handleSelect };
  const { labels } = opts;
  return (
    <div className="flex divide-x divide-solid divide-border/60 px-1 dark:divide-white/10">
      <TimeColumn
        kind="hour"
        ariaLabel={labels.hour}
        items={hours}
        selected={selectedHour}
        {...shared}
      />
      <TimeColumn
        kind="minute"
        ariaLabel={labels.minute}
        items={minutes}
        selected={parts.minute}
        {...shared}
      />
      {opts.granularity === "second" && (
        <TimeColumn
          kind="second"
          ariaLabel={labels.second}
          items={seconds}
          selected={parts.second}
          {...shared}
        />
      )}
      {opts.hourCycle === 12 && (
        <TimeColumn
          kind="meridiem"
          ariaLabel={labels.meridiem}
          items={meridiems}
          selected={meridiem}
          {...shared}
        />
      )}
    </div>
  );
};

/** 组合式提交：点击/键盘选择某列档位后，与当前其余部分合成新的完整时间 */
const nextPartsForSelect = (
  parts: TimeParts,
  kind: ColumnKind,
  item: TimeColumnItem,
  hourCycle: 12 | 24,
  meridiem: "am" | "pm",
): TimeParts => {
  const next = { ...parts };
  if (kind === "hour") {
    next.hour = hourCycle === 24 ? Number(item.value) : toHour24(Number(item.value), meridiem);
  } else if (kind === "minute") {
    next.minute = Number(item.value);
  } else if (kind === "second") {
    next.second = Number(item.value);
  } else {
    next.hour = toHour24(toDisplayHour(parts.hour, 12), item.value as "am" | "pm");
  }
  return next;
};
