import type { AiDiffLineType, AiDiffReviewData } from "@matt-ui/ui";

export const SHADOWS_DIFF_DATA: AiDiffReviewData = {
  fileName: "packages/tokens/src/scales/shadows.css",
  summary: "补充 1px 顶部内高光与微斜切阴影层次",
  language: "css",
  lines: [
    { id: "d1", lineNumber: 14, type: "context", content: "  --ui-shadow-sm:" },
    { id: "d2", lineNumber: 15, type: "remove", content: "    0 1px 2px 0 rgba(0, 0, 0, 0.05);" },
    { id: "d3", lineNumber: 15, type: "add", content: "    inset 0 1px 0 0 var(--ui-specular)," },
    { id: "d4", lineNumber: 16, type: "add", content: "    inset 0 -1px 0 0 var(--ui-bevel)," },
    {
      id: "d5",
      lineNumber: 17,
      type: "context",
      content: "    0 3px 8px -2px rgba(0, 0, 0, 0.06);",
    },
  ],
};

export const REGISTRY_CONFIG_DIFF_DATA: AiDiffReviewData = {
  fileName: "registry.json",
  summary: "更新组件清单总数与分类标签",
  language: "json",
  lines: [
    { id: "c1", lineNumber: 4, type: "context", content: '  "name": "matt-ui",' },
    { id: "c2", lineNumber: 5, type: "remove", content: '  "totalItems": 71,' },
    { id: "c3", lineNumber: 5, type: "add", content: '  "totalItems": 83,' },
    {
      id: "c4",
      lineNumber: 6,
      type: "add",
      content: '  "categories": ["ai", "blocks", "motion"]',
    },
  ],
};

export const COPY_REWRITE_DIFF_DATA: AiDiffReviewData = {
  fileName: "release-note-draft.md",
  language: "markdown",
  summary: "AI 润色：将口语化汇报改写为更专业清晰的更新摘要",
  lines: [
    { id: "c1", lineNumber: 1, type: "context", content: "主题：本周产品体验优化同步" },
    {
      id: "c2",
      lineNumber: 2,
      type: "remove",
      content: "我们修了一些 bug，并且改了模型选择器的样式。",
    },
    {
      id: "c3",
      lineNumber: 2,
      type: "add",
      content: "本次更新重写了模型推理深度滑块的弹簧物理反馈，并统一了双主题对比度细节。",
    },
    { id: "c4", lineNumber: 3, type: "context", content: "欢迎大家体验后在群里随时反馈。" },
  ],
};

/** 模拟后端 Git Patch 接口返回的原始结构 */
export interface GitPatchResponse {
  path: string;
  description: string;
  syntax: string;
  rows: { key: string; lineNo: number; kind: AiDiffLineType; raw: string }[];
}

export const GIT_PATCH_RESPONSE: GitPatchResponse = {
  path: "src/server/rate-limit.ts",
  description: "Increase burst allowance and expose Retry-After header",
  syntax: "ts",
  rows: [
    { key: "p1", lineNo: 21, kind: "context", raw: "export const RATE_LIMIT = {" },
    { key: "p2", lineNo: 22, kind: "remove", raw: "  maxRequestsPerMinute: 300," },
    { key: "p3", lineNo: 22, kind: "add", raw: "  maxRequestsPerMinute: 600," },
    { key: "p4", lineNo: 23, kind: "add", raw: "  includeRetryAfterHeader: true," },
    { key: "p5", lineNo: 24, kind: "context", raw: "};" },
  ],
};

export const toDiffReviewData = (res: GitPatchResponse): AiDiffReviewData => ({
  fileName: res.path,
  summary: res.description,
  language: res.syntax,
  lines: res.rows.map((row) => ({
    id: row.key,
    lineNumber: row.lineNo,
    type: row.kind,
    content: row.raw,
  })),
});
