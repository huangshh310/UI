// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const INTEGRATION_SETTINGS_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-is-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-is-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="is-spinner"] {
  transform-origin: center;
  animation: matt-is-spin 0.85s linear infinite;
}
[data-slot="is-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 25%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 75%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-is-shimmer 1.6s linear infinite;
}
}`;

export const isRootClass = (surface: IntegrationSettingsSurface, className?: string) =>
  cn(
    "relative box-border w-full max-w-[560px] font-sans text-card-foreground antialiased tabular-nums [&_*]:box-border",
    surface === "classic"
      ? "rounded-[18px] bg-muted/85 p-1 shadow-[0_0_0_1px_var(--ui-border),0_6px_22px_-6px_rgba(0,0,0,0.12)]"
      : "rounded-xl bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_var(--ui-border),0_2px_10px_rgba(0,0,0,0.45)]",
    className,
  );

export const isInnerClass = (surface: IntegrationSettingsSurface) =>
  cn(
    "w-full",
    surface === "classic"
      ? "rounded-[14px] border border-border bg-card shadow-2xs"
      : "rounded-xl bg-card",
  );

export const isSwitchTrackClass = (checked: boolean) =>
  cn(
    "relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
    checked ? "bg-signal" : "bg-border-strong",
  );

export const isSwitchThumbClass = (checked: boolean) =>
  cn(
    "pointer-events-none block size-[14px] rounded-full bg-signal-foreground shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    checked ? "translate-x-[14px]" : "translate-x-0",
  );

export const isCollapseGridClass = (open: boolean) =>
  cn(
    "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
  );

export const isKeyBarClass = (freshRevealed: boolean) =>
  cn(
    "flex h-9 w-full min-w-0 items-center gap-1 rounded-lg border px-3 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    freshRevealed ? "border-success/30 bg-success-soft/60" : "border-border bg-card",
  );

export const isDomainShellClass = (invalid: boolean) =>
  cn(
    "flex h-9 w-full min-w-0 items-center rounded-lg border transition-colors duration-(--ui-duration-fast) focus-within:ring-2 motion-reduce:transition-none",
    invalid
      ? "border-destructive/45 bg-destructive-soft/60 focus-within:border-destructive focus-within:ring-destructive/20"
      : "border-border bg-card focus-within:border-border-strong focus-within:ring-ring/20",
  );

export const isTzOptionClass = (selected: boolean) =>
  cn(
    "flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-[13px] leading-5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    selected
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-secondary/70",
  );

export const IS_CLS = {
  header: "flex items-center justify-between gap-3 px-5 py-4",
  identity: "flex min-w-0 flex-1 items-center gap-3",
  logoBox:
    "flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-card text-sm font-semibold text-foreground shadow-xs",
  titleRow: "flex min-w-0 items-center gap-2",
  name: "truncate text-[15px] leading-5 font-semibold text-foreground",
  countBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none font-medium text-muted-foreground tabular-nums",
  meta: "mt-0.5 truncate text-xs leading-4 text-muted-foreground",
  bodySections: "divide-y divide-border border-t border-border",
  section: "px-5 py-4",
  label: "mb-2 block text-[13px] leading-4 font-medium text-foreground",
  generateBtn:
    "flex h-9 w-full cursor-pointer appearance-none items-center justify-between rounded-lg border border-border bg-muted/75 px-3 text-[13px] font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none",
  keyCode: "min-w-0 flex-1 truncate font-mono text-xs text-foreground",
  keyIconBtn:
    "inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  regenBtn:
    "inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  keyNotice: "mt-1.5 block text-xs leading-4 text-success",
  domainPrefix: "shrink-0 select-none pl-3 pr-0.5 text-[13px] text-muted-foreground",
  domainInput:
    "h-full min-w-0 flex-1 border-0 bg-transparent pr-2 text-[13px] text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60",
  domainValidMark: "mr-3 inline-flex shrink-0 items-center text-success",
  hint: "mt-1.5 text-xs leading-4 text-muted-foreground",
  error: "mt-1.5 text-xs leading-4 text-destructive",
  tzWrap: "relative",
  tzTrigger:
    "flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 text-left text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  tzPopover:
    "absolute top-full right-0 left-0 z-(--ui-z-popover) mt-1.5 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg",
  tzSearchWrap:
    "mb-1.5 flex h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 focus-within:border-border-strong focus-within:ring-2 focus-within:ring-ring/20",
  tzSearchInput:
    "h-full min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none",
  tzList: "m-0 max-h-[200px] list-none space-y-0.5 overflow-y-auto p-0",
  tzEmpty: "px-2.5 py-4 text-center text-xs text-muted-foreground",
  saveBar:
    "flex items-center justify-between gap-3 rounded-b-xl border-t border-border bg-muted/45 px-5 py-3",
  saveStatus: "flex items-center gap-2 text-xs font-medium text-muted-foreground",
  saveDot: "inline-block size-1.5 shrink-0 rounded-full bg-signal",
  saveActions: "flex shrink-0 items-center gap-2",
  discardBtn:
    "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  saveBtn:
    "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none",
} as const;
export type IntegrationSettingsSurface = "clean" | "classic";

export interface IntegrationSettingsValues {
  enabled: boolean;
  apiKey: string;
  siteUrl: string;
  timeZone: string;
}

export interface IntegrationSettingsLabels {
  paused: string;
  toggleLabel: string;
  apiKey: string;
  generateKey: string;
  generatingKey: string;
  hideKey: string;
  showKey: string;
  copyKey: string;
  regenerateKey: string;
  keyShownOnce: string;
  keyCopied: string;
  siteAddress: string;
  sitePlaceholder: string;
  siteError: string;
  timeZone: string;
  timeZoneSearch: string;
  timeZoneEmpty: string;
  unsavedChanges: string;
  discard: string;
  save: string;
  saving: string;
}

export interface IntegrationSettingsProps extends Omit<
  ComponentProps<"section">,
  "onSave" | "onToggle" | "defaultValue"
> {
  name: string;
  logo?: ReactNode;
  count?: number;
  meta?: string;
  values?: Partial<IntegrationSettingsValues>;
  defaultValues?: Partial<IntegrationSettingsValues>;
  siteHint?: string;
  timeZones?: readonly string[];
  onGenerateKey?: () => string | Promise<string>;
  onSave?: (values: IntegrationSettingsValues) => void | Promise<void>;
  onDiscard?: () => void;
  onToggle?: (enabled: boolean) => void;
  disabled?: boolean;
  surface?: IntegrationSettingsSurface;
  labels?: Partial<IntegrationSettingsLabels>;
}
type DraftFields = Pick<IntegrationSettingsValues, "apiKey" | "siteUrl" | "timeZone">;

export const DEFAULT_TIME_ZONES: readonly string[] = [
  "(GMT -08:00) 洛杉矶",
  "(GMT -05:00) 纽约",
  "(GMT -03:00) 圣保罗",
  "(GMT +00:00) 伦敦",
  "(GMT +01:00) 柏林",
  "(GMT +01:00) 阿姆斯特丹",
  "(GMT +01:00) 华沙",
  "(GMT +02:00) 雅典",
  "(GMT +04:00) 迪拜",
  "(GMT +05:30) 孟买",
  "(GMT +08:00) 上海",
  "(GMT +08:00) 新加坡",
  "(GMT +09:00) 东京",
  "(GMT +10:00) 悉尼",
];

export const DEFAULT_INTEGRATION_SETTINGS_LABELS: IntegrationSettingsLabels = {
  paused: "已暂停 · 当前不同步任何数据",
  toggleLabel: "启用同步",
  apiKey: "API 密钥",
  generateKey: "生成新的 API 密钥",
  generatingKey: "正在生成…",
  hideKey: "隐藏密钥",
  showKey: "显示密钥",
  copyKey: "复制密钥",
  regenerateKey: "重新生成",
  keyShownOnce: "请立即复制——完整密钥仅展示一次。",
  keyCopied: "已复制到剪贴板。",
  siteAddress: "站点域名",
  sitePlaceholder: "mall.nova.example",
  siteError: "请输入有效的站点域名（例如 mall.nova.example）",
  timeZone: "时区",
  timeZoneSearch: "搜索城市或时区偏移",
  timeZoneEmpty: "无匹配时区",
  unsavedChanges: "有未保存的更改",
  discard: "放弃",
  save: "保存",
  saving: "保存中…",
};

const MAX_DOMAIN_LENGTH = 253;
const HOST_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const TLD_LABEL_RE = /^(?:[a-z]{2,63}|xn--[a-z0-9]{2,59})$/i;
const KEY_PREFIX_RE = /^([a-z]{2,8}_[a-z]{2,8}_)/i;
const MASK_DOTS = "••••••••••••••";
const HEX_CHARS = "0123456789abcdef";

/** 按 RFC 1035 分段校验多段主机名，限制总长防 ReDoS */
export function isValidDomain(raw: string): boolean {
  const host = raw.trim();
  if (host.length === 0 || host.length > MAX_DOMAIN_LENGTH) return false;
  const labels = host.split(".");
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!HOST_LABEL_RE.test(label)) return false;
  }
  const tld = labels[labels.length - 1] ?? "";
  return TLD_LABEL_RE.test(tld);
}

/** 生成 32 位十六进制演示密钥，优先使用安全随机源 */
export function generateDemoApiKey(): string {
  const bytes = new Uint8Array(16);
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    cryptoObj.getRandomValues(bytes);
    let hex = "";
    for (const byte of bytes) {
      hex += byte.toString(16).padStart(2, "0");
    }
    return `nova_key_${hex}`;
  }
  let fallback = "";
  for (let i = 0; i < 32; i += 1) {
    fallback += HEX_CHARS[Math.floor(Math.random() * 16)] ?? "0";
  }
  return `nova_key_${fallback}`;
}

export function maskApiKey(key: string): string {
  if (!key) return "";
  if (key.length <= 4) return "•".repeat(key.length);
  const tail = key.slice(-4);
  const prefixMatch = KEY_PREFIX_RE.exec(key);
  if (prefixMatch?.[1]) {
    return `${prefixMatch[1]}${MASK_DOTS}${tail}`;
  }
  return `${MASK_DOTS}${tail}`;
}

function pickField<K extends keyof IntegrationSettingsValues>(
  values: Partial<IntegrationSettingsValues> | undefined,
  defaults: Partial<IntegrationSettingsValues> | undefined,
  key: K,
  fallback: IntegrationSettingsValues[K],
): IntegrationSettingsValues[K] {
  if (values && values[key] !== undefined) return values[key];
  if (defaults && defaults[key] !== undefined) return defaults[key];
  return fallback;
}

function resolveIntegrationValues(
  values: Partial<IntegrationSettingsValues> | undefined,
  defaultValues: Partial<IntegrationSettingsValues> | undefined,
  timeZones: readonly string[],
): IntegrationSettingsValues {
  const defaultChinaTz = DEFAULT_TIME_ZONES[10] ?? "(GMT +08:00) 上海";
  const fallbackTz =
    timeZones === DEFAULT_TIME_ZONES ? defaultChinaTz : (timeZones[0] ?? defaultChinaTz);
  return {
    enabled: pickField(values, defaultValues, "enabled", true),
    apiKey: pickField(values, defaultValues, "apiKey", ""),
    siteUrl: pickField(values, defaultValues, "siteUrl", ""),
    timeZone: pickField(values, defaultValues, "timeZone", fallbackTz),
  };
}

function mergeDraft(base: DraftFields, patch?: Partial<DraftFields>): DraftFields {
  if (!patch) return base;
  return {
    apiKey: patch.apiKey ?? base.apiKey,
    siteUrl: patch.siteUrl ?? base.siteUrl,
    timeZone: patch.timeZone ?? base.timeZone,
  };
}

function evaluateDraftState(draft: DraftFields, baseline: DraftFields) {
  const dirty =
    draft.apiKey !== baseline.apiKey ||
    draft.siteUrl !== baseline.siteUrl ||
    draft.timeZone !== baseline.timeZone;
  const trimmed = draft.siteUrl.trim();
  const siteValid = trimmed.length > 0 && isValidDomain(trimmed);
  const siteInvalid =
    (trimmed.length > 0 && !siteValid) ||
    (trimmed.length === 0 && draft.siteUrl !== baseline.siteUrl);
  return { dirty, siteValid, siteInvalid };
}

function getServiceMonogram(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "S";
  const first = Array.from(trimmed)[0] ?? "S";
  return first.toUpperCase();
}

function stripIntegrationProps(props: IntegrationSettingsProps) {
  const {
    name: _n,
    logo: _l,
    count: _c,
    meta: _m,
    values: _v,
    defaultValues: _dv,
    siteHint: _sh,
    timeZones: _tz,
    onGenerateKey: _ogk,
    onSave: _os,
    onDiscard: _od,
    onToggle: _ot,
    disabled: _d,
    surface: _s,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useKeyCopyFeedback() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    },
    [],
  );
  const copy = (value: string) => {
    if (!value) return;
    try {
      void navigator.clipboard?.writeText(value);
    } catch {
      // 非安全上下文忽略剪贴板异常。
    }
    setCopied(true);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2200);
  };
  const resetCopied = () => {
    setCopied(false);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  };
  return { copied, copy, resetCopied };
}

function useDraftModel(props: IntegrationSettingsProps, timeZones: readonly string[]) {
  const init = resolveIntegrationValues(props.values, props.defaultValues, timeZones);
  const [localEnabled, setLocalEnabled] = useState(init.enabled);
  const [savedBase, setSavedBase] = useState<DraftFields>({
    apiKey: init.apiKey,
    siteUrl: init.siteUrl,
    timeZone: init.timeZone,
  });
  const [edits, setEdits] = useState<Partial<DraftFields>>({});
  const enabled = props.values?.enabled ?? localEnabled;
  const baseline = mergeDraft(savedBase, props.values);
  const draft = mergeDraft(baseline, edits);
  const status = evaluateDraftState(draft, baseline);
  return { enabled, setLocalEnabled, setSavedBase, setEdits, draft, ...status };
}
function SvgIcon({
  size = 14,
  strokeWidth = 1.8,
  slot,
  children,
}: {
  size?: number;
  strokeWidth?: number;
  slot?: string;
  children: ReactNode;
}) {
  return (
    <svg
      data-slot={slot}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const KeyIcon = () => (
  <SvgIcon size={15}>
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m11 12 8.5-8.5" />
    <path d="m16 7 2.5 2.5" />
    <path d="m18.5 4.5 2 2" />
  </SvgIcon>
);

const EyeIcon = ({ hidden }: { hidden: boolean }) => (
  <SvgIcon>
    {hidden ? (
      <>
        <path d="M9.9 5.3A9.8 9.8 0 0 1 12 5.1c6 0 9.5 6.9 9.5 6.9a17.4 17.4 0 0 1-3.3 4.3" />
        <path d="M6.6 6.7A17.7 17.7 0 0 0 2.5 12s3.5 6.9 9.5 6.9a9.6 9.6 0 0 0 4.8-1.3" />
        <path d="M14.1 14.1a2.8 2.8 0 0 1-4.2-4.2" />
        <path d="m3 3 18 18" />
      </>
    ) : (
      <>
        <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.8" />
      </>
    )}
  </SvgIcon>
);

const CopyIcon = () => (
  <SvgIcon>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </SvgIcon>
);

const CheckIcon = () => (
  <SvgIcon strokeWidth={2.1}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </SvgIcon>
);

const SpinnerIcon = () => (
  <SvgIcon size={12} strokeWidth={2.2} slot="is-spinner">
    <path d="M21 12a9 9 0 1 1-6.22-8.56" />
  </SvgIcon>
);

interface ApiKeySectionProps {
  apiKey: string;
  revealed: boolean;
  freshKey: boolean;
  generating: boolean;
  copied: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onGenerate: () => void;
  onToggleReveal: () => void;
  onCopy: () => void;
}

function ApiKeyBar(p: ApiKeySectionProps) {
  const toggleText = p.revealed ? p.labels.hideKey : p.labels.showKey;
  const copyText = p.copied ? p.labels.keyCopied : p.labels.copyKey;
  return (
    <div className={isKeyBarClass(p.freshKey && p.revealed)} data-slot="is-key-bar">
      <code className={IS_CLS.keyCode} data-slot="is-key-value">
        {p.revealed ? p.apiKey : maskApiKey(p.apiKey)}
      </code>
      <button
        type="button"
        className={IS_CLS.keyIconBtn}
        aria-label={toggleText}
        title={toggleText}
        disabled={p.disabled}
        onClick={p.onToggleReveal}
      >
        <EyeIcon hidden={p.revealed} />
      </button>
      <button
        type="button"
        className={IS_CLS.keyIconBtn}
        aria-label={copyText}
        title={copyText}
        disabled={p.disabled}
        onClick={p.onCopy}
      >
        {p.copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <button
        type="button"
        className={IS_CLS.regenBtn}
        disabled={p.disabled || p.generating}
        onClick={p.onGenerate}
      >
        {p.generating ? <SpinnerIcon /> : null}
        <span>{p.labels.regenerateKey}</span>
      </button>
    </div>
  );
}

function ApiKeySection(p: ApiKeySectionProps) {
  const showNotice = Boolean(p.apiKey) && (p.revealed || p.copied);
  return (
    <div className={IS_CLS.section} data-slot="is-api-key-section">
      <span className={IS_CLS.label}>{p.labels.apiKey}</span>
      {!p.apiKey ? (
        <button
          type="button"
          className={IS_CLS.generateBtn}
          disabled={p.disabled || p.generating}
          onClick={p.onGenerate}
        >
          <span data-slot={p.generating ? "is-shimmer" : undefined}>
            {p.generating ? p.labels.generatingKey : p.labels.generateKey}
          </span>
          <KeyIcon />
        </button>
      ) : (
        <ApiKeyBar {...p} />
      )}
      {showNotice ? (
        <output className={IS_CLS.keyNotice} data-slot="is-key-notice">
          {p.copied ? p.labels.keyCopied : p.labels.keyShownOnce}
        </output>
      ) : null}
    </div>
  );
}

interface SiteAddressSectionProps {
  value: string;
  valid: boolean;
  invalid: boolean;
  siteHint?: string;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onChange: (next: string) => void;
}

function SiteHintMessage({
  descId,
  invalid,
  errorText,
  siteHint,
}: {
  descId: string;
  invalid: boolean;
  errorText: string;
  siteHint?: string;
}) {
  if (invalid) {
    return (
      <p id={descId} role="alert" className={IS_CLS.error} data-slot="is-domain-error">
        {errorText}
      </p>
    );
  }
  if (!siteHint) return null;
  return (
    <p id={descId} className={IS_CLS.hint}>
      {siteHint}
    </p>
  );
}

function SiteAddressSection(p: SiteAddressSectionProps) {
  const inputId = useId();
  const descId = useId();
  const hasDesc = p.invalid || Boolean(p.siteHint);
  return (
    <div className={IS_CLS.section} data-slot="is-site-section">
      <label htmlFor={inputId} className={IS_CLS.label}>
        {p.labels.siteAddress}
      </label>
      <div className={isDomainShellClass(p.invalid)} data-invalid={p.invalid || undefined}>
        <span className={IS_CLS.domainPrefix} aria-hidden="true">
          https://
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={p.value}
          placeholder={p.labels.sitePlaceholder}
          disabled={p.disabled}
          aria-invalid={p.invalid || undefined}
          aria-describedby={hasDesc ? descId : undefined}
          className={IS_CLS.domainInput}
          onChange={(event) => p.onChange(event.target.value)}
        />
        {p.valid ? (
          <span className={IS_CLS.domainValidMark} data-slot="is-domain-valid">
            <CheckIcon />
          </span>
        ) : null}
      </div>
      <SiteHintMessage
        descId={descId}
        invalid={p.invalid}
        errorText={p.labels.siteError}
        siteHint={p.siteHint}
      />
    </div>
  );
}
const ClockIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-muted-foreground"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.8" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-muted-foreground"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const SignalCheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-signal"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

function useMenuDismiss(
  open: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
  triggerRef: React.RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, containerRef, triggerRef, onClose]);
}

interface TimeZonePopoverProps {
  menuId: string;
  value: string;
  timeZones: readonly string[];
  labels: IntegrationSettingsLabels;
  onPick: (tz: string) => void;
}

function TimeZonePopover({ menuId, value, timeZones, labels, onPick }: TimeZonePopoverProps) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    searchRef.current?.focus();
  }, []);
  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return kw ? timeZones.filter((tz) => tz.toLowerCase().includes(kw)) : timeZones;
  }, [timeZones, query]);

  return (
    <div id={menuId} className={IS_CLS.tzPopover} data-slot="is-tz-popover">
      <div className={IS_CLS.tzSearchWrap}>
        <SearchIcon />
        <input
          ref={searchRef}
          type="text"
          value={query}
          placeholder={labels.timeZoneSearch}
          aria-label={labels.timeZoneSearch}
          className={IS_CLS.tzSearchInput}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {filtered.length > 0 ? (
        <ul className={IS_CLS.tzList} data-slot="is-tz-list">
          {filtered.map((tz) => {
            const selected = tz === value;
            return (
              <li key={tz}>
                <button
                  type="button"
                  aria-pressed={selected}
                  className={isTzOptionClass(selected)}
                  onClick={() => onPick(tz)}
                >
                  <span className="truncate">{tz}</span>
                  {selected ? <SignalCheckIcon /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={IS_CLS.tzEmpty}>{labels.timeZoneEmpty}</p>
      )}
    </div>
  );
}

interface TimeZoneSectionProps {
  value: string;
  timeZones: readonly string[];
  open: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onOpenChange: (open: boolean) => void;
  onSelect: (next: string) => void;
}

function TimeZoneSection(p: TimeZoneSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const labelId = useId();
  const valueId = useId();
  const menuId = useId();
  const closeMenu = () => p.onOpenChange(false);
  useMenuDismiss(p.open, containerRef, triggerRef, closeMenu);
  const handlePick = (tz: string) => {
    p.onSelect(tz);
    closeMenu();
    triggerRef.current?.focus();
  };
  return (
    <div className={IS_CLS.section} data-slot="is-timezone-section">
      <span id={labelId} className={IS_CLS.label}>
        {p.labels.timeZone}
      </span>
      <div ref={containerRef} className={IS_CLS.tzWrap}>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={p.open}
          aria-controls={menuId}
          aria-labelledby={`${labelId} ${valueId}`}
          disabled={p.disabled}
          className={IS_CLS.tzTrigger}
          onClick={() => p.onOpenChange(!p.open)}
        >
          <span id={valueId} className="truncate">
            {p.value}
          </span>
          <ClockIcon />
        </button>
        {p.open ? (
          <TimeZonePopover
            menuId={menuId}
            value={p.value}
            timeZones={p.timeZones}
            labels={p.labels}
            onPick={handlePick}
          />
        ) : null}
      </div>
    </div>
  );
}

interface UnsavedSaveBarProps {
  visible: boolean;
  saving: boolean;
  invalid: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onDiscard: () => void;
  onSave: () => void;
}

function UnsavedSaveBar(p: UnsavedSaveBarProps) {
  return (
    <div
      className={isCollapseGridClass(p.visible)}
      data-slot="is-save-bar-wrap"
      data-open={p.visible || undefined}
    >
      <div className="min-h-0 overflow-hidden" inert={!p.visible || undefined}>
        <div className={IS_CLS.saveBar} data-slot="is-save-bar">
          <output className={IS_CLS.saveStatus}>
            <span className={IS_CLS.saveDot} aria-hidden="true" />
            <span>{p.labels.unsavedChanges}</span>
          </output>
          <div className={IS_CLS.saveActions}>
            <button
              type="button"
              className={IS_CLS.discardBtn}
              disabled={p.disabled || p.saving}
              onClick={p.onDiscard}
            >
              {p.labels.discard}
            </button>
            <button
              type="button"
              className={IS_CLS.saveBtn}
              disabled={p.disabled || p.saving || p.invalid}
              onClick={p.onSave}
            >
              {p.saving ? p.labels.saving : p.labels.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
function useKeyState(
  props: IntegrationSettingsProps,
  disabled: boolean,
  setEdits: React.Dispatch<React.SetStateAction<Partial<DraftFields>>>,
) {
  const [revealed, setRevealed] = useState(false);
  const [freshKey, setFreshKey] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { copied, copy, resetCopied } = useKeyCopyFeedback();
  const onGenerate = async () => {
    if (generating || disabled) return;
    setGenerating(true);
    resetCopied();
    try {
      const nextKey = props.onGenerateKey ? await props.onGenerateKey() : generateDemoApiKey();
      setEdits((prev) => ({ ...prev, apiKey: nextKey }));
      setRevealed(true);
      setFreshKey(true);
    } finally {
      setGenerating(false);
    }
  };
  const resetKeyUi = () => {
    setRevealed(false);
    setFreshKey(false);
    resetCopied();
  };
  return { revealed, setRevealed, freshKey, generating, copied, copy, onGenerate, resetKeyUi };
}

function useIntegrationController(props: IntegrationSettingsProps, timeZones: readonly string[]) {
  const disabled = Boolean(props.disabled);
  const model = useDraftModel(props, timeZones);
  const key = useKeyState(props, disabled, model.setEdits);
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const onToggle = () => {
    const next = !model.enabled;
    if (props.values?.enabled === undefined) model.setLocalEnabled(next);
    if (!next) setMenuOpen(false);
    props.onToggle?.(next);
  };
  const onDiscard = () => {
    model.setEdits({});
    setMenuOpen(false);
    key.resetKeyUi();
    props.onDiscard?.();
  };
  const onSave = async () => {
    if (saving || disabled || model.siteInvalid) return;
    setSaving(true);
    try {
      await props.onSave?.({ enabled: model.enabled, ...model.draft });
      model.setSavedBase(model.draft);
      model.setEdits({});
      key.resetKeyUi();
    } finally {
      setSaving(false);
    }
  };
  return { ...model, ...key, disabled, saving, menuOpen, setMenuOpen, onToggle, onDiscard, onSave };
}

type Controller = ReturnType<typeof useIntegrationController>;

interface HeaderProps {
  name: string;
  logo?: React.ReactNode;
  count?: number;
  subtitle?: string;
  enabled: boolean;
  disabled: boolean;
  toggleLabel: string;
  onToggle: () => void;
}

function IntegrationHeader(p: HeaderProps) {
  return (
    <div className={IS_CLS.header} data-slot="is-header">
      <div className={IS_CLS.identity}>
        <div className={IS_CLS.logoBox} aria-hidden="true">
          {p.logo ?? getServiceMonogram(p.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className={IS_CLS.titleRow}>
            <span className={IS_CLS.name}>{p.name}</span>
            {typeof p.count === "number" ? (
              <span className={IS_CLS.countBadge}>{p.count}</span>
            ) : null}
          </div>
          {p.subtitle ? (
            <p className={IS_CLS.meta} data-slot="is-subtitle">
              {p.subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={p.enabled}
        aria-label={p.toggleLabel}
        disabled={p.disabled}
        className={isSwitchTrackClass(p.enabled)}
        onClick={p.onToggle}
      >
        <span className={isSwitchThumbClass(p.enabled)} aria-hidden="true" />
      </button>
    </div>
  );
}

interface BodyProps {
  c: Controller;
  siteHint?: string;
  timeZones: readonly string[];
  labels: IntegrationSettingsLabels;
}

function IntegrationBody({ c, siteHint, timeZones, labels }: BodyProps) {
  const overflowCls = c.enabled && c.menuOpen ? "overflow-visible" : "overflow-hidden";
  return (
    <div className={isCollapseGridClass(c.enabled)} data-slot="is-body-wrap">
      <div
        className={cn("min-h-0", overflowCls)}
        inert={!c.enabled || undefined}
        data-slot="is-body-inner"
      >
        <div className={IS_CLS.bodySections}>
          <ApiKeySection
            apiKey={c.draft.apiKey}
            revealed={c.revealed}
            freshKey={c.freshKey}
            generating={c.generating}
            copied={c.copied}
            disabled={c.disabled}
            labels={labels}
            onGenerate={() => void c.onGenerate()}
            onToggleReveal={() => c.setRevealed((prev) => !prev)}
            onCopy={() => c.copy(c.draft.apiKey)}
          />
          <SiteAddressSection
            value={c.draft.siteUrl}
            valid={c.siteValid}
            invalid={c.siteInvalid}
            siteHint={siteHint}
            disabled={c.disabled}
            labels={labels}
            onChange={(siteUrl) => c.setEdits((prev) => ({ ...prev, siteUrl }))}
          />
          <TimeZoneSection
            value={c.draft.timeZone}
            timeZones={timeZones}
            open={c.menuOpen}
            disabled={c.disabled}
            labels={labels}
            onOpenChange={c.setMenuOpen}
            onSelect={(timeZone) => c.setEdits((prev) => ({ ...prev, timeZone }))}
          />
        </div>
      </div>
    </div>
  );
}

export function IntegrationSettings(props: IntegrationSettingsProps) {
  const timeZones = props.timeZones ?? DEFAULT_TIME_ZONES;
  const surface = props.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_INTEGRATION_SETTINGS_LABELS, ...props.labels }),
    [props.labels],
  );
  const c = useIntegrationController(props, timeZones);
  return (
    <section
      aria-label={props["aria-label"] ?? props.name}
      data-slot="integration-settings"
      data-surface={surface}
      data-enabled={c.enabled ? "" : undefined}
      className={isRootClass(surface, props.className)}
      {...stripIntegrationProps(props)}
    >
      <style>{INTEGRATION_SETTINGS_CSS}</style>
      <div className={isInnerClass(surface)}>
        <IntegrationHeader
          name={props.name}
          logo={props.logo}
          count={props.count}
          subtitle={c.enabled ? props.meta : labels.paused}
          enabled={c.enabled}
          disabled={c.disabled}
          toggleLabel={labels.toggleLabel}
          onToggle={c.onToggle}
        />
        <IntegrationBody c={c} siteHint={props.siteHint} timeZones={timeZones} labels={labels} />
        <UnsavedSaveBar
          visible={c.enabled && c.dirty}
          saving={c.saving}
          invalid={c.siteInvalid}
          disabled={c.disabled}
          labels={labels}
          onDiscard={c.onDiscard}
          onSave={() => void c.onSave()}
        />
      </div>
    </section>
  );
}
