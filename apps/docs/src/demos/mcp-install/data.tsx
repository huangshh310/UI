"use client";

/**
 * McpInstall 示例独立业务数据：编辑器客户端列表（采用 @lobehub/icons 品牌图标）与服务图标。
 */
import { Claude, ClaudeCode, Cursor, Windsurf } from "@lobehub/icons";
import type { McpClient } from "@matt-ui/ui";

function ZedMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 text-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="12" height="12" rx="2.5" />
      <path d="M5.2 5.4h5.6l-5.6 5.2h5.6" />
    </svg>
  );
}

export function NorthwindMark() {
  return (
    <svg
      viewBox="0 0 18 18"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M7.2 4.2 5.2 13.8M12.8 4.2 10.8 13.8" />
    </svg>
  );
}

export function LedgerlyMark() {
  return (
    <svg
      viewBox="0 0 18 18"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.5 4.2v9.6h7" />
    </svg>
  );
}

export const MCP_DEMO_CLIENTS: readonly McpClient[] = [
  { id: "cursor", label: "Cursor", icon: <Cursor size={16} />, tint: "var(--ui-trail)" },
  {
    id: "claude-code",
    label: "Claude Code",
    icon: <ClaudeCode.Color size={16} />,
    tint: "#d97757",
  },
  { id: "claude", label: "Claude", icon: <Claude.Color size={16} />, tint: "#d97757" },
  { id: "windsurf", label: "Windsurf", icon: <Windsurf size={16} />, tint: "#0ea5e9" },
  { id: "zed", label: "Zed", icon: <ZedMark />, tint: "var(--ui-trail)" },
];
