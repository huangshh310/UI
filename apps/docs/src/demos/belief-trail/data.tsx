/**
 * BeliefTrail 示例数据。正式组件不内置任何资料或智能体数据，这里的数据只服务于展示站示例。
 */
import type { BeliefTrailItem } from "@matt-ui/ui";
import { GithubLogoIcon, GoogleDriveLogoIcon, NotionLogoIcon } from "@phosphor-icons/react";
import { BookOpen, FileCheck2, Keyboard, Layers } from "lucide-react";
import { SlackMark } from "@/demos/agent-ledger/brand-marks";

const wiki = <NotionLogoIcon weight="fill" />;
const chat = <SlackMark />;
const drive = <GoogleDriveLogoIcon className="text-success" weight="fill" />;
const git = <GithubLogoIcon weight="fill" />;
const issue = <Layers className="text-info" />;

export interface BeliefTopic {
  name: string;
  question: string;
  sources: BeliefTrailItem[];
}

export const BELIEF_TOPICS: BeliefTopic[] = [
  {
    name: "AI 法案",
    question: "欧盟 AI 法案适用于我们的客服机器人吗？",
    sources: [
      {
        id: "wiki",
        title: "AI 法案概览",
        icon: wiki,
        domain: "内部知识库",
        belief: 68,
        note: "对话机器人有告知用户的义务。",
      },
      {
        id: "chat",
        title: "#法务 · 客服机器人属于最低风险吗？",
        icon: chat,
        domain: "法务频道",
        belief: 55,
        note: "客服场景可能不属于高风险系统。",
      },
      {
        id: "eu",
        title: "欧盟 AI 法案 · 第 50 条",
        icon: drive,
        domain: "EUR-Lex",
        href: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng",
        belief: 71,
        note: "一般透明度义务同样涉及直接与人交互的系统。",
      },
      {
        id: "repo",
        title: "support-bot · 模型配置",
        icon: git,
        domain: "代码仓库",
        belief: 64,
        note: "需区分部署方和提供方的责任。",
      },
      {
        id: "memo",
        title: "面向客户的对话服务合规备忘录",
        icon: drive,
        domain: "共享云盘",
        belief: 82,
        note: "备忘录建议在首次对话中明确提示用户。",
      },
      {
        id: "review",
        title: "LEGAL-112 · 客服机器人风险复核",
        icon: issue,
        domain: "项目管理",
        belief: 88,
        note: "复核未发现适用的豁免情形。",
      },
    ],
  },
  {
    name: "SOC 2 声明",
    question: "定价页可以声明已通过 SOC 2 审计吗？",
    sources: [
      {
        id: "sales",
        title: "#销售 · 审计已经完成了吗？",
        icon: chat,
        domain: "销售频道",
        belief: 72,
        note: "销售团队已经这样答复过客户。",
      },
      {
        id: "wiki",
        title: "安全合规概览",
        icon: wiki,
        domain: "内部知识库",
        belief: 46,
        note: "审计状态仍为进行中。",
      },
      {
        id: "engagement",
        title: "审计委托书.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 24,
        note: "首次审计安排在下一季度。",
      },
      {
        id: "marketing",
        title: "trust-page · 新增 SOC 2 徽章",
        icon: git,
        domain: "代码仓库",
        belief: 33,
        note: "页面已经有徽章，缺少报告链接。",
      },
      {
        id: "check",
        title: "SEC-41 · 证据收集",
        icon: issue,
        domain: "项目管理",
        belief: 18,
        note: "目前只收集到六成控制项的证据。",
      },
      {
        id: "export",
        title: "合规状态导出.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 9,
        note: "审计报告尚未签发。",
      },
    ],
  },
  {
    name: "上线日期",
    question: "需要把上线时间改到三月吗？",
    sources: [
      {
        id: "plan",
        title: "第一季度上线计划",
        icon: wiki,
        domain: "内部知识库",
        belief: 64,
        note: "两项功能仍有延期风险。",
      },
      {
        id: "tasks",
        title: "REL-208 · 发布清单",
        icon: issue,
        domain: "项目管理",
        belief: 38,
        note: "大部分检查项已完成。",
      },
      {
        id: "chat",
        title: "#研发 · 支付迁移进度",
        icon: chat,
        domain: "研发频道",
        belief: 71,
        note: "迁移进度落后两周。",
      },
      {
        id: "pr",
        title: "payments · 迁移合并请求",
        icon: git,
        domain: "代码仓库",
        belief: 42,
        note: "代码已提交，测试通过。",
      },
      {
        id: "media",
        title: "媒体发布约定.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 33,
        note: "两家媒体已经约好二月发布。",
      },
      {
        id: "team",
        title: "#管理层 · 上线时间讨论",
        icon: chat,
        domain: "管理层频道",
        belief: 52,
        note: "负责人对发布时间仍有分歧。",
      },
    ],
  },
];

export const RELEASE_CHECKS: BeliefTrailItem[] = [
  {
    id: "wcag",
    title: "WCAG 2.2 焦点可见性",
    domain: "W3C",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html",
    icon: <BookOpen />,
    belief: 63,
    note: "交互元素需要提供可见的键盘焦点。",
  },
  {
    id: "review",
    title: "键盘巡检记录",
    domain: "测试报告",
    icon: <Keyboard />,
    belief: 31,
    note: "表格最后一列的焦点环被裁剪。",
  },
  {
    id: "fix",
    title: "修复后回归结果",
    icon: <FileCheck2 />,
    belief: 93,
    note: "窄屏和双主题下均能看到完整焦点环。",
  },
];

export interface EvidenceApiRow {
  doc_id: string;
  headline: string;
  source_name: string;
  confidence_yes: number;
  rationale: string;
}

export const RAW_EVIDENCE_RESPONSE: EvidenceApiRow[] = [
  {
    doc_id: "r1",
    headline: "Incident postmortem #418",
    source_name: "Ops Wiki",
    confidence_yes: 72,
    rationale: "Fallback cache prevented cascading timeouts.",
  },
  {
    doc_id: "r2",
    headline: "Load test report (5k RPS)",
    source_name: "CI Artifacts",
    confidence_yes: 89,
    rationale: "p99 stayed below 120ms across all regions.",
  },
];

export const adaptEvidenceRows = (rows: EvidenceApiRow[]): BeliefTrailItem[] =>
  rows.map((row) => ({
    id: row.doc_id,
    title: row.headline,
    domain: row.source_name,
    belief: row.confidence_yes,
    note: row.rationale,
  }));
