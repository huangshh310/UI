import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HandoffSwimlanes,
  type HandoffSwimlanesData,
  type SwimLane,
  type SwimTask,
} from "../../index.js";

const LANES: SwimLane[] = [
  {
    id: "you",
    name: "负责人",
    kind: "person",
    role: "审批人",
    description: "负责发起任务与最终发布签核",
  },
  {
    id: "planner",
    name: "规划",
    kind: "agent",
    role: "任务拆解",
    tone: "blue",
    description: "把需求拆解为并行子任务",
  },
  {
    id: "coder",
    name: "开发",
    kind: "agent",
    role: "编写代码",
    tone: "violet",
    description: "修改计费逻辑并补充单测",
  },
  {
    id: "writer",
    name: "文档",
    kind: "agent",
    role: "变更日志",
    tone: "teal",
    description: "整理本次发布的更新说明",
  },
  {
    id: "reviewer",
    name: "评审",
    kind: "agent",
    role: "代码审查",
    tone: "green",
    description: "核验 PR 边界条件与测试",
  },
  {
    id: "deploy",
    name: "发布平台",
    kind: "tool",
    role: "生产部署",
    description: "执行生产构建与灰度发布",
  },
];

const TASKS: SwimTask[] = [
  { id: "start", lane: "you", kind: "start", title: "发起流程", status: "done", after: [] },
  {
    id: "split",
    lane: "planner",
    title: "拆分子任务",
    status: "done",
    duration: "18s",
    after: ["start"],
    detail: "将账单精度修复拆分为代码与文档两条分支。",
  },
  {
    id: "code",
    lane: "coder",
    title: "修复账单舍入",
    status: "done",
    duration: "2m 40s",
    after: ["split"],
    detail: "改为按整张账单统一舍入，提交 PR #482。",
  },
  {
    id: "docs",
    lane: "writer",
    title: "起草更新日志",
    status: "done",
    duration: "42s",
    after: ["split"],
    detail: "编写面向客户的计费精度修复说明。",
  },
  {
    id: "review",
    lane: "reviewer",
    title: "审查 PR #482",
    status: "done",
    duration: "1m 12s",
    after: ["code"],
    detail: "全部单测与边界精度断言通过。",
  },
  {
    id: "gate",
    lane: "you",
    kind: "gate",
    title: "批准生产部署",
    status: "waiting",
    after: ["docs", "review"],
    detail: "PR #482 与更新日志均已就绪，确认后触发部署。",
  },
  {
    id: "ship",
    lane: "deploy",
    title: "部署至生产",
    status: "queued",
    after: ["gate"],
    detail: "推送生产环境并验证健康检查。",
  },
  { id: "end", lane: "you", kind: "end", title: "流程完成", status: "queued", after: ["ship"] },
];

const DATA: HandoffSwimlanesData = { lanes: LANES, tasks: TASKS };

afterEach(cleanup);

