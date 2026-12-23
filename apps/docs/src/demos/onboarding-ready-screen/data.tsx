import type { OnboardingReadyScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ONBOARDING_READY_SAMPLE_DATA: OnboardingReadyScreenData = {
  title: "配置摘要与上线就绪",
  subtitle: "核对知识来源、品牌口径、助手语气与人工接管规则，确认上线前自检全部通过后即可激活。",
  stepNumber: 4,
  totalSteps: 4,
  steps: [
    { id: "sources", label: "知识来源", status: "completed" },
    { id: "brand", label: "品牌与简称", status: "completed" },
    { id: "tone", label: "人设与语气", status: "completed" },
    { id: "ready", label: "上线就绪", status: "current" },
  ],
  sources: [
    {
      id: "src-help",
      name: "产品帮助文档中心",
      kind: "公开文档站",
      itemCount: 164,
      status: "ready",
    },
    {
      id: "src-pricing",
      name: "企业版计费与配额说明",
      kind: "结构化表格",
      itemCount: 28,
      status: "ready",
    },
    {
      id: "src-changelog",
      name: "版本更新与迁移指南",
      kind: "文档仓库",
      itemCount: 42,
      status: "ready",
    },
  ],
  brand: {
    name: "Nova Studio",
    shortName: "Nova",
    monogram: "NS",
    domain: "docs.nova.example",
    tagline: "多框架共享内核的现代 UI 组件平台",
  },
  tone: {
    assistantName: "星云产品顾问",
    toneLabel: "专业严谨",
    lengthLabel: "均衡",
    styleNote: "优先给出准确结论与操作路径，涉及安全与计费边界时主动提示前提条件。",
  },
  handoff: {
    targetName: "客户成功值班组",
    sla: "15 分钟响应",
    triggers: ["知识检索低置信度", "账单与退款咨询", "安全合规专项问题", "用户显式请求人工"],
  },
  checks: [
    {
      id: "chk-sources",
      label: "知识源索引状态正常",
      detail: "3 项知识源共 234 篇文档已生效",
      status: "passed",
      sectionId: "sources",
    },
    {
      id: "chk-brand",
      label: "品牌全称与简称已核对",
      detail: "对外展示名 Nova Studio（简称 Nova）",
      status: "passed",
      sectionId: "brand",
    },
    {
      id: "chk-tone",
      label: "语气策略与试聊通过",
      detail: "星云产品顾问 · 专业严谨 · 均衡",
      status: "passed",
      sectionId: "tone",
    },
    {
      id: "chk-handoff",
      label: "人工转接队列在线",
      detail: "客户成功值班组（15 分钟 SLA）",
      status: "passed",
      sectionId: "handoff",
    },
  ],
};

export interface RawReadyReviewPayload {
  pageTitle: string;
  docs: { id: string; title: string; count: number }[];
  brandInfo: { fullName: string; shortName: string; host: string };
  persona: { name: string; style: string; length: string };
  escalation: { group: string; sla: string; rules: string[] };
}

export const RAW_READY_REVIEW_PAYLOAD: RawReadyReviewPayload = {
  pageTitle: "运维助手上线前核对",
  docs: [
    { id: "runbook", title: "故障排查手册", count: 84 },
    { id: "slo", title: "SLA 与值班升级手册", count: 19 },
  ],
  brandInfo: { fullName: "Atlas Ops", shortName: "Atlas", host: "ops.atlas.example" },
  persona: { name: "Atlas 值班助理", style: "简洁高效", length: "精简" },
  escalation: {
    group: "SRE 一线值班组",
    sla: "5 分钟响应",
    rules: ["P0 告警触发", "权限变更审批"],
  },
};
