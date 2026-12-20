"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type {
  AgentOverlapMapData,
  OverlapConflict,
  OverlapHarness,
  OverlapPerson,
} from "@matt-ui/motion";

export const OVERLAP_PEOPLE: OverlapPerson[] = [
  { id: "lena", name: "Lena Vogel", note: "账单邮件与续费通知模板" },
  { id: "priya", name: "Priya Nair", note: "定价页与 Pro 套餐席位上限" },
  { id: "ava", name: "Ava Chen", note: "支付网关回调与重试策略" },
  { id: "elif", name: "Elif Demir", note: "工作区权限与审计日志" },
  { id: "sam", name: "Sam Ortiz", note: "套餐对比表与价格 ID 同步" },
  { id: "marco", name: "Marco Rossi", note: "结算 API 与 Stripe 价格配置" },
  { id: "tom", name: "Tom Becker", note: "发票 PDF 导出与税率计算" },
  { id: "noah", name: "Noah Kim", note: "自助升级流程与表单校验" },
  { id: "jonas", name: "Jonas Weber", note: "新用户引导流程" },
];

export const OVERLAP_CONFLICTS: OverlapConflict[] = [
  {
    id: "c-files-1",
    label: "同文件修改",
    title: "Lena 与 Marco 的智能体同时修改 billing/plans.ts 的导出结构",
    severity: "high",
    sides: [
      { personId: "lena", agentName: "Codex", harness: "codex" },
      { personId: "marco", agentName: "Gemini CLI", harness: "gemini" },
      { personId: "sam", agentName: "Codex", harness: "codex" },
    ],
  },
  {
    id: "c-sync-1",
    label: "数据不同步",
    title: "Marco 的智能体仍引用旧版价格 ID，而 Priya 的智能体已切换新 ID",
    severity: "medium",
    sides: [
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "marco", agentName: "Gemini CLI", harness: "gemini" },
    ],
  },
  {
    id: "c-contra-1",
    label: "配置冲突",
    title: "Priya 的智能体将 Pro 席位上限提高到 50，而 Lena 的账单邮件仍写 25",
    severity: "high",
    sides: [
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "lena", agentName: "Codex", harness: "codex" },
    ],
  },
  {
    id: "c-contra-2",
    label: "配置冲突",
    title: "Elif 的智能体限制了管理员导出权限，而 Marco 的结算脚本依赖该接口",
    severity: "high",
    sides: [
      { personId: "elif", agentName: "Gemini CLI", harness: "gemini" },
      { personId: "marco", agentName: "Gemini CLI", harness: "gemini" },
    ],
  },
  {
    id: "c-files-2",
    label: "同文件修改",
    title: "Ava 与 Sam 的智能体均在调整 checkout/retry.ts 中的超时常量",
    severity: "low",
    sides: [
      { personId: "ava", agentName: "Claude Code", harness: "claude" },
      { personId: "sam", agentName: "Codex", harness: "codex" },
    ],
  },
  {
    id: "c-files-3",
    label: "同文件修改",
    title: "Ava 与 Tom 的智能体同时格式化了 shared/currency.ts 工具函数",
    severity: "low",
    sides: [
      { personId: "ava", agentName: "Claude Code", harness: "claude" },
      { personId: "tom", agentName: "Claude Code", harness: "claude" },
    ],
  },
  {
    id: "c-work-1",
    label: "重复实现",
    title: "Sam 与 Priya 的智能体都在独立编写套餐对比卡片组件",
    severity: "medium",
    sides: [
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "sam", agentName: "Claude Code", harness: "claude" },
    ],
  },
  {
    id: "c-work-2",
    label: "重复实现",
    title: "Elif 与 Noah 的智能体分别新增了类似的席位校验中间件",
    severity: "medium",
    sides: [
      { personId: "elif", agentName: "Gemini CLI", harness: "gemini" },
      { personId: "noah", agentName: "Codex", harness: "codex" },
    ],
  },
];

export const OVERLAP_HARNESSES: Record<string, OverlapHarness> = {
  claude: { name: "Claude Code", logo: <Claude.Color size={14} /> },
  codex: { name: "Codex", logo: <OpenAI size={14} /> },
  gemini: { name: "Gemini CLI", logo: <Gemini.Color size={14} /> },
};

export const OVERLAP_MAP_DATA: AgentOverlapMapData = {
  people: OVERLAP_PEOPLE,
  conflicts: OVERLAP_CONFLICTS,
  harnesses: OVERLAP_HARNESSES,
};

export interface WorkspaceOverlapResponse {
  engineers: { id: string; displayName: string; area: string }[];
  collisions: {
    key: string;
    category: string;
    summary: string;
    risk: "high" | "medium" | "low";
    runners: { engineerId: string; runnerName: string; vendor: string }[];
  }[];
}

export const WORKSPACE_OVERLAP_RESPONSE: WorkspaceOverlapResponse = {
  engineers: [
    { id: "e1", displayName: "Lin Chen", area: "鉴权网关" },
    { id: "e2", displayName: "Mina Park", area: "计费服务" },
    { id: "e3", displayName: "Owen Li", area: "文档站点" },
  ],
  collisions: [
    {
      key: "col-1",
      category: "Schema 变更",
      summary: "Lin 与 Mina 的智能体同时修改了 webhook payload 的 signature 字段",
      risk: "high",
      runners: [
        { engineerId: "e1", runnerName: "Claude Code", vendor: "claude" },
        { engineerId: "e2", runnerName: "Codex", vendor: "codex" },
      ],
    },
    {
      key: "col-2",
      category: "依赖升级",
      summary: "Mina 与 Owen 的分支对 zod 锁定了不同的次版本",
      risk: "low",
      runners: [
        { engineerId: "e2", runnerName: "Codex", vendor: "codex" },
        { engineerId: "e3", runnerName: "Gemini CLI", vendor: "gemini" },
      ],
    },
  ],
};

export const toAgentOverlapMapData = (res: WorkspaceOverlapResponse): AgentOverlapMapData => ({
  people: res.engineers.map((eng) => ({
    id: eng.id,
    name: eng.displayName,
    note: eng.area,
  })),
  conflicts: res.collisions.map((col) => ({
    id: col.key,
    label: col.category,
    title: col.summary,
    severity: col.risk,
    sides: col.runners.map((runner) => ({
      personId: runner.engineerId,
      agentName: runner.runnerName,
      harness: runner.vendor,
    })),
  })),
  harnesses: OVERLAP_HARNESSES,
});
