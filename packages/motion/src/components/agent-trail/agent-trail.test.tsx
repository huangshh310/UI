import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AgentTrail, type AgentTrailData, type AgentTrailStep } from "../../index.js";

afterEach(cleanup);

const FIVE_STEPS: readonly AgentTrailStep[] = [
  {
    id: "read-ticket",
    title: "读取缺陷工单",
    state: "done",
    tool: "工单系统",
    toolKind: "ticket",
    ms: 8000,
  },
  {
    id: "repro",
    title: "在预览环境复现崩溃",
    state: "done",
    tool: "预览环境",
    toolKind: "preview",
    ms: 34000,
  },
  {
    id: "patch",
    title: "修复结算页表单",
    state: "running",
    tool: "代码仓库",
    toolKind: "repo",
    statusText: "编辑中",
    ms: 22000,
    substeps: [
      { id: "s1", title: "定位空购物车分支", detail: "cart.ts:142", state: "done" },
      { id: "s2", title: "补充空态守卫与单测", detail: "+18 −3", state: "running" },
      { id: "s3", title: "运行结算回归测试", detail: "214/214", state: "pending" },
    ],
  },
  {
    id: "release-note",
    title: "整理变更说明",
    state: "pending",
    tool: "知识库",
    toolKind: "docs",
  },
  {
    id: "open-pr",
    title: "提交合并请求",
    state: "pending",
    tool: "代码仓库",
    toolKind: "repo",
    gate: true,
    ask: "将推送分支 fix/empty-cart 并向主干发起合并请求。",
  },
];

const BASE_TRAIL: AgentTrailData = {
  title: "修复结算页空购物车崩溃",
  agent: { name: "代码助手" },
  steps: FIVE_STEPS,
  live: false,
};

const NINE_SUBSTEPS_TRAIL: AgentTrailData = {
  title: "批处理回归验证",
  agent: { name: "代码助手" },
  live: false,
  steps: [
    {
      id: "verify",
      title: "执行全量验证",
      state: "running",
      tool: "代码仓库",
      toolKind: "repo",
      statusText: "校验中",
      ms: 64000,
      substeps: [
        { id: "n1", title: "子步骤 1", detail: "01", state: "done" },
        { id: "n2", title: "子步骤 2", detail: "02", state: "done" },
        { id: "n3", title: "子步骤 3", detail: "03", state: "done" },
        { id: "n4", title: "子步骤 4", detail: "04", state: "done" },
        { id: "n5", title: "子步骤 5", detail: "05", state: "running" },
        { id: "n6", title: "子步骤 6", detail: "06", state: "pending" },
        { id: "n7", title: "子步骤 7", detail: "07", state: "pending" },
        { id: "n8", title: "子步骤 8", detail: "08", state: "pending" },
        { id: "n9", title: "子步骤 9", detail: "09", state: "pending" },
      ],
    },
  ],
};

const WAITING_TRAIL: AgentTrailData = {
  title: "修复结算页空购物车崩溃",
  agent: { name: "代码助手" },
  live: false,
  steps: [
    FIVE_STEPS[0]!,
    FIVE_STEPS[1]!,
    { ...FIVE_STEPS[2]!, state: "done", ms: 64000 },
    { ...FIVE_STEPS[3]!, state: "done", ms: 12000 },
    { ...FIVE_STEPS[4]!, state: "waiting" },
  ],
};

interface ExternalTrailPayload {
  heading: string;
  bot: string;
  nodes: readonly {
    key: string;
    name: string;
    phase: AgentTrailStep["state"];
    elapsedMs?: number;
  }[];
}

