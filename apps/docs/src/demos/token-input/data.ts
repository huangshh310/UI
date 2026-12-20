/**
 * TokenInput 示例数据：触发源候选项与初始片段，由示例显式传入组件。
 */
import type { TokenInputSegment, TokenTriggerSource } from "@matt-ui/ui";

export const CONTEXT_TRIGGERS: TokenTriggerSource[] = [
  {
    char: "@",
    type: "file",
    items: [
      { value: "src/router.ts", label: "router.ts", badge: "TS" },
      { value: "src/auth/guard.ts", label: "guard.ts", badge: "TS" },
      { value: "docs/api.md", label: "api.md", badge: "MD" },
    ],
  },
  {
    char: "/",
    type: "skill",
    boundary: "start",
    items: [
      { value: "audit", label: "audit", badge: "技能" },
      { value: "benchmark", label: "benchmark", badge: "技能" },
    ],
  },
];

export const BASIC_SEGMENTS: TokenInputSegment[] = [
  { type: "skill", value: "audit", label: "audit", tone: "signal" },
  " 请对照 ",
  { type: "file", value: "src/router.ts", label: "router.ts", tone: "default" },
  " 检查鉴权中间件覆盖率",
];

export const DELETION_SEED: TokenInputSegment[] = [
  "检查 ",
  { type: "file", value: "packages/ui/index.ts", label: "index.ts", tone: "signal" },
  " 与 ",
  { type: "file", value: "packages/tokens/light.css", label: "light.css", tone: "success" },
];

export const TRAVEL_SEGMENTS: TokenInputSegment[] = [
  "帮我基于 ",
  { type: "file", value: "京都收藏夹", label: "京都收藏夹", tone: "signal" },
  " 安排周六行程，避开 ",
  { type: "tag", value: "排队超30分钟", label: "排队超30分钟", tone: "warning" },
  " 的景点，并同步到 ",
  { type: "skill", value: "个人日历", label: "个人日历", tone: "success" },
];

export const TRAVEL_TRIGGERS: TokenTriggerSource[] = [
  {
    char: "@",
    type: "file",
    items: [
      { value: "鸭川餐厅清单", label: "鸭川餐厅清单", badge: "美食" },
      { value: "雨天备选美术馆", label: "雨天备选美术馆", badge: "备选" },
      { value: "航班确认单.pdf", label: "航班确认单.pdf", badge: "PDF" },
    ],
  },
];
