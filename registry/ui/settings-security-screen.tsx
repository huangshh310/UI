// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, LogOut, Plus, Trash2, X } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsSecurityRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsSecurityNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsSecuritySwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-muted shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsSecuritySwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsSecurityBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] leading-none font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsSecurityScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsSecurityCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsSecurityDangerCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-destructive)]";

export const settingsSecurityInputClass =
  "box-border h-8 w-full min-w-0 rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const settingsSecurityPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsSecuritySecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsSecurityDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsSecurityDangerSolidBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-destructive px-3 text-xs font-medium text-destructive-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsSecurityDomainStatus = "verified" | "pending" | "failed";

export interface SettingsSecurityNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsSecurityDomainItem {
  id: string;
  domain: string;
  status: SettingsSecurityDomainStatus;
  verificationRecord?: string;
  addedAt?: string;
  verifiedAt?: string;
}

export interface SettingsSecurityPolicyItem {
  id: string;
  title: string;
  description?: string;
  enabled: boolean;
  providerLabel?: string;
  badge?: string;
}

export interface SettingsSecurityIpRuleItem {
  id: string;
  cidr: string;
  label?: string;
  createdAt?: string;
  addedBy?: string;
}

export interface SettingsSecurityAddIpRulePayload {
  cidr: string;
  label?: string;
}

export interface SettingsSecurityDangerZone {
  activeSessionsCount?: number;
  description?: string;
  confirmPhrase?: string;
  lastSignOutAllAt?: string;
}

export interface SettingsSecurityScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsSecurityNavSection[];
  activeSettingsSection?: string;
  domains?: readonly SettingsSecurityDomainItem[];
  policies?: readonly SettingsSecurityPolicyItem[];
  ipRules?: readonly SettingsSecurityIpRuleItem[];
  dangerZone?: SettingsSecurityDangerZone;
}

export interface SettingsSecurityScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  domainsSectionTitle: string;
  domainsSectionDescription: string;
  domainInputLabel: string;
  domainInputPlaceholder: string;
  addDomainAction: string;
  domainInvalidError: string;
  domainDuplicateError: string;
  domainStatusVerified: string;
  domainStatusPending: string;
  domainStatusFailed: string;
  domainRecordPrefix: string;
  verifyDomainAction: string;
  verifyDomainAriaLabel: (domain: string) => string;
  removeDomainAction: string;
  removeDomainAriaLabel: (domain: string) => string;
  domainsEmpty: string;
  policiesSectionTitle: string;
  policiesSectionDescription: string;
  policyEnabledLabel: string;
  policyDisabledLabel: string;
  policyToggleAriaLabel: (title: string) => string;
  ipRulesSectionTitle: string;
  ipRulesSectionDescription: string;
  ipCidrLabel: string;
  ipCidrPlaceholder: string;
  ipNoteLabel: string;
  ipNotePlaceholder: string;
  addIpRuleAction: string;
  ipInvalidCidrError: string;
  removeIpRuleAction: string;
  removeIpRuleAriaLabel: (cidr: string) => string;
  ipRulesEmpty: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  signOutAllTitle: string;
  signOutAllDescription: string;
  signOutAllSessionsBadge: (count: string) => string;
  signOutAllTriggerAction: string;
  signedOutAllHint: string;
  signOutDialogTitle: string;
  signOutDialogDescription: (phrase: string) => string;
  signOutConfirmInputLabel: string;
  signOutConfirmPlaceholder: (phrase: string) => string;
  signOutConfirmAction: string;
  defaultConfirmPhrase: string;
  cancelAction: string;
}

export interface SettingsSecurityScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onAddDomain?: (domain: string) => void;
  onVerifyDomain?: (domainId: string) => void;
  onRemoveDomain?: (domainId: string) => void;
  onTogglePolicy?: (policyId: string, enabled: boolean) => void;
  onAddIpRule?: (payload: SettingsSecurityAddIpRulePayload) => void;
  onRemoveIpRule?: (ruleId: string) => void;
  onSignOutAll?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsSecurityScreenLabels>;
}

export type SettingsSecurityScreenProps<TSource = SettingsSecurityScreenData> =
  SettingsSecurityScreenBaseProps & DataSourceProps<SettingsSecurityScreenData, TSource>;
