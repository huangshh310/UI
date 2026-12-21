/**
 * PromptTray 的键盘快捷键、粘贴折叠与文件转换交互工具。
 */
import type { ClipboardEvent, KeyboardEvent } from "react";
import { ptShouldFoldPaste } from "./prompt-tray.model.js";
import type { PromptTrayFile, PromptTrayLabels } from "./prompt-tray.types.js";

export function ptBrowserFilesToTrayFiles(list: FileList | readonly File[]): PromptTrayFile[] {
  const result: PromptTrayFile[] = [];
  for (const file of Array.from(list)) {
    result.push({
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      kind: file.type.startsWith("image/") ? "image" : "file",
      file,
    });
  }
  return result;
}

export interface PtKeyHandlerContext {
  value: string;
  hasModels: boolean;
  plusOpen: boolean;
  modelOpen: boolean;
  recording: boolean;
  busy: boolean;
  closeMenus: () => void;
  setRecording: (value: boolean) => void;
  toggleModelMenu: () => void;
  openPlusMenu: () => void;
  triggerFiles: () => void;
  attachVoice: () => void;
  send: () => void;
  stop: () => void;
}

function handleEscapeKey(ctx: PtKeyHandlerContext) {
  if (ctx.plusOpen || ctx.modelOpen) ctx.closeMenus();
  else if (ctx.recording) ctx.setRecording(false);
  else if (ctx.busy) ctx.stop();
}

function handleShortcutKey(event: KeyboardEvent<HTMLTextAreaElement>, ctx: PtKeyHandlerContext) {
  if (event.key === "/" && ctx.hasModels) {
    event.preventDefault();
    ctx.toggleModelMenu();
    return true;
  }
  if (event.key.toLowerCase() === "u") {
    event.preventDefault();
    ctx.triggerFiles();
    return true;
  }
  return false;
}

function handleSubmitOrSlash(event: KeyboardEvent<HTMLTextAreaElement>, ctx: PtKeyHandlerContext) {
  if (event.key === "/" && ctx.value.length === 0 && !ctx.plusOpen) {
    event.preventDefault();
    ctx.openPlusMenu();
    return;
  }
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
  event.preventDefault();
  if (ctx.recording) ctx.attachVoice();
  else ctx.send();
}

export function ptHandleComposerKeyDown(
  event: KeyboardEvent<HTMLTextAreaElement>,
  ctx: PtKeyHandlerContext,
) {
  if (event.key === "Escape") {
    handleEscapeKey(ctx);
    return;
  }
  if ((event.metaKey || event.ctrlKey) && handleShortcutKey(event, ctx)) return;
  handleSubmitOrSlash(event, ctx);
}

export function ptHandleComposerPaste(
  event: ClipboardEvent<HTMLTextAreaElement>,
  labels: PromptTrayLabels,
  attachFiles: (files: readonly PromptTrayFile[]) => void,
) {
  const pastedFiles = event.clipboardData.files;
  if (pastedFiles.length > 0) {
    event.preventDefault();
    attachFiles(ptBrowserFilesToTrayFiles(pastedFiles));
    return;
  }
  const plain = event.clipboardData.getData("text/plain");
  const check = ptShouldFoldPaste(plain);
  if (!check.fold) return;
  event.preventDefault();
  attachFiles([
    {
      id: `paste-${Date.now()}`,
      name: labels.pastedTextName(check.lines),
      size: plain.length,
      kind: "paste",
      text: plain,
    },
  ]);
}
