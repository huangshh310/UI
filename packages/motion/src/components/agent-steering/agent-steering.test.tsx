import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentSteering, type AgentSteeringData, type SteerStep } from "../../index.js";

afterEach(cleanup);

const steps: SteerStep[] = [
  { id: "scan", title: "扫描", duration: 1400, status: "done" },
  { id: "run", title: "迁移", status: "active" },
];
const baseData: AgentSteeringData = { steps, agent: "Opus" };
const note = { id: "legacy", text: "保留旧表" };

interface JobPayload {
  worker: string;
  state: "running" | "paused" | "done";
  tasks: { key: string; name: string; state?: "done" | "active" | "pending"; ms?: number }[];
}

describe("AgentSteering", () => {
  it("输入法确认不发送，保留换行，区分下一步和立即执行", async () => {
    const user = userEvent.setup();
    const queued: string[] = [];
    const immediate: string[] = [];
    render(
      <AgentSteering
        title="迁移用户表"
        data={baseData}
        onQueue={(text) => queued.push(text)}
        onInterrupt={(text) => immediate.push(text)}
      />,
    );
    const field = screen.getByRole("textbox");
    await user.type(field, "  兼容");
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    await user.keyboard("{Shift>}{Enter}{/Shift}旧数据  {Enter}");
    expect(queued).toEqual(["兼容\n旧数据"]);
    await user.keyboard("现在执行{Control>}{Enter}{/Control}");
    await user.keyboard("补充{Meta>}{Enter}{/Meta}");
    expect(immediate).toEqual(["现在执行", "补充"]);
    await user.keyboard("取消{Escape}{Enter}");
    expect(queued).toHaveLength(1);
    expect(screen.getByRole("button", { name: "加入下一步" }).hasAttribute("disabled")).toBe(true);
  });

  it("排队指令立即执行时传递原 ID，不清空正在编辑的草稿；采纳后关联到步骤并播报", async () => {
    const user = userEvent.setup();
    const ids: string[] = [];
    const view = render(
      <AgentSteering
        title="迁移用户表"
        data={{ ...baseData, queue: [note] }}
        draft="另一条"
        onInterrupt={(_, id) => ids.push(id!)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /立即执行.*保留旧表/ }));
    expect(ids).toEqual(["legacy"]);
    expect(screen.getByDisplayValue("另一条")).toBeTruthy();
    view.rerender(
      <AgentSteering
        title="迁移用户表"
        data={{
          ...baseData,
          steps: [steps[0]!, { ...steps[1]!, notes: [{ ...note, picked: "now" }] }],
        }}
      />,
    );
    const plan = screen.getByRole("list", { name: "执行计划" });
    expect(within(plan).getByText(note.text).closest("li")?.getAttribute("aria-current")).toBe(
      "step",
    );
    expect(screen.getByRole("status").textContent).toContain(note.text);
  });

  it("受控与非受控草稿模式，任务结束后收起输入框且保留未采用的指令", async () => {
    const changes: string[] = [];
    const user = userEvent.setup();
    const view = render(
      <AgentSteering
        title="迁移用户表"
        data={{ ...baseData, runState: "paused" }}
        draft="指定版本"
        onDraftChange={(v) => changes.push(v)}
        onQueue={(v) => changes.push(v)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "加入下一步" }));
    expect(changes).toEqual(["指定版本", ""]);
    expect(screen.getByDisplayValue("指定版本")).toBeTruthy();

    view.rerender(
      <AgentSteering title="迁移用户表" data={{ ...baseData, queue: [note], runState: "done" }} />,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText(note.text)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("通过 adapter 转换接口数据并支持 labels 与 formatValue 覆盖", () => {
    const payload: JobPayload = {
      worker: "Runner-A",
      state: "running",
      tasks: [
        { key: "t1", name: "拉取代码", state: "done", ms: 2500 },
        { key: "t2", name: "运行构建", state: "active" },
      ],
    };
    render(
      <AgentSteering
        title="部署流水线"
        data={payload}
        adapter={(src: JobPayload) => ({
          agent: src.worker,
          runState: src.state,
          steps: src.tasks.map((task) => ({
            id: task.key,
            title: task.name,
            status: task.state,
            duration: task.ms,
          })),
        })}
        formatValue={(ms) => `${ms}ms`}
        labels={{ running: "Active", stepProgress: (cur, total) => `${cur}/${total}` }}
      />,
    );
    expect(screen.getByText("Runner-A")).toBeTruthy();
    expect(screen.getByText("Active")).toBeTruthy();
    expect(screen.getByText("2/2")).toBeTruthy();
    expect(screen.getByText("2500ms")).toBeTruthy();
  });

  it("缺失数据时进入空态，支持 loading 与 error 状态及重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentSteering title="迁移用户表" labels={{ empty: "等待任务分配" }} />,
    );
    expect(screen.getByText("迁移用户表")).toBeTruthy();
    expect(screen.getByText("等待任务分配")).toBeTruthy();

    rerender(<AgentSteering title="迁移用户表" status="loading" />);
    expect(document.querySelector('[data-slot="agent-steering"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <AgentSteering
        title="迁移用户表"
        status="error"
        error="连接智能体通道失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("连接智能体通道失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
