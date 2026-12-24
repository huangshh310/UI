import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentTaskCard,
  type AgentTaskAgent,
  type AgentTaskCardData,
  type AgentTaskMenuItem,
  type AgentTaskSubtask,
} from "../../index.js";

afterEach(cleanup);

const AGENTS: readonly AgentTaskAgent[] = [
  { id: "researcher", name: "调研助手", color: "#0190fe" },
  { id: "planner", name: "规划助手", color: "#f28a2e" },
  { id: "engineer", name: "研发助手", color: "#13b3a0" },
  { id: "auditor", name: "巡检助手", color: "#8b5cf6" },
];

const SUBTASKS: readonly AgentTaskSubtask[] = [
  { id: "s1", label: "调研竞品定价结构", state: "done", agentId: "researcher" },
  {
    id: "s2",
    label: "撰写分层方案文案",
    state: "live",
    agentId: "planner",
    activity: ["正在校对专业版文案语调", "核对年付折扣说明"],
    retries: 2,
    retry: { count: 2, reason: "语调偏正式" },
  },
  { id: "s3", label: "实现响应式定价卡片", state: "todo", agentId: "engineer" },
  { id: "s4", label: "执行无障碍巡检", state: "todo", agentId: "auditor" },
];

const buildSampleData = (menuItems?: readonly AgentTaskMenuItem[]): AgentTaskCardData => ({
  title: "定价页改版",
  priority: "urgent",
  runtime: "1分 42秒",
  progress: 42,
  agents: AGENTS,
  subtasks: SUBTASKS,
  menuItems,
});

interface ExternalTaskPayload {
  name: string;
  severity: "urgent" | "high" | "medium" | "low";
  stateText: string;
  pct: number;
  crew: readonly { code: string; title: string }[];
  items: readonly {
    key: string;
    desc: string;
    phase: "todo" | "live" | "done";
    owner: string;
    attempts?: number;
  }[];
}

