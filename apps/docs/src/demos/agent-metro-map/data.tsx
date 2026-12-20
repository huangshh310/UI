"use client";
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { MetroLine, MetroStation } from "@matt-ui/motion";
import { GitHubLogo, LinearLogo, NotionLogo, VercelLogo } from "../agent-loop/marks";
import { SlackLogo } from "../agent-mailroom/logos";

export const metroBaseStations: MetroStation[] = [
  {
    id: "question",
    label: "Question",
    col: 0,
    row: 0,
    labelSide: "above",
    detail: "收集用户关于新版本的提问",
  },
  {
    id: "search",
    label: "Search",
    col: 1,
    row: 0,
    labelSide: "above",
    detail: "检索历史工单与变更日志",
  },
  {
    id: "docs",
    label: "Read docs",
    col: 2,
    row: 0,
    labelSide: "above",
    detail: "核对 API 文档与迁移指南",
  },
  {
    id: "branch",
    label: "Branch",
    col: 2,
    row: 1,
    labelSide: "above",
    detail: "从主干切出发布分支 feat/v2.4",
  },
  {
    id: "fix",
    label: "Write fix",
    col: 3,
    row: 1,
    labelSide: "below",
    detail: "完成优惠券计算与边界异常修复",
    tools: [{ name: "GitHub", description: "提交代码改动", logo: <GitHubLogo /> }],
  },
  { id: "tests", label: "Tests", col: 4, row: 1, labelSide: "above", detail: "运行单测与回归断言" },
  {
    id: "brief",
    label: "Brief",
    col: 0,
    row: 2,
    labelSide: "below",
    detail: "整理 v2.4 发布范围与验收清单",
    tools: [{ name: "Linear", description: "读取发布工单", logo: <LinearLogo /> }],
  },
  {
    id: "split",
    label: "Split work",
    col: 1,
    row: 2,
    labelSide: "above",
    detail: "将研发、文档与调研任务并行拆派",
  },
  {
    id: "track",
    label: "Track",
    col: 3,
    row: 2,
    labelSide: "below",
    detail: "汇总各线进度并监控阻塞",
  },
  {
    id: "review",
    label: "Review",
    col: 5,
    row: 2,
    labelSide: "above",
    detail: "汇合代码、文档与测试结论",
  },
  {
    id: "staging",
    label: "Staging",
    col: 6,
    row: 2,
    labelSide: "below",
    detail: "部署至预发环境等待回归",
    tools: [{ name: "Vercel", description: "生成预发地址", logo: <VercelLogo /> }],
  },
  {
    id: "signoff",
    label: "Sign-off",
    col: 8,
    row: 2,
    labelSide: "right",
    status: "waiting",
    detail: "汇总 QA 结果，等待人工确认后推送生产环境。",
    tools: [{ name: "Slack", description: "私信通知负责人审批", logo: <SlackLogo /> }],
  },
  {
    id: "prod",
    label: "Production",
    col: 9,
    row: 1,
    labelSide: "above",
    detail: "正式发布 v2.4 至生产集群",
    tools: [{ name: "Vercel", description: "切换生产流量", logo: <VercelLogo /> }],
  },
  {
    id: "draft",
    label: "Draft notes",
    col: 2,
    row: 3,
    labelSide: "below",
    detail: "撰写版本更新说明初稿",
  },
  {
    id: "shots",
    label: "Screenshots",
    col: 3,
    row: 3,
    labelSide: "above",
    detail: "截取亮暗双主题核心页面",
  },
  {
    id: "proof",
    label: "Proofread",
    col: 4,
    row: 3,
    labelSide: "right",
    detail: "校对术语与中英排版",
    tools: [{ name: "Notion", description: "同步发布说明", logo: <NotionLogo /> }],
  },
  {
    id: "e2e",
    label: "E2E tests",
    col: 7,
    row: 3,
    labelSide: "below",
    detail: "执行端到端浏览器回归",
  },
  {
    id: "load",
    label: "Load test",
    col: 8,
    row: 3,
    labelSide: "below",
    detail: "验证峰值并发与延迟指标",
  },
  {
    id: "help",
    label: "Help article",
    col: 5,
    row: 4,
    labelSide: "below",
    detail: "更新帮助中心操作文档",
  },
  {
    id: "translate",
    label: "Translate",
    col: 6,
    row: 4,
    labelSide: "above",
    detail: "同步多语言版本文案",
  },
  {
    id: "publish",
    label: "Publish docs",
    col: 7,
    row: 4,
    labelSide: "below",
    detail: "发布文档站更新",
  },
];

const lineDefs: Array<Omit<MetroLine, "at" | "status">> = [
  {
    id: "planner",
    name: "Planner",
    model: "Claude Opus 5.5",
    logo: <Claude size={12} />,
    stations: ["brief", "split", "track", "review", "staging", "signoff", "prod"],
  },
  {
    id: "coder",
    name: "Coder",
    model: "GPT-5.5 Codex",
    logo: <OpenAI size={12} />,
    stations: ["split", "branch", "fix", "tests", "review"],
  },
  {
    id: "writer",
    name: "Writer",
    model: "Gemini 3 Pro",
    logo: <Gemini size={12} />,
    stations: ["split", "draft", "shots", "proof", "review"],
  },
  {
    id: "researcher",
    name: "Researcher",
    model: "Claude Sonnet 5.5",
    logo: <Claude size={12} />,
    stations: ["question", "search", "docs", "fix"],
  },
  {
    id: "qa",
    name: "QA",
    model: "GPT-5.5",
    logo: <OpenAI size={12} />,
    stations: ["review", "e2e", "load", "signoff"],
  },
  {
    id: "support",
    name: "Support",
    model: "Gemini 3 Flash",
    logo: <Gemini size={12} />,
    stations: ["proof", "help", "translate", "publish"],
  },
];

const snapshots: Array<Record<string, { at: string; status: MetroLine["status"] }>> = [
  {
    planner: { at: "track", status: "running" },
    coder: { at: "fix", status: "running" },
    writer: { at: "shots", status: "running" },
    researcher: { at: "fix", status: "done" },
    qa: { at: "review", status: "idle" },
    support: { at: "proof", status: "idle" },
  },
  {
    planner: { at: "review", status: "running" },
    coder: { at: "tests", status: "running" },
    writer: { at: "proof", status: "running" },
    researcher: { at: "fix", status: "done" },
    qa: { at: "e2e", status: "running" },
    support: { at: "help", status: "running" },
  },
  {
    planner: { at: "signoff", status: "running" },
    coder: { at: "review", status: "done" },
    writer: { at: "review", status: "done" },
    researcher: { at: "fix", status: "done" },
    qa: { at: "load", status: "running" },
    support: { at: "translate", status: "running" },
  },
];

export function buildMetroDemoLines(step: number, approved: boolean): MetroLine[] {
  const snap = snapshots[step % snapshots.length]!;
  return lineDefs.map((def) => {
    if (def.id === "planner" && approved) return { ...def, at: "prod", status: "done" };
    return { ...def, ...snap[def.id]! };
  });
}

/** 示例：一份已推进到 Review 的快照，供状态示例展示成功态 */
export const metroSnapshot = {
  stations: metroBaseStations,
  lines: buildMetroDemoLines(1, false),
};

export { PIPELINE_API_RESPONSE, toMetroMap, type PipelineApiResponse } from "./adapter-data";
