import type { ContextPart, ContextWindowData } from "@matt-ui/ui";

export const INITIAL_CONTEXT_PARTS: ContextPart[] = [
  { id: "system", label: "系统提示", tokens: 4200, locked: true },
  { id: "tools", label: "工具定义", tokens: 12800 },
  {
    id: "files",
    label: "引用文件",
    items: [
      { id: "schema", label: "schema.prisma", tokens: 9400 },
      { id: "billing", label: "billing.ts", tokens: 21300 },
      { id: "notes", label: "meeting-notes.md", tokens: 15400 },
    ],
  },
  { id: "chat", label: "对话历史", tokens: 108600, compact: true },
  { id: "memory", label: "长期记忆", tokens: 3900 },
];

export const INITIAL_CONTEXT_WINDOW_DATA: ContextWindowData = {
  limit: 200_000,
  model: "claude-sonnet-5-5",
  parts: INITIAL_CONTEXT_PARTS,
};

export interface ContextQuotaApiResponse {
  activeModel: string;
  maxContextLength: number;
  segments: {
    key: string;
    title: string;
    tokenCount: number;
    readOnly?: boolean;
    compressible?: boolean;
  }[];
}

export const CONTEXT_QUOTA_API_RESPONSE: ContextQuotaApiResponse = {
  activeModel: "matt-pro-200k",
  maxContextLength: 200_000,
  segments: [
    { key: "sys", title: "System Instructions", tokenCount: 5200, readOnly: true },
    { key: "tools", title: "MCP Schemas", tokenCount: 16400 },
    { key: "repo", title: "Attached Context", tokenCount: 42800 },
    { key: "turns", title: "Message Turns", tokenCount: 96400, compressible: true },
  ],
};

export const toContextWindowData = (res: ContextQuotaApiResponse): ContextWindowData => ({
  limit: res.maxContextLength,
  model: res.activeModel,
  parts: res.segments.map((seg) => ({
    id: seg.key,
    label: seg.title,
    tokens: seg.tokenCount,
    locked: seg.readOnly,
    compact: seg.compressible,
  })),
});
