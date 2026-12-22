"use client";

/**
 * 示例：McpInstall 完整交互流（多编辑器配置切换、本地 API Key 生成与复制等待 -> 已连接回执）。
 */
import { McpInstall, type McpStatus } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MCP_DEMO_CLIENTS, NorthwindMark } from "./data";

function useDemoHandshake() {
  const [status, setStatus] = useState<McpStatus>("idle");
  const [resetKey, setResetKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerHandshake = () => {
    setStatus("waiting");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setStatus("connected");
    }, 1800);
  };

  const reset = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStatus("idle");
    setResetKey((k) => k + 1);
  };

  return { status, resetKey, triggerHandshake, reset };
}

export default function McpInstallBasicDemo() {
  const { status, resetKey, triggerHandshake, reset } = useDemoHandshake();

  return (
    <div className="mx-auto flex w-full max-w-[460px] min-w-0 flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>点击复制或添加按钮模拟客户端握手，本地模式可现场生成密钥。</span>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={reset}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>重置演示</span>
        </button>
      </div>
      <McpInstall
        key={resetKey}
        name="Northwind"
        slug="northwind"
        url="https://mcp.northwind.dev/mcp"
        icon={<NorthwindMark />}
        description="访问你的 Northwind 项目、部署与日志"
        clients={MCP_DEMO_CLIENTS}
        pkg="@northwind/mcp"
        envVar="NORTHWIND_API_KEY"
        tools={10}
        status={status}
        onCopy={triggerHandshake}
        onCreateKey={() => "nw_live_y4a7z23yasc3f9a"}
      />
    </div>
  );
}
