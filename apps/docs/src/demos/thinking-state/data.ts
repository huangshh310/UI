/**
 * ThinkingState 示例数据。正式组件不内置任何思考步骤，这里的数据只服务于展示站示例。
 */
import type { ThinkingStep } from "@matt-ui/motion";

export const GATEWAY_STEPS: ThinkingStep[] = [
  {
    id: "s1",
    label: "解析问题并确定检索关键词",
    sources: [
      {
        label: "架构指南",
        domain: "docs.example.com",
        href: "https://example.com/arch",
        badge: "规范",
      },
      { label: "变更日志", domain: "changelog.example.com", href: "https://example.com/log" },
    ],
  },
  {
    id: "s2",
    label: "交叉核验生产配置与性能基线",
    sources: [
      { label: "SLA 基线报告", domain: "ops.example.com", href: "https://example.com/sla" },
    ],
    moreSources: [
      {
        label: "缓存命中率监控",
        domain: "metrics.example.com",
        href: "https://example.com/metrics",
      },
    ],
  },
  {
    id: "s3",
    label: "综合多源证据并生成可执行建议",
  },
];

export const TICKET_STEPS: ThinkingStep[] = [
  {
    id: "c1",
    label: "扫描关联工单与历史排查记录",
    sources: [
      { label: "工单 #4921", domain: "support.example.com", href: "https://example.com/t/4921" },
    ],
  },
  {
    id: "c2",
    label: "定位核心根因并拟定修复补丁",
  },
];

/** 推理服务返回的原始事件流：字段命名由业务方决定 */
export interface ReasoningEvent {
  seq: number;
  summary: string;
  citations: { title: string; url: string }[];
}

export const REASONING_EVENTS: ReasoningEvent[] = [
  {
    seq: 1,
    summary: "Parse the incident report and extract error signatures",
    citations: [{ title: "Incident #882", url: "https://example.com/incidents/882" }],
  },
  {
    seq: 2,
    summary: "Compare with last week's deploy diff",
    citations: [
      { title: "Deploy 2026-12-14", url: "https://example.com/deploys/1214" },
      { title: "Config drift report", url: "https://example.com/drift" },
    ],
  },
  { seq: 3, summary: "Draft a rollback plan", citations: [] },
];

/** 把推理事件流转换为 ThinkingStep[] */
export const toThinkingSteps = (events: ReasoningEvent[]): ThinkingStep[] =>
  events.map((event) => ({
    id: String(event.seq),
    label: event.summary,
    sources: event.citations.slice(0, 1).map((c) => ({ label: c.title, href: c.url })),
    moreSources: event.citations.slice(1).map((c) => ({ label: c.title, href: c.url })),
  }));
