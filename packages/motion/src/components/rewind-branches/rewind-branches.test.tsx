import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RewindBranches, type RewindBranch } from "../../index.js";
import {
  buildRunModel,
  computeLiveContext,
  getLineageIds,
  samplePlayback,
  stepRewindClock,
} from "./rewind-branches.model.js";

afterEach(cleanup);

const sampleBranches: RewindBranch[] = [
  {
    id: "a1",
    name: "尝试 1",
    costUsd: 0.12,
    tasks: [
      { id: "t1", label: "读取结构", start: 0, end: 6, tokens: 12_000, detail: "扫描表结构。" },
      { id: "t2", label: "编写迁移", start: 6, end: 14, tokens: 21_000 },
      {
        id: "t3",
        label: "执行迁移",
        start: 14,
        end: 20,
        failed: true,
        tokens: 16_000,
        error: "外键约束校验失败",
      },
    ],
    checkpoints: [
      {
        id: "cp1",
        at: 14,
        label: "迁移已写入",
        filesChanged: 2,
        summary: "已生成迁移脚本。",
        reason: "回退补充回填步骤。",
      },
    ],
    result: { ok: false, label: "测试未通过" },
  },
  {
    id: "a2",
    name: "尝试 2",
    parent: "a1",
    checkpoint: "cp1",
    costUsd: 0.18,
    tasks: [
      { id: "t4", label: "分批回填", start: 14, end: 22, tokens: 18_000 },
      { id: "t5", label: "运行校验", start: 22, end: 28, tokens: 12_000 },
    ],
    result: { ok: false, label: "超时" },
  },
  {
    id: "a3",
    name: "尝试 3",
    parent: "a1",
    checkpoint: "cp1",
    costUsd: 0.15,
    tasks: [
      { id: "t6", label: "覆盖索引", start: 14, end: 20, tokens: 10_000 },
      { id: "t7", label: "回归通过", start: 20, end: 25, tokens: 9_000 },
    ],
    result: { ok: true, label: "全部通过" },
  },
];

interface RawAttemptTrace {
  attempt_id: string;
  title: string;
  cost: number;
  steps: { id: string; title: string; start_s: number; end_s: number; tok: number }[];
  passed: boolean;
  summary: string;
}

