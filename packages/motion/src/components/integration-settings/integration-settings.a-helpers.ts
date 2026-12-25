import { useEffect, useRef, useState } from "react";
import type {
  IntegrationSettingsLabels,
  IntegrationSettingsProps,
  IntegrationSettingsValues,
} from "./integration-settings.types.js";

export type DraftFields = Pick<IntegrationSettingsValues, "apiKey" | "siteUrl" | "timeZone">;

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

export function resolveIntegrationValues(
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

export function mergeDraft(base: DraftFields, patch?: Partial<DraftFields>): DraftFields {
  if (!patch) return base;
  return {
    apiKey: patch.apiKey ?? base.apiKey,
    siteUrl: patch.siteUrl ?? base.siteUrl,
    timeZone: patch.timeZone ?? base.timeZone,
  };
}

export function evaluateDraftState(draft: DraftFields, baseline: DraftFields) {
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

export function getServiceMonogram(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "S";
  const first = Array.from(trimmed)[0] ?? "S";
  return first.toUpperCase();
}

export function stripIntegrationProps(props: IntegrationSettingsProps) {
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

export function useKeyCopyFeedback() {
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

export function useDraftModel(props: IntegrationSettingsProps, timeZones: readonly string[]) {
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
