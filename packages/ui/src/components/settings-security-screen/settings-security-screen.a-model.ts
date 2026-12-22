import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsSecurityDomainStatus,
  SettingsSecurityNavSection,
  SettingsSecurityScreenBaseProps,
  SettingsSecurityScreenData,
  SettingsSecurityScreenLabels,
} from "./settings-security-screen.types.js";

export const DEFAULT_SETTINGS_SECURITY_LABELS: SettingsSecurityScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "安全与访问控制",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  domainsSectionTitle: "企业邮箱域名验证",
  domainsSectionDescription: "验证所属企业域名后可启用域名级单点登录与成员自动归集。",
  domainInputLabel: "新增企业邮箱域名",
  domainInputPlaceholder: "例如：corp.example.com",
  addDomainAction: "添加域名",
  domainInvalidError: "请输入合法的域名格式（如 corp.example.com）。",
  domainDuplicateError: "该域名已在列表中。",
  domainStatusVerified: "已验证",
  domainStatusPending: "待验证",
  domainStatusFailed: "验证失败",
  domainRecordPrefix: "TXT 记录：",
  verifyDomainAction: "触发验证",
  verifyDomainAriaLabel: (domain) => `验证域名 ${domain}`,
  removeDomainAction: "移除",
  removeDomainAriaLabel: (domain) => `移除域名 ${domain}`,
  domainsEmpty: "当前尚未登记企业邮箱域名。",
  policiesSectionTitle: "登录策略规则",
  policiesSectionDescription: "配置企业 SSO 单点登录与强制两步验证（2FA）等全局认证基线。",
  policyEnabledLabel: "已启用",
  policyDisabledLabel: "已关闭",
  policyToggleAriaLabel: (title) => `切换安全策略 ${title}`,
  ipRulesSectionTitle: "IP 访问白名单",
  ipRulesSectionDescription: "仅允许来自指定 CIDR 网段的请求访问工作区管理端与 API 接口。",
  ipCidrLabel: "CIDR 网段",
  ipCidrPlaceholder: "例如：203.0.113.0/24",
  ipNoteLabel: "用途备注（可选）",
  ipNotePlaceholder: "例如：上海研发办公网出口",
  addIpRuleAction: "新增 CIDR",
  ipInvalidCidrError: "请输入合法的 IPv4 或 IPv6 CIDR 网段（如 203.0.113.0/24）。",
  removeIpRuleAction: "移除",
  removeIpRuleAriaLabel: (cidr) => `移除 IP 白名单规则 ${cidr}`,
  ipRulesEmpty: "当前未配置 IP 白名单限制，所有公网来源均可访问。",
  dangerSectionTitle: "危险操作区",
  dangerSectionDescription: "高风险安全处置会立即影响工作区全部活跃成员，请先完成核验。",
  signOutAllTitle: "强制全部成员退出登录",
  signOutAllDescription: "立即吊销所有成员在网页端、桌面端与移动端的当前会话令牌，需重新完成认证。",
  signOutAllSessionsBadge: (count) => `当前 ${count} 个活跃会话`,
  signOutAllTriggerAction: "强制全部退出",
  signedOutAllHint: "已下发全员强制退出指令，活跃会话已清零。",
  signOutDialogTitle: "确认强制全部成员退出登录",
  signOutDialogDescription: (phrase) =>
    `该操作会立即中断全部成员的当前登录会话。请输入确认口令「${phrase}」以继续执行。`,
  signOutConfirmInputLabel: "输入确认口令",
  signOutConfirmPlaceholder: (phrase) => `请输入 ${phrase}`,
  signOutConfirmAction: "确认全部退出",
  defaultConfirmPhrase: "SIGN OUT ALL",
  cancelAction: "取消",
};

export const isSettingsSecurityDataEmpty = (data?: SettingsSecurityScreenData): boolean => {
  if (!data) return true;
  const collections = [data.domains, data.policies, data.ipRules];
  return !collections.some((list) => Boolean(list && list.length > 0)) && !data.dangerZone;
};

