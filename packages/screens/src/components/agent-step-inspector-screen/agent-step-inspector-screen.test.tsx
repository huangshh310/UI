import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentStepInspectorScreen,
  type AgentStepInspectorData,
  type AgentStepItem,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_STEP_DATA: AgentStepInspectorData = {
  runId: "run-782",
  stepId: "step-03",
  stepName: "发票字段结构化抽取",
  description: "将原始 OCR 文本批次标准化为统一财务凭证 JSON",
  model: "atlas-reasoner",
  status: "partial_failed",
  durationMs: 1840,
  input: {
    title: "OCR 票据批次 #B-19",
    format: "JSONL",
    recordCount: 3,
    tokens: 4820,
    summaryFields: [
      { key: "批次来源", value: "财务扫描队列" },
      { key: "币种范围", value: "CNY / USD" },
    ],
    rawPreview: '{"docId":"INV-01","amount":"1280.00"}\n{"docId":"INV-02","amount":"--"}',
  },
  items: [
    {
      id: "inv-01",
      label: "票据 INV-01 · 华东云资源结算单",
      status: "passed",
      durationMs: 420,
      inputPreview: "发票代码 0310022001 / 税价合计 ¥1,280.00",
      transformedOutput: '{"docId":"INV-01","currency":"CNY","total":1280}',
    },
    {
      id: "inv-02",
      label: "票据 INV-02 · 跨境物流报关单",
      status: "failed",
      durationMs: 910,
      inputPreview: "发票代码 0440022018 / 金额字段模糊",
      transformedOutput: '{"docId":"INV-02","currency":"USD","total":null}',
      errorCode: "SCHEMA_NULL_AMOUNT",
      errorReason: "必填数值字段 total 解析为 null，违反财务入账校验约束",
      whyExplanation: {
        summary: "OCR 原始扫描件在金额栏存在印章遮挡，模型未从明细行回填合计值。",
        rootCause: "模型仅抽取顶部汇总行，未启用明细行累加校验回退规则。",
        evidence: [
          "原始片段第 4 行金额识别置信度 0.31（低于阈值 0.80）",
          "明细行合计 640.00 + 210.00 = 850.00 USD 清晰可读",
        ],
        suggestedFix: "启用明细行二次汇总回退提示词后执行单条重跑。",
      },
    },
    {
      id: "inv-03",
      label: "票据 INV-03 · 办公采购验收单",
      status: "passed",
      durationMs: 510,
      inputPreview: "发票代码 0110022093 / 税价合计 ¥3,420.00",
      transformedOutput: '{"docId":"INV-03","currency":"CNY","total":3420}',
    },
  ],
  output: {
    title: "标准化入账凭证集合",
    format: "JSON",
    recordCount: 2,
    tokens: 1940,
    summaryFields: [
      { key: "有效凭证", value: "2 条" },
      { key: "待修复异常", value: "1 条" },
    ],
    rawPreview: '{"validCount":2,"failedIds":["inv-02"]}',
  },
};

describe("AgentStepInspectorScreen", () => {
  it("渲染元信息条与三段式视图，支持筛选、追问原因展板与单条重跑修复", async () => {
    const user = userEvent.setup();
    const onAskWhy = vi.fn<(item: AgentStepItem) => void>();
    const onRerunItem = vi.fn<(item: AgentStepItem) => void>();

    render(
      <AgentStepInspectorScreen
        data={SAMPLE_STEP_DATA}
        onAskWhy={onAskWhy}
        onRerunItem={onRerunItem}
      />,
    );

    expect(document.querySelector('[data-slot="agent-step-input-pane"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-step-items-pane"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="agent-step-output-pane"]')).toBeTruthy();
    expect(screen.getByText("atlas-reasoner")).toBeTruthy();
    expect(screen.getByText("67%")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^异常/ }));
    expect(screen.queryByText(/华东云资源结算单/)).toBeNull();
    expect(screen.getByText(/跨境物流报关单/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "追问原因" }));
    expect(onAskWhy).toHaveBeenCalledWith(expect.objectContaining({ id: "inv-02" }));
    expect(document.querySelector('[data-slot="agent-step-why-panel"]')).toBeTruthy();
    expect(screen.getByText(/模型仅抽取顶部汇总行/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^全部/ }));
    await user.click(screen.getByRole("button", { name: "单条重跑修复" }));
    expect(onRerunItem).toHaveBeenCalledWith(expect.objectContaining({ id: "inv-02" }));
    expect(screen.getByText("100%")).toBeTruthy();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentStepInspectorScreen
        data={SAMPLE_STEP_DATA}
        formatValue={(v: number) => `N${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "step", label: "单步检查" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getByText("N1840 ms")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentStepInspectorScreen
        data={{
          nodeTitle: "线索去重清洗节点",
          engine: "pulse-fast",
          costMs: 640,
          records: [{ uid: "r-1", name: "客户记录 A", ok: true }],
        }}
        adapter={(raw: {
          nodeTitle: string;
          engine: string;
          costMs: number;
          records: { uid: string; name: string; ok: boolean }[];
        }): AgentStepInspectorData => ({
          stepName: raw.nodeTitle,
          model: raw.engine,
          status: "completed",
          durationMs: raw.costMs,
          input: {
            title: "原始线索",
            format: "CSV",
            recordCount: raw.records.length,
            summaryFields: [],
            rawPreview: "name\n客户记录 A",
          },
          items: raw.records.map((rec) => ({
            id: rec.uid,
            label: rec.name,
            status: rec.ok ? "passed" : "failed",
            durationMs: 120,
            inputPreview: rec.name,
            transformedOutput: `{"clean":"${rec.name}"}`,
          })),
          output: {
            title: "去重结果",
            format: "JSON",
            recordCount: raw.records.length,
            summaryFields: [],
            rawPreview: '[{"clean":"客户记录 A"}]',
          },
        })}
        labels={{ inputHeading: "上游入参" }}
      />,
    );

    expect(screen.getByText("线索去重清洗节点")).toBeTruthy();
    expect(screen.getByText("上游入参")).toBeTruthy();

    rerender(
      <AgentStepInspectorScreen
        data={SAMPLE_STEP_DATA}
        status="error"
        error="步骤快照加载失败"
        onRetry={onRetry}
        labels={{ retry: "重新拉取步骤快照" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新拉取步骤快照" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
