/**
 * PromptTray 的领域模型、附件格式与分类工具、粘贴折叠判定与默认中文文案。
 */
import type {
  PromptTrayFile,
  PromptTrayLabels,
  PromptTrayMode,
  PromptTrayModel,
} from "./prompt-tray.types.js";
import type { PtBadgeTone } from "./prompt-tray.variants.js";

export const PT_PASTE_CHAR_LIMIT = 1500;
export const PT_PASTE_LINE_LIMIT = 30;

export const DEFAULT_PROMPT_TRAY_LABELS: PromptTrayLabels = {
  composerLabel: "提示词输入",
  placeholder: "输入问题，或键入 / 打开快捷操作",
  plusButton: "打开模式、文件与选项",
  plusMenuLabel: "添加到消息",
  searchPlaceholder: "搜索模式与选项…",
  noSearchResults: "无匹配选项",
  filesAction: "添加文件",
  filesShortcut: "⌘U",
  webSearchLabel: "联网搜索",
  webSearchOnAria: "联网搜索已开启，点击关闭",
  extendedThinkingLabel: "深度思考",
  extendedThinkingOnAria: "深度思考已开启，点击关闭",
  voiceButton: "录制语音备忘",
  voiceDiscard: "放弃语音",
  voiceAttach: "附加语音备忘",
  voiceNoteName: "语音备忘",
  modelPickerAria: (modelName) => `当前模型：${modelName}`,
  modeActiveAria: (modeLabel) => `${modeLabel}模式，点击清除`,
  sendButton: "发送",
  stopButton: "停止生成",
  removeFileAria: (fileName) => `移除 ${fileName}`,
  pastedTextName: (lines) => `粘贴文本 · ${lines} 行`,
  thinkingText: (modelName) => `${modelName} 正在思考`,
  shelfAriaLabel: "已附加文件托盘",
};

export interface PtExtensionBadge {
  label: string;
  tone: PtBadgeTone;
}

const CODE_EXTS = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "py",
  "rs",
  "go",
  "json",
  "md",
  "css",
  "html",
]);
const SHEET_EXTS = new Set(["csv", "xls", "xlsx", "tsv"]);
const DOC_EXTS = new Set(["doc", "docx", "rtf", "pages"]);
const ZIP_EXTS = new Set(["zip", "tar", "gz", "7z", "rar"]);

export function ptClassifyFileBadge(file: PromptTrayFile): PtExtensionBadge {
  if (file.kind === "paste") return { label: "TXT", tone: "txt" };
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return { label: "PDF", tone: "pdf" };
  if (SHEET_EXTS.has(ext)) return { label: ext.toUpperCase().slice(0, 3), tone: "sheet" };
  if (DOC_EXTS.has(ext)) return { label: "DOC", tone: "doc" };
  if (CODE_EXTS.has(ext)) return { label: ext.toUpperCase().slice(0, 3), tone: "code" };
  if (ZIP_EXTS.has(ext)) return { label: "ZIP", tone: "zip" };
  return { label: (ext || "FILE").toUpperCase().slice(0, 3), tone: "txt" };
}

export function ptFormatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ptFormatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function ptFileTooltip(file: PromptTrayFile): string {
  if (file.kind === "voice") {
    return `${file.name} · ${Math.max(1, Math.round(file.duration ?? 0))}s`;
  }
  const badge = ptClassifyFileBadge(file);
  if (file.size <= 0) return `${file.name} (${badge.label})`;
  return `${file.name} · ${badge.label}, ${ptFormatBytes(file.size)}`;
}

export function ptShouldFoldPaste(text: string): { fold: boolean; lines: number } {
  const lines = text.split(/\r?\n/).length;
  return {
    fold: text.length > PT_PASTE_CHAR_LIMIT || lines > PT_PASTE_LINE_LIMIT,
    lines,
  };
}

export interface PtModelGroup {
  group: string;
  items: readonly PromptTrayModel[];
}

export function ptGroupModels(models: readonly PromptTrayModel[]): readonly PtModelGroup[] {
  const groups: PtModelGroup[] = [];
  const byName = new Map<string, PromptTrayModel[]>();
  for (const item of models) {
    const key = item.group ?? "";
    const existing = byName.get(key);
    if (existing) {
      existing.push(item);
    } else {
      const list = [item];
      byName.set(key, list);
      groups.push({ group: key, items: list });
    }
  }
  return groups;
}

export function ptMatchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return fields.some((field) => field?.toLowerCase().includes(normalized));
}

export function ptFilterModes(
  modes: readonly PromptTrayMode[],
  query: string,
): readonly PromptTrayMode[] {
  return modes.filter((mode) => ptMatchesQuery(query, mode.label, mode.note, mode.id));
}
