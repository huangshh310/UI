import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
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
      branches={sampleBranches}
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
