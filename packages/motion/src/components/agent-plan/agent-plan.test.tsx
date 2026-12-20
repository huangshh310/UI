import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentPlan, type AgentPlanData, type PlanStep } from "../../index.js";

afterEach(cleanup);

const baseSteps: PlanStep[] = [
  { id: "s1", title: "拉取 Q3 营收", detail: "月度营收与留存", tool: "stripe.query" },
  { id: "s2", title: "汇总产品发布", detail: "已上线项目", tool: "linear.search" },
  { id: "s3", title: "起草备忘录", detail: "成果与风险", tool: "docs.write" },
];

interface RawWorkflowPlan {
  eta: string;
  tasks: { key: string; name: string; action: string; state?: "pending" | "running" | "done" }[];
}

describe("AgentPlan", () => {
  it("草稿模式下支持添加、键盘重命名、Alt+方向键重排、删除与运行计划", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn<(steps: PlanStep[]) => void>();
    const onCancel = vi.fn<() => void>();
    const onStepsChange = vi.fn<(steps: PlanStep[]) => void>();

    render(
      <AgentPlan
        title="准备 Q3 董事会汇报"
        estimate="~2 分钟"
        data={{ steps: baseSteps }}
        onStepsChange={onStepsChange}
        onRun={onRun}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole("heading", { name: "准备 Q3 董事会汇报" })).toBeTruthy();
    expect(screen.getByText("~2 分钟")).toBeTruthy();

    const addInput = screen.getByPlaceholderText("添加步骤");
    await user.type(addInput, "发送给审阅人{Enter}");
    expect(screen.getByText("发送给审阅人")).toBeTruthy();
    expect((addInput as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(addInput);

    const items = screen.getAllByRole("listitem");
    items[0]!.focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const afterMove = screen.getAllByRole("listitem");
    expect(afterMove[0]!.textContent).toContain("汇总产品发布");
    expect(afterMove[1]!.textContent).toContain("拉取 Q3 营收");

    await user.keyboard("{Enter}");
    const renameInput = screen.getByRole("textbox", { name: /重命名步骤/ });
    await user.clear(renameInput);
    await user.type(renameInput, "拉取核心营收指标{Enter}");
    expect(screen.getByText("拉取核心营收指标")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /删除步骤：发送给审阅人/ }));
    expect(screen.queryByText("发送给审阅人")).toBeNull();
    expect(onStepsChange).toHaveBeenCalled();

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

  it("支持通过 adapter 转换自有接口数据并覆盖 labels 与 formatValue", () => {
    const raw: RawWorkflowPlan = {
      eta: "~45 秒",
      tasks: [
        { key: "t1", name: "扫描仓库依赖", action: "pnpm.audit" },
        { key: "t2", name: "生成升级补丁", action: "git.patch" },
      ],
    };
    render(
      <AgentPlan
        title="安全修复计划"
        data={raw}
        adapter={(source: RawWorkflowPlan): AgentPlanData => ({
          estimate: source.eta,
          steps: source.tasks.map((t) => ({
            id: t.key,
            title: t.name,
            tool: t.action,
            status: t.state,
          })),
        })}
        formatValue={(n) => `${n}项`}
        labels={{ stepCount: (c) => `共 ${c} 待执行` }}
      />,
    );
    expect(screen.getByText("共 2项 待执行")).toBeTruthy();
    expect(screen.getByText("~45 秒")).toBeTruthy();
    expect(screen.getByText("扫描仓库依赖")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /运行计划/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "取消" })).toBeNull();
  });

  it("缺省数据进入空态，支持 loading/error 状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentPlan title="季度汇报" labels={{ empty: "尚未生成执行计划" }} />,
    );
    expect(screen.getByRole("heading", { name: "季度汇报" })).toBeTruthy();
    expect(screen.getByText("尚未生成执行计划")).toBeTruthy();

    rerender(<AgentPlan title="季度汇报" status="loading" />);
    expect(screen.getByRole("heading", { name: "季度汇报" })).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentPlan title="季度汇报" status="error" error="计划生成接口超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("计划生成接口超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("运行与失败状态下展示进度、aria-current 与从此处重试按钮", async () => {
    const user = userEvent.setup();
    const onStepRetry = vi.fn<(id: string) => void>();
    const onRun = vi.fn<(steps: PlanStep[]) => void>();
    const runningSteps: PlanStep[] = [
      { id: "s1", title: "拉取数据", status: "done", duration: "1.2s" },
      { id: "s2", title: "生成报告", status: "running" },
      { id: "s3", title: "写入文档", status: "failed", error: "令牌已过期" },
    ];

    const { rerender } = render(
      <AgentPlan
        title="季度汇报"
        data={{ steps: runningSteps }}
        phase="running"
        onStepRetry={onStepRetry}
        onRun={onRun}
      />,
    );

    const items = screen.getAllByRole("listitem");
    expect(items[1]!.getAttribute("aria-current")).toBe("step");
    expect(screen.getByText("1.2s")).toBeTruthy();
    expect(screen.getByText("令牌已过期")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /从此处重试/ }));
    expect(onStepRetry).toHaveBeenCalledWith("s3");

    rerender(
      <AgentPlan
        title="季度汇报"
        data={{ steps: runningSteps.map((s) => ({ ...s, status: "done", duration: "1.0s" })) }}
        phase="done"
        onRun={onRun}
      />,
    );
    await user.click(screen.getByRole("button", { name: /重新运行/ }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });
});
