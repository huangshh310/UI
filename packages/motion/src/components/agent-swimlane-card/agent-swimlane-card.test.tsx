import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentSwimlaneCard,
  type AgentSwimlaneCardData,
  type SwimlaneAgent,
  type SwimlaneMenuItem,
  type SwimlaneStep,
} from "../../index.js";

afterEach(cleanup);

const AGENTS: readonly SwimlaneAgent[] = [
  { id: "orchestrator", name: "编排总控", color: "#0190fe" },
  { id: "frontend", name: "前端开发", color: "#8b5cf6" },
  { id: "reviewer", name: "体验审校", color: "#13b3a0" },
];

const STEPS: readonly SwimlaneStep[] = [
  { id: "plan", agent: "orchestrator", label: "规划改版任务", start: 0, end: 6 },
  { id: "build", agent: "frontend", label: "实现定价页组件", start: 6, end: 14, from: "plan" },
  { id: "audit", agent: "reviewer", label: "比对设计稿细节", start: 14, end: 21, from: "build" },
  { id: "fix", agent: "frontend", label: "修复响应断点", start: 21, end: 27, from: "audit" },
  { id: "deploy", agent: "orchestrator", label: "发布预览环境", start: 27, end: 33, from: "fix" },
];

const buildSampleData = (menuItems?: readonly SwimlaneMenuItem[]): AgentSwimlaneCardData => ({
  title: "定价页改版",
  priority: "high",
  agents: AGENTS,
  steps: STEPS,
  menuItems,
});

interface ExternalFlowPayload {
  jobTitle: string;
  level: "urgent" | "high" | "medium" | "low";
  workers: readonly { code: string; label: string }[];
  stages: readonly {
    key: string;
    owner: string;
    name: string;
    begin: number;
    finish: number;
    prev?: string;
  }[];
}

describe("AgentSwimlaneCard", () => {
  it("展开态渲染标题、进度百分比、3 条泳道、正交交接连线与 4 项底部指标", () => {
    const { container } = render(
      <AgentSwimlaneCard data={buildSampleData()} defaultOpen time={16} />,
    );

    const card = screen.getByRole("region", { name: "定价页改版" });
    expect(within(card).getByText("定价页改版")).toBeTruthy();
    expect(within(card).getByText("48%")).toBeTruthy();

    expect(container.querySelectorAll('[data-slot="swl-lane-row"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot="swl-agent-btn"]')).toHaveLength(3);

    const edges = container.querySelectorAll('[data-slot="swl-handoff-edge"]');
    expect(edges).toHaveLength(4);
    expect(
      container.querySelectorAll('[data-slot="swl-handoff-edge"][data-active="true"]'),
    ).toHaveLength(2);

    expect(container.querySelector('[data-slot="swl-fact-priority"]')?.textContent).toContain("高");
    expect(container.querySelector('[data-slot="swl-fact-runtime"]')?.textContent).toContain(
      "0:16",
    );
    expect(container.querySelector('[data-slot="swl-fact-handoffs"]')?.textContent).toContain(
      "2/4",
    );
    expect(container.querySelector('[data-slot="swl-fact-steps"]')?.textContent).toContain("2/5");
  });

  it("悬停或聚焦智能体像素按钮时显示角色名 Tooltip", () => {
    render(<AgentSwimlaneCard data={buildSampleData()} defaultOpen time={10} />);

    const frontendBtn = screen.getByRole("button", { name: "前端开发" });
    fireEvent.mouseEnter(frontendBtn);

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("前端开发");

    fireEvent.mouseLeave(frontendBtn);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.focus(frontendBtn);
    expect(screen.getByRole("tooltip").textContent).toBe("前端开发");
  });

  it("点击头部折叠为双行卡片并可再次点击展开", () => {
    const history: boolean[] = [];
    const { container } = render(
      <AgentSwimlaneCard
        data={buildSampleData()}
        defaultOpen
        time={10}
        onOpenChange={(next) => history.push(next)}
      />,
    );

    const collapseBtn = screen.getByRole("button", { name: /定价页改版/ });
    fireEvent.click(collapseBtn);

    const foldedBtn = screen.getByRole("button", { name: /展开多泳道进度/ });
    expect(foldedBtn.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelectorAll('[data-slot="swl-folded-avatar"]')).toHaveLength(3);
    expect(within(foldedBtn).getByText("前端开发")).toBeTruthy();

    fireEvent.click(foldedBtn);
    expect(screen.getByRole("region", { name: "定价页改版" })).toBeTruthy();
    expect(history).toEqual([false, true]);
  });

  it("展开态按 Escape 收起卡片并将焦点归还折叠按钮", () => {
    render(<AgentSwimlaneCard data={buildSampleData()} defaultOpen time={10} />);

    const collapseBtn = screen.getByRole("button", { name: /定价页改版/ });
    collapseBtn.focus();
    fireEvent.keyDown(collapseBtn, { key: "Escape" });

    const foldedBtn = screen.getByRole("button", { name: /展开多泳道进度/ });
    expect(document.activeElement).toBe(foldedBtn);
  });

  it("点击更多操作打开菜单并支持键盘方向键与回车触发 onSelect", () => {
    const picked: string[] = [];
    const menuItems: SwimlaneMenuItem[] = [
      { id: "copy", label: "复制链接", onSelect: () => picked.push("copy") },
      { id: "dup", label: "复制副本", onSelect: () => picked.push("dup") },
      { id: "archive", label: "归档", danger: true, onSelect: () => picked.push("archive") },
    ];
    render(<AgentSwimlaneCard data={buildSampleData(menuItems)} defaultOpen time={12} />);

    const menuTrigger = screen.getByRole("button", { name: "更多操作" });
    fireEvent.click(menuTrigger);

    const menu = screen.getByRole("menu", { name: "更多操作" });
    const items = within(menu).getAllByRole("menuitem");
    expect(items).toHaveLength(3);
    expect(document.activeElement).toBe(items[0]);

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);
    fireEvent.keyDown(items[1]!, { key: "Enter" });

    expect(picked).toEqual(["dup"]);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(menuTrigger);
  });

  it("支持通过 adapter 映射外部负载并验证空态、加载态与错误态重试", () => {
    let retries = 0;
    const payload: ExternalFlowPayload = {
      jobTitle: "版本发布巡检",
      level: "urgent",
      workers: [
        { code: "lead", label: "发布官" },
        { code: "qa", label: "回归校验" },
      ],
      stages: [
        { key: "s1", owner: "lead", name: "生成变更单", begin: 0, finish: 8 },
        { key: "s2", owner: "qa", name: "执行冒烟回归", begin: 8, finish: 20, prev: "s1" },
      ],
    };

    const { rerender } = render(
      <AgentSwimlaneCard
        data={payload}
        adapter={(src) => ({
          title: src.jobTitle,
          priority: src.level,
          agents: src.workers.map((w) => ({ id: w.code, name: w.label })),
          steps: src.stages.map((s) => ({
            id: s.key,
            agent: s.owner,
            label: s.name,
            start: s.begin,
            end: s.finish,
            from: s.prev,
          })),
        })}
        defaultOpen
        time={10}
      />,
    );

    expect(screen.getByRole("region", { name: "版本发布巡检" })).toBeTruthy();
    expect(screen.getByText("紧急")).toBeTruthy();
    expect(screen.getByText("1/1")).toBeTruthy();

    rerender(<AgentSwimlaneCard />);
    expect(screen.getByText("暂无任务泳道数据")).toBeTruthy();

    rerender(<AgentSwimlaneCard status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentSwimlaneCard
        status="error"
        error="任务流订阅中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("任务流订阅中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
