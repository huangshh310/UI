import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentHandoffsScreen,
  type AgentHandoffRecord,
  type AgentHandoffsData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_HANDOFFS_DATA: AgentHandoffsData = {
  title: "单次运行泳道交接视图",
  subtitle: "追踪人工成员、智能体与外部工具之间的控制权交接与上下文载荷",
  runId: "RUN-4821",
  runStatus: "awaiting_approval",
  totalDurationMs: 4320,
  participants: [
    { id: "p-human", name: "值班工程师", role: "human", subtitle: "人工拍板人" },
    { id: "p-planner", name: "故障诊断智能体", role: "agent", subtitle: "根因排查编排" },
    { id: "p-tool", name: "工单与变更网关", role: "tool", subtitle: "外部只读/写接口" },
  ],
  handoffs: [
    {
      id: "ho-1",
      sequence: 1,
      fromId: "p-human",
      toId: "p-planner",
      title: "派发告警根因排查",
      payloadSummary: "集群支付回调延迟升高，限定只读排查",
      contextPayload: '{"incidentId":"INC-809","scope":"payment-callback","readonly":true}',
      durationMs: 320,
      timestamp: "14:02:11",
      status: "completed",
    },
    {
      id: "ho-2",
      sequence: 2,
      fromId: "p-planner",
      toId: "p-tool",
      title: "拉取近期配置变更记录",
      payloadSummary: "查询过去 2 小时网关限流规则 diff",
      contextPayload: '{"tool":"change.list","windowHours":2,"service":"pay-gateway"}',
      durationMs: 1480,
      timestamp: "14:02:13",
      status: "completed",
    },
    {
      id: "ho-3",
      sequence: 3,
      fromId: "p-planner",
      toId: "p-human",
      title: "申请执行限流阈值回退",
      payloadSummary: "建议将 pay-gateway 突发阈值恢复至 1200 QPS",
      contextPayload: '{"action":"rollback_rate_limit","target":"pay-gateway","qps":1200}',
      durationMs: 640,
      timestamp: "14:02:16",
      status: "pending_approval",
      approvalReason: "涉及生产网关写操作，须由值班工程师拍板确认后继续。",
    },
    {
      id: "ho-4",
      sequence: 4,
      fromId: "p-planner",
      toId: "p-tool",
      title: "追加发布变更审计单",
      payloadSummary: "自动回填故障摘要至变更系统",
      contextPayload: '{"tool":"audit.append","incidentId":"INC-809"}',
      durationMs: 510,
      timestamp: "14:02:18",
      status: "pending_approval",
      approvalReason: "外部审计写入需确认摘要内容准确无误。",
    },
  ],
};

describe("AgentHandoffsScreen", () => {
  it("渲染水平泳道、交接节点、载荷详情，并支持批准继续与退回修改", async () => {
    const user = userEvent.setup();
    const onSelectHandoff = vi.fn<(handoffId: string) => void>();
    const onApproveHandoff = vi.fn<(handoff: AgentHandoffRecord, note: string) => void>();
    const onRejectHandoff = vi.fn<(handoff: AgentHandoffRecord, note: string) => void>();

    render(
      <AgentHandoffsScreen
        data={SAMPLE_HANDOFFS_DATA}
        onSelectHandoff={onSelectHandoff}
        onApproveHandoff={onApproveHandoff}
        onRejectHandoff={onRejectHandoff}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-handoffs-swimlane"]').length).toBe(3);
    expect(document.querySelector('[data-slot="agent-handoffs-connectors"]')).toBeTruthy();

    const firstNode = document.querySelector<HTMLButtonElement>(
      '[data-slot="agent-handoffs-node"][data-handoff-id="ho-1"]',
    );
    expect(firstNode).toBeTruthy();
    if (firstNode) await user.click(firstNode);
    expect(onSelectHandoff).toHaveBeenCalledWith("ho-1");
    expect(
      document.querySelector('[data-slot="agent-handoffs-context-payload"]')?.textContent,
    ).toContain("INC-809");

    await user.type(screen.getByRole("textbox", { name: "交接审批意见" }), "核对限流配置无误");
    await user.click(screen.getByRole("button", { name: "批准继续" }));
    expect(onApproveHandoff).toHaveBeenCalledWith(
      expect.objectContaining({ id: "ho-3" }),
      "核对限流配置无误",
    );

    await user.type(screen.getByRole("textbox", { name: "交接审批意见" }), "补充根因时间戳");
    await user.click(screen.getByRole("button", { name: "退回修改" }));
    expect(onRejectHandoff).toHaveBeenCalledWith(
      expect.objectContaining({ id: "ho-4" }),
      "补充根因时间戳",
    );
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentHandoffsScreen
        data={SAMPLE_HANDOFFS_DATA}
        formatValue={(v) => `[${v}]`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "handoffs", label: "交接泳道" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("[4] 次交接")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentHandoffsScreen
        data={{
          header: "工单转派泳道",
          traceId: "TR-102",
          actors: [
            { key: "a1", label: "客服专家", kind: "human" as const },
            { key: "a2", label: "知识检索智能体", kind: "agent" as const },
          ],
          hops: [
            {
              key: "h1",
              order: 1,
              src: "a1",
              dst: "a2",
              name: "请求政策核验",
              brief: "核对退换期限",
              body: '{"policy":"return"}',
              ms: 420,
              at: "09:12:01",
            },
          ],
        }}
        adapter={(raw: {
          header: string;
          traceId: string;
          actors: { key: string; label: string; kind: "human" | "agent" }[];
          hops: {
            key: string;
            order: number;
            src: string;
            dst: string;
            name: string;
            brief: string;
            body: string;
            ms: number;
            at: string;
          }[];
        }): AgentHandoffsData => ({
          title: raw.header,
          runId: raw.traceId,
          participants: raw.actors.map((actor) => ({
            id: actor.key,
            name: actor.label,
            role: actor.kind,
          })),
          handoffs: raw.hops.map((hop) => ({
            id: hop.key,
            sequence: hop.order,
            fromId: hop.src,
            toId: hop.dst,
            title: hop.name,
            payloadSummary: hop.brief,
            contextPayload: hop.body,
            durationMs: hop.ms,
            timestamp: hop.at,
            status: "completed",
          })),
        })}
        labels={{ detailHeading: "上下文快照" }}
      />,
    );

    expect(screen.getByText("工单转派泳道")).toBeTruthy();
    expect(screen.getByText("上下文快照")).toBeTruthy();

    rerender(
      <AgentHandoffsScreen
        data={SAMPLE_HANDOFFS_DATA}
        status="error"
        error="运行交接链路追踪加载超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载交接图" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载交接图" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