describe("HandoffSwimlanes", () => {
  it("渲染标题、进度计数（仅统计 task 与 gate）、等待审批状态与全部泳道节点", () => {
    const ref = createRef<HTMLElement>();
    render(<HandoffSwimlanes ref={ref} title="发布账单精度修复" data={DATA} />);

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByText("发布账单精度修复")).toBeTruthy();
    expect(screen.getByText("4 / 6")).toBeTruthy();
    expect(screen.getByText("等待审批")).toBeTruthy();

    expect(screen.getByRole("button", { name: "开发，编写代码" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /修复账单舍入/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /批准生产部署/ })).toBeTruthy();
  });

  it("点击任务块打开详情浮层，展示耗时、上下游交接关系，并支持 Esc 关闭归还焦点", async () => {
    const onSelect = vi.fn<(task: SwimTask | null) => void>();
    const onSelectedTaskIdChange = vi.fn<(taskId: string | null) => void>();
    render(
      <HandoffSwimlanes
        data={DATA}
        onSelect={onSelect}
        onSelectedTaskIdChange={onSelectedTaskIdChange}
      />,
    );

    const codeBtn = screen.getByRole("button", { name: /修复账单舍入/ });
    await userEvent.click(codeBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("修复账单舍入");
    expect(dialog.textContent).toContain("2m 40s");
    expect(dialog.textContent).toContain("规划");
    expect(dialog.textContent).toContain("评审");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "code" }));
    expect(onSelectedTaskIdChange).toHaveBeenCalledWith("code");

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(codeBtn);
    expect(onSelect).toHaveBeenLastCalledWith(null);
    expect(onSelectedTaskIdChange).toHaveBeenLastCalledWith(null);
  });

  it("支持受控 selectedTaskId 控制任务详情展开", async () => {
    const { rerender } = render(<HandoffSwimlanes data={DATA} selectedTaskId="code" />);
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("修复账单舍入");

    rerender(<HandoffSwimlanes data={DATA} selectedTaskId={null} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("点击审批门节点打开就地审批浮层，未提供回调时不渲染按钮，提供时触发批准与拒绝回调", async () => {
    const { unmount } = render(<HandoffSwimlanes data={DATA} />);
    await userEvent.click(screen.getByRole("button", { name: /批准生产部署/ }));
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    expect(screen.queryByRole("button", { name: "拒绝" })).toBeNull();
    unmount();

    const onApprove = vi.fn<(task: SwimTask) => void>();
    const onReject = vi.fn<(task: SwimTask) => void>();
    render(<HandoffSwimlanes data={DATA} onApprove={onApprove} onReject={onReject} />);

    await userEvent.click(screen.getByRole("button", { name: /批准生产部署/ }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("文档");
    expect(dialog.textContent).toContain("评审");
    expect(dialog.textContent).toContain("发布平台");

    await userEvent.click(screen.getByRole("button", { name: "批准" }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: "gate" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /批准生产部署/ }));
    await userEvent.click(await screen.findByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ id: "gate" }));
  });

  it("点击泳道标签展示 2x2 统计网格（任务数、已完成、转入、转出）", async () => {
    render(<HandoffSwimlanes data={DATA} />);

    await userEvent.click(screen.getByRole("button", { name: /开发.*编写代码/ }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("智能体");
    expect(dialog.textContent).toContain("修改计费逻辑并补充单测");
    expect(dialog.textContent).toContain("任务数");
    expect(dialog.textContent).toContain("转入交接");
    expect(dialog.textContent).toContain("转出交接");
  });

  it("容错处理：忽略无效泳道与循环依赖，不崩溃且正常渲染有效节点", () => {
    const cyclic: SwimTask[] = [
      { id: "a", lane: "planner", title: "步骤 A", status: "done", after: ["b"] },
      { id: "b", lane: "coder", title: "步骤 B", status: "active", after: ["a"] },
      { id: "ghost", lane: "not-exist", title: "幽灵节点", status: "queued" },
    ];
    render(<HandoffSwimlanes data={{ lanes: LANES, tasks: cyclic }} />);

    expect(screen.getByRole("button", { name: /步骤 A/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /步骤 B/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /幽灵节点/ })).toBeNull();
    expect(screen.getByText("运行中")).toBeTruthy();
  });

  it("支持 adapter 转换、formatValue 与 labels 覆盖", () => {
    interface RawWorkflow {
      actors: { key: string; label: string }[];
      nodes: { key: string; owner: string; name: string; state: "done" | "active" }[];
    }
    const raw: RawWorkflow = {
      actors: [
        { key: "p1", label: "Planner" },
        { key: "p2", label: "Coder" },
      ],
      nodes: [
        { key: "n1", owner: "p1", name: "Draft plan", state: "done" },
        { key: "n2", owner: "p2", name: "Write patch", state: "active" },
      ],
    };

    render(
      <HandoffSwimlanes
        data={raw}
        adapter={(src: RawWorkflow): HandoffSwimlanesData => ({
          lanes: src.actors.map((a) => ({ id: a.key, name: a.label })),
          tasks: src.nodes.map((n) => ({
            id: n.key,
            lane: n.owner,
            title: n.name,
            status: n.state,
          })),
        })}
        formatValue={(v) => `#${v}`}
        labels={{
          title: "Workflow Swimlanes",
          runStatus: {
            idle: "Idle",
            running: "Running",
            waiting: "Pending",
            done: "Done",
            failed: "Failed",
          },
        }}
      />,
    );

    expect(screen.getByText("Workflow Swimlanes")).toBeTruthy();
    expect(screen.getByText("#1 / #2")).toBeTruthy();
    expect(screen.getByText("Running")).toBeTruthy();
  });

  it("空数据自动进入空态，loading/error 状态保持标题栏可见并支持 onRetry", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<HandoffSwimlanes title="发布账单精度修复" />);
    expect(screen.getByText("发布账单精度修复")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    rerender(
      <HandoffSwimlanes
        title="发布账单精度修复"
        status="loading"
        labels={{ loading: "正在加载泳道图" }}
      />,
    );
    expect(screen.getByText("发布账单精度修复")).toBeTruthy();
    expect(screen.getByText("正在加载泳道图")).toBeTruthy();

    rerender(
      <HandoffSwimlanes
        title="发布账单精度修复"
        status="error"
        error="工作流拓扑接口异常"
        onRetry={onRetry}
        labels={{ retry: "重试获取" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("工作流拓扑接口异常");
    await userEvent.click(screen.getByRole("button", { name: "重试获取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
