/**
 * RewindBranches Adapter 示例原始轨迹数据与转换函数。
 */
import type { RewindBranch } from "@matt-ui/motion";

export interface TraceRunPayload {
  run_id: string;
  label: string;
  parent_run_id?: string;
  fork_cp_id?: string;
  spend_usd: number;
  spans: {
    span_id: string;
    name: string;
    t0: number;
    t1: number;
    tokens: number;
    err?: string;
  }[];
  snapshots?: { cp_id: string; sec: number; title: string; files?: number }[];
  passed: boolean;
  outcome: string;
}

export const TRACE_RUN_PAYLOADS: TraceRunPayload[] = [
  {
    run_id: "run-1",
    label: "Run #1",
    spend_usd: 0.13,
    spans: [
      { span_id: "s1", name: "Inspect schema", t0: 0, t1: 8, tokens: 14_000 },
      {
        span_id: "s2",
        name: "Drop legacy column",
        t0: 8,
        t1: 16,
        tokens: 18_000,
        err: "Regression suite failed on legacy webhook readers",
      },
    ],
    snapshots: [{ cp_id: "cp-1", sec: 8, title: "Schema snapshot", files: 2 }],
    passed: false,
    outcome: "Failed",
  },
  {
    run_id: "run-2",
    label: "Run #2",
    parent_run_id: "run-1",
    fork_cp_id: "cp-1",
    spend_usd: 0.15,
    spans: [
      { span_id: "s3", name: "Dual-write backfill", t0: 8, t1: 15, tokens: 12_000 },
      { span_id: "s4", name: "Verify suite", t0: 15, t1: 21, tokens: 9_000 },
    ],
    passed: true,
    outcome: "Passed",
  },
];

export const toRewindBranches = (payloads: TraceRunPayload[]): RewindBranch[] =>
  payloads.map((run) => ({
    id: run.run_id,
    name: run.label,
    parent: run.parent_run_id,
    checkpoint: run.fork_cp_id,
    costUsd: run.spend_usd,
    tasks: run.spans.map((span) => ({
      id: span.span_id,
      label: span.name,
      start: span.t0,
      end: span.t1,
      tokens: span.tokens,
      failed: Boolean(span.err),
      error: span.err,
    })),
    checkpoints: run.snapshots?.map((cp) => ({
      id: cp.cp_id,
      at: cp.sec,
      label: cp.title,
      filesChanged: cp.files,
    })),
    result: { ok: run.passed, label: run.outcome },
  }));
