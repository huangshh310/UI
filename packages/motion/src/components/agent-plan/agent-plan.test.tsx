import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentPlan, type PlanStep } from "../../index.js";

afterEach(cleanup);

const baseSteps: PlanStep[] = [
  { id: "s1", title: "拉取 Q3 营收", detail: "月度营收与留存", tool: "stripe.query" },
  { id: "s2", title: "汇总产品发布", detail: "已上线项目", tool: "linear.search" },
  { id: "s3", title: "起草备忘录", detail: "成果与风险", tool: "docs.write" },
];

describe("AgentPlan", () => {
  it("草稿模式下支持添加、键盘重命名、Alt+方向键重排、删除与运行计划", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn<(steps: PlanStep[]) => void>();
    const onCancel = vi.fn<() => void>();

    render(
      <AgentPlan
        title="准备 Q3 董事会汇报"
        estimate="~2 分钟"
        defaultSteps={baseSteps}
        onRun={onRun}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText("准备 Q3 董事会汇报")).toBeTruthy();
    expect(screen.getByText("~2 分钟")).toBeTruthy();

    // 添加步骤并保持输入框就绪
    const addInput = screen.getByPlaceholderText("添加步骤");
    await user.type(addInput, "发送给审阅人{Enter}");
    expect(screen.getByText("发送给审阅人")).toBeTruthy();
    expect((addInput as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(addInput);

    // 键盘 Alt+ArrowDown 重排第一步到第二步
    const items = screen.getAllByRole("listitem");
    items[0]!.focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const afterMove = screen.getAllByRole("listitem");
    expect(afterMove[0]!.textContent).toContain("汇总产品发布");
    expect(afterMove[1]!.textContent).toContain("拉取 Q3 营收");

    // 按 Enter 重命名再按 Enter 保存
    await user.keyboard("{Enter}");
    const renameInput = screen.getByRole("textbox", { name: /重命名步骤/ });
    await user.clear(renameInput);
    await user.type(renameInput, "拉取核心营收指标{Enter}");
    expect(screen.getByText("拉取核心营收指标")).toBeTruthy();

    // 删除最后一步
    await user.click(screen.getByRole("button", { name: /删除步骤：发送给审阅人/ }));
    expect(screen.queryByText("发送给审阅人")).toBeNull();

    // 点击运行计划传回最终顺序
    await user.click(screen.getByRole("button", { name: /运行计划/ }));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onRun.mock.calls[0]![0]!.map((s) => s.title)).toEqual([
      "汇总产品发布",
      "拉取核心营收指标",
      "起草备忘录",
    ]);

    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("运行与失败状态下展示进度、aria-current 与从此处重试按钮", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<(id: string) => void>();
    const onRun = vi.fn<(steps: PlanStep[]) => void>();
    const runningSteps: PlanStep[] = [
      { id: "s1", title: "拉取数据", status: "done", duration: "1.2s" },
      { id: "s2", title: "生成报告", status: "running" },
      { id: "s3", title: "写入文档", status: "failed", error: "令牌已过期" },
    ];

    const { rerender } = render(
      <AgentPlan
        title="季度汇报"
        steps={runningSteps}
        status="running"
        onRetry={onRetry}
        onRun={onRun}
      />,
    );

    const items = screen.getAllByRole("listitem");
    expect(items[1]!.getAttribute("aria-current")).toBe("step");
    expect(screen.getByText("1.2s")).toBeTruthy();
    expect(screen.getByText("令牌已过期")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /从此处重试/ }));
    expect(onRetry).toHaveBeenCalledWith("s3");

    rerender(
      <AgentPlan
        title="季度汇报"
        steps={runningSteps.map((s) => ({ ...s, status: "done", duration: "1.0s" }))}
        status="done"
        onRun={onRun}
      />,
    );
    await user.click(screen.getByRole("button", { name: /重新运行/ }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });
});