const DEFAULT_SETTINGS_SECURITY_LABELS: SettingsSecurityScreenLabels = {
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

const isSettingsSecurityDataEmpty = (data?: SettingsSecurityScreenData): boolean => {
  if (!data) return true;
  const collections = [data.domains, data.policies, data.ipRules];
  return !collections.some((list) => Boolean(list && list.length > 0)) && !data.dangerZone;
};

const formatSettingsSecurityNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

const resolveSettingsSecurityDomainTone = (
  status: SettingsSecurityDomainStatus,
): "success" | "warning" | "destructive" => {
  if (status === "verified") return "success";
  if (status === "failed") return "destructive";
  return "warning";
};

const resolveSettingsSecurityDomainLabel = (
  status: SettingsSecurityDomainStatus,
  labels: SettingsSecurityScreenLabels,
): string => {
  if (status === "verified") return labels.domainStatusVerified;
  if (status === "failed") return labels.domainStatusFailed;
  return labels.domainStatusPending;
};

const resolveSettingsSecurityInitialSection = (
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

const isValidSettingsSecurityDomain = (value: string): boolean => {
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

const isValidSettingsSecurityCidr = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed.length < 9 || trimmed.length > 43 || trimmed.includes(" ")) return false;
  const parts = trimmed.split("/");
  if (parts.length !== 2) return false;
  const [host, prefix] = parts;
  if (!host || !prefix) return false;
  if (host.includes(".")) return isValidIpv4Host(host) && isIntegerInRange(prefix, 0, 32);
  return isValidIpv6Host(host) && isIntegerInRange(prefix, 0, 128);
};

interface SettingsSecurityNavGroup {
  group: string;
  items: readonly SettingsSecurityNavSection[];
}

const groupSettingsSecuritySections = (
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

const useSettingsSecurityControlledState = <T,>(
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

const stripSettingsSecurityProps = (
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
interface SettingsSecuritySidebarProps {
  heading?: string;
  sections: readonly SettingsSecurityNavSection[];
  activeSectionId: string;
  labels: SettingsSecurityScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsSecurityNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsSecurityNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsSecurityNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-muted-foreground tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsSecuritySidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsSecuritySidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsSecuritySections(sections);

  return (
    <div
      data-slot="settings-security-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/30 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsSecurityNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsSecurityHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsSecurityScreenLabels;
}

const SettingsSecurityHeader = ({ title, subtitle, labels }: SettingsSecurityHeaderProps) => (
  <header
    data-slot="settings-security-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const useSecurityDomainsState = (
  model: SettingsSecurityScreenData,
  onAddDomain?: (domain: string) => void,
  onVerifyDomain?: (domainId: string) => void,
  onRemoveDomain?: (domainId: string) => void,
) => {
  const [addedDomains, setAddedDomains] = useState<readonly SettingsSecurityDomainItem[]>([]);
  const [verifiedIds, setVerifiedIds] = useState<readonly string[]>([]);
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);

  const domains = useMemo(() => {
    const removedSet = new Set(removedIds);
    const verifiedSet = new Set(verifiedIds);
    return [...(model.domains ?? []), ...addedDomains]
      .filter((item) => !removedSet.has(item.id))
      .map((item) => ({
        ...item,
        status: verifiedSet.has(item.id) ? "verified" : item.status,
      }));
  }, [model.domains, addedDomains, verifiedIds, removedIds]);

  const handleAddDomain = (domain: string) => {
    const item: SettingsSecurityDomainItem = {
      id: `dom-custom-${addedDomains.length + 1}`,
      domain,
      status: "pending",
      verificationRecord: `nova-verify=${domain.replaceAll(".", "-")}`,
    };
    setAddedDomains((prev) => [...prev, item]);
    onAddDomain?.(domain);
  };
  const handleVerifyDomain = (domainId: string) => {
    setVerifiedIds((prev) => (prev.includes(domainId) ? prev : [...prev, domainId]));
    onVerifyDomain?.(domainId);
  };
  const handleRemoveDomain = (domainId: string) => {
    setRemovedIds((prev) => (prev.includes(domainId) ? prev : [...prev, domainId]));
    onRemoveDomain?.(domainId);
  };

  return { domains, handleAddDomain, handleVerifyDomain, handleRemoveDomain };
};

const useSecurityPoliciesAndIpState = (
  model: SettingsSecurityScreenData,
  onTogglePolicy?: (policyId: string, enabled: boolean) => void,
  onAddIpRule?: (payload: SettingsSecurityAddIpRulePayload) => void,
  onRemoveIpRule?: (ruleId: string) => void,
) => {
  const [policyOverrides, setPolicyOverrides] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(),
  );
  const [addedRules, setAddedRules] = useState<readonly SettingsSecurityIpRuleItem[]>([]);
  const [removedRuleIds, setRemovedRuleIds] = useState<readonly string[]>([]);

  const policies = useMemo(
    () =>
      (model.policies ?? []).map((item) => ({
        ...item,
        enabled: policyOverrides.has(item.id)
          ? Boolean(policyOverrides.get(item.id))
          : item.enabled,
      })),
    [model.policies, policyOverrides],
  );
  const ipRules = useMemo(() => {
    const removedSet = new Set(removedRuleIds);
    return [...(model.ipRules ?? []), ...addedRules].filter((item) => !removedSet.has(item.id));
  }, [model.ipRules, addedRules, removedRuleIds]);

  const handleTogglePolicy = (policyId: string, enabled: boolean) => {
    setPolicyOverrides((prev) => new Map(prev).set(policyId, enabled));
    onTogglePolicy?.(policyId, enabled);
  };
  const handleAddIpRule = (payload: SettingsSecurityAddIpRulePayload) => {
    const item: SettingsSecurityIpRuleItem = {
      id: `ip-custom-${addedRules.length + 1}`,
      cidr: payload.cidr,
      label: payload.label,
    };
    setAddedRules((prev) => [...prev, item]);
    onAddIpRule?.(payload);
  };
  const handleRemoveIpRule = (ruleId: string) => {
    setRemovedRuleIds((prev) => (prev.includes(ruleId) ? prev : [...prev, ruleId]));
    onRemoveIpRule?.(ruleId);
  };

  return { policies, ipRules, handleTogglePolicy, handleAddIpRule, handleRemoveIpRule };
};

const useSecurityDangerState = (onSignOutAll?: () => void) => {
  const [signedOutAll, setSignedOutAll] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");

  const openDialog = () => {
    setConfirmInput("");
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setConfirmInput("");
  };
  const confirmSignOut = () => {
    setSignedOutAll(true);
    setDialogOpen(false);
    setConfirmInput("");
    onSignOutAll?.();
  };

  return {
    signedOutAll,
    dialogOpen,
    confirmInput,
    setConfirmInput,
    openDialog,
    closeDialog,
    confirmSignOut,
  };
};

const useSettingsSecurityState = <TSource,>(props: SettingsSecurityScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsSecurityScreenData, TSource>(props);
  const model = useMemo<SettingsSecurityScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsSecurityScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_SECURITY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [activeSection, setActiveSection] = useSettingsSecurityControlledState(
    props.activeSettingsSection,
    resolveSettingsSecurityInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const domainsState = useSecurityDomainsState(
    model,
    props.onAddDomain,
    props.onVerifyDomain,
    props.onRemoveDomain,
  );
  const policiesIpState = useSecurityPoliciesAndIpState(
    model,
    props.onTogglePolicy,
    props.onAddIpRule,
    props.onRemoveIpRule,
  );
  const danger = useSecurityDangerState(props.onSignOutAll);

  return {
    model,
    labels,
    sections: model.settingsSections ?? [],
    activeSection,
    setActiveSection,
    domainsState,
    policiesIpState,
    danger,
    confirmPhrase: model.dangerZone?.confirmPhrase ?? labels.defaultConfirmPhrase,
    resolvedStatus: resolveDataStatus(props.status, isSettingsSecurityDataEmpty(adapted)),
  };
};
const SecurityDomainRowActions = ({
  item,
  labels,
  onVerify,
  onRemove,
}: {
  item: SettingsSecurityDomainItem;
  labels: SettingsSecurityScreenLabels;
  onVerify: () => void;
  onRemove: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    {item.status !== "verified" && (
      <button
        type="button"
        aria-label={labels.verifyDomainAriaLabel(item.domain)}
        onClick={onVerify}
        className={settingsSecuritySecondaryBtnClass}
      >
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        {labels.verifyDomainAction}
      </button>
    )}
    <button
      type="button"
      aria-label={labels.removeDomainAriaLabel(item.domain)}
      onClick={onRemove}
      className={settingsSecurityDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeDomainAction}
    </button>
  </div>
);

const SecurityDomainRow = ({
  item,
  labels,
  onVerify,
  onRemove,
}: {
  item: SettingsSecurityDomainItem;
  labels: SettingsSecurityScreenLabels;
  onVerify: () => void;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-security-domain-row"
    data-domain-id={item.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {item.domain}
        </span>
        <span
          className={settingsSecurityBadgeVariants({
            tone: resolveSettingsSecurityDomainTone(item.status),
          })}
        >
          {resolveSettingsSecurityDomainLabel(item.status, labels)}
        </span>
      </div>
      {item.verificationRecord && (
        <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
          <span>{labels.domainRecordPrefix}</span>
          <code className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-foreground tabular-nums">
            {item.verificationRecord}
          </code>
        </div>
      )}
      {(item.verifiedAt || item.addedAt) && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.verifiedAt ?? item.addedAt}
        </span>
      )}
    </div>
    <SecurityDomainRowActions item={item} labels={labels} onVerify={onVerify} onRemove={onRemove} />
  </li>
);

const SecurityDomainInputRow = ({
  inputId,
  value,
  labels,
  onChange,
  onAdd,
}: {
  inputId: string;
  value: string;
  labels: SettingsSecurityScreenLabels;
  onChange: (value: string) => void;
  onAdd: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <input
      id={inputId}
      type="text"
      value={value}
      placeholder={labels.domainInputPlaceholder}
      onChange={(event) => onChange(event.target.value)}
      className={`${settingsSecurityInputClass} flex-1 font-mono`}
    />
    <button
      type="button"
      data-slot="settings-security-add-domain"
      onClick={onAdd}
      className={settingsSecurityPrimaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addDomainAction}
    </button>
  </div>
);

interface SecurityDomainAddBarProps {
  domains: readonly SettingsSecurityDomainItem[];
  labels: SettingsSecurityScreenLabels;
  onAddDomain: (domain: string) => void;
}

const SecurityDomainAddBar = ({ domains, labels, onAddDomain }: SecurityDomainAddBarProps) => {
  const inputId = useId();
  const [domainInput, setDomainInput] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    const normalized = domainInput.trim().toLowerCase();
    if (!isValidSettingsSecurityDomain(normalized)) {
      setError(labels.domainInvalidError);
      return;
    }
    if (domains.some((item) => item.domain.toLowerCase() === normalized)) {
      setError(labels.domainDuplicateError);
      return;
    }
    onAddDomain(normalized);
    setDomainInput("");
    setError("");
  };

  return (
    <div className="flex flex-col gap-1.5 border-b border-border/50 px-4 py-3.5">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {labels.domainInputLabel}
      </label>
      <SecurityDomainInputRow
        inputId={inputId}
        value={domainInput}
        labels={labels}
        onChange={(value) => {
          setDomainInput(value);
          if (error) setError("");
        }}
        onAdd={handleAdd}
      />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

interface SettingsSecurityDomainsSectionProps {
  domains: readonly SettingsSecurityDomainItem[];
  labels: SettingsSecurityScreenLabels;
  onAddDomain: (domain: string) => void;
  onVerifyDomain: (domainId: string) => void;
  onRemoveDomain: (domainId: string) => void;
}

const SettingsSecurityDomainsSection = ({
  domains,
  labels,
  onAddDomain,
  onVerifyDomain,
  onRemoveDomain,
}: SettingsSecurityDomainsSectionProps) => (
  <section data-slot="settings-security-domains-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.domainsSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.domainsSectionDescription}</p>
    </div>
    <div className={settingsSecurityCardClass}>
      <SecurityDomainAddBar domains={domains} labels={labels} onAddDomain={onAddDomain} />
      {domains.length === 0 ? (
        <div className="p-4">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-3.5 text-center text-xs text-muted-foreground">
            {labels.domainsEmpty}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {domains.map((item) => (
            <SecurityDomainRow
              key={item.id}
              item={item}
              labels={labels}
              onVerify={() => onVerifyDomain(item.id)}
              onRemove={() => onRemoveDomain(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
const SecurityPolicyRow = ({
  policy,
  labels,
  onToggle,
}: {
  policy: SettingsSecurityPolicyItem;
  labels: SettingsSecurityScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-security-policy-row"
    data-policy-id={policy.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-foreground">{policy.title}</span>
        {policy.providerLabel && (
          <span className={settingsSecurityBadgeVariants({ tone: "muted" })}>
            {policy.providerLabel}
          </span>
        )}
        {policy.badge && (
          <span className={settingsSecurityBadgeVariants({ tone: "success" })}>{policy.badge}</span>
        )}
      </div>
      {policy.description && (
        <p className="m-0 text-xs text-muted-foreground">{policy.description}</p>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-[11px] text-muted-foreground">
        {policy.enabled ? labels.policyEnabledLabel : labels.policyDisabledLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={policy.enabled}
        aria-label={labels.policyToggleAriaLabel(policy.title)}
        onClick={onToggle}
        className={settingsSecuritySwitchTrackVariants({ checked: policy.enabled })}
      >
        <span className={settingsSecuritySwitchThumbVariants({ checked: policy.enabled })} />
      </button>
    </div>
  </li>
);

interface SettingsSecurityPoliciesSectionProps {
  policies: readonly SettingsSecurityPolicyItem[];
  labels: SettingsSecurityScreenLabels;
  onTogglePolicy: (policyId: string, enabled: boolean) => void;
}

const SettingsSecurityPoliciesSection = ({
  policies,
  labels,
  onTogglePolicy,
}: SettingsSecurityPoliciesSectionProps) => {
  if (policies.length === 0) return null;

  return (
    <section
      data-slot="settings-security-policies-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.policiesSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.policiesSectionDescription}</p>
      </div>
      <div className={settingsSecurityCardClass}>
        <fieldset className="m-0 border-0 p-0">
          <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
            {policies.map((policy) => (
              <SecurityPolicyRow
                key={policy.id}
                policy={policy}
                labels={labels}
                onToggle={() => onTogglePolicy(policy.id, !policy.enabled)}
              />
            ))}
          </ul>
        </fieldset>
      </div>
    </section>
  );
};

const SecurityIpRuleRow = ({
  rule,
  labels,
  onRemove,
}: {
  rule: SettingsSecurityIpRuleItem;
  labels: SettingsSecurityScreenLabels;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-security-ip-row"
    data-ip-rule-id={rule.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
          {rule.cidr}
        </code>
        {rule.label && <span className="text-xs text-foreground">{rule.label}</span>}
      </div>
      {(rule.addedBy || rule.createdAt) && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {[rule.addedBy, rule.createdAt].filter(Boolean).join(" · ")}
        </span>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.removeIpRuleAriaLabel(rule.cidr)}
      onClick={onRemove}
      className={settingsSecurityDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeIpRuleAction}
    </button>
  </li>
);

interface SecurityIpAddInputsProps {
  cidr: string;
  note: string;
  labels: SettingsSecurityScreenLabels;
  onCidrChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onAdd: () => void;
}

const SecurityIpAddInputs = (props: SecurityIpAddInputsProps) => {
  const cidrId = useId();
  const noteId = useId();

  return (
    <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @[640px]:items-end">
      <div className="flex flex-col gap-1">
        <label htmlFor={cidrId} className="text-xs font-medium text-foreground">
          {props.labels.ipCidrLabel}
        </label>
        <input
          id={cidrId}
          type="text"
          value={props.cidr}
          placeholder={props.labels.ipCidrPlaceholder}
          onChange={(event) => props.onCidrChange(event.target.value)}
          className={`${settingsSecurityInputClass} font-mono tabular-nums`}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={noteId} className="text-xs font-medium text-foreground">
          {props.labels.ipNoteLabel}
        </label>
        <input
          id={noteId}
          type="text"
          value={props.note}
          placeholder={props.labels.ipNotePlaceholder}
          onChange={(event) => props.onNoteChange(event.target.value)}
          className={settingsSecurityInputClass}
        />
      </div>
      <button
        type="button"
        data-slot="settings-security-add-ip"
        onClick={props.onAdd}
        className={settingsSecurityPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {props.labels.addIpRuleAction}
      </button>
    </div>
  );
};

const SecurityIpAddForm = ({
  labels,
  onAddIpRule,
}: {
  labels: SettingsSecurityScreenLabels;
  onAddIpRule: (payload: SettingsSecurityAddIpRulePayload) => void;
}) => {
  const [cidr, setCidr] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    const trimmed = cidr.trim();
    if (!isValidSettingsSecurityCidr(trimmed)) {
      setError(labels.ipInvalidCidrError);
      return;
    }
    onAddIpRule({ cidr: trimmed, label: note.trim() || undefined });
    setCidr("");
    setNote("");
    setError("");
  };

  return (
    <div className="flex flex-col gap-2 border-b border-border/50 px-4 py-3.5">
      <SecurityIpAddInputs
        cidr={cidr}
        note={note}
        labels={labels}
        onCidrChange={(val) => {
          setCidr(val);
          if (error) setError("");
        }}
        onNoteChange={setNote}
        onAdd={handleAdd}
      />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

interface SettingsSecurityIpRulesSectionProps {
  ipRules: readonly SettingsSecurityIpRuleItem[];
  labels: SettingsSecurityScreenLabels;
  onAddIpRule: (payload: SettingsSecurityAddIpRulePayload) => void;
  onRemoveIpRule: (ruleId: string) => void;
}

const SettingsSecurityIpRulesSection = ({
  ipRules,
  labels,
  onAddIpRule,
  onRemoveIpRule,
}: SettingsSecurityIpRulesSectionProps) => (
  <section data-slot="settings-security-ip-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.ipRulesSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.ipRulesSectionDescription}</p>
    </div>
    <div className={settingsSecurityCardClass}>
      <SecurityIpAddForm labels={labels} onAddIpRule={onAddIpRule} />
      {ipRules.length === 0 ? (
        <div className="p-4">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-3.5 text-center text-xs text-muted-foreground">
            {labels.ipRulesEmpty}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {ipRules.map((rule) => (
            <SecurityIpRuleRow
              key={rule.id}
              rule={rule}
              labels={labels}
              onRemove={() => onRemoveIpRule(rule.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
interface SecuritySignOutRowProps {
  dangerZone?: SettingsSecurityDangerZone;
  signedOutAll: boolean;
  labels: SettingsSecurityScreenLabels;
  formatValue?: (value: number) => string;
  onOpenSignOutDialog: () => void;
}

const SecuritySignOutRow = (props: SecuritySignOutRowProps) => {
  const activeCount = props.signedOutAll ? 0 : props.dangerZone?.activeSessionsCount;

  return (
    <div className="flex flex-col divide-y divide-border/50">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-foreground">
              {props.labels.signOutAllTitle}
            </span>
            {activeCount !== undefined && (
              <span
                className={`${settingsSecurityBadgeVariants({ tone: "destructive" })} font-mono tabular-nums`}
              >
                {props.labels.signOutAllSessionsBadge(
                  formatSettingsSecurityNumber(activeCount, props.formatValue),
                )}
              </span>
            )}
          </div>
          <p className="m-0 text-xs text-muted-foreground">
            {props.dangerZone?.description ?? props.labels.signOutAllDescription}
          </p>
          {!props.signedOutAll && props.dangerZone?.lastSignOutAllAt && (
            <span className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {props.dangerZone.lastSignOutAllAt}
            </span>
          )}
        </div>
        <button
          type="button"
          data-slot="settings-security-signout-trigger"
          onClick={props.onOpenSignOutDialog}
          className={`${settingsSecurityDangerGhostBtnClass} h-8 px-3`}
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          {props.labels.signOutAllTriggerAction}
        </button>
      </div>
      {props.signedOutAll && (
        <div className="px-4 py-3">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-3 py-2 text-xs font-medium text-destructive">
            {props.labels.signedOutAllHint}
          </p>
        </div>
      )}
    </div>
  );
};

interface SettingsSecurityDangerSectionProps {
  dangerZone?: SettingsSecurityDangerZone;
  signedOutAll: boolean;
  labels: SettingsSecurityScreenLabels;
  formatValue?: (value: number) => string;
  onOpenSignOutDialog: () => void;
}

const SettingsSecurityDangerSection = ({
  dangerZone,
  signedOutAll,
  labels,
  formatValue,
  onOpenSignOutDialog,
}: SettingsSecurityDangerSectionProps) => (
  <section data-slot="settings-security-danger-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-destructive">{labels.dangerSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.dangerSectionDescription}</p>
    </div>
    <div className={settingsSecurityDangerCardClass}>
      <SecuritySignOutRow
        dangerZone={dangerZone}
        signedOutAll={signedOutAll}
        labels={labels}
        formatValue={formatValue}
        onOpenSignOutDialog={onOpenSignOutDialog}
      />
    </div>
  </section>
);

const SecuritySignOutDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsSecurityScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <AlertTriangle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.signOutDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const SecuritySignOutDialogFooter = ({
  matched,
  labels,
  onClose,
  onConfirm,
}: {
  matched: boolean;
  labels: SettingsSecurityScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button
      type="button"
      onClick={onClose}
      className={`${settingsSecuritySecondaryBtnClass} h-8 px-3`}
    >
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={!matched}
      data-slot="settings-security-signout-confirm"
      onClick={onConfirm}
      className={settingsSecurityDangerSolidBtnClass}
    >
      <LogOut className="size-3.5" aria-hidden="true" />
      {labels.signOutConfirmAction}
    </button>
  </div>
);

interface SettingsSecuritySignOutDialogProps {
  open: boolean;
  confirmPhrase: string;
  confirmInput: string;
  labels: SettingsSecurityScreenLabels;
  onChangeInput: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

const SettingsSecuritySignOutDialog = ({
  open,
  confirmPhrase,
  confirmInput,
  labels,
  onChangeInput,
  onClose,
  onConfirm,
}: SettingsSecuritySignOutDialogProps) => {
  const titleId = useId();
  const inputId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-security-signout-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        <SecuritySignOutDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 rounded-[10px] bg-secondary/45 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {labels.signOutDialogDescription(confirmPhrase)}
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-xs font-medium text-foreground">
            {labels.signOutConfirmInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={confirmInput}
            placeholder={labels.signOutConfirmPlaceholder(confirmPhrase)}
            onChange={(event) => onChangeInput(event.target.value)}
            className={`${settingsSecurityInputClass} font-mono`}
          />
        </div>
        <SecuritySignOutDialogFooter
          matched={confirmInput.trim() === confirmPhrase}
          labels={labels}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      </dialog>
    </div>
  );
};
const SettingsSecurityMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsSecurityState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsSecurityDomainsSection
      domains={state.domainsState.domains}
      labels={state.labels}
      onAddDomain={state.domainsState.handleAddDomain}
      onVerifyDomain={state.domainsState.handleVerifyDomain}
      onRemoveDomain={state.domainsState.handleRemoveDomain}
    />
    <SettingsSecurityPoliciesSection
      policies={state.policiesIpState.policies}
      labels={state.labels}
      onTogglePolicy={state.policiesIpState.handleTogglePolicy}
    />
    <SettingsSecurityIpRulesSection
      ipRules={state.policiesIpState.ipRules}
      labels={state.labels}
      onAddIpRule={state.policiesIpState.handleAddIpRule}
      onRemoveIpRule={state.policiesIpState.handleRemoveIpRule}
    />
    <SettingsSecurityDangerSection
      dangerZone={state.model.dangerZone}
      signedOutAll={state.danger.signedOutAll}
      labels={state.labels}
      formatValue={formatValue}
      onOpenSignOutDialog={state.danger.openDialog}
    />
  </>
);

const SettingsSecurityContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsSecurityState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsSecuritySidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsSecurityScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsSecurityHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsSecurityMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const SecurityScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsSecurityScreenProps<TSource>;
  state: ReturnType<typeof useSettingsSecurityState>;
  domProps: ReturnType<typeof stripSettingsSecurityProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-security-screen"
    className={cn(settingsSecurityRootVariants({ inShell }), !inShell && props.className)}
    style={inShell ? undefined : props.style}
  >
    <DataState
      status={state.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <SettingsSecurityContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsSecuritySignOutDialog
      open={state.danger.dialogOpen}
      confirmPhrase={state.confirmPhrase}
      confirmInput={state.danger.confirmInput}
      labels={state.labels}
      onChangeInput={state.danger.setConfirmInput}
      onClose={state.danger.closeDialog}
      onConfirm={state.danger.confirmSignOut}
    />
  </div>
);

export const SettingsSecurityScreen = <TSource = SettingsSecurityScreenData,>(
  props: SettingsSecurityScreenProps<TSource>,
) => {
  const state = useSettingsSecurityState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsSecurityProps(props);
  const screenNode = (
    <SecurityScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
