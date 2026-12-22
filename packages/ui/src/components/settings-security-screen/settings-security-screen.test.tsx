import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsSecurityScreen,
  type AppShellData,
  type SettingsSecurityAddIpRulePayload,
  type SettingsSecurityScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_SECURITY_DATA: SettingsSecurityScreenData = {
  title: "安全与访问控制",
  subtitle: "管理企业邮箱域名验证、SSO 与 2FA 登录策略、IP 访问白名单以及全员会话处置。",
  activeSettingsSection: "security",
  settingsSections: [
    { id: "teams", label: "成员与团队", group: "工作区" },
    { id: "models", label: "模型配置", group: "工作区" },
    { id: "security", label: "安全与访问", group: "安全", badge: "2" },
  ],
  domains: [
    {
      id: "dom-1",
      domain: "nova-corp.example",
      status: "verified",
      verifiedAt: "验证于 2026-04-12",
    },
    {
      id: "dom-2",
      domain: "labs.nova-corp.example",
      status: "pending",
      verificationRecord: "nova-verify=labs-token-01",
      addedAt: "2 天前添加",
    },
  ],
  policies: [
    {
      id: "sso",
      title: "启用 SSO 单点登录",
      description: "要求企业域名下成员通过组织身份提供商完成统一登录。",
      enabled: true,
      providerLabel: "SAML 2.0 / OIDC",
    },
    {
      id: "enforce-2fa",
      title: "强制开启两步验证（2FA）",
      description: "所有成员在登录与执行敏感变更前必须完成动态口令或硬件密钥校验。",
      enabled: false,
      badge: "推荐",
    },
  ],
  ipRules: [
    {
      id: "ip-1",
      cidr: "203.0.113.0/24",
      label: "上海研发办公网出口",
      addedBy: "陈思远",
      createdAt: "2026-03-18",
    },
  ],
  dangerZone: {
    activeSessionsCount: 42,
    confirmPhrase: "SIGN OUT ALL",
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsSecurityScreen", () => {
  it("支持域名增删验证、SSO/2FA 开关、CIDR 白名单管理与二次确认强制全员退出", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onAddDomain = vi.fn<(domain: string) => void>();
    const onVerifyDomain = vi.fn<(domainId: string) => void>();
    const onRemoveDomain = vi.fn<(domainId: string) => void>();
    const onTogglePolicy = vi.fn<(policyId: string, enabled: boolean) => void>();
    const onAddIpRule = vi.fn<(payload: SettingsSecurityAddIpRulePayload) => void>();
    const onRemoveIpRule = vi.fn<(ruleId: string) => void>();
    const onSignOutAll = vi.fn<() => void>();

    render(
      <SettingsSecurityScreen
        data={SAMPLE_SECURITY_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onAddDomain={onAddDomain}
        onVerifyDomain={onVerifyDomain}
        onRemoveDomain={onRemoveDomain}
        onTogglePolicy={onTogglePolicy}
        onAddIpRule={onAddIpRule}
        onRemoveIpRule={onRemoveIpRule}
        onSignOutAll={onSignOutAll}
      />,
    );

    await user.click(screen.getByRole("button", { name: "模型配置" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("models");

    await user.type(screen.getByLabelText("新增企业邮箱域名"), "bad_domain");
    await user.click(screen.getByRole("button", { name: "添加域名" }));
    expect(onAddDomain).not.toHaveBeenCalled();

    const domainInput = screen.getByLabelText("新增企业邮箱域名");
    await user.clear(domainInput);
    await user.type(domainInput, "eu.nova-corp.example");
    await user.click(screen.getByRole("button", { name: "添加域名" }));
    expect(onAddDomain).toHaveBeenCalledWith("eu.nova-corp.example");

    await user.click(screen.getByRole("button", { name: "验证域名 labs.nova-corp.example" }));
    expect(onVerifyDomain).toHaveBeenCalledWith("dom-2");

    await user.click(screen.getByRole("button", { name: "移除域名 nova-corp.example" }));
    expect(onRemoveDomain).toHaveBeenCalledWith("dom-1");

    await user.click(screen.getByRole("switch", { name: "切换安全策略 强制开启两步验证（2FA）" }));
    expect(onTogglePolicy).toHaveBeenCalledWith("enforce-2fa", true);

    await user.type(screen.getByLabelText("CIDR 网段"), "invalid-ip");
    await user.click(screen.getByRole("button", { name: "新增 CIDR" }));
    expect(onAddIpRule).not.toHaveBeenCalled();

    const cidrInput = screen.getByLabelText("CIDR 网段");
    await user.clear(cidrInput);
    await user.type(cidrInput, "198.51.100.0/24");
    await user.type(screen.getByLabelText("用途备注（可选）"), "新加坡专线出口");
    await user.click(screen.getByRole("button", { name: "新增 CIDR" }));
    expect(onAddIpRule).toHaveBeenCalledWith({
      cidr: "198.51.100.0/24",
      label: "新加坡专线出口",
    });

    await user.click(screen.getByRole("button", { name: "移除 IP 白名单规则 203.0.113.0/24" }));
    expect(onRemoveIpRule).toHaveBeenCalledWith("ip-1");

    await user.click(screen.getByRole("button", { name: "强制全部退出" }));
    const confirmBtn = screen.getByRole("button", { name: "确认全部退出" }) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);
    await user.type(screen.getByLabelText("输入确认口令"), "SIGN OUT ALL");
    expect(confirmBtn.disabled).toBe(false);
    await user.click(confirmBtn);
    expect(onSignOutAll).toHaveBeenCalledTimes(1);
    expect(screen.getByText("已下发全员强制退出指令，活跃会话已清零。")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsSecurityScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配安全策略",
          rules: [
            {
              key: "sso",
              name: "组织单点登录",
              on: true,
            },
          ],
          sessions: 16,
        }}
        adapter={(raw: {
          heading: string;
          rules: { key: string; name: string; on: boolean }[];
          sessions: number;
        }) => ({
          title: raw.heading,
          policies: raw.rules.map((item) => ({
            id: item.key,
            title: item.name,
            enabled: item.on,
          })),
          dangerZone: { activeSessionsCount: raw.sessions },
        })}
        labels={{ signOutAllTriggerAction: "立即吊销全部会话" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配安全策略")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即吊销全部会话" })).toBeTruthy();

    rerender(<SettingsSecurityScreen status="loading" labels={{ loading: "正在读取安全策略" }} />);
    expect(screen.getByText("正在读取安全策略")).toBeTruthy();

    rerender(<SettingsSecurityScreen status="empty" labels={{ empty: "暂无安全策略配置" }} />);
    expect(screen.getByText("暂无安全策略配置")).toBeTruthy();

    rerender(
      <SettingsSecurityScreen
        status="error"
        error="安全策略拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重试拉取安全策略" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取安全策略" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
