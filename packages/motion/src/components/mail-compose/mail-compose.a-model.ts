import type { ComponentProps } from "react";
import type {
  MailComposeData,
  MailComposeLabels,
  MailComposeProps,
  MailContact,
  MailLinkChipSegment,
  MailModel,
  MailSegment,
  MailVariableSegment,
  MailVariableTone,
} from "./mail-compose.types.js";

const MAX_BODY_INPUT_LEN = 20_000;
const MAX_VAR_NAME_LEN = 80;
const MAX_URL_LEN = 2048;
export const MCMP_MAX_VISIBLE_RECIPIENTS = 3;
export const MCMP_DEFAULT_SPEED = 26;

const FALLBACK_TONES: readonly MailVariableTone[] = [
  "purple",
  "pink",
  "blue",
  "teal",
  "green",
  "amber",
];

export const DEFAULT_MAIL_MODELS: readonly MailModel[] = [
  { id: "flagship", label: "旗舰写作模型" },
  { id: "balanced", label: "均衡写作模型" },
  { id: "fast", label: "轻量极速模型" },
];

export const DEFAULT_MAIL_COMPOSE_LABELS: MailComposeLabels = {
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
export function safeMailUrl(raw?: string): string | null {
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

export const isVariableSegment = (seg: MailSegment): seg is MailVariableSegment =>
  typeof seg === "object" && seg !== null && "variable" in seg;

export const isLinkChipSegment = (seg: MailSegment): seg is MailLinkChipSegment =>
  typeof seg === "object" && seg !== null && "chip" in seg;

export function hashMailSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getContactKey(contact: MailContact): string {
  const email = contact.email.trim().toLowerCase();
  return email || contact.id || contact.name;
}

export function getContactInitials(contact: MailContact): string {
  if (contact.initials) return contact.initials;
  const trimmed = contact.name.trim();
  if (!trimmed) return "?";
  if (/[\u4e00-\u9fff]/.test(trimmed)) return trimmed.slice(-2);
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
}

export function buildToneLookup(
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

export function buildChipLookup(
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

export function serializeMailBody(lines: readonly (readonly MailSegment[])[]): string {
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

export function parseMailBodyText(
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

export function isDraftBlank(subject: string, lines: readonly (readonly MailSegment[])[]): boolean {
  return subject.trim().length === 0 && serializeMailBody(lines).trim().length === 0;
}

export function buildMailDraftKey(data: MailComposeData): string {
  return `${getContactKey(data.from)}\u0000${data.subject}\u0000${serializeMailBody(data.body)}`;
}

const OMIT_MAIL_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,writing,speed,onWritten,onModelChange,onDraft,onPrompt,onChange,onRecipientsChange,onAttach,onSend,onDiscard,labels,className".split(
    ",",
  ),
);

export function omitMailComposeProps(
  props: MailComposeProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onChange"> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_MAIL_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onChange">;
}
