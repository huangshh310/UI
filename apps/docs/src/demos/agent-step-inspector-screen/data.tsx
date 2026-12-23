/**
 * AgentStepInspectorScreen 展示站示例共用数据。
 */
import type { AgentStepInspectorData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_STEP_INSPECTOR_SAMPLE_DATA: AgentStepInspectorData = {
  runId: "run-4092",
  stepId: "step-04",
  stepName: "采购对账单结构化抽取与税率校验",
  description: "逐条解析多源扫描票据，校验税额一致性并输出标准入账 JSON",
  model: "atlas-reasoner",
  status: "partial_failed",
  durationMs: 2460,
  input: {
    title: "对账票据批次 #BATCH-2026-12",
    format: "JSONL",
    recordCount: 4,
    tokens: 6840,
    summaryFields: [
      { key: "上游节点", value: "step-03 · OCR 文本切分" },
      { key: "批次规模", value: "4 份原始票据" },
      { key: "校验 Schema", value: "ledger.invoice.v2" },
    ],
    rawPreview: [
      '{"id":"doc-101","vendor":"星海算力服务","tax":"13%","total":"18600.00"}',
      '{"id":"doc-102","vendor":"远洋跨境仓储","tax":"0%","total":"[模糊]"}',
      '{"id":"doc-103","vendor":"启明硬件供应","tax":"13%","total":"6420.00"}',
      '{"id":"doc-104","vendor":"青松园区物业","tax":"6%","total":"--"}',
    ].join("\n"),
  },
  items: [
    {
      id: "doc-101",
      label: "票据 doc-101 · 星海算力服务结算单",
      status: "passed",
      durationMs: 490,
      inputPreview: "供应商: 星海算力服务 | 含税合计: ¥18,600.00 | 税率: 13%",
      transformedOutput: '{"docId":"doc-101","currency":"CNY","taxRate":0.13,"total":18600}',
    },
    {
      id: "doc-102",
      label: "票据 doc-102 · 远洋跨境仓储清关单",
      status: "failed",
      durationMs: 840,
      inputPreview: "供应商: 远洋跨境仓储 | 含税合计: [印章遮挡] | 明细两项: 1240 + 360",
      transformedOutput: '{"docId":"doc-102","currency":"USD","taxRate":0,"total":null}',
      errorCode: "FIELD_TOTAL_NULL",
      errorReason: "必填金额字段 total 解析为空，未通过 ledger.invoice.v2 数值约束",
      whyExplanation: {
        summary: "OCR 扫描件底部合计栏被红章覆盖，当前提示词未指示模型按明细行求和回填。",
        rootCause: "抽取指令将合计栏设为唯一取值来源，遇到缺省占位符时直接输出 null。",
        evidence: [
          "合计栏 OCR 置信度 0.28（低于自动采信阈值 0.80）",
          "第 12-13 行明细金额 1240.00 与 360.00 USD 置信度均高于 0.96",
        ],
        suggestedFix: "启用明细行累加校验回退规则后，对该条目执行单条重跑修复。",
      },
    },
    {
      id: "doc-103",
      label: "票据 doc-103 · 启明硬件供应验收单",
      status: "passed",
      durationMs: 520,
      inputPreview: "供应商: 启明硬件供应 | 含税合计: ¥6,420.00 | 税率: 13%",
      transformedOutput: '{"docId":"doc-103","currency":"CNY","taxRate":0.13,"total":6420}',
    },
    {
      id: "doc-104",
      label: "票据 doc-104 · 青松园区物业月结单",
      status: "failed",
      durationMs: 610,
      inputPreview: "供应商: 青松园区物业 | 含税合计: -- | 备注: 见附表 B",
      transformedOutput: '{"docId":"doc-104","currency":"CNY","taxRate":0.06,"total":null}',
      errorCode: "ATTACHMENT_UNRESOLVED",
      errorReason: "主表金额引用附表 B，当前步骤上下文未拼接附表页面",
      whyExplanation: {
        summary: "该月结单将总金额拆分至附表 B，主页面仅保留占位符横线。",
        rootCause: "上游切分节点按单页截断，未把关联附表 B 一并传入当前步骤。",
        evidence: [
          "正文出现引用标记“详见附表 B 费用清单”",
          "当前输入上下文仅包含第 1 页（共 2 页）",
        ],
        suggestedFix: "补挂附表 B 文本分片后触发单条重跑即可补齐金额字段。",
      },
    },
  ],
  output: {
    title: "下游入账队列有效输出",
    format: "JSON",
    recordCount: 2,
    tokens: 2180,
    summaryFields: [
      { key: "已通过入账", value: "2 条" },
      { key: "隔离待修复", value: "2 条" },
      { key: "下游目标", value: "step-05 · 自动生成凭证" },
    ],
    rawPreview: JSON.stringify(
      {
        schema: "ledger.invoice.v2",
        accepted: ["doc-101", "doc-103"],
        quarantined: ["doc-102", "doc-104"],
      },
      null,
      2,
    ),
  },
};

export interface RawPipelineStepSnapshot {
  pipelineRun: string;
  nodeName: string;
  llm: string;
  latency: number;
  rows: {
    key: string;
    title: string;
    ok: boolean;
    ms: number;
    rawIn: string;
    rawOut: string;
    err?: string;
  }[];
}

export const RAW_PIPELINE_STEP_SNAPSHOT: RawPipelineStepSnapshot = {
  pipelineRun: "etl-3310",
  nodeName: "客户反馈意图分类节点",
  llm: "pulse-fast",
  latency: 980,
  rows: [
    {
      key: "fb-1",
      title: "工单 #901 · 导出报表超时",
      ok: true,
      ms: 280,
      rawIn: "点击导出近 90 天明细按钮 30 秒无响应",
      rawOut: '{"intent":"performance_bug","priority":"high"}',
    },
    {
      key: "fb-2",
      title: "工单 #902 · 空文本附件",
      ok: false,
      ms: 410,
      rawIn: "[仅图片附件，无文字说明]",
      rawOut: '{"intent":null,"priority":"unknown"}',
      err: "输入正文为空，无法映射到预定义意图枚举",
    },
    {
      key: "fb-3",
      title: "工单 #903 · 申请新增角色权限",
      ok: true,
      ms: 290,
      rawIn: "希望给财务审核组开放只读账单视图",
      rawOut: '{"intent":"access_request","priority":"medium"}',
    },
  ],
};
