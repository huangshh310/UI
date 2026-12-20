/**
 * ToolActivity 示例数据。正式组件不内置任何调用记录，这里的数据只服务于展示站示例。
 */
import type { ActivityTool, ToolActivityData } from "@matt-ui/motion";

const RESEARCH_TOOLS: readonly ActivityTool[] = [
  { id: "search", name: "知识检索" },
  { id: "code", name: "代码执行" },
  { id: "git", name: "Git 操作" },
  { id: "sql", name: "SQL 查询" },
  { id: "web", name: "网页抓取" },
];

export const RESEARCH_ACTIVITY: ToolActivityData = {
  tools: RESEARCH_TOOLS,
  days: [
    { label: "14", counts: { search: 22, code: 12, git: 6, sql: 10, web: 8 } },
    { label: "15", counts: { search: 34, code: 18, git: 9, sql: 14, web: 12 } },
    { label: "16", counts: { search: 28, code: 24, git: 11, sql: 18, web: 7 } },
    { label: "17", counts: { search: 41, code: 20, git: 14, sql: 22, web: 15 } },
    { label: "18", counts: { search: 36, code: 29, git: 12, sql: 16, web: 11 } },
    { label: "19", counts: { search: 18, code: 11, git: 5, sql: 9, web: 6 } },
    { label: "20", counts: { search: 24, code: 14, git: 7, sql: 12, web: 9 } },
    { label: "21", counts: { search: 48, code: 31, git: 16, sql: 25, web: 18 } },
    { label: "22", counts: { search: 52, code: 27, git: 19, sql: 21, web: 14 } },
    { label: "23", counts: { search: 39, code: 34, git: 15, sql: 28, web: 17 } },
    { label: "24", counts: { search: 45, code: 22, git: 13, sql: 19, web: 12 } },
    { label: "25", counts: { search: 31, code: 19, git: 10, sql: 15, web: 9 } },
    { label: "26", counts: { search: 44, code: 28, git: 17, sql: 24, web: 16 } },
    { label: "27", counts: { search: 26, code: 18, git: 11, sql: 16, web: 13 } },
  ],
};

export const WORKSPACE_ACTIVITY: ToolActivityData = {
  tools: [
    { id: "sql", name: "SQL 查询" },
    { id: "api", name: "Webhook" },
    { id: "mail", name: "通知推送" },
  ],
  days: [
    { label: "周一", counts: { sql: 22, api: 14, mail: 6 } },
    { label: "周二", counts: { sql: 31, api: 19, mail: 11 } },
    { label: "周三", counts: { sql: 27, api: 16, mail: 8 } },
    { label: "周四", counts: { sql: 44, api: 23, mail: 15 } },
    { label: "周五", counts: { sql: 36, api: 18, mail: 12 } },
  ],
};

/** 模拟业务后端返回的原始结构：按「工具 × 日期」扁平记录，由 adapter 转换为数据模型 */
export interface ToolUsageApiResponse {
  tools: { key: string; display_name: string }[];
  records: { tool_key: string; date: string; invocations: number }[];
}

export const TOOL_USAGE_API_RESPONSE: ToolUsageApiResponse = {
  tools: [
    { key: "browser", display_name: "Browser" },
    { key: "python", display_name: "Python" },
    { key: "vector", display_name: "Vector search" },
  ],
  records: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].flatMap((date, i) => [
    { tool_key: "browser", date, invocations: 120 + i * 18 },
    { tool_key: "python", date, invocations: 64 + ((i * 37) % 50) },
    { tool_key: "vector", date, invocations: 210 - i * 14 },
  ]),
};

export const toToolActivity = (response: ToolUsageApiResponse): ToolActivityData => {
  const dates = [...new Set(response.records.map((row) => row.date))];
  return {
    tools: response.tools.map((tool) => ({ id: tool.key, name: tool.display_name })),
    days: dates.map((date) => ({
      label: date,
      counts: Object.fromEntries(
        response.records
          .filter((row) => row.date === date)
          .map((row) => [row.tool_key, row.invocations]),
      ),
    })),
  };
};
