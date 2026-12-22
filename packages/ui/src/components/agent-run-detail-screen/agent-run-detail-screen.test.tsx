import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentRunDetailScreen, type AgentRunDetailData, type AgentRunSpan } from "../../index.js";

afterEach(cleanup);

const SAMPLE_RUN_DETAIL_DATA: AgentRunDetailData = {
  runId: "run-9041",
  title: "Q3 销售漏斗归因与异常回溯",
  subtitle: "按大区聚合线索转化链路并定位丢单原因",
  agentName: "归因分析主控",
  modelName: "atlas-reasoner",
  startedAtLabel: "14:20:08",
  summary: {
    totalDurationMs: 4200,
    totalCostUsd: 0.0384,
    totalTokens: 18420,
    inputTokens: 14100,
    outputTokens: 4320,
    status: "partial_failed",
  },
  spans: [
    {
      id: "sp-think",
      name: "拆解归因维度与查询计划",
      kind: "thinking",
      startMs: 0,
      durationMs: 780,
      depth: 0,
      actorName: "归因分析主控",
      tokens: 2640,
      costUsd: 0.0052,
      inputPayload: '{"goal":"Q3 线索转化下降归因","regions":["华东","华南"]}',
      outputPayload: '{"steps":["拉取商机流水","派发区域子智能体"]}',
    },
    {
      id: "sp-tool",
      name: "查询仓库商机快照",
      kind: "tool_call",
      startMs: 780,
      durationMs: 1120,
      depth: 1,
      actorName: "warehouse.query",
      tokens: 1850,
      costUsd: 0.0031,
      inputPayload: '{"sql":"SELECT region, stage, count FROM deals_q3"}',
      outputPayload: '{"rows":1482,"truncated":false}',
    },
    {
      id: "sp-sub",
      name: "华东区漏斗深挖子智能体",
      kind: "sub_agent",
      startMs: 1900,
      durationMs: 1450,
      depth: 1,
      actorName: "区域洞察子智能体",
      tokens: 9430,
      costUsd: 0.0211,
      inputPayload: '{"region":"华东","deals":812}',
      outputPayload: '{"primaryDropStage":"方案评审","delta":"-8.4%"}',
    },
    {
      id: "sp-fail",
      name: "推送归因摘要到归档库",
      kind: "failure",
      startMs: 3350,
      durationMs: 850,
      depth: 1,
      actorName: "archive.publish",
      tokens: 4500,
      costUsd: 0.009,
      inputPayload: '{"reportId":"rep-q3-09","overwrite":false}',
      outputPayload: '{"status":503,"code":"LOCK_TIMEOUT"}',
      errorMessage: "归档表写锁等待超时（850ms），建议重试此写入步骤。",
    },
  ],
};

describe("AgentRunDetailScreen", () => {
  it("渲染汇总指标与时间轴条形图，支持按类型筛选、选中检查载荷与重试步骤", async () => {
    const user = userEvent.setup();
    const onSelectSpan = vi.fn<(span: AgentRunSpan) => void>();
    const onRetrySpan = vi.fn<(span: AgentRunSpan) => void>();

    render(
      <AgentRunDetailScreen
        data={SAMPLE_RUN_DETAIL_DATA}
        onSelectSpan={onSelectSpan}
        onRetrySpan={onRetrySpan}
      />,
    );

    expect(document.querySelector('[data-slot="agent-run-detail-summary"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-run-detail-waterfall"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-run-detail-inspector"]')).toBeTruthy();
    expect(screen.getByText("$0.0384")).toBeTruthy();
    expect(screen.getByText("18,420")).toBeTruthy();

    await user.click(document.querySelector('[data-filter="failure"]') as HTMLElement);
    expect(
      document.querySelector('[data-slot="agent-run-detail-waterfall"] [data-span-id="sp-think"]'),
    ).toBeNull();
    const failRow = document.querySelector(
      '[data-slot="agent-run-detail-waterfall"] [data-span-id="sp-fail"]',
    ) as HTMLElement;
    expect(failRow).toBeTruthy();

    await user.click(failRow);
    expect(onSelectSpan).toHaveBeenCalledWith(expect.objectContaining({ id: "sp-fail" }));
    expect(screen.getByText(/归档表写锁等待超时/)).toBeTruthy();
    expect(screen.getByText(/LOCK_TIMEOUT/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重试此步骤" }));
    expect(onRetrySpan).toHaveBeenCalledWith(expect.objectContaining({ id: "sp-fail" }));
    expect(screen.getAllByText("已触发重试").length).toBeGreaterThan(0);
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentRunDetailScreen
        data={SAMPLE_RUN_DETAIL_DATA}
        formatValue={(v: number) => `V${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "run-detail", label: "运行详情" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("V18420")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentRunDetailScreen
        data={{
          traceCode: "tr-202",
          jobTitle: "合同条款风险核查",
          elapsed: 1600,
          entries: [{ key: "s-1", title: "条款意图推理", type: "thinking" as const, ms: 900 }],
        }}
        adapter={(raw: {
          traceCode: string;
          jobTitle: string;
          elapsed: number;
          entries: { key: string; title: string; type: "thinking"; ms: number }[];
        }): AgentRunDetailData => ({
          runId: raw.traceCode,
          title: raw.jobTitle,
          summary: {
            totalDurationMs: raw.elapsed,
            totalCostUsd: 0.012,
            totalTokens: 3200,
            status: "succeeded",
          },
          spans: raw.entries.map((entry) => ({
            id: entry.key,
            name: entry.title,
            kind: entry.type,
            startMs: 0,
            durationMs: entry.ms,
            inputPayload: '{"doc":"contract-v4"}',
            outputPayload: '{"risks":0}',
          })),
        })}
        labels={{ totalCostLabel: "预估成本" }}
      />,
    );

    expect(screen.getByText("合同条款风险核查")).toBeTruthy();
    expect(screen.getByText("预估成本")).toBeTruthy();

    rerender(
      <AgentRunDetailScreen
        data={SAMPLE_RUN_DETAIL_DATA}
        status="error"
        error="运行轨迹拉取超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载运行轨迹" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载运行轨迹" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
