import type { CostMode, CostStep } from "./cost-waterfall.types.js";

export const dollars = (amount: number) =>
  `${amount < 0 ? "-" : ""}$${Math.abs(amount).toFixed(amount !== 0 && Math.abs(amount) < 0.01 ? 3 : 2)}`;
export function tokenCount(value: number) {
  if (value < 1000) return String(value);
  const divisor = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${(value / divisor).toFixed(value >= 100 * divisor ? 0 : 1)}${divisor === 1000 ? "k" : "M"}`;
}
export const elapsedTime = (ms?: number) =>
  ms === undefined
    ? "–"
    : ms < 1000
      ? `${Math.round(ms)}ms`
      : ms < 60000
        ? `${(ms / 1000).toFixed(1)}s`
        : `${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s`;
export const runLabels = { running: "Live", done: "Done", failed: "Failed" };
export interface WaterfallRow {
  step: CostStep;
  parent?: WaterfallRow;
  depth: number;
  cost: number;
  input: number;
  output: number;
  start: number;
  end: number;
  folded: boolean;
  descendants: number;
}

function costScale(min: number, max: number) {
  const span = max - min || 1;
  const power = 10 ** Math.floor(Math.log10(span / 3));
  const interval = ([1, 2, 5, 10].find((n) => n * power >= span / 3) ?? 10) * power;
  const ticks: number[] = [];
  for (
    let i = Math.ceil(min / interval);
    i * interval <= max && i * interval < min + span * 0.92;
    i++
  )
    ticks.push(i * interval);
  return { min, span, ticks };
}
function startRow(
  step: CostStep,
  parent: WaterfallRow | undefined,
  start: number,
  folded: boolean,
): WaterfallRow {
  return {
    step,
    parent,
    depth: parent ? parent.depth + 1 : 1,
    cost: 0,
    input: 0,
    output: 0,
    start,
    end: start,
    folded,
    descendants: 0,
  };
}
export function costModel(steps: CostStep[], mode: CostMode, collapsed: string[]) {
  const hidden = new Set(collapsed);
  const rows: WaterfallRow[] = [];
  let cost = 0,
    input = 0,
    output = 0,
    min = 0,
    max = 0,
    count = 0;
  let top: WaterfallRow | undefined;
  let running = false,
    failed = false;
  const position = () => (mode === "cost" ? cost : input + output);

  function add(row: WaterfallRow) {
    const { step } = row;
    if ((step.cost ?? 0) > (top?.step.cost ?? 0)) top = row;
    running ||= step.status === "running";
    failed ||= step.status === "failed";

    cost += step.cost ?? 0;
    input += step.tokensIn ?? 0;
    output += step.tokensOut ?? 0;
    min = Math.min(min, position());
    max = Math.max(max, position());
  }
  // 以深度优先遍历的起止差累计子树，折叠只影响可见行，不改变横轴。
  function walk(list: CostStep[], parent?: WaterfallRow, visible = true) {
    for (const step of list) {
      const row = startRow(step, parent, position(), hidden.has(step.id));
      if (visible) rows.push(row);
      const before = ++count,
        initialCost = cost,
        initialInput = input,
        initialOutput = output;

      add(row);
      if (step.children?.length) walk(step.children, row, visible && !row.folded);
      row.end = position();
      row.cost = cost - initialCost;
      row.input = input - initialInput;
      row.output = output - initialOutput;
      row.descendants = count - before;
    }
  }
  walk(steps);

  const status: CostStep["status"] = running ? "running" : failed ? "failed" : "done";
  return { rows, top, cost, input, output, status, ...costScale(min, max) };
}
