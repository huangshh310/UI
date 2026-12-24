import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AgentMonitor, type AgentMonitorData, type AgentRunStep } from "../../index.js";

afterEach(cleanup);

const BASE_STEPS: readonly AgentRunStep[] = [
  {
    id: "collect",
    label: "收集 v3.2 变更单",
    state: "done",
    kind: "search",
    since: 0,
    took: 4,
    tool: "changelog.collect",
    detail: "扫描最近 18 条已合并提交并按模块分组。",
    output: "collected 18 commits (feat: 9, fix: 6, perf: 3)",
  },
  {
    id: "notes",
    label: "生成版本更新日志",
    state: "done",
    kind: "edit",
    since: 4,
    took: 6,
    tool: "release.notes",
    detail: "按发版模板写入 CHANGELOG.md 并核验链接。",
    output: "updated CHANGELOG.md (+64 -12)",
  },
  {
    id: "regress",
    label: "运行回归测试集",
    state: "running",
    kind: "run",
    since: 10,
    took: 9,
    tool: "test.runner",
    detail: "执行核心单元与端到端冒烟用例。",
    output: "passed 142/148 suites, running checkout-e2e...",
  },
  {
    id: "publish",
    label: "等待审批：发布正式版 v3.2.0",
    state: "queued",
    kind: "run",
    since: 19,
    took: 0,
    tool: "release.cli",
    detail: "发布正式版本包并更新 latest 标签。",
  },
];

const RUNNING_DATA: AgentMonitorData = {
  agent: { name: "发版值守", role: "自动发版管线" },
  state: "running",
  steps: BASE_STEPS,
  elapsed: 19,
  cost: 0.024,
  live: false,
};

const WAITING_DATA: AgentMonitorData = {
  agent: { name: "发版值守", role: "自动发版管线" },
  state: "waiting",
  steps: [
    BASE_STEPS[0]!,
    BASE_STEPS[1]!,
    { ...BASE_STEPS[2]!, state: "done", took: 11 },
    { ...BASE_STEPS[3]!, state: "running", since: 21, took: 2 },
  ],
  elapsed: 23,
  cost: 0.031,
  ask: {
    title: "等待审批：发布正式版 v3.2.0",
    command: "release publish v3.2.0 --latest",
  },
};

interface ExternalRunPayload {
  workerName: string;
  workerRole: string;
  phase: AgentMonitorData["state"];
  seconds: number;
  usd: number;
  tasks: readonly {
    key: string;
    title: string;
    status: AgentRunStep["state"];
    toolName: string;
    durationSec: number;
  }[];
  errorText?: string;
}

