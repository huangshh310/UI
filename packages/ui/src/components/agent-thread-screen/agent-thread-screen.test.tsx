import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentThreadScreen, type AgentThreadData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_THREAD_DATA: AgentThreadData = {
  threadId: "thr-501",
  title: "支付网关延迟排查单线程会话",
  subtitle: "自动采集日志与灰度决策协同",
  agentName: "Atlas 排障协作者",
  connectionStatus: "disconnected",
  entries: [
    {
      id: "m-1",
      kind: "message",
      role: "user",
      author: "值班工程师",
      timestamp: "11:02",
      content: "核查华东集群支付回调延迟升高原因，并给出可控降级方案。",
    },
    {
      id: "p-1",
      kind: "progress",
      title: "延迟定位与降级准备",
      status: "running",
      completedSteps: 2,
      totalSteps: 4,
      eta: "预计还需 40 秒完成全量采样",
      steps: [
        { id: "s1", label: "聚合网关慢日志", status: "completed" },
        { id: "s2", label: "比对下游证书超时", status: "completed" },
        { id: "s3", label: "等待灰度切换确认", status: "running" },
        { id: "s4", label: "回访链路延迟恢复", status: "waiting" },
      ],
    },
    {
      id: "tb-1",
      kind: "tool-batch",
      summary: "并行检索日志分片与节点健康探针",
      timestamp: "11:03",
      totalDurationMs: 480,
      calls: [
        {
          id: "tc-1",
          toolName: "logs.query_latency",
          status: "completed",
          durationMs: 310,
          inputSummary: '{"region":"cn-east","window":"15m"}',
          outputSummary: '{"p99Ms":1420,"timeoutRate":"6.4%"}',
        },
        {
          id: "tc-2",
          toolName: "probe.check_pool",
          status: "completed",
          durationMs: 170,
          inputSummary: '{"cluster":"pay-gw-02"}',
          outputSummary: '{"active":128,"max":128}',
        },
      ],
    },
    {
      id: "d-1",
      kind: "decision",
      title: "是否先将 30% 流量切至备用网关集群",
      description: "主集群连接池已达上限，切流可在 1 分钟内缓解超时。",
      status: "pending",
      options: [
        {
          id: "opt-canary",
          label: "切换 30% 流量至备用集群",
          description: "低风险灰度，保留主集群现场抓包",
          tone: "primary",
        },
        {
          id: "opt-wait",
          label: "暂不切流，继续观测 5 分钟",
          description: "仅扩容连接池队列上限",
          tone: "neutral",
        },
      ],
    },
  ],
};

describe("AgentThreadScreen", () => {
  it("展示断线后台持续运行提示并支持重连、决策确认、展开并行工具详情与发送追问", async () => {
    const user = userEvent.setup();
    const onReconnect = vi.fn<() => void>();
    const onResolveDecision = vi.fn<(decisionId: string, optionId: string) => void>();
    const onSendMessage = vi.fn<(message: string) => void>();

    render(
      <AgentThreadScreen
        data={SAMPLE_THREAD_DATA}
        onReconnect={onReconnect}
        onResolveDecision={onResolveDecision}
        onSendMessage={onSendMessage}
      />,
    );

    expect(screen.getByText(/断线期间智能体后台持续运行/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重新连接" }));
    expect(onReconnect).toHaveBeenCalledTimes(1);
    expect(screen.getByText("实时连接正常")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /并行调用 2 个工具/ }));
    expect(screen.getByRole("button", { name: /logs\.query_latency/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /logs\.query_latency/ }));
    expect(screen.getByText('{"p99Ms":1420,"timeoutRate":"6.4%"}')).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /切换 30% 流量至备用集群/ }));
    expect(onResolveDecision).toHaveBeenCalledWith("d-1", "opt-canary");
    expect(screen.getByText("已确认决策")).toBeTruthy();

    const input = screen.getByLabelText("向当前线程发送追问");
    await user.type(input, "切流后请每分钟汇报一次 P99");
    await user.click(screen.getByRole("button", { name: "发送追问" }));
    expect(onSendMessage).toHaveBeenCalledWith("切流后请每分钟汇报一次 P99");
    expect(screen.getByText("切流后请每分钟汇报一次 P99")).toBeTruthy();
  });

  it("支持 shell='inset' 包装与模拟断线切换", async () => {
    const user = userEvent.setup();

    render(
      <AgentThreadScreen
        data={{ ...SAMPLE_THREAD_DATA, connectionStatus: "connected" }}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "thread", label: "会话线程" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    await user.click(screen.getByRole("button", { name: "模拟断线" }));
    expect(screen.getByText(/断线期间智能体后台持续运行/)).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentThreadScreen
        data={{
          topic: "版本发布巡检线程",
          owner: "Nova 巡检员",
          notes: [{ id: "n1", from: "系统", text: "已完成首轮接口探活" }],
        }}
        adapter={(raw: {
          topic: string;
          owner: string;
          notes: { id: string; from: string; text: string }[];
        }): AgentThreadData => ({
          title: raw.topic,
          agentName: raw.owner,
          entries: raw.notes.map((note) => ({
            id: note.id,
            kind: "message" as const,
            role: "agent" as const,
            author: note.from,
            timestamp: "09:10",
            content: note.text,
          })),
        })}
        labels={{ sendAction: "追加指令" }}
      />,
    );

    expect(screen.getByText("版本发布巡检线程")).toBeTruthy();
    expect(screen.getByRole("button", { name: "追加指令" })).toBeTruthy();

    rerender(
      <AgentThreadScreen
        data={SAMPLE_THREAD_DATA}
        status="error"
        error="对话线程事件流读取失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载会话" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载会话" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
