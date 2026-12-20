"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentOrgChartData, OrgEscalation, OrgNode } from "@matt-ui/motion";
import type { ReactNode } from "react";

function portraitSvg(bg: string, shirt: string, hair: string, skin: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/><circle cx="32" cy="58" r="22" fill="${shirt}"/><circle cx="32" cy="26" r="14" fill="${hair}"/><circle cx="32" cy="28" r="11" fill="${skin}"/><path d="M21 25c2-7 20-7 22 0-4-4-18-4-22 0z" fill="${hair}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function LogoLinear() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <circle cx="8" cy="8" r="6.5" fill="#5E6AD2" />
      <path
        d="M4.2 9.4 6.6 11.8M5 6.8 9.2 11M7 4.7 11.3 9"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LogoSlack() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <rect x="2.5" y="6" width="4.5" height="2" rx="1" fill="#36C5F0" />
      <rect x="6" y="2.5" width="2" height="4.5" rx="1" fill="#2EB67D" />
      <rect x="9" y="8" width="4.5" height="2" rx="1" fill="#ECB22E" />
      <rect x="8" y="9" width="2" height="4.5" rx="1" fill="#E01E5A" />
    </svg>
  );
}

function LogoStripe() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="#635BFF" />
      <path
        d="M9.8 6.2c-.5-.3-1.2-.5-1.8-.5-.9 0-1.4.4-1.4.9 0 1.4 3.6.7 3.6 3.1 0 1.5-1.2 2.4-2.9 2.4-.9 0-1.9-.3-2.5-.7l.5-1.4c.6.4 1.3.6 2 .6.9 0 1.4-.3 1.4-.9 0-1.4-3.6-.8-3.6-3.1 0-1.4 1.1-2.4 2.8-2.4.9 0 1.7.2 2.3.5z"
        fill="#fff"
      />
    </svg>
  );
}

function LogoGitHub() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 1.5a6.5 6.5 0 0 0-2.05 12.67c.32.06.44-.14.44-.31v-1.1c-1.8.39-2.18-.87-2.18-.87-.3-.75-.72-.95-.72-.95-.59-.4.04-.4.04-.4.65.05 1 .67 1 .67.58 1 1.52.71 1.9.54.06-.42.22-.71.41-.87-1.44-.16-2.95-.72-2.95-3.2 0-.71.25-1.29.67-1.74-.07-.16-.29-.82.06-1.72 0 0 .55-.18 1.8.67a6.2 6.2 0 0 1 3.28 0c1.25-.85 1.8-.67 1.8-.67.35.9.13 1.56.06 1.72.42.45.67 1.03.67 1.74 0 2.49-1.52 3.04-2.96 3.2.23.2.44.6.44 1.2v1.78c0 .17.12.37.44.31A6.5 6.5 0 0 0 8 1.5Z"
      />
    </svg>
  );
}

function LogoVercel() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <path d="M8 2.5 14 13H2L8 2.5Z" fill="currentColor" />
    </svg>
  );
}

function LogoNotion() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
      <rect
        x="2"
        y="2"
        width="12"
        height="12"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path d="M5.5 11.2V4.8h1.2l3.1 4.4V4.8H11v6.4H9.8L6.7 6.8v4.4H5.5Z" fill="currentColor" />
    </svg>
  );
}

const claudeLogo: ReactNode = <Claude.Color size={12} />;
const openaiLogo: ReactNode = <OpenAI size={12} />;
const geminiLogo: ReactNode = <Gemini.Color size={12} />;

