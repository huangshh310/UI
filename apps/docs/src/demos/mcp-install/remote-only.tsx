"use client";

/**
 * 示例：纯远程 MCP 服务（不传 pkg 时自动隐藏“远程 / 本地”切换，默认聚焦 Claude Code）。
 */
import { McpInstall } from "@matt-ui/ui";
import { LedgerlyMark, MCP_DEMO_CLIENTS } from "./data";

export default function McpInstallRemoteOnlyDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[460px] min-w-0 justify-center">
      <McpInstall
        name="Ledgerly"
        slug="ledgerly"
        url="https://mcp.ledgerly.app/mcp"
        icon={<LedgerlyMark />}
        description="查询 Ledgerly 账单、客户与结算流水"
        clients={MCP_DEMO_CLIENTS}
        defaultClient="claude-code"
        tools={8}
      />
    </div>
  );
}