describe("RewindBranches", () => {
  it("正确计算分叉检查点、兄弟分支差值、生效路径与三段式上下文统计", () => {
    const model = buildRunModel(sampleBranches);
    expect(model.totalSec).toBe(28);
    expect(model.axisSec).toBeGreaterThan(model.totalSec);
    expect(model.rewindCount).toBe(2);
    expect(model.finalOk).toBe(true);
    expect(model.lanes[0]?.droppedTokens).toBe(16_000);
    expect(model.lanes[1]?.restoredTokens).toBe(33_000);
    expect(model.lanes[2]?.siblingDelta).toEqual({ deltaSec: -3, deltaTokens: -11_000 });
    expect([...model.winningIds]).toEqual(["a3", "a1"]);
    expect([...getLineageIds(model.lanes, "a3")]).toEqual(["a3", "a1"]);

    const nextStop = stepRewindClock(model, 0, 1);
    const midSnap = samplePlayback(model, nextStop);
    expect(midSnap.mode).toBe("rewind");
    const live = computeLiveContext(model.lanes[0]!, midSnap);
    expect(live.dropped).toBeGreaterThan(0);
    expect(live.own).toBeGreaterThan(0);
  });

  it("支持倍速切换、节点步进、内联详情、检查点重跑回调与生效路径过滤", async () => {
    const user = userEvent.setup();
    const onRewind = vi.fn<(branchId: string, checkpointId: string) => void>();
    render(
      <RewindBranches
        title="计费表结构迁移"
        data={sampleBranches}
        autoPlay={false}
        contextLimit={200_000}
        onRewind={onRewind}
      />,
    );
    expect(screen.getByText("计费表结构迁移")).toBeTruthy();
    expect(screen.getByText("累计丢弃 16k")).toBeTruthy();
    expect(screen.getByText("$0.45")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /切换倍速/ }));
    expect(screen.getByRole("button", { name: /当前 1x/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /执行迁移/ }));
    expect(screen.getByText("外键约束校验失败")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /检查点 迁移已写入/ }));
    expect(screen.getByText("已生成迁移脚本。")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "从此检查点重新运行" }));
    expect(onRewind).toHaveBeenCalledWith("a1", "cp1");

    await user.click(screen.getByRole("button", { name: "仅看生效路径" }));
    expect(screen.queryByRole("button", { name: /尝试 2/ })).toBeNull();
    expect(screen.getByRole("button", { name: "尝试 3，全部通过" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "播放回放" }));
    expect(screen.getByRole("button", { name: "暂停回放" })).toBeTruthy();
  });

  it("支持加载态、空态、错误态及 onRetry，并保持顶栏标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<RewindBranches title="计费迁移任务" status="loading" />);
    expect(screen.getByText("计费迁移任务")).toBeTruthy();
    expect(document.querySelector('[data-slot="rewind-branches"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<RewindBranches title="计费迁移任务" data={[]} labels={{ empty: "暂无执行分支" }} />);
    expect(screen.getByText("计费迁移任务")).toBeTruthy();
    expect(screen.getByText("暂无执行分支")).toBeTruthy();

    rerender(
      <RewindBranches
        title="计费迁移任务"
        status="error"
        error="追踪日志加载失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪日志加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 转换、formatValue、labels 覆盖与受控 speed/onlyWinning/lockedBranchId", async () => {
    const user = userEvent.setup();
    const onSpeedChange = vi.fn<(speed: number) => void>();
    const onOnlyWinningChange = vi.fn<(onlyWinning: boolean) => void>();
    const onLockedBranchIdChange = vi.fn<(branchId: string | null) => void>();
    const traces: RawAttemptTrace[] = [
      {
        attempt_id: "tr-1",
        title: "Attempt 1",
        cost: 0.25,
        steps: [{ id: "s1", title: "Analyze", start_s: 0, end_s: 10, tok: 8000 }],
        passed: false,
        summary: "Failed",
      },
      {
        attempt_id: "tr-2",
        title: "Attempt 2",
        cost: 0.35,
        steps: [{ id: "s2", title: "Fix", start_s: 0, end_s: 12, tok: 12000 }],
        passed: true,
        summary: "Passed",
      },
    ];

    render(
      <RewindBranches
        title="Migration Trace"
        data={traces}
        adapter={(list: RawAttemptTrace[]) =>
          list.map((t) => ({
            id: t.attempt_id,
            name: t.title,
            costUsd: t.cost,
            tasks: t.steps.map((s) => ({
              id: s.id,
              label: s.title,
              start: s.start_s,
              end: s.end_s,
              tokens: s.tok,
            })),
            result: { ok: t.passed, label: t.summary },
          }))
        }
        autoPlay={false}
        speed={2}
        onSpeedChange={onSpeedChange}
        onlyWinning={false}
        onOnlyWinningChange={onOnlyWinningChange}
        lockedBranchId={null}
        onLockedBranchIdChange={onLockedBranchIdChange}
        formatValue={(v, unit) =>
          unit === "cost" ? `USD ${v.toFixed(2)}` : unit === "tokens" ? `${v} tok` : `${v}s`
        }
        labels={{
          contextWindowTitle: "Context Window",
          onlyWinning: "Winning only",
          cycleSpeedAriaLabel: (s) => `Speed ${s}x`,
        }}
      />,
    );

    expect(screen.getByText("Context Window")).toBeTruthy();
    expect(screen.getByText("USD 0.60")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Speed 2x" }));
    expect(onSpeedChange).toHaveBeenCalledWith(4);

    await user.click(screen.getByRole("button", { name: "Winning only" }));
    expect(onOnlyWinningChange).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("button", { name: "Attempt 2，Passed" }));
    expect(onLockedBranchIdChange).toHaveBeenCalledWith("tr-2");
  });
});
