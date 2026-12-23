/**
 * SettingsSecurityScreen 展示站示例共用数据。
 */
import type { SettingsSecurityScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_SECURITY_SAMPLE_DATA: SettingsSecurityScreenData = {
  title: "安全与访问控制",
  subtitle: "管理企业邮箱域名验证、SSO 与两步验证登录策略、IP 访问白名单以及全员会话处置。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "security",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "个人设置" },
    { id: "billing", label: "账单与配额", group: "工作区" },
    { id: "teams", label: "成员与团队", group: "工作区" },
    { id: "models", label: "模型配置", group: "工作区" },
    { id: "security", label: "安全与访问", group: "安全", badge: "2" },
  ],
  domains: [
    {
      id: "dom-main",
      domain: "nova-corp.example",
      status: "verified",
      verifiedAt: "已于 2026-03-20 完成 DNS 校验",
    },
    {
      id: "dom-labs",
      domain: "labs.nova-corp.example",
      status: "pending",
      verificationRecord: "nova-verify=labs-7f82c91a",
      addedAt: "2 天前添加，等待 DNS TXT 生效",
    },
  ],
  policies: [
    {
      id: "sso",
      title: "启用 SSO 单点登录",
      description: "企业域名成员登录时强制跳转组织身份提供商，支持账号开通与离职自动回收。",
      enabled: true,
      providerLabel: "SAML 2.0 / OIDC",
    },
    {
      id: "enforce-2fa",
      title: "强制两步验证（2FA）",
      description: "要求所有工作区成员绑定动态口令或硬件安全密钥，未完成校验时禁止访问敏感资源。",
      enabled: true,
      badge: "合规推荐",
    },
    {
      id: "session-idle-timeout",
      title: "空闲会话自动过期",
      description: "连续 12 小时无操作自动吊销网页端与桌面端访问令牌。",
      enabled: false,
    },
  ],
  ipRules: [
    {
      id: "ip-shanghai",
      cidr: "203.0.113.0/24",
      label: "上海研发办公网出口",
      addedBy: "陈思远",
      createdAt: "2026-03-18",
    },
    {
      id: "ip-vpn",
      cidr: "198.51.100.64/26",
      label: "企业远程接入网关",
      addedBy: "林知秋",
      createdAt: "2026-04-02",
    },
  ],
  dangerZone: {
    activeSessionsCount: 42,
    confirmPhrase: "SIGN OUT ALL",
    lastSignOutAllAt: "上次全员重置：2026-01-15（季度安全演练）",
  },
};

export interface RawOrgAccessControlPolicy {
  screenTitle: string;
  verifiedDomains: { id: string; host: string; state: "verified" | "pending"; txt?: string }[];
  authToggles: { key: string; title: string; detail: string; active: boolean }[];
  allowlist: { id: string; range: string; memo: string }[];
  activeSessionTotal: number;
}

export const RAW_ORG_ACCESS_CONTROL_POLICY: RawOrgAccessControlPolicy = {
  screenTitle: "组织访问控制基线",
  verifiedDomains: [
    {
      id: "d-1",
      host: "atlas-team.example",
      state: "pending",
      txt: "nova-verify=atlas-9012",
    },
  ],
  authToggles: [
    {
      key: "sso",
      title: "企业单点登录（SSO）",
      detail: "统一通过组织目录校验身份。",
      active: true,
    },
    {
      key: "enforce-2fa",
      title: "强制两步验证（2FA）",
      detail: "登录与导出操作必须完成二次认证。",
      active: false,
    },
  ],
  allowlist: [{ id: "r-1", range: "203.0.113.128/25", memo: "北京总部出口" }],
  activeSessionTotal: 19,
};