describe("AgentMonitor", () => {
  it("渲染运行态四层结构：顶栏、活动槽、分段耗时条与步骤列表", () => {
    const { container } = render(<AgentMonitor data={RUNNING_DATA} />);

    expect(screen.getByText("发版值守")).toBeTruthy();
    expect(screen.getByText("自动发版管线")).toBeTruthy();
    expect(screen.getByText("$0.024")).toBeTruthy();
    expect(screen.getByText("运行中")).toBeTruthy();

    const well = container.querySelector('[data-slot="am-well"]');
    expect(well?.textContent).toContain("运行回归测试集");
    expect(well?.textContent).toContain("0:19");

    const strip = screen.getByRole("group", { name: /运行耗时分布条/ });
    expect(strip).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="am-step-row"]')).toHaveLength(4);
    expect(container.querySelector('[data-slot="am-step-counter"]')?.textContent).toBe("2/4");
  });

  it("支持点击暂停、继续与取消操作按钮触发回调", () => {
    const events: string[] = [];
    const { rerender } = render(
      <AgentMonitor
        data={RUNNING_DATA}
        onPause={() => events.push("pause")}
        onResume={() => events.push("resume")}
        onCancel={() => events.push("cancel")}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "暂停" }));
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(events).toEqual(["pause", "cancel"]);

    rerender(
      <AgentMonitor
        data={{ ...RUNNING_DATA, state: "paused" }}
        onResume={() => events.push("resume")}
        onCancel={() => events.push("cancel")}
      />,
    );

    expect(screen.getByText(/已暂停 · 运行回归测试集/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    expect(events).toEqual(["pause", "cancel", "resume"]);
  });

  it("点击步骤行展开四列详情，按 Escape 优先关闭详情", () => {
    const { container } = render(<AgentMonitor data={RUNNING_DATA} />);

    const rowBtn = screen.getByRole("button", { name: /生成版本更新日志/, expanded: false });
    expect(rowBtn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(rowBtn);

    expect(rowBtn.getAttribute("aria-expanded")).toBe("true");
    const detail = container.querySelector('[data-slot="am-step-detail"]');
    expect(detail).toBeTruthy();
    expect(within(detail as HTMLElement).getByText("release.notes")).toBeTruthy();
    expect(within(detail as HTMLElement).getByText("开始")).toBeTruthy();
    expect(within(detail as HTMLElement).getByText("耗时")).toBeTruthy();
    expect(within(detail as HTMLElement).getByText("占比")).toBeTruthy();
    expect(within(detail as HTMLElement).getByText("状态")).toBeTruthy();
    expect(within(detail as HTMLElement).getByText(/updated CHANGELOG\.md/)).toBeTruthy();

    fireEvent.keyDown(detail as HTMLElement, { key: "Escape" });
    expect(container.querySelector('[data-slot="am-step-detail"]')).toBeNull();
    expect(rowBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("waiting 态渲染命令胶囊并支持点击与键盘快捷键确认或拒绝", () => {
    const actions: string[] = [];
    const { container } = render(
      <AgentMonitor
        data={WAITING_DATA}
        onAllow={() => actions.push("allow")}
        onDecline={() => actions.push("decline")}
      />,
    );

    expect(screen.getByText("需你确认")).toBeTruthy();
    expect(container.querySelector('[data-slot="am-ask-command"]')?.textContent).toBe(
      "release publish v3.2.0 --latest",
    );

    fireEvent.click(screen.getByRole("button", { name: /允许/ }));
    fireEvent.click(screen.getByRole("button", { name: /拒绝/ }));

    const card = screen.getByRole("region", { name: "发版值守" });
    fireEvent.keyDown(card, { key: "Enter" });
    fireEvent.keyDown(card, { key: "Escape" });

    expect(actions).toEqual(["allow", "decline", "allow", "decline"]);
  });

  it("支持折叠为 44px 紧凑条后再点击或按 Enter 展开并聚焦顶栏折叠按钮", () => {
    const history: boolean[] = [];
    const { container } = render(
      <AgentMonitor data={RUNNING_DATA} onFoldedChange={(next) => history.push(next)} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "折叠为紧凑条" }));
    expect(container.querySelector('[data-slot="am-folded"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="am-tool-stack"]')).toBeTruthy();
    expect(history).toEqual([true]);

    const expandBtn = screen.getByRole("button", { name: /发版值守，运行中/ });
    fireEvent.click(expandBtn);

    const collapseBtn = screen.getByRole("button", { name: "折叠为紧凑条" });
    expect(document.activeElement).toBe(collapseBtn);
    expect(history).toEqual([true, false]);
  });

  it("支持 adapter 映射外部负载以及加载、空态与错误态重试", () => {
    let retryCount = 0;
    const raw: ExternalRunPayload = {
      workerName: "巡检专员",
      workerRole: "生产探活",
      phase: "failed",
      seconds: 14,
      usd: 0.008,
      tasks: [
        {
          key: "probe",
          title: "探测网关延迟",
          status: "failed",
          toolName: "health.probe",
          durationSec: 14,
        },
      ],
      errorText: "区域节点返回 503",
    };

    const { rerender } = render(
      <AgentMonitor
        data={raw}
        adapter={(src) => ({
          agent: { name: src.workerName, role: src.workerRole },
          state: src.phase,
          elapsed: src.seconds,
          cost: src.usd,
          outcome: src.errorText ? { error: src.errorText } : undefined,
          steps: src.tasks.map((item) => ({
            id: item.key,
            label: item.title,
            state: item.status,
            tool: item.toolName,
            took: item.durationSec,
          })),
        })}
        onRestart={() => {
          retryCount += 1;
        }}
      />,
    );

    expect(screen.getByText("巡检专员")).toBeTruthy();
    expect(screen.getByText("区域节点返回 503")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);

    rerender(<AgentMonitor status="loading" />);
    expect(screen.getByText("加载运行监控中")).toBeTruthy();

    rerender(<AgentMonitor />);
    expect(screen.getByText("暂无智能体运行数据")).toBeTruthy();

    rerender(
      <AgentMonitor
        status="error"
        error="监控通道连接中断"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("监控通道连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(2);
  });
});
