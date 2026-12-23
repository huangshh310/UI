/**
 * AgentChatProgressScreen 展示站示例共用数据。
 */
import type { AgentChatProgressData } from "@matt-ui/screens";

export { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENT_CHAT_PROGRESS_SAMPLE_DATA: AgentChatProgressData = {
  title: "Q3 区域续费归因与汇报生成",
  subtitle: "多源融合 · 实时追踪执行步骤与产物",
  runStatus: "running",
  elapsedLabel: "00:46",
  messages: [
    {
      id: "pm-1",
      role: "user",
      content:
        "请结合上传的 Q3 营收明细表与客户健康度数据，拆解各区域续费率变化原因，并输出汇报摘要与行动清单。",
      timestamp: "14:10",
    },
    {
      id: "pm-2",
      role: "assistant",
      content:
        "已完成 12,480 条续费记录清洗与异常值核对。华东区净留存率环比提升 3.4 个百分点，主要受中大型企业年度套餐续约拉动。",
      timestamp: "14:11",
      stepId: "step-clean",
      stepLabel: "步骤 1 · 明细清洗与校验",
    },
    {
      id: "pm-3",
      role: "assistant",
      content:
        "正在对比华南与西南区中小企业流失工单原因，并将关键指标写入《Q3 续费归因摘要.md》产物供预览。",
      timestamp: "14:12",
      stepId: "step-compare",
      stepLabel: "步骤 3 · 流失归因交叉分析",
    },
  ],
  steps: [
    {
      id: "step-clean",
      title: "明细清洗与口径校验",
      status: "completed",
      durationMs: 1450,
      detail: "校验 12,480 行记录，补全缺失币种汇率",
    },
    {
      id: "step-cohort",
      title: "分区域群组留存计算",
      status: "completed",
      durationMs: 2200,
      detail: "按客户规模与行业拆解净留存曲线",
    },
    {
      id: "step-compare",
      title: "流失归因交叉分析",
      status: "running",
      durationMs: 3600,
      detail: "关联售后工单与功能使用活跃度",
    },
    {
      id: "step-brief",
      title: "生成高层汇报与行动清单",
      status: "pending",
      detail: "汇总区域策略与下季度续费目标",
    },
  ],
  artifacts: [
    {
      id: "art-summary",
      title: "Q3_续费归因摘要.md",
      kind: "Markdown",
      summary: "含区域留存率对比、增长驱动项与风险客户列表",
      previewText:
        "## 核心结论\n- 华东区净留存 114.2%（环比 +3.4%）\n- 华南区中小客户流失集中于上线首月未完成集成",
      meta: "5.8 KB · v2",
      href: "https://docs.nova.example/q3-renewal-summary",
      ready: true,
    },
    {
      id: "art-table",
      title: "区域留存分群明细.csv",
      kind: "CSV",
      summary: "按大区、套餐档位与续约周期透视的指标表",
      previewText: "region,segment,nrr,delta\n华东,企业版,114.2%,+3.4%\n华南,标准版,96.8%,-1.9%",
      meta: "24.1 KB · v1",
      href: "https://docs.nova.example/q3-cohort-table",
      ready: true,
    },
    {
      id: "art-plan",
      title: "Q4_客户成功跟进计划.md",
      kind: "Markdown",
      summary: "正在结合流失工单主题生成分周触达计划",
      meta: "写入中",
      ready: false,
    },
  ],
  contextSources: [
    { id: "ctx-f1", category: "file", label: "Q3_营收续费明细.csv", meta: "1.8 MB" },
    { id: "ctx-f2", category: "file", label: "大客户回访纪要.pdf", meta: "640 KB" },
    { id: "ctx-a1", category: "app", label: "客户关系工作台", meta: "实时同步" },
    { id: "ctx-a2", category: "app", label: "工单中心", meta: "近 90 天" },
    { id: "ctx-w1", category: "web", label: "2026 企业软件留存基准" },
    { id: "ctx-s1", category: "skill", label: "群组留存归因分析" },
    { id: "ctx-s2", category: "skill", label: "汇报大纲结构化生成" },
  ],
  suggestedPrompts: ["增加按行业拆分的续费周期分布", "列出流失风险最高的前 10 家客户共性"],
};

export interface RawPipelineStatus {
  taskTitle: string;
  state: "running" | "completed";
  elapsed: string;
  stages: { key: string; name: string; done: boolean; ms: number }[];
  outputs: { key: string; fileName: string; format: string; snippet: string }[];
  inputs: { key: string; kind: "file" | "app" | "web" | "skill"; title: string }[];
}

export const RAW_PIPELINE_STATUS: RawPipelineStatus = {
  taskTitle: "周度研发效能汇总任务",
  state: "completed",
  elapsed: "00:19",
  stages: [
    { key: "st-a", name: "拉取迭代交付记录", done: true, ms: 820 },
    { key: "st-b", name: "计算评审周期与缺陷密度", done: true, ms: 1340 },
  ],
  outputs: [
    {
      key: "out-a",
      fileName: "W51_效能周报.md",
      format: "Markdown",
      snippet: "本周平均代码评审时长降至 4.2 小时，线上回归缺陷同比减少 22%。",
    },
  ],
  inputs: [
    { key: "in-1", kind: "app", title: "代码仓库指标库" },
    { key: "in-2", kind: "skill", title: "效能趋势对比技能" },
  ],
};