export const formatSettingsSecurityNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const resolveSettingsSecurityDomainTone = (
  status: SettingsSecurityDomainStatus,
): "success" | "warning" | "destructive" => {
  if (status === "verified") return "success";
  if (status === "failed") return "destructive";
  return "warning";
};

export const resolveSettingsSecurityDomainLabel = (
  status: SettingsSecurityDomainStatus,
  labels: SettingsSecurityScreenLabels,
): string => {
  if (status === "verified") return labels.domainStatusVerified;
  if (status === "failed") return labels.domainStatusFailed;
  return labels.domainStatusPending;
};

export const resolveSettingsSecurityInitialSection = (
  preferred: string | undefined,
  model: SettingsSecurityScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

const isDomainChar = (ch: string): boolean =>
  (ch >= "a" && ch <= "z") || (ch >= "0" && ch <= "9") || ch === "-";

const isDomainLabelValid = (label: string): boolean => {
  if (label.length === 0 || label.length > 63) return false;
  if (label.startsWith("-") || label.endsWith("-")) return false;
  for (const ch of label) {
    if (!isDomainChar(ch)) return false;
  }
  return true;
};

export const isValidSettingsSecurityDomain = (value: string): boolean => {
  const normalized = value.trim().toLowerCase();
  if (normalized.length < 4 || normalized.length > 253) return false;
  const labels = normalized.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1] ?? "";
  if (tld.length < 2) return false;
  return labels.every(isDomainLabelValid);
};

const isIntegerInRange = (raw: string, min: number, max: number): boolean => {
  if (!raw || raw.length > 3) return false;
  for (const ch of raw) {
    if (ch < "0" || ch > "9") return false;
  }
  const num = Number(raw);
  return num >= min && num <= max;
};

const isValidIpv4Host = (host: string): boolean => {
  const octets = host.split(".");
  return octets.length === 4 && octets.every((octet) => isIntegerInRange(octet, 0, 255));
};

const isHexGroup = (group: string): boolean => {
  if (group.length === 0 || group.length > 4) return false;
  for (const ch of group.toLowerCase()) {
    const ok = (ch >= "0" && ch <= "9") || (ch >= "a" && ch <= "f");
    if (!ok) return false;
  }
  return true;
};

const isValidIpv6Host = (host: string): boolean => {
  if (!host.includes(":") || host.includes(":::")) return false;
  const halves = host.split("::");
  if (halves.length > 2) return false;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves[1] ? halves[1].split(":") : [];
  const totalGroups = left.length + right.length;
  if (halves.length === 1 && totalGroups !== 8) return false;
  if (halves.length === 2 && totalGroups > 7) return false;
  return [...left, ...right].every(isHexGroup);
};

export const isValidSettingsSecurityCidr = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed.length < 9 || trimmed.length > 43 || trimmed.includes(" ")) return false;
  const parts = trimmed.split("/");
  if (parts.length !== 2) return false;
  const [host, prefix] = parts;
  if (!host || !prefix) return false;
  if (host.includes(".")) return isValidIpv4Host(host) && isIntegerInRange(prefix, 0, 32);
  return isValidIpv6Host(host) && isIntegerInRange(prefix, 0, 128);
};

export interface SettingsSecurityNavGroup {
  group: string;
  items: readonly SettingsSecurityNavSection[];
}

export const groupSettingsSecuritySections = (
  sections: readonly SettingsSecurityNavSection[],
): readonly SettingsSecurityNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsSecurityNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

export const useSettingsSecurityControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripSettingsSecurityProps = (
  props: SettingsSecurityScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    onAddDomain: _oad,
    onVerifyDomain: _ovd,
    onRemoveDomain: _ord,
    onTogglePolicy: _otp,
    onAddIpRule: _oai,
    onRemoveIpRule: _ori,
    onSignOutAll: _osoa,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
