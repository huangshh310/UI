import { useEffect, useMemo, useRef, useState } from "react";
import {
  useChoices,
  useControllable,
  usePermissions,
  type ComposerOptions,
} from "./chat-composer.choices.js";

type ComposerMenuKind = "model" | "approval" | "apps" | "folder" | "add" | null;
const NO_WORDS: readonly string[] = [];
function useDraft(options: ComposerOptions) {
  const { dictation } = options;
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useControllable(
    options.value,
    options.defaultValue ?? "",
    options.onValueChange,
  );
  const [voice, setVoice] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const words = useMemo(
    () => dictation?.match(/[\p{Script=Han}]|[^\p{Script=Han}\s]+\s*|\s+/gu) ?? NO_WORDS,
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
function useEscapeCancel(
  anchor: React.RefObject<HTMLDivElement | null>,
  draft: ReturnType<typeof useDraft>,
  menu: ComposerMenuKind,
) {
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
  }, [anchor, draft, menu]);
}
export function useComposerState(options: ComposerOptions) {
  const anchor = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<ComposerMenuKind>(null);
  const draft = useDraft(options);
  useEscapeCancel(anchor, draft, menu);
  const settings = useChoices(options);
  const permissions = usePermissions(options);
  const text = draft.message.trim();
  const locked = Boolean(options.disabled || options.readOnly);
  const canSend = !!text && !draft.recording && !locked;
  function send() {
    if (!canSend) return;
    options.onSend?.(text, {
      model: settings.model?.id ?? null,
      folder: settings.folder,
      apps: settings.connected,
      approval: permissions.approval,
      plan: permissions.plan,
      source: draft.voice ? "voice" : "typed",
    });
    draft.edit("");
    settings.say(options.labels.sent);
    draft.field.current?.focus();
  }
  return {
    options,
    labels: options.labels,
    anchor,
    menu,
    setMenu,
    ...draft,
    ...settings,
    ...permissions,
    send,
    canSend,
  };
}
export type ComposerState = ReturnType<typeof useComposerState>;
