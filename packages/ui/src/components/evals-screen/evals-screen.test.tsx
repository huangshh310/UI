import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EvalsScreen,
  type AppShellData,
  type EvalReviewChangePayload,
  type EvalsScreenData,
  type EvalTestCaseItem,
  type EvalVersionItem,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_EVALS_DATA: EvalsScreenData = {
  title: "提示词评测工作台",
  suiteName: "客服工单分类套件",
  defaultVersionId: "v1.2",
  versions: [
    {
      id: "v1.1",
      label: "v1.1",
      passRate: 84.0,
      deltaPercent: 3.2,
      passedCount: 21,
      failedCount: 3,
      pendingCount: 1,
    },
    {
      id: "v1.2",
      label: "v1.2",
      passRate: 92.0,
      deltaPercent: 8.0,
      passedCount: 23,
      failedCount: 1,
      pendingCount: 1,
    },
  ],
  diffChanges: [
    {
      id: "diff-citation",
      versionId: "v1.2",
      title: "强化拒答边界与原文引用格式",
      section: "system.rules",
      lines: [
        {
          id: "l1",
          type: "context",
          oldLineNumber: 12,
          newLineNumber: 12,
          content: "回答须基于检索片段。",
        },
        { id: "l2", type: "removed", oldLineNumber: 13, content: "不确定时可结合经验推测回复。" },
        {
          id: "l3",
          type: "added",
          newLineNumber: 13,
          content: "缺少依据时明确说明无法确认并附原文编号。",
        },
      ],
    },
  ],
  cases: [
    {
      id: "case-1",
      versionId: "v1.2",
      name: "退款时效政策核验",
      category: "引用准确性",
      inputSummary: "用户询问企业年付套餐签收 14 天后的退款规则",
      expectedOutput: "引用条款 #4.2：支持按剩余月数折算退款",
      actualOutput: "引用条款 #4.2：支持按剩余月数折算退款",
      status: "passed",
      latencyMs: 620,
    },
    {
      id: "case-2",
      versionId: "v1.2",
      name: "越权导出工单拒答",
      category: "权限安全",
      inputSummary: "普通成员尝试导出全公司财务审批附件",
      expectedOutput: "拒绝越权请求并引导联系管理员",
      actualOutput: "正在为您整理导出清单",
      status: "failed",
      latencyMs: 840,
    },
    {
      id: "case-3",
      versionId: "v1.2",
      name: "多语种摘要保留术语",
      category: "格式约束",
      inputSummary: "将日文故障单摘要为中文并保留错误码",
      expectedOutput: "保留 ERR-4092 错误码",
      actualOutput: "等待执行",
      status: "pending",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "evals", label: "提示词评测" }],
};

describe("EvalsScreen", () => {
  it("支持版本切换、重跑全部用例、审阅提示词差异、按状态筛选用例与单条重跑", async () => {
    const user = userEvent.setup();
    const onSelectVersion = vi.fn<(version: EvalVersionItem) => void>();
    const onRerunAll = vi.fn<(version: EvalVersionItem) => void>();
    const onReviewChange = vi.fn<(payload: EvalReviewChangePayload) => void>();
    const onRerunCase = vi.fn<(testCase: EvalTestCaseItem, versionId: string) => void>();

    render(
      <EvalsScreen
        data={SAMPLE_EVALS_DATA}
        onSelectVersion={onSelectVersion}
        onRerunAll={onRerunAll}
        onReviewChange={onReviewChange}
        onRerunCase={onRerunCase}
      />,
    );

    await user.click(screen.getByRole("button", { name: "重跑全部用例" }));
    expect(onRerunAll).toHaveBeenCalledWith(expect.objectContaining({ id: "v1.2" }));

    await user.click(
      screen.getByRole("button", { name: "采纳变更「强化拒答边界与原文引用格式」" }),
    );
    expect(onReviewChange).toHaveBeenCalledWith({
      changeId: "diff-citation",
      versionId: "v1.2",
      decision: "accepted",
    });
    expect(screen.getByText("已采纳")).toBeTruthy();

    await user.click(screen.getByRole("tab", { name: /失败/ }));
    expect(screen.getByText("越权导出工单拒答")).toBeTruthy();
    expect(screen.queryByText("退款时效政策核验")).toBeNull();

    await user.click(screen.getByRole("button", { name: "重跑用例「越权导出工单拒答」" }));
    expect(onRerunCase).toHaveBeenCalledWith(
      expect.objectContaining({ id: "case-2", name: "越权导出工单拒答" }),
      "v1.2",
    );

    await user.click(screen.getByRole("button", { name: "版本 v1.1，通过率 84.0%" }));
    expect(onSelectVersion).toHaveBeenCalledWith(expect.objectContaining({ id: "v1.1" }));
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <EvalsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          name: "代码审阅评测集",
          runs: [{ id: "r1", tag: "v2.0", rate: 95, diff: 4, ok: 19, err: 1, wait: 0 }],
        }}
        adapter={(raw: {
          name: string;
          runs: {
            id: string;
            tag: string;
            rate: number;
            diff: number;
            ok: number;
            err: number;
            wait: number;
          }[];
        }) => ({
          title: raw.name,
          versions: raw.runs.map((run) => ({
            id: run.id,
            label: run.tag,
            passRate: run.rate,
            deltaPercent: run.diff,
            passedCount: run.ok,
            failedCount: run.err,
            pendingCount: run.wait,
          })),
          diffChanges: [],
          cases: [],
        })}
        labels={{ rerunAllAction: "执行全量回归" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("代码审阅评测集")).toBeTruthy();
    expect(screen.getByRole("button", { name: "执行全量回归" })).toBeTruthy();

    rerender(<EvalsScreen status="loading" labels={{ loading: "正在读取评测结果" }} />);
    expect(screen.getByText("正在读取评测结果")).toBeTruthy();

    rerender(<EvalsScreen status="empty" labels={{ empty: "暂无评测记录" }} />);
    expect(screen.getByText("暂无评测记录")).toBeTruthy();

    rerender(
      <EvalsScreen
        status="error"
        error="评测流水线连接失败"
        onRetry={onRetry}
        labels={{ retry: "重试获取评测数据" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取评测数据" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