describe("AgentTaskCard", () => {
  it("折叠双行态渲染摘要、最多 3 枚智能体芯片与 +N 计数，点击展开并支持无 runtime 回退", () => {
    const history: boolean[] = [];
    const menuItems: AgentTaskMenuItem[] = [
      { id: "copy", label: "复制链接" },
      { id: "archive", label: "归档", danger: true },
    ];
    const { container, rerender } = render(
      <AgentTaskCard
        data={buildSampleData(menuItems)}
        onOpenChange={(next) => history.push(next)}
      />,
    );

    const foldedBtn = screen.getByRole("button", { name: /展开子任务进度/ });
    expect(foldedBtn.getAttribute("aria-expanded")).toBe("false");
    expect(within(foldedBtn).getByText("定价页改版")).toBeTruthy();
    expect(within(foldedBtn).getByText("42%")).toBeTruthy();
    expect(within(foldedBtn).getByText("紧急")).toBeTruthy();
    expect(within(foldedBtn).getByText("1分 42秒")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="atc-folded-chip"]')).toHaveLength(3);
    expect(container.querySelector('[data-slot="atc-folded-overflow"]')?.textContent).toBe("+1");

    const menuTrigger = screen.getByRole("button", { name: "更多操作" });
    expect(foldedBtn.contains(menuTrigger)).toBe(false);

    rerender(
      <AgentTaskCard
        data={{ ...buildSampleData(), runtime: undefined, status: "队列审批中" }}
        onOpenChange={(next) => history.push(next)}
      />,
    );
    expect(screen.getByText("队列审批中")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /展开子任务进度/ }));
    expect(screen.getByRole("region", { name: "定价页改版" })).toBeTruthy();
    expect(history).toEqual([true]);
  });

  it("展开态渲染分叉重试 SVG 轨道、渐变短桩、元数据列表与底栏智能体胶囊", () => {
    const { container } = render(<AgentTaskCard data={buildSampleData()} defaultOpen />);

    const card = screen.getByRole("region", { name: "定价页改版" });
    expect(within(card).getByText("正在校对专业版文案语调")).toBeTruthy();
    expect(within(card).getByText("×2")).toBeTruthy();
    expect(within(card).getByText("语调偏正式")).toBeTruthy();

    const stubs = container.querySelectorAll('[data-slot="atc-retry-stub"]');
    expect(stubs).toHaveLength(1);
    const gradient = container.querySelector("linearGradient");
    expect(gradient?.getAttribute("gradientUnits")).toBe("userSpaceOnUse");

    const segments = Array.from(container.querySelectorAll('[data-slot="atc-rail-segment"]'));
    expect(segments.some((el) => el.getAttribute("d")?.includes(" C "))).toBe(true);
    expect(container.querySelectorAll('[data-slot="atc-node-dot"]')).toHaveLength(4);

    expect(container.querySelector("dl")?.textContent).toContain("优先级");
    expect(container.querySelector("dl")?.textContent).toContain("运行时长");
    expect(container.querySelectorAll('[data-slot="atc-agent-pill"]')).toHaveLength(4);
    expect(within(card).getByText("调研助手")).toBeTruthy();
    expect(within(card).getByText("研发助手")).toBeTruthy();
  });

  it("操作菜单支持展开、方向键/Home/End 导航、Escape 关闭以及点击触发回调", () => {
    const picked: string[] = [];
    const menuItems: AgentTaskMenuItem[] = [
      { id: "copy", label: "复制链接", onSelect: () => picked.push("copy") },
      { id: "retry-all", label: "重新执行", onSelect: () => picked.push("retry-all") },
      { id: "archive", label: "归档任务", danger: true, onSelect: () => picked.push("archive") },
    ];
    render(<AgentTaskCard data={buildSampleData(menuItems)} defaultOpen />);

    const trigger = screen.getByRole("button", { name: "更多操作" });
    fireEvent.click(trigger);

    const menu = screen.getByRole("menu", { name: "更多操作" });
    const items = within(menu).getAllByRole("menuitem");
    expect(items).toHaveLength(3);
    expect(document.activeElement).toBe(items[0]);

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);
    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement).toBe(items[2]);
    fireEvent.keyDown(menu, { key: "Home" });
    expect(document.activeElement).toBe(items[0]);
    fireEvent.keyDown(menu, { key: "Escape" });

    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: "归档任务" }));
    expect(picked).toEqual(["archive"]);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("展开态按 Escape 收起卡片并将焦点归还折叠按钮", () => {
    render(<AgentTaskCard data={buildSampleData()} defaultOpen />);

    const collapseBtn = screen.getByRole("button", { name: /定价页改版/ });
    collapseBtn.focus();
    fireEvent.keyDown(collapseBtn, { key: "Escape" });

    const foldedBtn = screen.getByRole("button", { name: /展开子任务进度/ });
    expect(document.activeElement).toBe(foldedBtn);
  });

  it("支持通过 adapter 映射外部数据并覆盖加载、空态与错误态重试", () => {
    let retryCount = 0;
    const payload: ExternalTaskPayload = {
      name: "发布前回归巡检",
      severity: "high",
      stateText: "巡检进行中",
      pct: 65,
      crew: [
        { code: "lead", title: "编排助手" },
        { code: "qa", title: "质量助手" },
      ],
      items: [
        { key: "k1", desc: "锁定发布范围", phase: "done", owner: "lead" },
        { key: "k2", desc: "执行核心回归", phase: "live", owner: "qa", attempts: 2 },
      ],
    };

    const { rerender } = render(
      <AgentTaskCard
        data={payload}
        adapter={(src) => ({
          title: src.name,
          priority: src.severity,
          status: src.stateText,
          progress: src.pct,
          agents: src.crew.map((c) => ({ id: c.code, name: c.title })),
          subtasks: src.items.map((item) => ({
            id: item.key,
            label: item.desc,
            state: item.phase,
            agentId: item.owner,
            retries: item.attempts,
          })),
        })}
        defaultOpen
      />,
    );

    expect(screen.getByRole("region", { name: "发布前回归巡检" })).toBeTruthy();
    expect(screen.getByText("巡检进行中")).toBeTruthy();
    expect(screen.getByText("65%")).toBeTruthy();

    rerender(<AgentTaskCard />);
    expect(screen.getByText("暂无智能体任务数据")).toBeTruthy();

    rerender(<AgentTaskCard status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentTaskCard
        status="error"
        error="任务订阅通道已断开"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("任务订阅通道已断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
