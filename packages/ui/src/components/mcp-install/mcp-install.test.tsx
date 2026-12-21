/**
 * McpInstall 单元测试与交互行为验证。
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { McpInstall, type McpClient } from "./index.js";

afterEach(cleanup);

const TEST_CLIENTS: readonly McpClient[] = [
  { id: "cursor", label: "Cursor", icon: <span>CU</span>, tint: "#3b82f6" },
  { id: "claude-code", label: "Claude Code", icon: <span>CC</span>, tint: "#d97757" },
  { id: "claude", label: "Claude", icon: <span>CL</span>, tint: "#d97757" },
  { id: "windsurf", label: "Windsurf", icon: <span>WS</span>, tint: "#0ea5e9" },
  { id: "zed", label: "Zed", icon: <span>ZD</span>, tint: "#2563eb" },
];

describe("McpInstall", () => {
  it("按客户端切换生成对应配置与路径，并支持方向键在编辑器之间切换", () => {
    const changes: string[] = [];

    render(
      <McpInstall
        name="Northwind"
        slug="northwind"
        url="https://mcp.northwind.dev/mcp"
        icon={<span>{"//"}</span>}
        description="访问项目、部署与日志"
        clients={TEST_CLIENTS}
        pkg="@northwind/mcp"
        envVar="NORTHWIND_API_KEY"
        onClientChange={(id) => changes.push(id)}
      />,
    );

    expect(screen.getByText("将 Northwind 添加到 Cursor")).toBeTruthy();
    expect(screen.getByText("~/.cursor/mcp.json")).toBeTruthy();
    expect(screen.getByText("https://mcp.northwind.dev/mcp")).toBeTruthy();
    expect(screen.getByRole("button", { name: /添加到 Cursor/ })).toBeTruthy();

    const cursorTab = screen.getByRole("tab", { name: "Cursor" });
    fireEvent.keyDown(cursorTab, { key: "ArrowRight" });
    expect(changes).toEqual(["claude-code"]);
    expect(screen.getByText("将 Northwind 添加到 Claude Code")).toBeTruthy();
    expect(screen.getByText("终端命令")).toBeTruthy();
    expect(screen.getByRole("button", { name: /复制命令/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Claude" }));
    expect(screen.getByText("Claude · 设置")).toBeTruthy();
    expect((screen.getByRole("radio", { name: "当前项目" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: /复制链接/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Windsurf" }));
    expect(screen.getByText("~/.codeium/windsurf/mcp_config.json")).toBeTruthy();
    expect(screen.getByText(/"serverUrl"/)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Zed" }));
    expect(screen.getByText("~/.config/zed/settings.json")).toBeTruthy();
    expect(screen.getByText(/"context_servers"/)).toBeTruthy();
  });

  it("切换到本地模式后展示 API Key 占位并支持 onCreateKey 现场生成与脱敏显示", async () => {
    const copiedPayloads: { id: string; payload: string }[] = [];

    render(
      <McpInstall
        name="Northwind"
        slug="northwind"
        url="https://mcp.northwind.dev/mcp"
        icon={<span>{"//"}</span>}
        clients={TEST_CLIENTS}
        pkg="@northwind/mcp"
        envVar="NORTHWIND_API_KEY"
        onCreateKey={async () => "nw_live_98765432103f9a"}
        onCopy={(id, payload) => copiedPayloads.push({ id, payload })}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "本地" }));
    expect(screen.getByText("YOUR_API_KEY")).toBeTruthy();
    expect(screen.getByText("需要 API Key")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "立即创建" }));
    await waitFor(() => {
      expect(screen.getByText("nw_live_••••3f9a")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("radio", { name: "当前项目" }));
    expect(screen.getByText(".cursor/mcp.json")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /复制配置/ }));
    expect(copiedPayloads).toHaveLength(1);
    expect(copiedPayloads[0]?.payload).toContain("nw_live_98765432103f9a");
    expect(screen.getByText("等待 Cursor 连接…")).toBeTruthy();
  });

  it("支持受控 connected 状态展示工具数，未提供 pkg 时隐藏远程/本地切换", () => {
    render(
      <McpInstall
        name="Ledgerly"
        slug="ledgerly"
        url="https://mcp.ledgerly.app/mcp"
        icon={<span>L</span>}
        clients={TEST_CLIENTS}
        defaultClient="claude-code"
        status="connected"
        tools={10}
      />,
    );

    expect(screen.queryByRole("radio", { name: "本地" })).toBeNull();
    expect(screen.getByText("已连接到 Claude Code · 10 个工具")).toBeTruthy();
  });
});
