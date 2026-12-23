import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentHqScreen,
  type AgentHqAgent,
  type AgentHqDeliverable,
  type AgentHqScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_HQ_DATA: AgentHqScreenData = {
  title: "全局智能体指挥中心",
  subtitle: "实时监控运行中智能体与跨项目交付签批进度",
  agents: [
    {
      id: "ag-finance",
      name: "财务核对专员",
      role: "账目审计与报表归集",
      status: "needs_review",
      currentActivity: "已完成第三季度收入核算，等待签批发布",
      projectIds: ["prj-q3"],
      deliverableIds: ["del-q3-draft"],
      logs: [
        { id: "l-1", timestamp: "10:12:04", level: "info", message: "拉取华东与华南区对账流水" },
        {
          id: "l-2",
          timestamp: "10:14:22",
          level: "success",
          message: "生成 Q3 财务核对草稿并提交签批",
        },
      ],
    },
    {
      id: "ag-release",
      name: "版本发布巡检员",
      role: "灰度验收与变更说明",
      status: "running",
      currentActivity: "正在比对 2.8 候选版本的回归指标",
      projectIds: ["prj-v28"],
      deliverableIds: ["del-notes"],
      logs: [{ id: "l-3", timestamp: "10:15:01", level: "info", message: "扫描性能基准基线" }],
    },
  ],
  projects: [
    {
      id: "prj-q3",
      name: "Q3 季度经营复盘",
      summary: "汇总各区域营收指标与异常成本项",
      stage: "签批阶段",
      agentIds: ["ag-finance"],
      deliverableIds: ["del-q3-draft"],
      progressPercent: 85,
      updatedAtLabel: "2 分钟前",
    },
    {
      id: "prj-v28",
      name: "v2.8 核心引擎发布",
      summary: "灰度流量监控与发布说明编排",
      stage: "验收中",
      agentIds: ["ag-release"],
      deliverableIds: ["del-notes"],
      progressPercent: 62,
      updatedAtLabel: "刚刚",
    },
  ],
  deliverables: [
    {
      id: "del-q3-draft",
      title: "Q3 收入核对汇总草稿",
      summary: "包含 3 个大区对账明细与差异说明，待负责人确认",
      typeLabel: "财务简报",
      agentId: "ag-finance",
      projectId: "prj-q3",
      status: "pending_sign_off",
      createdAtLabel: "10:14",
      previewSnippet: "总营收同比增长 14.2%，华南区递延确认项已核销。",
    },
    {
      id: "del-notes",
      title: "v2.8 灰度变更说明",
      summary: "自动整理的接口变更与兼容性清单",
      typeLabel: "发布文档",
      agentId: "ag-release",
      projectId: "prj-v28",
      status: "published",
      createdAtLabel: "10:08",
    },
  ],
};

describe("AgentHqScreen", () => {
  it("渲染三栏联动矩阵，支持悬停/聚焦路径高亮、详情抽屉日志与直接签批", async () => {
    const user = userEvent.setup();
    const onSelectAgent = vi.fn<(agent: AgentHqAgent) => void>();
    const onSignOff = vi.fn<(deliverable: AgentHqDeliverable) => void>();

    render(
      <AgentHqScreen data={SAMPLE_HQ_DATA} onSelectAgent={onSelectAgent} onSignOff={onSignOff} />,
    );

    expect(document.querySelector('[data-slot="agent-hq-agents-column"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-hq-projects-column"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-hq-deliverables-column"]')).toBeTruthy();

    const financeCard = document.querySelector('[data-agent-id="ag-finance"]') as HTMLElement;
    fireEvent.mouseEnter(financeCard);
    expect(document.querySelector('[data-project-id="prj-q3"]')?.getAttribute("data-linked")).toBe(
      "true",
    );
    expect(document.querySelector('[data-project-id="prj-v28"]')?.getAttribute("data-dimmed")).toBe(
      "true",
    );
    expect(
      document.querySelector('[data-deliverable-id="del-q3-draft"]')?.getAttribute("data-linked"),
    ).toBe("true");

    await user.click(financeCard);
    expect(onSelectAgent).toHaveBeenCalledWith(expect.objectContaining({ id: "ag-finance" }));
    expect(document.querySelector('[data-slot="agent-hq-drawer"]')).toBeTruthy();
    expect(screen.getByText(/拉取华东与华南区对账流水/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "关闭智能体详情抽屉" }));
    expect(document.querySelector('[data-slot="agent-hq-drawer"]')).toBeNull();

    await user.click(screen.getByRole("button", { name: "签批确认" }));
    expect(onSignOff).toHaveBeenCalledWith(expect.objectContaining({ id: "del-q3-draft" }));
    expect(screen.getByText("已签批确认")).toBeTruthy();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentHqScreen
        data={SAMPLE_HQ_DATA}
        formatValue={(v: number) => `#${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "hq", label: "指挥中心" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getAllByText("#2").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentHqScreen
        data={{
          boardName: "夜间值守指挥台",
          workers: [{ code: "w-1", title: "日志巡检助手", task: "巡检异常堆栈" }],
        }}
        adapter={(raw: {
          boardName: string;
          workers: { code: string; title: string; task: string }[];
        }): AgentHqScreenData => ({
          title: raw.boardName,
          agents: raw.workers.map((worker) => ({
            id: worker.code,
            name: worker.title,
            role: "值守智能体",
            status: "running",
            currentActivity: worker.task,
            projectIds: [],
            deliverableIds: [],
            logs: [],
          })),
          projects: [],
          deliverables: [],
        })}
        labels={{ agentsColumnHeading: "在线值守单元" }}
      />,
    );

    expect(screen.getByText("夜间值守指挥台")).toBeTruthy();
    expect(screen.getByText("在线值守单元")).toBeTruthy();

    rerender(
      <AgentHqScreen
        data={SAMPLE_HQ_DATA}
        status="error"
        error="指挥中心实时状态流断开"
        onRetry={onRetry}
        labels={{ retry: "重新连接状态流" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新连接状态流" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
