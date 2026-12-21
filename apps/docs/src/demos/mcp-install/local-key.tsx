"use client";

/**
 * 示例：本地 npx 运行与现场创建 API Key（创建后自动脱敏注入各编辑器配置）。
 */
import { McpInstall } from "@matt-ui/ui";
import { LedgerlyMark, MCP_DEMO_CLIENTS } from "./data";

export default function McpInstallLocalKeyDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[460px] min-w-0 justify-center">
      <McpInstall
        name="Ledgerly"
        slug="ledgerly"
        url="https://mcp.ledgerly.app/mcp"
        icon={<LedgerlyMark />}
        description="查询 Ledgerly 账单、客户与结算流水"
        clients={MCP_DEMO_CLIENTS}
        pkg="@ledgerly/mcp"
        envVar="LEDGERLY_API_KEY"
        defaultTransport="local"
        onCreateKey={() => "lg_live_9821f6a40b7c2d"}
      />
    </div>
  );
}
