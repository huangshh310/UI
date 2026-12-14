/**
 * DecisionTable 的逐行检查调度器：按节奏推进每个输入单元格，再结算命中或未命中。
 */
import type { RuleEvaluation } from "./decision-table.dmn.js";
import type { DecisionHitPolicy } from "./decision-table.types.js";

export type RowState = "wait" | "now" | "hit" | "miss" | "skip";

export interface CheckSnapshot {
  requestId?: string;
  phase: "idle" | "checking" | "done";
  rows: RowState[];
  revealed: number[];
  active: number | null;
}

export interface RunOptions {
  requestId: string;
  evaluations: readonly RuleEvaluation[];
  hitPolicy: DecisionHitPolicy;
  pace: number;
  reduced: boolean;
  apply: (snapshot: CheckSnapshot) => void;
  notify: (requestId: string, ids: string[]) => void;
}

function finalizeRows(
  evaluations: readonly RuleEvaluation[],
  hitPolicy: DecisionHitPolicy,
): { rows: RowState[]; revealed: number[]; ids: string[] } {
  const rows: RowState[] = Array<RowState>(evaluations.length).fill("miss");
  const revealed: number[] = Array<number>(evaluations.length).fill(0);
  const ids: string[] = [];
  let stopped = false;
  evaluations.forEach((evaluation, index) => {
    if (stopped) {
      rows[index] = "skip";
      return;
    }
    if (!evaluation.matched) {
      revealed[index] = Math.max(0, evaluation.firstFail + 1);
      return;
    }
    rows[index] = "hit";
    revealed[index] = evaluation.cells.length;
    ids.push(evaluation.rule.id);
    if (hitPolicy === "F") stopped = true;
  });
  return { rows, revealed, ids };
}

class PacedCheck {
  private readonly rows: RowState[];
  private readonly revealed: number[];
  private readonly cellCount: number;
  private readonly interval: number;
  private timer: number | undefined;
  private cancelled = false;
  private index = 0;
  private tick = 0;

  constructor(private readonly options: RunOptions) {
    const count = options.evaluations.length;
    this.rows = Array<RowState>(count).fill("wait");
    this.revealed = Array<number>(count).fill(0);
    this.cellCount = options.evaluations[0]?.cells.length ?? 0;
    this.interval = Math.max(1, options.pace / (this.cellCount + 1));
  }

  private emit(phase: CheckSnapshot["phase"], active: number | null): void {
    if (!this.cancelled) {
      this.options.apply({
        requestId: this.options.requestId,
        phase,
        rows: [...this.rows],
        revealed: [...this.revealed],
        active,
      });
    }
  }

  private matchedIds(): string[] {
    return this.rows.flatMap((state, row) =>
      state === "hit" ? [this.options.evaluations[row]!.rule.id] : [],
    );
  }

  private finish(): void {
    this.emit("done", null);
    this.options.notify(this.options.requestId, this.matchedIds());
  }

  private finishRule(): void {
    if (this.cancelled) return;
    const evaluation = this.options.evaluations[this.index]!;
    if (!evaluation.matched) {
      this.rows[this.index] = "miss";
    } else {
      this.rows[this.index] = "hit";
      this.revealed[this.index] = this.cellCount;
      if (this.options.hitPolicy === "F") {
        this.rows.fill("skip", this.index + 1);
        this.finish();
        return;
      }
    }
    this.index += 1;
    if (this.index >= this.rows.length) this.finish();
    else this.startRule();
  }

  private readonly step = (): void => {
    if (this.cancelled) return;
    const evaluation = this.options.evaluations[this.index]!;
    const revealCount = evaluation.matched ? this.cellCount : Math.max(0, evaluation.firstFail + 1);
    if (this.tick < this.cellCount) {
      this.tick += 1;
      if (this.tick <= revealCount) {
        this.revealed[this.index] = this.tick;
        this.emit("checking", this.index);
      }
      this.timer = window.setTimeout(this.step, this.interval);
      return;
    }
    this.finishRule();
  };

  private startRule(): void {
    this.rows[this.index] = "now";
    this.revealed[this.index] = 0;
    this.emit("checking", this.index);
    this.tick = 0;
    this.timer = window.setTimeout(this.step, this.interval);
  }

  start(): () => void {
    this.startRule();
    return () => {
      this.cancelled = true;
      if (this.timer !== undefined) window.clearTimeout(this.timer);
    };
  }
}

export function runCheck(options: RunOptions): () => void {
  const { requestId, evaluations, hitPolicy, pace, reduced, apply, notify } = options;
  if (evaluations.length === 0) {
    apply({ requestId, phase: "done", rows: [], revealed: [], active: null });
    notify(requestId, []);
    return () => {};
  }
  if (reduced || !Number.isFinite(pace) || pace <= 0) {
    const { rows, revealed, ids } = finalizeRows(evaluations, hitPolicy);
    apply({ requestId, phase: "done", rows, revealed, active: null });
    notify(requestId, ids);
    return () => {};
  }
  return new PacedCheck(options).start();
}