describe("AgentTrail", () => {
  it("渲染顶栏与 5 步轨迹、完成耗时、运行中子步骤流光与虚线审批门禁", () => {
    const { container } = render(<AgentTrail data={BASE_TRAIL} />);

    expect(screen.getByText("修复结算页空购物车崩溃")).toBeTruthy();
    expect(screen.getByText("代码助手")).toBeTruthy();
    expect(container.querySelector('[data-slot="at-counter"]')?.textContent).toBe("2/5");
    expect(screen.getByText("8s")).toBeTruthy();
    expect(screen.getByText("34s")).toBeTruthy();
    expect(screen.getByText("编辑中")).toBeTruthy();
    expect(screen.getByText("22s")).toBeTruthy();
    expect(screen.getByText("需审批")).toBeTruthy();
    expect(container.querySelector('[data-slot="at-mark-gate"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="at-spark"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="at-halo"]')).toBeTruthy();
    expect(screen.getByText("定位空购物车分支")).toBeTruthy();
    expect(screen.getByText("cart.ts:142")).toBeTruthy();
    expect(screen.getByText("+18 −3")).toBeTruthy();
  });

  it("点击含子步骤的步骤行可切换子步骤展开与收起", () => {
    const history: string[][] = [];
    const { container } = render(
      <AgentTrail data={BASE_TRAIL} onExpandedChange={(ids) => history.push(ids)} />,
    );

    const toggleBtn = screen.getByRole("button", { name: /修复结算页表单/ });
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector('[data-slot="at-branch"]')).toBeTruthy();

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector('[data-slot="at-branch"]')).toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector('[data-slot="at-branch"]')).toBeTruthy();
    expect(history).toEqual([[], ["patch"]]);
  });

  it("超过 6 条子步骤时围绕运行项折叠为 5 条，支持展开全部与收起部分", () => {
    const { container } = render(<AgentTrail data={NINE_SUBSTEPS_TRAIL} />);

    expect(container.querySelectorAll('[data-slot="at-substep-row"]')).toHaveLength(5);
    expect(screen.getByRole("button", { name: "+2 条更早" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "+2 条更多" })).toBeTruthy();
    expect(screen.queryByText("子步骤 1")).toBeNull();
    expect(screen.getByText("子步骤 5")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "+2 条更早" }));
    expect(container.querySelectorAll('[data-slot="at-substep-row"]')).toHaveLength(9);
    expect(screen.getByText("子步骤 1")).toBeTruthy();
    expect(screen.getByText("子步骤 9")).toBeTruthy();

    const collapseBtn = screen.getByRole("button", { name: "收起部分" });
    fireEvent.click(collapseBtn);
    expect(container.querySelectorAll('[data-slot="at-substep-row"]')).toHaveLength(5);
    expect(screen.getByRole("button", { name: "+2 条更多" })).toBeTruthy();
  });

  it("点击待你确认展开审批抽屉并聚焦批准，按 Escape 收起并归还焦点，点击批准/拒绝触发回调", () => {
    const events: string[] = [];
    const { container } = render(
      <AgentTrail
        data={WAITING_TRAIL}
        onApprove={(id) => events.push(`approve:${id}`)}
        onDecline={(id) => events.push(`decline:${id}`)}
      />,
    );

    expect(screen.getByText("1m 4s")).toBeTruthy();
    const gateBtn = screen.getByRole("button", { name: "待你确认" });
    expect(gateBtn.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(gateBtn);
    expect(gateBtn.getAttribute("aria-expanded")).toBe("true");
    const approveBtn = screen.getByRole("button", { name: "批准" });
    expect(document.activeElement).toBe(approveBtn);
    expect(screen.getByText(/将推送分支 fix\/empty-cart/)).toBeTruthy();

    const drawer = container.querySelector('[data-slot="at-approval-drawer"]') as HTMLElement;
    fireEvent.keyDown(drawer, { key: "Escape" });
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    expect(gateBtn.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(gateBtn);

    fireEvent.click(gateBtn);
    fireEvent.click(screen.getByRole("button", { name: "批准" }));
    fireEvent.click(gateBtn);
    fireEvent.click(screen.getByRole("button", { name: "拒绝" }));

    expect(events).toEqual(["approve:open-pr", "decline:open-pr"]);
  });

  it("支持 adapter 映射外部数据以及加载、空态与错误态重试", () => {
    let retries = 0;
    const raw: ExternalTrailPayload = {
      heading: "夜间构建巡检",
      bot: "巡检助手",
      nodes: [
        { key: "lint", name: "静态规则检查", phase: "done", elapsedMs: 5000 },
        { key: "deploy", name: "同步预发环境", phase: "failed" },
      ],
    };

    const { rerender } = render(
      <AgentTrail
        data={raw}
        adapter={(src) => ({
          title: src.heading,
          agent: { name: src.bot },
          steps: src.nodes.map((node) => ({
            id: node.key,
            title: node.name,
            state: node.phase,
            ms: node.elapsedMs,
          })),
        })}
      />,
    );

    expect(screen.getByText("夜间构建巡检")).toBeTruthy();
    expect(screen.getByText("巡检助手")).toBeTruthy();
    expect(screen.getByText("5s")).toBeTruthy();
    expect(screen.getByText("执行失败")).toBeTruthy();

    rerender(<AgentTrail status="loading" />);
    expect(screen.getByText("加载执行轨迹中")).toBeTruthy();

    rerender(<AgentTrail />);
    expect(screen.getByText("暂无执行轨迹步骤")).toBeTruthy();

    rerender(
      <AgentTrail
        status="error"
        error="轨迹事件流已断开"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("轨迹事件流已断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
