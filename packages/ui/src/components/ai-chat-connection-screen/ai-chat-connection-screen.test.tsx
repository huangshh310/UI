import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiChatConnectionScreen, type AiChatConnectionData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_CONNECTION_DATA: AiChatConnectionData = {
  connectionName: "工单同步连接器",
  connectorType: "Webhook / OAuth 2.0",
  endpoint: "https://sync.nova.example/v2/hooks",
  lastCheckedAt: "2 分钟前",
  diagnosisSummary: "检测到凭据过期与回调尚未验证，请按步骤完成修复与重测。",
  messages: [
    {
      id: "cm-1",
      role: "user",
      author: "林澈",
      timestamp: "14:02",
      content: "工单同步任务突然报 401，请帮我排查连接故障。",
    },
    {
      id: "cm-2",
      role: "assistant",
      author: "诊断助手",
      timestamp: "14:03",
      content:
        "网络连通正常，但访问令牌已于 13:50 过期。应用下方自动修复可立即轮换令牌并刷新鉴权头。",
      repairId: "repair-token",
    },
  ],
  repairs: [
    {
      id: "repair-token",
      title: "轮换 OAuth 访问令牌",
      description: "通过托管密钥库重新签发有效期 24 小时的连接令牌。",
      targetCheckId: "chk-auth",
      commandHint: "oauth.rotate --connector=ticket-sync --ttl=24h",
    },
    {
      id: "repair-scope",
      title: "补充工单写入权限范围",
      description: "向服务账号追加 tickets:write 作用域。",
      targetCheckId: "chk-scope",
    },
  ],
  checks: [
    {
      id: "chk-net",
      step: 1,
      title: "网络连通检查",
      description: "验证 TLS 握手与出站网关可达性",
      status: "passed",
      latencyMs: 28,
      detail: "TLS 1.3 握手成功 · HTTP 200",
    },
    {
      id: "chk-auth",
      step: 2,
      title: "凭据鉴权校验",
      description: "验证访问令牌签名与有效期",
      status: "failed",
      latencyMs: 41,
      detail: "401 Unauthorized · 访问令牌已过期",
      repairId: "repair-token",
    },
    {
      id: "chk-scope",
      step: 3,
      title: "权限范围核验",
      description: "检查读写工单所需最小权限集合",
      status: "failed",
      detail: "403 Forbidden · 缺少 tickets:write 权限",
      repairId: "repair-scope",
    },
    {
      id: "chk-callback",
      step: 4,
      title: "回调连通测试",
      description: "发送测试事件并验证回调签名响应",
      status: "pending",
      detail: "等待上游鉴权通过后执行单步重测",
    },
  ],
  quickPrompts: ["导出完整诊断日志"],
};

describe("AiChatConnectionScreen", () => {
  it("未全通过前严格禁用保存按钮并展示待修复计数，修复并重测全部通过后解锁保存", async () => {
    const user = userEvent.setup();
    const onApplyRepair = vi.fn<(repairId: string) => void>();
    const onRetestCheck = vi.fn<(checkId: string) => void>();
    const onSaveConnection = vi.fn<() => void>();

    render(
      <AiChatConnectionScreen
        data={SAMPLE_CONNECTION_DATA}
        onApplyRepair={onApplyRepair}
        onRetestCheck={onRetestCheck}
        onSaveConnection={onSaveConnection}
      />,
    );

    const saveBtn = screen.getByRole("button", { name: "保存连接配置" });
    expect(saveBtn.hasAttribute("disabled")).toBe(true);
    expect(screen.getByText(/待修复 3 项检查/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重新测试：凭据鉴权校验" }));
    expect(onRetestCheck).toHaveBeenCalledWith("chk-auth");
    expect(saveBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: "应用自动修复：轮换 OAuth 访问令牌" }));
    expect(onApplyRepair).toHaveBeenCalledWith("repair-token");
    await user.click(screen.getByRole("button", { name: "重新测试：凭据鉴权校验" }));
    expect(screen.getByText(/待修复 2 项检查/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "应用自动修复：补充工单写入权限范围" }));
    expect(onApplyRepair).toHaveBeenCalledWith("repair-scope");
    await user.click(screen.getByRole("button", { name: "重新测试：权限范围核验" }));
    expect(screen.getByText(/待修复 1 项检查/)).toBeTruthy();
    expect(saveBtn.hasAttribute("disabled")).toBe(true);

    await user.click(screen.getByRole("button", { name: "重新测试：回调连通测试" }));
    expect(onRetestCheck).toHaveBeenCalledWith("chk-callback");
    expect(saveBtn.hasAttribute("disabled")).toBe(false);

    await user.click(saveBtn);
    expect(onSaveConnection).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "已保存连接配置" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("支持发送诊断追问、全部重测与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onSendMessage = vi.fn<(content: string) => void>();
    const onRetestAll = vi.fn<() => void>();

    render(
      <AiChatConnectionScreen
        data={SAMPLE_CONNECTION_DATA}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "conn", label: "连接管理" }],
        }}
        onSendMessage={onSendMessage}
        onRetestAll={onRetestAll}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    const input = screen.getByRole("textbox", { name: "补充故障现象或提问诊断建议" });
    await user.type(input, "确认出口 IP 白名单");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSendMessage).toHaveBeenCalledWith("确认出口 IP 白名单");
    expect(screen.getByText("确认出口 IP 白名单")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "全部重测" }));
    expect(onRetestAll).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AiChatConnectionScreen
        data={{ title: "数据仓库通道" }}
        adapter={(raw: { title: string }): AiChatConnectionData => ({
          connectionName: raw.title,
          messages: [{ id: "m1", role: "assistant", content: "连接状态健康" }],
          checks: [{ id: "c1", title: "网络探测", status: "passed" }],
        })}
        labels={{ saveConnection: "确认保存通道" }}
      />,
    );

    expect(screen.getByText("数据仓库通道")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确认保存通道" }).hasAttribute("disabled")).toBe(
      false,
    );

    rerender(
      <AiChatConnectionScreen
        data={SAMPLE_CONNECTION_DATA}
        status="error"
        error="连接器配置读取失败"
        onRetry={onRetry}
        labels={{ retry: "重新诊断" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新诊断" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
