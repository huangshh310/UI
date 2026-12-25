// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Paperclip,
  Send,
  Sparkles,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const MAIL_COMPOSE_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-mcmp-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-mcmp-cursor {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.15; }
}
@keyframes matt-mcmp-dot {
  0%, 100% { opacity: 0.38; }
  50% { opacity: 1; }
}
[data-slot="mcmp-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 28%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 72%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-mcmp-shimmer 1.9s linear infinite;
}
[data-slot="mcmp-cursor"] {
  animation: matt-mcmp-cursor 0.9s steps(2, end) infinite;
}
[data-slot="mcmp-ai-dot-active"] {
  animation: matt-mcmp-dot 1.1s ease-in-out infinite;
}
}`;

export const mcmpRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[560px] @container/mcmp font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mcmpCardClass = (surface: MailComposeSurface) =>
  cn(
    "relative flex w-full flex-col overflow-visible rounded-[10px] bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-12px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const mcmpStateWrapClass = (surface: MailComposeSurface) =>
  cn(
    "w-full rounded-[10px] bg-card",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

const VARIABLE_TONE_CLASSES: Record<MailVariableTone, string> = {
  purple:
    "bg-[color-mix(in_srgb,var(--ui-palette-purple)_12%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-purple)_60%,var(--ui-foreground))]",
  pink: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-[var(--ui-commit-release)]",
  blue: "bg-info-soft text-info",
  teal: "bg-[color-mix(in_srgb,var(--ui-palette-teal)_12%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-teal)_58%,var(--ui-foreground))]",
  green: "bg-success-soft text-success",
  amber: "bg-warning-soft text-warning",
};

export const mcmpVariableClass = (tone: MailVariableTone) =>
  cn(
    "mx-[1px] inline-flex items-baseline rounded-[5px] px-1.5 py-[1px] align-baseline text-[13px] leading-[18px] font-medium",
    VARIABLE_TONE_CLASSES[tone],
  );

const AVATAR_TONE_CLASSES = [
  "bg-info-soft text-info",
  "bg-[color-mix(in_srgb,var(--ui-palette-purple)_14%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-purple)_60%,var(--ui-foreground))]",
  "bg-success-soft text-success",
  "bg-[color-mix(in_srgb,var(--ui-palette-pink)_14%,transparent)] text-[var(--ui-commit-release)]",
  "bg-warning-soft text-warning",
] as const;

export const mcmpAvatarToneClass = (seed: number) =>
  AVATAR_TONE_CLASSES[Math.abs(seed) % AVATAR_TONE_CLASSES.length]!;

export const mcmpSendBtnClass = (sent: boolean, disabled: boolean) => {
  const base =
    "inline-flex h-[28px] shrink-0 appearance-none items-center gap-1.5 rounded-[7px] border px-3 text-[12px] leading-none font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
  if (sent) return cn(base, "cursor-default border-transparent bg-success-soft text-success");
  if (disabled) {
    return cn(base, "cursor-not-allowed border-transparent bg-muted text-muted-foreground");
  }
  return cn(
    base,
    "cursor-pointer border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
  );
};

export const MCMP_CLS = {
  headerWrap: "relative flex flex-col gap-1.5 border-b border-border px-4 py-3",
  headerRow: "grid grid-cols-[52px_minmax(0,1fr)] items-center gap-1.5 min-h-[26px]",
  rowLabel: "text-[12.5px] leading-5 font-normal text-muted-foreground select-none",
  chipList: "flex flex-wrap items-center gap-1.5",
  fromChip:
    "inline-flex h-6 max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border-0 bg-secondary pl-1 pr-2 text-[12.5px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  rcpShell:
    "group/rcp relative inline-flex h-6 max-w-full items-center rounded-[6px] bg-secondary text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent motion-reduce:transition-none",
  rcpMainBtn:
    "inline-flex h-full min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-l-[6px] border-0 bg-transparent pl-1 pr-1.5 text-[12.5px] leading-none font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  rcpRemoveBtn:
    "inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-r-[6px] border-0 bg-transparent p-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/rcp:opacity-100 group-focus-within/rcp:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  overflowChip:
    "inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border-0 bg-secondary px-1.5 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  addBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-[6px] border-0 bg-transparent px-1.5 text-[12.5px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  popover:
    "absolute top-[calc(100%+6px)] left-0 z-(--ui-z-popover) m-0 w-[236px] max-w-[min(236px,84vw)] rounded-[10px] border border-border bg-popover p-3 text-left text-popover-foreground shadow-md",
  picker:
    "absolute top-[calc(100%+4px)] left-3 right-3 z-(--ui-z-popover) m-0 w-auto rounded-[10px] border border-border bg-popover p-2.5 text-left text-popover-foreground shadow-lg",
  pickerInput:
    "h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  pickerOption:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-[7px] border-0 bg-transparent px-2 py-1.5 text-left text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  subjectRow:
    "grid grid-cols-[52px_minmax(0,1fr)] items-center gap-1.5 border-b border-border px-4 py-2.5",
  subjectInput:
    "w-full border-0 bg-transparent p-0 text-[13px] leading-5 font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  bodyWrap: "relative min-h-[168px] px-4 py-3.5",
  bodyLine: "min-h-[24px] text-[13.5px] leading-[24px] text-foreground break-words",
  bodyTextarea:
    "block min-h-[168px] w-full resize-none border-0 bg-transparent p-0 font-sans text-[13.5px] leading-[24px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  linkChip:
    "pointer-events-auto relative z-10 mx-[1px] inline-flex items-center gap-1.5 rounded-[6px] bg-secondary px-1.5 py-[1px] align-baseline text-[12.5px] leading-[18px] font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  linkBadge:
    "inline-flex size-[15px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
  cursor: "ml-0.5 inline-block h-4 w-[1.5px] rounded-full bg-signal align-middle",
  attachRow: "flex flex-wrap items-center gap-1.5 border-t border-border/60 px-4 py-2",
  attachPill:
    "inline-flex h-6 max-w-[200px] items-center gap-1.5 rounded-[6px] border border-border bg-secondary/70 pl-2 pr-1 text-[11.5px] text-foreground",
  promptBar: "flex items-center gap-2 border-t border-border/70 bg-secondary/35 px-3 py-2",
  footer: "flex h-11 items-center justify-between gap-2 border-t border-border px-3",
  iconBtn:
    "inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  aiSplit: "inline-flex h-7 items-center rounded-[7px] border border-border bg-card shadow-2xs",
  aiDraftBtn:
    "inline-flex h-full cursor-pointer appearance-none items-center gap-1.5 rounded-l-[6px] border-0 bg-transparent px-2 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  aiModelBtn:
    "inline-flex h-full cursor-pointer appearance-none items-center gap-1 rounded-r-[6px] border-0 bg-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  modelMenu:
    "absolute bottom-[calc(100%+6px)] left-0 z-(--ui-z-popover) m-0 min-w-[168px] list-none rounded-[9px] border border-border bg-popover p-1 text-popover-foreground shadow-md",
  modelOption:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-[6px] border-0 bg-transparent px-2 py-1.5 text-left text-[12px] leading-4 text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  discardBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent px-2.5 text-[12px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none @max-[420px]/mcmp:hidden",
} as const;
export type MailComposeSurface = "clean" | "classic";

export type MailVariableTone = "purple" | "pink" | "blue" | "teal" | "green" | "amber";

export interface MailContact {
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  initials?: string;
  color?: string;
}

export interface MailVariableSegment {
  variable: string;
  tone?: MailVariableTone;
}

export interface MailLinkChipSegment {
  chip: string;
  icon?: ReactNode;
  href?: string;
}

export type MailSegment = string | MailVariableSegment | MailLinkChipSegment;

export interface MailModel {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface MailComposeData {
  from: MailContact;
  to: readonly MailContact[];
  contacts?: readonly MailContact[];
  subject: string;
  body: readonly (readonly MailSegment[])[];
  models?: readonly MailModel[];
  modelId?: string;
  activityText?: string;
}

export interface MailComposeDraft {
  subject: string;
  body: string;
  lines: readonly (readonly MailSegment[])[];
  recipients: readonly MailContact[];
}

export interface MailComposeLabels extends DataStateLabels {
  retry: string;
  fromLabel: string;
  toLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  bodyAriaLabel: string;
  bodyPlaceholder: string;
  editBody: string;
  addRecipient: string;
  removeRecipient: (name: string) => string;
  copyEmail: string;
  copiedEmail: string;
  contactDetails: (name: string) => string;
  overflowRecipientsAria: (count: number) => string;
  pickerTitle: string;
  pickerSearchPlaceholder: string;
  pickerSelectedCount: (count: number) => string;
  pickerDone: string;
  pickerEmpty: string;
  attachFiles: string;
  removeAttachment: (name: string) => string;
  draftWithAi: string;
  writingActivity: string;
  selectModel: string;
  promptPlaceholder: string;
  promptSubmit: string;
  discard: string;
  send: string;
  sent: string;
  sentAnnouncement: string;
  discardedAnnouncement: string;
}

export interface MailComposeBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onChange">, DataStatusProps {
  surface?: MailComposeSurface;
  writing?: boolean;
  speed?: number;
  onWritten?: () => void;
  onModelChange?: (model: MailModel) => void;
  onDraft?: (model?: MailModel) => void;
  onPrompt?: (prompt: string, model?: MailModel) => void;
  onChange?: (draft: MailComposeDraft) => void;
  onRecipientsChange?: (recipients: readonly MailContact[]) => void;
  onAttach?: (files: readonly File[]) => void;
  onSend?: (draft: MailComposeDraft, attachments: readonly File[]) => void;
  onDiscard?: () => void;
  labels?: Partial<MailComposeLabels>;
}

export type MailComposeProps<TSource = MailComposeData> = MailComposeBaseProps &
  DataSourceProps<MailComposeData, TSource>;

export interface MailHeaderProps {
  from: MailContact;
  recipients: readonly MailContact[];
  contacts: readonly MailContact[];
  labels: MailComposeLabels;
  onRecipientsChange: (next: readonly MailContact[]) => void;
}

export interface MailSubjectRowProps {
  subject: string;
  streamedSubject: string;
  streaming: boolean;
  cursorInSubject: boolean;
  labels: MailComposeLabels;
  onSubjectChange: (value: string) => void;
}

export interface MailBodyAreaProps {
  lines: readonly (readonly MailSegment[])[];
  streaming: boolean;
  streamedLines: readonly (readonly MailSegment[])[];
  cursorLineIndex: number;
  editing: boolean;
  editText: string;
  labels: MailComposeLabels;
  onStartEdit: () => void;
  onEditChange: (value: string) => void;
  onEndEdit: () => void;
}

export interface MailAttachmentsRowProps {
  files: readonly File[];
  labels: MailComposeLabels;
  onRemove: (index: number) => void;
}

export interface MailPromptBarProps {
  activeModel?: MailModel;
  writing: boolean;
  labels: MailComposeLabels;
  focusSignal: number;
  onSubmit: (prompt: string) => void;
}

export interface MailFooterProps {
  writing: boolean;
  isBlank: boolean;
  sent: boolean;
  activityText?: string;
  models: readonly MailModel[];
  activeModel?: MailModel;
  labels: MailComposeLabels;
  onAttach: (files: readonly File[]) => void;
  onDraft: () => void;
  onModelSelect: (model: MailModel) => void;
  onDiscard: () => void;
  onSend: () => void;
}
const MAX_BODY_INPUT_LEN = 20_000;
const MAX_VAR_NAME_LEN = 80;
const MAX_URL_LEN = 2048;
const MCMP_MAX_VISIBLE_RECIPIENTS = 3;
const MCMP_DEFAULT_SPEED = 26;

const FALLBACK_TONES: readonly MailVariableTone[] = [
  "purple",
  "pink",
  "blue",
  "teal",
  "green",
  "amber",
];

const DEFAULT_MAIL_MODELS: readonly MailModel[] = [
  { id: "flagship", label: "旗舰写作模型" },
  { id: "balanced", label: "均衡写作模型" },
  { id: "fast", label: "轻量极速模型" },
];

const DEFAULT_MAIL_COMPOSE_LABELS: MailComposeLabels = {
  loading: "正在准备邮件草稿",
  empty: "暂无待撰写邮件",
  error: "邮件草稿加载失败",
  retry: "重试",
  fromLabel: "发件人",
  toLabel: "收件人",
  subjectLabel: "主题",
  subjectPlaceholder: "输入邮件主题",
  bodyAriaLabel: "邮件正文",
  bodyPlaceholder: "点击撰写邮件正文，支持 {变量名} 胶囊",
  editBody: "编辑邮件正文",
  addRecipient: "+ 添加",
  removeRecipient: (name) => `移除收件人 ${name}`,
  copyEmail: "复制邮箱",
  copiedEmail: "已复制",
  contactDetails: (name) => `${name} 的联系方式`,
  overflowRecipientsAria: (count) => `另外 ${count} 位收件人`,
  pickerTitle: "选择收件人",
  pickerSearchPlaceholder: "搜索联系人或输入邮箱，逗号分隔按回车添加",
  pickerSelectedCount: (count) => `已选 ${count} 人`,
  pickerDone: "完成",
  pickerEmpty: "未找到匹配的联系人",
  attachFiles: "添加附件",
  removeAttachment: (name) => `移除附件 ${name}`,
  draftWithAi: "AI 拟稿",
  writingActivity: "正在撰写邮件…",
  selectModel: "切换写作模型",
  promptPlaceholder: "输入指令让 AI 调整这封邮件…",
  promptSubmit: "生成",
  discard: "舍弃",
  send: "发送",
  sent: "已发送",
  sentAnnouncement: "邮件已发送",
  discardedAnnouncement: "邮件草稿已舍弃",
};

/** 仅允许 http:/https: 外链，拦截 javascript:/vbscript:/data: 及含凭据的链接 */
function safeMailUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_URL_LEN) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const isVariableSegment = (seg: MailSegment): seg is MailVariableSegment =>
  typeof seg === "object" && seg !== null && "variable" in seg;

const isLinkChipSegment = (seg: MailSegment): seg is MailLinkChipSegment =>
  typeof seg === "object" && seg !== null && "chip" in seg;

function hashMailSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getContactKey(contact: MailContact): string {
  const email = contact.email.trim().toLowerCase();
  return email || contact.id || contact.name;
}

function getContactInitials(contact: MailContact): string {
  if (contact.initials) return contact.initials;
  const trimmed = contact.name.trim();
  if (!trimmed) return "?";
  if (/[\u4e00-\u9fff]/.test(trimmed)) return trimmed.slice(-2);
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
}

function buildToneLookup(
  lines: readonly (readonly MailSegment[])[],
): Record<string, MailVariableTone> {
  const map: Record<string, MailVariableTone> = Object.create(null);
  for (const line of lines) {
    for (const seg of line) {
      if (isVariableSegment(seg) && seg.tone) map[seg.variable] = seg.tone;
    }
  }
  return map;
}

function buildChipLookup(
  lines: readonly (readonly MailSegment[])[],
): Record<string, MailLinkChipSegment> {
  const map: Record<string, MailLinkChipSegment> = Object.create(null);
  for (const line of lines) {
    for (const seg of line) {
      if (isLinkChipSegment(seg)) map[seg.chip] = seg;
    }
  }
  return map;
}

function serializeMailBody(lines: readonly (readonly MailSegment[])[]): string {
  return lines
    .map((line) =>
      line
        .map((seg) => {
          if (typeof seg === "string") return seg;
          return isVariableSegment(seg) ? `{${seg.variable}}` : `[${seg.chip}]`;
        })
        .join(""),
    )
    .join("\n");
}

function readBracketToken(
  line: string,
  pos: number,
  open: string,
  close: string,
): { value: string; nextPos: number } | null {
  if (line[pos] !== open) return null;
  const end = line.indexOf(close, pos + 1);
  if (end <= pos + 1 || end - pos - 1 > MAX_VAR_NAME_LEN) return null;
  const inner = line.slice(pos + 1, end);
  if (inner.includes(open) || inner.includes("\n")) return null;
  return { value: inner, nextPos: end + 1 };
}

function parseBodyLine(
  line: string,
  toneMap: Record<string, MailVariableTone>,
  chipMap: Record<string, MailLinkChipSegment>,
): MailSegment[] {
  const out: MailSegment[] = [];
  let buf = "";
  let pos = 0;
  const flush = () => {
    if (!buf) return;
    out.push(buf);
    buf = "";
  };
  while (pos < line.length) {
    const varHit = readBracketToken(line, pos, "{", "}");
    if (varHit) {
      flush();
      const tone = Object.hasOwn(toneMap, varHit.value)
        ? toneMap[varHit.value]
        : FALLBACK_TONES[hashMailSeed(varHit.value) % FALLBACK_TONES.length];
      out.push({ variable: varHit.value, tone });
      pos = varHit.nextPos;
      continue;
    }
    const chipHit = readBracketToken(line, pos, "[", "]");
    if (chipHit && Object.hasOwn(chipMap, chipHit.value)) {
      flush();
      out.push(chipMap[chipHit.value]!);
      pos = chipHit.nextPos;
      continue;
    }
    buf += line[pos]!;
    pos += 1;
  }
  flush();
  return out;
}

function parseMailBodyText(
  rawText: string,
  toneMap: Record<string, MailVariableTone>,
  chipMap: Record<string, MailLinkChipSegment>,
): MailSegment[][] {
  const safe = rawText.length > MAX_BODY_INPUT_LEN ? rawText.slice(0, MAX_BODY_INPUT_LEN) : rawText;
  if (safe.length === 0) return [];
  return safe
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => parseBodyLine(line, toneMap, chipMap));
}

function isDraftBlank(subject: string, lines: readonly (readonly MailSegment[])[]): boolean {
  return subject.trim().length === 0 && serializeMailBody(lines).trim().length === 0;
}

function buildMailDraftKey(data: MailComposeData): string {
  return `${getContactKey(data.from)}\u0000${data.subject}\u0000${serializeMailBody(data.body)}`;
}

const OMIT_MAIL_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,writing,speed,onWritten,onModelChange,onDraft,onPrompt,onChange,onRecipientsChange,onAttach,onSend,onDiscard,labels,className".split(
    ",",
  ),
);

function omitMailComposeProps(
  props: MailComposeProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onChange"> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_MAIL_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onChange">;
}
function countMailStreamUnits(subject: string, lines: readonly (readonly MailSegment[])[]): number {
  let total = subject.length;
  for (const line of lines) {
    if (line.length === 0) {
      total += 1;
      continue;
    }
    for (const seg of line) {
      total += typeof seg === "string" ? seg.length : 1;
    }
  }
  return total;
}

function sliceLineByBudget(
  line: readonly MailSegment[],
  budget: number,
): { segments: MailSegment[]; consumed: number } {
  if (line.length === 0) return { segments: [], consumed: 1 };
  const segments: MailSegment[] = [];
  let left = budget;
  let consumed = 0;
  for (const seg of line) {
    if (left <= 0) break;
    if (typeof seg === "string") {
      const take = Math.min(seg.length, left);
      if (take > 0) segments.push(seg.slice(0, take));
      left -= take;
      consumed += take;
    } else {
      segments.push(seg);
      left -= 1;
      consumed += 1;
    }
  }
  return { segments, consumed };
}

function sliceMailStream(
  subject: string,
  lines: readonly (readonly MailSegment[])[],
  shown: number,
) {
  const streamedSubject = subject.slice(0, Math.min(subject.length, shown));
  const cursorInSubject = shown < subject.length;
  let remaining = Math.max(0, shown - subject.length);
  const streamedLines: MailSegment[][] = [];
  let cursorLineIndex = -1;
  for (const line of lines) {
    if (remaining <= 0) break;
    const sliced = sliceLineByBudget(line, remaining);
    streamedLines.push(sliced.segments);
    cursorLineIndex = streamedLines.length - 1;
    remaining -= sliced.consumed;
  }
  return { streamedSubject, cursorInSubject, streamedLines, cursorLineIndex };
}

function isSimpleEmail(token: string): boolean {
  if (token.length < 5 || token.length > 120 || /\s/.test(token)) return false;
  const at = token.indexOf("@");
  if (at <= 0 || at !== token.lastIndexOf("@")) return false;
  const domain = token.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  return dot > 0 && dot < domain.length - 1;
}

function parseCustomEmails(raw: string): MailContact[] {
  const parts = raw
    .split(/[,，;；]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: MailContact[] = [];
  for (const part of parts) {
    if (!isSimpleEmail(part)) continue;
    const lower = part.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    const local = part.slice(0, part.indexOf("@"));
    out.push({ id: `custom-${lower}`, name: local, email: lower });
  }
  return out;
}
function ContactAvatar({
  contact,
  size = "sm",
}: {
  contact: MailContact;
  size?: "xs" | "sm" | "lg";
}) {
  const safeAvatar = safeMailUrl(contact.avatar);
  const dim =
    size === "lg"
      ? "size-9 text-[13px]"
      : size === "xs"
        ? "size-3.5 text-[8px]"
        : "size-[18px] text-[9px]";
  const tone = mcmpAvatarToneClass(hashMailSeed(getContactKey(contact)));
  if (safeAvatar) {
    return (
      <img
        src={safeAvatar}
        alt=""
        aria-hidden="true"
        className={`${dim} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${dim} ${tone} inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none`}
    >
      {getContactInitials(contact)}
    </span>
  );
}

function useCopyEmail(email: string) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);
  const copy = () => {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

function PopoverFooterActions({
  copied,
  labels,
  onCopy,
  onClose,
}: {
  copied: boolean;
  labels: MailComposeLabels;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2">
      <button
        type="button"
        data-slot="mcmp-copy-email"
        onClick={onCopy}
        className="inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border border-border bg-card px-2 text-[11.5px] font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {copied ? (
          <Check size={12} strokeWidth={2.2} aria-hidden="true" className="text-success" />
        ) : (
          <Copy size={12} strokeWidth={1.8} aria-hidden="true" />
        )}
        <span>{copied ? labels.copiedEmail : labels.copyEmail}</span>
      </button>
      <button
        type="button"
        aria-label={labels.pickerDone}
        onClick={onClose}
        className="inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={13} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

function ContactPopover({
  contact,
  labels,
  onClose,
}: {
  contact: MailContact;
  labels: MailComposeLabels;
  onClose: () => void;
}) {
  const { copied, copy } = useCopyEmail(contact.email);
  return (
    <dialog
      open
      data-slot="mcmp-contact-popover"
      aria-label={labels.contactDetails(contact.name)}
      className={MCMP_CLS.popover}
    >
      <div className="flex items-center gap-2.5">
        <ContactAvatar contact={contact} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {contact.name}
          </div>
          <div className="mt-0.5 truncate text-[11.5px] leading-4 text-muted-foreground">
            {contact.email}
          </div>
        </div>
      </div>
      <PopoverFooterActions copied={copied} labels={labels} onCopy={copy} onClose={onClose} />
    </dialog>
  );
}

function RecipientChip(p: {
  contact: MailContact;
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onClose: () => void;
  onRemove: () => void;
}) {
  return (
    <span data-slot="mcmp-recipient-chip" className={MCMP_CLS.rcpShell}>
      <button
        type="button"
        data-slot="mcmp-recipient-btn"
        aria-expanded={p.open}
        onClick={p.onToggle}
        className={MCMP_CLS.rcpMainBtn}
      >
        <ContactAvatar contact={p.contact} size="sm" />
        <span className="max-w-[140px] truncate">{p.contact.name}</span>
      </button>
      <button
        type="button"
        data-slot="mcmp-recipient-remove"
        aria-label={p.labels.removeRecipient(p.contact.name)}
        onClick={p.onRemove}
        className={MCMP_CLS.rcpRemoveBtn}
      >
        <X size={11} strokeWidth={2.2} aria-hidden="true" />
      </button>
      {p.open ? <ContactPopover contact={p.contact} labels={p.labels} onClose={p.onClose} /> : null}
    </span>
  );
}

function OverflowItemRow({
  contact,
  removeAria,
  onRemove,
}: {
  contact: MailContact;
  removeAria: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-[6px] px-1.5 py-1 hover:bg-secondary/60">
      <div className="flex min-w-0 items-center gap-2">
        <ContactAvatar contact={contact} size="sm" />
        <div className="min-w-0">
          <div className="truncate text-[12px] font-medium text-foreground">{contact.name}</div>
          <div className="truncate text-[11px] text-muted-foreground">{contact.email}</div>
        </div>
      </div>
      <button
        type="button"
        data-slot="mcmp-overflow-remove"
        aria-label={removeAria}
        onClick={onRemove}
        className="inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 bg-transparent text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={11} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </div>
  );
}

function OverflowRecipientsChip(p: {
  overflow: readonly MailContact[];
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onRemove: (contact: MailContact) => void;
}) {
  const aria = p.labels.overflowRecipientsAria(p.overflow.length);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        data-slot="mcmp-overflow-chip"
        aria-expanded={p.open}
        aria-label={aria}
        onClick={p.onToggle}
        className={MCMP_CLS.overflowChip}
      >
        <span className="flex items-center -space-x-1" aria-hidden="true">
          {p.overflow.slice(0, 3).map((c) => (
            <span key={getContactKey(c)} className="rounded-full ring-1 ring-card">
              <ContactAvatar contact={c} size="xs" />
            </span>
          ))}
        </span>
        <span className="tabular-nums">+{p.overflow.length}</span>
      </button>
      {p.open ? (
        <dialog
          open
          data-slot="mcmp-overflow-popover"
          aria-label={aria}
          className={MCMP_CLS.popover}
        >
          <div className="flex flex-col gap-1">
            {p.overflow.map((c) => (
              <OverflowItemRow
                key={getContactKey(c)}
                contact={c}
                removeAria={p.labels.removeRecipient(c.name)}
                onRemove={() => p.onRemove(c)}
              />
            ))}
          </div>
        </dialog>
      ) : null}
    </span>
  );
}
function PickerOptionRow({
  contact,
  selected,
  onToggle,
}: {
  contact: MailContact;
  selected: boolean;
  onToggle: (c: MailContact) => void;
}) {
  return (
    <button
      type="button"
      data-slot="mcmp-picker-option"
      aria-pressed={selected}
      onClick={() => onToggle(contact)}
      className={MCMP_CLS.pickerOption}
    >
      <ContactAvatar contact={contact} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] leading-4 font-medium text-foreground">
          {contact.name}
        </span>
        <span className="block truncate text-[11px] leading-4 text-muted-foreground">
          {contact.email}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={
          selected
            ? "inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground"
            : "inline-flex size-4 shrink-0 rounded-full border border-border-strong"
        }
      >
        {selected ? <Check size={10} strokeWidth={2.5} /> : null}
      </span>
    </button>
  );
}

function mergeContacts(
  contacts: readonly MailContact[],
  recipients: readonly MailContact[],
): MailContact[] {
  const map = new Map<string, MailContact>();
  for (const c of contacts) map.set(getContactKey(c), c);
  for (const r of recipients) {
    const k = getContactKey(r);
    if (!map.has(k)) map.set(k, r);
  }
  return [...map.values()];
}

function PickerList({
  filtered,
  selectedKeys,
  emptyLabel,
  onToggle,
}: {
  filtered: readonly MailContact[];
  selectedKeys: ReadonlySet<string>;
  emptyLabel: string;
  onToggle: (contact: MailContact) => void;
}) {
  if (filtered.length === 0) {
    return (
      <div className="mt-2 px-2 py-4 text-center text-[12px] text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="mt-2 max-h-[188px] space-y-0.5 overflow-y-auto">
      {filtered.map((c) => (
        <PickerOptionRow
          key={getContactKey(c)}
          contact={c}
          selected={selectedKeys.has(getContactKey(c))}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

function PickerFooter({
  countLabel,
  doneLabel,
  onClose,
}: {
  countLabel: string;
  doneLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
      <span
        data-slot="mcmp-picker-count"
        className="text-[11.5px] text-muted-foreground tabular-nums"
      >
        {countLabel}
      </span>
      <button
        type="button"
        data-slot="mcmp-picker-done"
        onClick={onClose}
        className="inline-flex h-6 cursor-pointer appearance-none items-center rounded-[6px] border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {doneLabel}
      </button>
    </div>
  );
}

function usePickerFilter(
  contacts: readonly MailContact[],
  recipients: readonly MailContact[],
  query: string,
) {
  const selectedKeys = useMemo(() => new Set(recipients.map(getContactKey)), [recipients]);
  const all = useMemo(() => mergeContacts(contacts, recipients), [contacts, recipients]);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? all.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    : all;
  return { selectedKeys, filtered };
}

function PickerSearchInput({
  query,
  placeholder,
  onChange,
  onAddCustom,
  onClose,
}: {
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
  onAddCustom: (added: readonly MailContact[]) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Enter") return;
    const custom = parseCustomEmails(query);
    if (custom.length === 0) return;
    e.preventDefault();
    onAddCustom(custom);
    onChange("");
  };

  return (
    <input
      ref={inputRef}
      type="text"
      data-slot="mcmp-picker-input"
      aria-label={placeholder}
      placeholder={placeholder}
      value={query}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onInputKeyDown}
      className={MCMP_CLS.pickerInput}
    />
  );
}

function ContactPicker(p: {
  contacts: readonly MailContact[];
  recipients: readonly MailContact[];
  labels: MailComposeLabels;
  onToggle: (contact: MailContact) => void;
  onAddCustom: (added: readonly MailContact[]) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const { selectedKeys, filtered } = usePickerFilter(p.contacts, p.recipients, query);

  return (
    <dialog
      open
      data-slot="mcmp-contact-picker"
      aria-label={p.labels.pickerTitle}
      className={MCMP_CLS.picker}
    >
      <PickerSearchInput
        query={query}
        placeholder={p.labels.pickerSearchPlaceholder}
        onChange={setQuery}
        onAddCustom={p.onAddCustom}
        onClose={p.onClose}
      />
      <PickerList
        filtered={filtered}
        selectedKeys={selectedKeys}
        emptyLabel={p.labels.pickerEmpty}
        onToggle={p.onToggle}
      />
      <PickerFooter
        countLabel={p.labels.pickerSelectedCount(p.recipients.length)}
        doneLabel={p.labels.pickerDone}
        onClose={p.onClose}
      />
    </dialog>
  );
}
function useDismissLayer(
  open: boolean,
  getContainer: () => HTMLElement | null,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const box = getContainer();
      if (box && !box.contains(e.target as Node)) onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, getContainer, onClose]);
}

function useRecipientListActions(
  recipients: readonly MailContact[],
  onRecipientsChange: (next: readonly MailContact[]) => void,
  onAfterRemove: (removedKey: string, nextLen: number) => void,
) {
  const removeRecipient = (target: MailContact) => {
    const key = getContactKey(target);
    const next = recipients.filter((c) => getContactKey(c) !== key);
    onRecipientsChange(next);
    onAfterRemove(key, next.length);
  };
  const toggleRecipient = (target: MailContact) => {
    const key = getContactKey(target);
    const exists = recipients.some((c) => getContactKey(c) === key);
    onRecipientsChange(
      exists ? recipients.filter((c) => getContactKey(c) !== key) : [...recipients, target],
    );
  };
  const addCustom = (added: readonly MailContact[]) => {
    const seen = new Set(recipients.map(getContactKey));
    const unique = added.filter((c) => !seen.has(getContactKey(c)));
    if (unique.length > 0) onRecipientsChange([...recipients, ...unique]);
  };
  return { removeRecipient, toggleRecipient, addCustom };
}

function useHeaderPopovers(
  recipients: readonly MailContact[],
  onRecipientsChange: (next: readonly MailContact[]) => void,
) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const toggleContact = (key: string) => {
    setOverflowOpen(false);
    setPickerOpen(false);
    setOpenKey((cur) => (cur === key ? null : key));
  };
  const toggleOverflow = () => {
    setOpenKey(null);
    setPickerOpen(false);
    setOverflowOpen((v) => !v);
  };
  const togglePicker = () => {
    setOpenKey(null);
    setOverflowOpen(false);
    setPickerOpen((v) => !v);
  };
  const list = useRecipientListActions(recipients, onRecipientsChange, (key, len) => {
    if (openKey === key) setOpenKey(null);
    if (len <= MCMP_MAX_VISIBLE_RECIPIENTS) setOverflowOpen(false);
  });

  return {
    openKey,
    setOpenKey,
    overflowOpen,
    setOverflowOpen,
    pickerOpen,
    setPickerOpen,
    toggleContact,
    toggleOverflow,
    togglePicker,
    ...list,
  };
}

function FromRow(p: {
  from: MailContact;
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className={MCMP_CLS.headerRow}>
      <span className={MCMP_CLS.rowLabel}>{p.labels.fromLabel}</span>
      <div className={MCMP_CLS.chipList}>
        <span className="relative inline-flex">
          <button
            type="button"
            data-slot="mcmp-from-chip"
            aria-expanded={p.open}
            onClick={p.onToggle}
            className={MCMP_CLS.fromChip}
          >
            <ContactAvatar contact={p.from} size="sm" />
            <span className="max-w-[180px] truncate">{p.from.name}</span>
          </button>
          {p.open ? (
            <ContactPopover contact={p.from} labels={p.labels} onClose={p.onClose} />
          ) : null}
        </span>
      </div>
    </div>
  );
}

function AddRecipientButton({
  addBtnRef,
  expanded,
  label,
  onClick,
}: {
  addBtnRef: RefObject<HTMLButtonElement | null>;
  expanded: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      ref={addBtnRef}
      type="button"
      data-slot="mcmp-add-recipient"
      aria-expanded={expanded}
      onClick={onClick}
      className={MCMP_CLS.addBtn}
    >
      <UserPlus size={13} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function ToRow({
  recipients,
  labels,
  h,
  addBtnRef,
}: {
  recipients: readonly MailContact[];
  labels: MailComposeLabels;
  h: ReturnType<typeof useHeaderPopovers>;
  addBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  const visible = recipients.slice(0, MCMP_MAX_VISIBLE_RECIPIENTS);
  const overflow = recipients.slice(MCMP_MAX_VISIBLE_RECIPIENTS);
  return (
    <div className={MCMP_CLS.headerRow}>
      <span className={MCMP_CLS.rowLabel}>{labels.toLabel}</span>
      <div className={MCMP_CLS.chipList}>
        {visible.map((c) => (
          <RecipientChip
            key={getContactKey(c)}
            contact={c}
            open={h.openKey === getContactKey(c)}
            labels={labels}
            onToggle={() => h.toggleContact(getContactKey(c))}
            onClose={() => h.setOpenKey(null)}
            onRemove={() => h.removeRecipient(c)}
          />
        ))}
        {overflow.length > 0 ? (
          <OverflowRecipientsChip
            overflow={overflow}
            open={h.overflowOpen}
            labels={labels}
            onToggle={h.toggleOverflow}
            onRemove={h.removeRecipient}
          />
        ) : null}
        <AddRecipientButton
          addBtnRef={addBtnRef}
          expanded={h.pickerOpen}
          label={labels.addRecipient}
          onClick={h.togglePicker}
        />
      </div>
    </div>
  );
}

function MailHeader(p: MailHeaderProps) {
  const h = useHeaderPopovers(p.recipients, p.onRecipientsChange);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);
  const getBox = useCallback(() => headerRef.current, []);
  const closeAll = useCallback(() => {
    const wasPicker = h.pickerOpen;
    h.setOpenKey(null);
    h.setOverflowOpen(false);
    h.setPickerOpen(false);
    if (wasPicker) addBtnRef.current?.focus();
  }, [h]);
  useDismissLayer(h.openKey !== null || h.overflowOpen || h.pickerOpen, getBox, closeAll);
  const fromKey = `from::${getContactKey(p.from)}`;

  return (
    <div ref={headerRef} data-slot="mcmp-header" className={MCMP_CLS.headerWrap}>
      <FromRow
        from={p.from}
        open={h.openKey === fromKey}
        labels={p.labels}
        onToggle={() => h.toggleContact(fromKey)}
        onClose={() => h.setOpenKey(null)}
      />
      <ToRow recipients={p.recipients} labels={p.labels} h={h} addBtnRef={addBtnRef} />
      {h.pickerOpen ? (
        <ContactPicker
          contacts={p.contacts}
          recipients={p.recipients}
          labels={p.labels}
          onToggle={h.toggleRecipient}
          onAddCustom={h.addCustom}
          onClose={closeAll}
        />
      ) : null}
    </div>
  );
}
function VariablePill({ seg }: { seg: MailVariableSegment }) {
  const tone = seg.tone ?? "purple";
  return (
    <span data-slot="mcmp-var" data-tone={tone} className={mcmpVariableClass(tone)}>
      <span className="font-normal opacity-80">{"{"}</span>
      <span>{seg.variable}</span>
      <span className="font-normal opacity-80">{"}"}</span>
    </span>
  );
}

function LinkChipView({ seg }: { seg: MailLinkChipSegment }) {
  const safeHref = safeMailUrl(seg.href);
  const badge = (
    <span aria-hidden="true" className={MCMP_CLS.linkBadge}>
      {seg.icon ?? <Calendar size={9} strokeWidth={2.2} />}
    </span>
  );
  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        data-slot="mcmp-link-chip"
        className={MCMP_CLS.linkChip}
      >
        {badge}
        <span>{seg.chip}</span>
      </a>
    );
  }
  return (
    <span
      data-slot="mcmp-link-chip"
      data-unsafe-href={seg.href ? "blocked" : undefined}
      className={MCMP_CLS.linkChip}
    >
      {badge}
      <span>{seg.chip}</span>
    </span>
  );
}

function BodySegmentNode({ seg }: { seg: MailSegment }) {
  if (typeof seg === "string") return <span>{seg}</span>;
  if (isVariableSegment(seg)) return <VariablePill seg={seg} />;
  if (isLinkChipSegment(seg)) return <LinkChipView seg={seg} />;
  return null;
}

function MailSubjectRow(p: MailSubjectRowProps) {
  const subjectId = useId();
  return (
    <div data-slot="mcmp-subject-row" className={MCMP_CLS.subjectRow}>
      <label htmlFor={subjectId} className={MCMP_CLS.rowLabel}>
        {p.labels.subjectLabel}
      </label>
      {p.streaming && p.cursorInSubject ? (
        <div className="min-w-0 text-[13px] leading-5 font-medium text-foreground">
          <input
            id={subjectId}
            type="text"
            value={p.streamedSubject}
            readOnly
            className="sr-only"
          />
          <span>{p.streamedSubject}</span>
          <span data-slot="mcmp-cursor" aria-hidden="true" className={MCMP_CLS.cursor} />
        </div>
      ) : (
        <input
          id={subjectId}
          type="text"
          data-slot="mcmp-subject-input"
          value={p.streaming ? p.streamedSubject : p.subject}
          readOnly={p.streaming}
          placeholder={p.labels.subjectPlaceholder}
          onChange={(e) => p.onSubjectChange(e.target.value)}
          className={MCMP_CLS.subjectInput}
        />
      )}
    </div>
  );
}

function BodyEditor({
  editText,
  labels,
  onEditChange,
  onEndEdit,
}: {
  editText: string;
  labels: MailComposeLabels;
  onEditChange: (value: string) => void;
  onEndEdit: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const rowCount = Math.max(7, editText.split("\n").length);
  return (
    <div data-slot="mcmp-body" data-editing="true" className={MCMP_CLS.bodyWrap}>
      <textarea
        ref={textareaRef}
        data-slot="mcmp-body-textarea"
        aria-label={labels.bodyAriaLabel}
        placeholder={labels.bodyPlaceholder}
        rows={rowCount}
        value={editText}
        onChange={(e) => onEditChange(e.target.value)}
        onBlur={onEndEdit}
        className={MCMP_CLS.bodyTextarea}
      />
    </div>
  );
}

function MailBodyArea(p: MailBodyAreaProps) {
  if (p.editing && !p.streaming) {
    return (
      <BodyEditor
        editText={p.editText}
        labels={p.labels}
        onEditChange={p.onEditChange}
        onEndEdit={p.onEndEdit}
      />
    );
  }
  const displayLines = p.streaming ? p.streamedLines : p.lines;
  const isEmpty = !p.streaming && displayLines.length === 0;
  return (
    <div data-slot="mcmp-body" data-editing="false" className={MCMP_CLS.bodyWrap}>
      {!p.streaming ? (
        <button
          type="button"
          data-slot="mcmp-body-trigger"
          aria-label={p.labels.editBody}
          onClick={p.onStartEdit}
          className="absolute inset-0 z-0 cursor-text appearance-none rounded-[6px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        />
      ) : null}
      <div className="pointer-events-none relative z-10">
        {isEmpty ? (
          <p className="m-0 min-h-[24px] text-[13.5px] leading-[24px] text-muted-foreground">
            {p.labels.bodyPlaceholder}
          </p>
        ) : (
          displayLines.map((line, lineIdx) => (
            <div key={`line-${lineIdx}`} data-slot="mcmp-body-line" className={MCMP_CLS.bodyLine}>
              {line.map((seg, segIdx) => (
                <BodySegmentNode key={`seg-${lineIdx}-${segIdx}`} seg={seg} />
              ))}
              {p.streaming && p.cursorLineIndex === lineIdx ? (
                <span data-slot="mcmp-cursor" aria-hidden="true" className={MCMP_CLS.cursor} />
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MailAttachmentsRow(p: MailAttachmentsRowProps) {
  if (p.files.length === 0) return null;
  return (
    <div data-slot="mcmp-attachments" className={MCMP_CLS.attachRow}>
      {p.files.map((file, idx) => (
        <span
          key={`${file.name}-${file.size}-${idx}`}
          data-slot="mcmp-attachment-pill"
          className={MCMP_CLS.attachPill}
        >
          <Paperclip
            size={11}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground"
          />
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            data-slot="mcmp-attachment-remove"
            aria-label={p.labels.removeAttachment(file.name)}
            onClick={() => p.onRemove(idx)}
            className="inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <X size={10} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
}

function MailPromptBar(p: MailPromptBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (p.focusSignal > 0) inputRef.current?.focus();
  }, [p.focusSignal]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || p.writing) return;
    p.onSubmit(trimmed);
    setValue("");
  };

  return (
    <form data-slot="mcmp-prompt-bar" onSubmit={handleSubmit} className={MCMP_CLS.promptBar}>
      <Sparkles size={13} strokeWidth={2} aria-hidden="true" className="shrink-0 text-signal" />
      <input
        ref={inputRef}
        type="text"
        data-slot="mcmp-prompt-input"
        aria-label={p.labels.promptPlaceholder}
        placeholder={p.labels.promptPlaceholder}
        value={value}
        disabled={p.writing}
        onChange={(e) => setValue(e.target.value)}
        className="h-7 min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <button
        type="submit"
        data-slot="mcmp-prompt-submit"
        disabled={p.writing || value.trim().length === 0}
        className="inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center rounded-[6px] border-0 bg-signal px-2.5 text-[11.5px] font-medium text-signal-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-signal/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {p.labels.promptSubmit}
      </button>
    </form>
  );
}
const PIXEL_CELLS: readonly { x: number; y: number; active: boolean; delay: number }[] = [
  { x: 1, y: 1, active: true, delay: 0 },
  { x: 5, y: 1, active: false, delay: 0.1 },
  { x: 9, y: 1, active: true, delay: 0.2 },
  { x: 1, y: 5, active: false, delay: 0.15 },
  { x: 5, y: 5, active: true, delay: 0.3 },
  { x: 9, y: 5, active: true, delay: 0.25 },
  { x: 1, y: 9, active: true, delay: 0.4 },
  { x: 5, y: 9, active: false, delay: 0.35 },
  { x: 9, y: 9, active: true, delay: 0.45 },
];

function AiPixelMatrix({ writing }: { writing: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {PIXEL_CELLS.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width="3"
          height="3"
          rx="0.7"
          data-slot={writing && cell.active ? "mcmp-ai-dot-active" : undefined}
          style={writing && cell.active ? { animationDelay: `${cell.delay}s` } : undefined}
          fill={cell.active ? "var(--ui-signal)" : "var(--ui-palette-blue)"}
          opacity={cell.active ? 1 : 0.24}
        />
      ))}
    </svg>
  );
}

function ModelGlyph({ model }: { model?: MailModel }) {
  if (model?.icon) return <span aria-hidden="true">{model.icon}</span>;
  if (model?.id === "fast") {
    return <Zap size={13} strokeWidth={2} aria-hidden="true" className="text-palette-amber" />;
  }
  if (model?.id === "balanced") {
    return <Sparkles size={13} strokeWidth={2} aria-hidden="true" className="text-palette-teal" />;
  }
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="text-palette-orange"
    >
      <path
        d="M7 1.2L8.4 4.8L12.2 3.8L9.6 6.8L12.8 8.8L8.9 9.1L9.4 12.8L7 10.1L4.6 12.8L5.1 9.1L1.2 8.8L4.4 6.8L1.8 3.8L5.6 4.8L7 1.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function nextMenuIndex(key: string, current: number, count: number): number | null {
  if (key === "ArrowDown") return (current + 1 + count) % count;
  if (key === "ArrowUp") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

function ModelMenuItem({
  model,
  selected,
  setRef,
  onSelect,
}: {
  model: MailModel;
  selected: boolean;
  setRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
}) {
  return (
    <li role="none">
      <button
        ref={setRef}
        type="button"
        role="menuitemradio"
        aria-checked={selected}
        data-slot="mcmp-model-option"
        onClick={onSelect}
        className={MCMP_CLS.modelOption}
      >
        <ModelGlyph model={model} />
        <span className="min-w-0 flex-1 truncate font-medium">{model.label}</span>
        {selected ? (
          <Check size={12} strokeWidth={2.3} aria-hidden="true" className="text-signal" />
        ) : null}
      </button>
    </li>
  );
}

function ModelMenu(p: {
  models: readonly MailModel[];
  activeId?: string;
  labels: MailComposeLabels;
  onSelect: (model: MailModel) => void;
  onClose: () => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const idx = Math.max(
      0,
      p.models.findIndex((m) => m.id === p.activeId),
    );
    itemRefs.current[idx]?.focus();
  }, [p.models, p.activeId]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      p.onClose();
      return;
    }
    const current = itemRefs.current.findIndex((el) => el === document.activeElement);
    const next = nextMenuIndex(e.key, current, p.models.length);
    if (next === null) return;
    e.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <ul
      role="menu"
      data-slot="mcmp-model-menu"
      aria-label={p.labels.selectModel}
      onKeyDown={onMenuKeyDown}
      className={MCMP_CLS.modelMenu}
    >
      {p.models.map((model, idx) => (
        <ModelMenuItem
          key={model.id}
          model={model}
          selected={model.id === p.activeId}
          setRef={(el) => {
            itemRefs.current[idx] = el;
          }}
          onSelect={() => p.onSelect(model)}
        />
      ))}
    </ul>
  );
}
function DraftTriggerButton({
  writing,
  activityText,
  labels,
  onDraft,
}: {
  writing: boolean;
  activityText?: string;
  labels: MailComposeLabels;
  onDraft: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="mcmp-draft-btn"
      onClick={onDraft}
      className={MCMP_CLS.aiDraftBtn}
    >
      <AiPixelMatrix writing={writing} />
      {writing ? (
        <span data-slot="mcmp-shimmer">{activityText ?? labels.writingActivity}</span>
      ) : (
        <span>{labels.draftWithAi}</span>
      )}
    </button>
  );
}

function ModelTriggerButton({
  btnRef,
  activeModel,
  menuOpen,
  selectLabel,
  onToggle,
}: {
  btnRef: RefObject<HTMLButtonElement | null>;
  activeModel?: MailModel;
  menuOpen: boolean;
  selectLabel: string;
  onToggle: () => void;
}) {
  const aria = activeModel ? `${selectLabel}：${activeModel.label}` : selectLabel;
  return (
    <>
      <span aria-hidden="true" className="h-3.5 w-px bg-border" />
      <button
        ref={btnRef}
        type="button"
        data-slot="mcmp-model-btn"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={aria}
        onClick={onToggle}
        className={MCMP_CLS.aiModelBtn}
      >
        <ModelGlyph model={activeModel} />
        <ChevronDown size={11} strokeWidth={2} aria-hidden="true" />
      </button>
    </>
  );
}

function useMenuOutsideClose(
  menuOpen: boolean,
  getWrap: () => HTMLDivElement | null,
  onClose: () => void,
) {
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      const box = getWrap();
      if (box && !box.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen, getWrap, onClose]);
}

interface AiSplitControlProps {
  writing: boolean;
  activityText?: string;
  models: readonly MailModel[];
  activeModel?: MailModel;
  labels: MailComposeLabels;
  onDraft: () => void;
  onModelSelect: (model: MailModel) => void;
}

function AiSplitControl(p: AiSplitControlProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const getWrap = useCallback(() => wrapRef.current, []);
  const hideMenu = useCallback(() => setMenuOpen(false), []);
  useMenuOutsideClose(menuOpen, getWrap, hideMenu);
  const closeMenu = () => {
    setMenuOpen(false);
    btnRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="relative inline-flex">
      <div data-slot="mcmp-ai-control" className={MCMP_CLS.aiSplit}>
        <DraftTriggerButton
          writing={p.writing}
          activityText={p.activityText}
          labels={p.labels}
          onDraft={p.onDraft}
        />
        {p.models.length > 0 ? (
          <ModelTriggerButton
            btnRef={btnRef}
            activeModel={p.activeModel}
            menuOpen={menuOpen}
            selectLabel={p.labels.selectModel}
            onToggle={() => setMenuOpen((v) => !v)}
          />
        ) : null}
      </div>
      {menuOpen ? (
        <ModelMenu
          models={p.models}
          activeId={p.activeModel?.id}
          labels={p.labels}
          onSelect={(model) => {
            p.onModelSelect(model);
            closeMenu();
          }}
          onClose={closeMenu}
        />
      ) : null}
    </div>
  );
}

function FooterRightActions(p: {
  writing: boolean;
  isBlank: boolean;
  sent: boolean;
  labels: MailComposeLabels;
  onDiscard: () => void;
  onSend: () => void;
}) {
  const blocked = p.writing || p.isBlank;
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        data-slot="mcmp-discard-btn"
        onClick={p.onDiscard}
        className={MCMP_CLS.discardBtn}
      >
        {p.labels.discard}
      </button>
      <button
        type="button"
        data-slot="mcmp-send-btn"
        disabled={blocked || p.sent}
        onClick={p.onSend}
        className={mcmpSendBtnClass(p.sent, blocked)}
      >
        {p.sent ? (
          <Check size={13} strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <Send size={12} strokeWidth={2} aria-hidden="true" />
        )}
        <span>{p.sent ? p.labels.sent : p.labels.send}</span>
      </button>
    </div>
  );
}

function MailFooter(p: MailFooterProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (list && list.length > 0) p.onAttach(Array.from(list));
    e.target.value = "";
  };

  return (
    <footer data-slot="mcmp-footer" className={MCMP_CLS.footer}>
      <div className="flex items-center gap-1.5">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          data-slot="mcmp-file-input"
          onChange={handleFileChange}
          className="sr-only"
        />
        <button
          type="button"
          data-slot="mcmp-attach-btn"
          aria-label={p.labels.attachFiles}
          onClick={() => fileInputRef.current?.click()}
          className={MCMP_CLS.iconBtn}
        >
          <Paperclip size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <AiSplitControl
          writing={p.writing}
          activityText={p.activityText}
          models={p.models}
          activeModel={p.activeModel}
          labels={p.labels}
          onDraft={p.onDraft}
          onModelSelect={p.onModelSelect}
        />
      </div>
      <FooterRightActions
        writing={p.writing}
        isBlank={p.isBlank}
        sent={p.sent}
        labels={p.labels}
        onDiscard={p.onDiscard}
        onSend={p.onSend}
      />
    </footer>
  );
}
interface MailCardViewProps {
  data: MailComposeData;
  surface: MailComposeSurface;
  writing: boolean;
  speed: number;
  reducedMotion: boolean;
  labels: MailComposeLabels;
  onWritten?: () => void;
  onModelChange?: (model: MailModel) => void;
  onDraft?: (model?: MailModel) => void;
  onPrompt?: (prompt: string, model?: MailModel) => void;
  onChange?: (draft: MailComposeDraft) => void;
  onRecipientsChange?: (recipients: readonly MailContact[]) => void;
  onAttach?: (files: readonly File[]) => void;
  onSend?: (draft: MailComposeDraft, attachments: readonly File[]) => void;
  onDiscard?: () => void;
}

function useMailStream(
  writing: boolean,
  speed: number,
  reducedMotion: boolean,
  subject: string,
  lines: readonly (readonly MailSegment[])[],
  onWritten?: () => void,
) {
  const total = useMemo(() => countMailStreamUnits(subject, lines), [subject, lines]);
  const streamKey = `${writing ? 1 : 0}\u0000${subject}\u0000${serializeMailBody(lines)}`;
  const [state, setState] = useState({ key: streamKey, shown: writing ? 0 : total });
  const onWrittenRef = useRef(onWritten);
  useEffect(() => {
    onWrittenRef.current = onWritten;
  }, [onWritten]);

  const shown = !writing || reducedMotion ? total : state.key === streamKey ? state.shown : 0;

  useEffect(() => {
    if (!writing) return;
    if (reducedMotion || total === 0) {
      const id = window.setTimeout(() => onWrittenRef.current?.(), 0);
      return () => window.clearTimeout(id);
    }
    const intervalMs = Math.max(16, Math.round(1000 / Math.max(1, speed)));
    let current = 0;
    const id = window.setInterval(() => {
      current += 1;
      const next = Math.min(total, current);
      setState({ key: streamKey, shown: next });
      if (next >= total) {
        window.clearInterval(id);
        onWrittenRef.current?.();
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [writing, reducedMotion, total, speed, streamKey]);

  return useMemo(() => sliceMailStream(subject, lines, shown), [subject, lines, shown]);
}

function useCardSendShortcut(getEl: () => HTMLElement | null, onSend: () => void) {
  const sendRef = useRef(onSend);
  useEffect(() => {
    sendRef.current = onSend;
  }, [onSend]);
  useEffect(() => {
    const el = getEl();
    if (!el) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        sendRef.current();
      }
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [getEl]);
}

function useMailModelPicker(data: MailComposeData, onModelChange?: (model: MailModel) => void) {
  const models = data.models ?? DEFAULT_MAIL_MODELS;
  const seed = data.modelId ?? models[0]?.id;
  const [sel, setSel] = useState({ seed, id: seed });
  const activeId = sel.seed === seed ? sel.id : seed;
  const activeModel = models.find((m) => m.id === activeId) ?? models[0];
  const selectModel = (model: MailModel) => {
    setSel({ seed, id: model.id });
    onModelChange?.(model);
  };
  return { models, activeModel, selectModel };
}

function useMailAttachments(onAttach?: (files: readonly File[]) => void) {
  const [attachments, setAttachments] = useState<readonly File[]>([]);
  const addFiles = (added: readonly File[]) => {
    const next = [...attachments, ...added];
    setAttachments(next);
    onAttach?.(next);
  };
  const removeFile = (idx: number) => {
    const next = attachments.filter((_, i) => i !== idx);
    setAttachments(next);
    onAttach?.(next);
  };
  const clearFiles = () => setAttachments([]);
  return { attachments, addFiles, removeFile, clearFiles };
}

function useMailRecipients(
  initialTo: readonly MailContact[],
  onRecipientsChange?: (recipients: readonly MailContact[]) => void,
) {
  const rcpKey = initialTo.map(getContactKey).join("|");
  const [rcp, setRcp] = useState({ key: rcpKey, list: initialTo });
  const recipients = rcp.key === rcpKey ? rcp.list : initialTo;
  const updateRecipients = (next: readonly MailContact[]) => {
    setRcp({ key: rcpKey, list: next });
    onRecipientsChange?.(next);
  };
  return { recipients, updateRecipients };
}

function useMailBodyEditor(
  lines: readonly (readonly MailSegment[])[],
  onApplyText: (value: string) => void,
) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const startEdit = () => {
    setEditText(serializeMailBody(lines));
    setEditing(true);
  };
  const setBodyText = (value: string) => {
    setEditText(value);
    onApplyText(value);
  };
  return { editing, setEditing, editText, setEditText, startEdit, setBodyText };
}

function useMailDraftFields(p: MailCardViewProps) {
  const draftKey = buildMailDraftKey(p.data);
  const toneMap = useMemo(() => buildToneLookup(p.data.body), [p.data.body]);
  const chipMap = useMemo(() => buildChipLookup(p.data.body), [p.data.body]);
  const [rawDraft, setRawDraft] = useState({
    key: draftKey,
    subject: p.data.subject,
    lines: p.data.body,
    sent: false,
  });
  const [announcement, setAnnouncement] = useState("");
  const files = useMailAttachments(p.onAttach);
  const { recipients, updateRecipients } = useMailRecipients(p.data.to, p.onRecipientsChange);
  const draft =
    rawDraft.key === draftKey
      ? rawDraft
      : { key: draftKey, subject: p.data.subject, lines: p.data.body, sent: false };
  const blank = isDraftBlank(draft.subject, draft.lines);
  const emitChange = (subject: string, lines: readonly (readonly MailSegment[])[]) =>
    p.onChange?.({ subject, body: serializeMailBody(lines), lines, recipients });
  const setSubject = (subject: string) => {
    setRawDraft({ key: draftKey, subject, lines: draft.lines, sent: false });
    emitChange(subject, draft.lines);
  };
  const editor = useMailBodyEditor(draft.lines, (value) => {
    const nextLines = parseMailBodyText(value, toneMap, chipMap);
    setRawDraft({ key: draftKey, subject: draft.subject, lines: nextLines, sent: false });
    emitChange(draft.subject, nextLines);
  });
  return {
    draftKey,
    draft,
    recipients,
    blank,
    announcement,
    setAnnouncement,
    files,
    setRawDraft,
    setSubject,
    updateRecipients,
    emitChange,
    ...editor,
  };
}

function useMailCardActions(
  p: MailCardViewProps,
  f: ReturnType<typeof useMailDraftFields>,
  activeModel: MailModel | undefined,
  onFocusPrompt: () => void,
) {
  const handleSend = () => {
    if (p.writing || f.draft.sent || f.blank) return;
    f.setEditing(false);
    f.setRawDraft({ ...f.draft, key: f.draftKey, sent: true });
    f.setAnnouncement(p.labels.sentAnnouncement);
    const payload: MailComposeDraft = {
      subject: f.draft.subject,
      body: serializeMailBody(f.draft.lines),
      lines: f.draft.lines,
      recipients: f.recipients,
    };
    p.onSend?.(payload, f.files.attachments);
  };
  const handleDiscard = () => {
    f.setEditing(false);
    f.setEditText("");
    f.files.clearFiles();
    f.setRawDraft({ key: f.draftKey, subject: "", lines: [], sent: false });
    f.setAnnouncement(p.labels.discardedAnnouncement);
    p.onDiscard?.();
    f.emitChange("", []);
  };
  const handleDraft = () => {
    f.setEditing(false);
    if (p.onDraft) p.onDraft(activeModel);
    else if (p.onPrompt) onFocusPrompt();
  };
  return { handleSend, handleDiscard, handleDraft };
}
function MailComposeTopSections({
  card,
  f,
  stream,
}: {
  card: MailCardViewProps;
  f: ReturnType<typeof useMailDraftFields>;
  stream: ReturnType<typeof useMailStream>;
}) {
  return (
    <>
      <MailHeader
        from={card.data.from}
        recipients={f.recipients}
        contacts={card.data.contacts ?? []}
        labels={card.labels}
        onRecipientsChange={f.updateRecipients}
      />
      <MailSubjectRow
        subject={f.draft.subject}
        streamedSubject={stream.streamedSubject}
        streaming={card.writing}
        cursorInSubject={stream.cursorInSubject}
        labels={card.labels}
        onSubjectChange={f.setSubject}
      />
      <MailBodyArea
        lines={f.draft.lines}
        streaming={card.writing}
        streamedLines={stream.streamedLines}
        cursorLineIndex={stream.cursorLineIndex}
        editing={f.editing}
        editText={f.editText}
        labels={card.labels}
        onStartEdit={f.startEdit}
        onEditChange={f.setBodyText}
        onEndEdit={() => f.setEditing(false)}
      />
    </>
  );
}

function MailComposeBottomSections({
  card,
  f,
  mp,
  actions,
  promptFocus,
}: {
  card: MailCardViewProps;
  f: ReturnType<typeof useMailDraftFields>;
  mp: ReturnType<typeof useMailModelPicker>;
  actions: ReturnType<typeof useMailCardActions>;
  promptFocus: number;
}) {
  return (
    <>
      <MailAttachmentsRow
        files={f.files.attachments}
        labels={card.labels}
        onRemove={f.files.removeFile}
      />
      {card.onPrompt ? (
        <MailPromptBar
          activeModel={mp.activeModel}
          writing={card.writing}
          labels={card.labels}
          focusSignal={promptFocus}
          onSubmit={(txt) => card.onPrompt?.(txt, mp.activeModel)}
        />
      ) : null}
      <MailFooter
        writing={card.writing}
        isBlank={f.blank}
        sent={f.draft.sent}
        activityText={card.data.activityText}
        models={mp.models}
        activeModel={mp.activeModel}
        labels={card.labels}
        onAttach={f.files.addFiles}
        onDraft={actions.handleDraft}
        onModelSelect={mp.selectModel}
        onDiscard={actions.handleDiscard}
        onSend={actions.handleSend}
      />
    </>
  );
}

function MailComposeCard(p: MailCardViewProps) {
  const f = useMailDraftFields(p);
  const mp = useMailModelPicker(p.data, p.onModelChange);
  const [promptFocus, setPromptFocus] = useState(0);
  const cardRef = useRef<HTMLElement | null>(null);
  const getCard = useCallback(() => cardRef.current, []);
  const stream = useMailStream(
    p.writing,
    p.speed,
    p.reducedMotion,
    f.draft.subject,
    f.draft.lines,
    p.onWritten,
  );
  const actions = useMailCardActions(p, f, mp.activeModel, () => setPromptFocus((n) => n + 1));
  useCardSendShortcut(getCard, actions.handleSend);

  return (
    <section
      ref={cardRef}
      data-slot="mcmp-card"
      data-writing={p.writing ? "true" : "false"}
      data-sent={f.draft.sent ? "true" : "false"}
      aria-label={f.draft.subject || p.labels.subjectLabel}
      className={mcmpCardClass(p.surface)}
    >
      <MailComposeTopSections card={p} f={f} stream={stream} />
      <MailComposeBottomSections
        card={p}
        f={f}
        mp={mp}
        actions={actions}
        promptFocus={promptFocus}
      />
      <output className="sr-only" aria-live="polite">
        {f.announcement}
      </output>
    </section>
  );
}

function buildCardProps<TSource>(
  props: MailComposeProps<TSource>,
  data: MailComposeData,
  surface: MailComposeSurface,
  reducedMotion: boolean,
  labels: MailComposeLabels,
): MailCardViewProps {
  return {
    data,
    surface,
    writing: Boolean(props.writing),
    speed: props.speed ?? MCMP_DEFAULT_SPEED,
    reducedMotion,
    labels,
    onWritten: props.onWritten,
    onModelChange: props.onModelChange,
    onDraft: props.onDraft,
    onPrompt: props.onPrompt,
    onChange: props.onChange,
    onRecipientsChange: props.onRecipientsChange,
    onAttach: props.onAttach,
    onSend: props.onSend,
    onDiscard: props.onDiscard,
  };
}

export function MailCompose<TSource = MailComposeData>(props: MailComposeProps<TSource>) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<MailComposeData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<MailComposeLabels>(
    () => ({ ...DEFAULT_MAIL_COMPOSE_LABELS, ...props.labels }),
    [props.labels],
  );
  const cardProps = resolved
    ? buildCardProps(props, resolved, surface, reducedMotion, labels)
    : null;

  return (
    <div
      data-slot="mail-compose"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={mcmpRootClass(props.className)}
      {...omitMailComposeProps(props as MailComposeProps<unknown>)}
    >
      <style>{MAIL_COMPOSE_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
        className={mcmpStateWrapClass(surface)}
      >
        {cardProps ? <MailComposeCard {...cardProps} /> : null}
      </DataState>
    </div>
  );
}
