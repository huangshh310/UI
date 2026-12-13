import { useEffect, useMemo, useRef, useState } from "react";
import type { ChatApprovalMode, ChatAttachment, ChatComposerProps } from "./chat-composer.types.js";

type ComposerMenuKind = "model" | "approval" | "apps" | "folder" | "add" | null;
type ComposerOptions = ChatComposerProps &
  Required<
    Pick<
      ChatComposerProps,
      "models" | "apps" | "folders" | "dictation" | "loadMs" | "tray" | "approval"
    >
  >;
function useDraft(dictation: string) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [voice, setVoice] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const words = useMemo(
    () => dictation.match(/[\p{Script=Han}]|[^\p{Script=Han}\s]+\s*|\s+/gu) ?? [],
    [dictation],
  );
  const recording = progress !== null;
  useEffect(() => {
    if (progress === null || progress >= words.length) return;
    const timer = window.setTimeout(() => setProgress(progress + 1), 260);
    return () => window.clearTimeout(timer);
  }, [progress, words.length]);
  const tokens = recording ? words.slice(0, progress) : [];
  const heard = tokens.join("");
  function finish(apply: boolean) {
    if (apply && heard) {
      setMessage(message ? `${message} ${heard}` : heard);
      setVoice(true);
    }
    setProgress(null);
    field.current?.focus();
  }
  function edit(value: string) {
    setMessage(value);
    if (!value) setVoice(false);
  }
  function record() {
    setProgress(1);
    field.current?.focus();
  }
  return { message, edit, voice, field, recording, heard, tokens, record, finish };
}
function usePermissions(options: ComposerOptions) {
  const [approval, setApproval] = useState<ChatApprovalMode>(options.approval);
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setBusy(false), options.loadMs);
    return () => window.clearTimeout(timer);
  }, [busy, options.loadMs]);
  function request() {
    if (!options.onRequestApproval || busy) return;
    setBusy(true);
    options.onRequestApproval();
  }
  function approve(next: ChatApprovalMode) {
    setApproval(next);
    options.onApprovalChange?.(next);
  }
  function attach(item: ChatAttachment) {
    if (item === "plan") setPlan((previous) => !previous);
    options.onAttach?.(item);
  }
  return { approval, approve, plan, attach, busy, request };
}
function useChoices(options: ComposerOptions) {
  const [modelId, setModelId] = useState(options.models[0]?.id);
  const model = options.models.find((m) => m.id === modelId) ?? options.models[0];
  const [folder, setFolder] = useState(options.folder ?? null);
  const [ids, setIds] = useState<readonly string[]>(options.connectedApps ?? ["gmail"]);
  const connected = ids.filter((id) => options.apps.some((app) => app.id === id));
  const [notice, say] = useState("");
  function pickModel(next: ComposerOptions["models"][number]) {
    setModelId(next.id);
    options.onModelChange?.(next);
    say(`已选择 ${next.name}`);
  }
  function pickFolder(name: string) {
    const next = folder === name ? null : name;
    setFolder(next);
    options.onFolderChange?.(next);
    say(next ? `已选择 ${next}` : "已离开文件夹");
  }
  function toggleApp(app: ComposerOptions["apps"][number]) {
    const removing = connected.includes(app.id);
    const next = removing ? connected.filter((id) => id !== app.id) : [...connected, app.id];
    setIds(next);
    options.onAppsChange?.(next);
    say(`${removing ? "已断开" : "已连接"} ${app.name}`);
  }
  return { model, folder, connected, pickModel, pickFolder, toggleApp, notice, say };
}
export function useComposerState(options: ComposerOptions) {
  const anchor = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<ComposerMenuKind>(null);
  const draft = useDraft(options.dictation);
  useEffect(() => {
    if (!draft.recording || menu) return;
    const element = anchor.current!;
    function cancel(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      draft.finish(false);
    }
    element.addEventListener("keydown", cancel);
    return () => element.removeEventListener("keydown", cancel);
  }, [draft, menu]);
  const settings = useChoices(options);
  const permissions = usePermissions(options);
  const text = draft.message.trim();
  function send() {
    if (!text || draft.recording) return;
    options.onSend?.(text, {
      model: settings.model?.id ?? "",
      folder: settings.folder,
      apps: settings.connected,
      approval: permissions.approval,
      plan: permissions.plan,
      source: draft.voice ? "voice" : "typed",
    });
    draft.edit("");
    settings.say("已发送消息");
    draft.field.current?.focus();
  }
  return {
    options,
    anchor,
    menu,
    setMenu,
    ...draft,
    ...settings,
    ...permissions,
    send,
    canSend: !!text && !draft.recording,
  };
}
export type ComposerState = ReturnType<typeof useComposerState>;