export const ORG_NODES: OrgNode[] = [
  {
    id: "lena",
    kind: "person",
    name: "林娜",
    role: "运营负责人",
    avatar: portraitSvg("#E6ECF5", "#3B4A6B", "#5A3E36", "#F2C9A8"),
  },
  {
    id: "noah",
    kind: "person",
    name: "周诺",
    role: "支持主管",
    parent: "lena",
    avatar: portraitSvg("#E8EFEA", "#2C5E4F", "#2A2B2E", "#D69F7E"),
  },
  {
    id: "mara",
    kind: "person",
    name: "沈玛",
    role: "工程主管",
    parent: "lena",
    avatar: portraitSvg("#F3EAE8", "#A4343A", "#3B2820", "#F0C3A4"),
  },
  {
    id: "triage",
    kind: "agent",
    name: "分诊助手",
    model: "Haiku 5.5",
    logo: claudeLogo,
    status: "working",
    parent: "noah",
    task: "正在按 SLA 优先级分拣 14 条工单",
    tools: [
      { name: "Linear", logo: <LogoLinear /> },
      { name: "Slack", logo: <LogoSlack /> },
      { name: "Notion", logo: <LogoNotion /> },
    ],
  },
  {
    id: "refunds",
    kind: "agent",
    name: "退款助手",
    model: "Sonnet 5.5",
    logo: claudeLogo,
    status: "working",
    parent: "noah",
    task: "核对订单 #48213 的三月重复扣款凭证",
    tools: [
      { name: "Stripe", logo: <LogoStripe /> },
      { name: "Slack", logo: <LogoSlack /> },
    ],
  },
  {
    id: "review",
    kind: "agent",
    name: "代码评审",
    model: "GPT-5.1",
    logo: openaiLogo,
    status: "working",
    parent: "mara",
    task: "正在评审 PR #482 —— 结算金额精度修正",
    tools: [
      { name: "GitHub", logo: <LogoGitHub /> },
      { name: "Linear", logo: <LogoLinear /> },
      { name: "Vercel", logo: <LogoVercel /> },
      { name: "Slack", logo: <LogoSlack /> },
    ],
  },
  {
    id: "tests",
    kind: "agent",
    name: "测试执行",
    model: "Gemini 3",
    logo: geminiLogo,
    status: "working",
    parent: "review",
    task: "正在跑 375px 与 1440px 结算回归测试",
    tools: [
      { name: "GitHub", logo: <LogoGitHub /> },
      { name: "Vercel", logo: <LogoVercel /> },
    ],
  },
  {
    id: "docs",
    kind: "agent",
    name: "文档助手",
    model: "Sonnet 5.5",
    logo: claudeLogo,
    status: "working",
    parent: "review",
    task: "同步更新 v2.4 结算接口变更说明",
    tools: [
      { name: "Notion", logo: <LogoNotion /> },
      { name: "GitHub", logo: <LogoGitHub /> },
      { name: "Slack", logo: <LogoSlack /> },
    ],
  },
];

export const INITIAL_ESCALATIONS: OrgEscalation[] = [
  {
    id: "esc-refund-48213",
    from: "refunds",
    label: "是否为订单 #48213 退还 ¥4,600？",
  },
];

/** 状态示例的成功态数据 */
export const ORG_SNAPSHOT: AgentOrgChartData = {
  nodes: ORG_NODES,
  escalations: INITIAL_ESCALATIONS,
};

/** 模拟 HR 目录接口返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface DirectoryApiResponse {
  members: { uid: string; full_name: string; title: string; reports_to?: string }[];
  bots: { bot_id: string; label: string; engine: string; owner_uid: string; busy: boolean }[];
  pending: { ticket: string; bot_id: string; summary: string }[];
}

export const DIRECTORY_API_RESPONSE: DirectoryApiResponse = {
  members: [
    { uid: "u-ava", full_name: "Ava Chen", title: "Head of Support" },
    { uid: "u-leo", full_name: "Leo Park", title: "Billing Lead", reports_to: "u-ava" },
  ],
  bots: [
    {
      bot_id: "b-intake",
      label: "Intake Bot",
      engine: "Haiku 5.5",
      owner_uid: "u-ava",
      busy: true,
    },
    {
      bot_id: "b-refund",
      label: "Refund Bot",
      engine: "Sonnet 5.5",
      owner_uid: "u-leo",
      busy: false,
    },
  ],
  pending: [{ ticket: "T-311", bot_id: "b-refund", summary: "Refund $320 for duplicate charge?" }],
};

export const toOrgChart = (response: DirectoryApiResponse): AgentOrgChartData => ({
  nodes: [
    ...response.members.map((m) => ({
      id: m.uid,
      kind: "person" as const,
      name: m.full_name,
      role: m.title,
      parent: m.reports_to,
    })),
    ...response.bots.map((b) => ({
      id: b.bot_id,
      kind: "agent" as const,
      name: b.label,
      model: b.engine,
      parent: b.owner_uid,
      status: b.busy ? ("working" as const) : ("idle" as const),
    })),
  ],
  escalations: response.pending.map((p) => ({ id: p.ticket, from: p.bot_id, label: p.summary })),
});
