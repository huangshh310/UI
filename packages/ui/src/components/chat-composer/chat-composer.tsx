"use client";

import { cn } from "@matt-ui/utils";
import { ComposerFoot } from "./chat-composer.foot.js";
import { defaultModels, defaultApps } from "./chat-composer.marks.js";
import { useComposerState } from "./chat-composer.state.js";
import type { ChatComposerProps } from "./chat-composer.types.js";
import { chatComposerVariants, chatMotion, chatCard } from "./chat-composer.variants.js";
import { ComposerWrite } from "./chat-composer.write.js";

export const defaultFolders: readonly string[] = [
  "Q3 Campaign",
  "Brand assets",
  "Hiring",
  "Research",
];
const defaultDictation = "Draft a short update for the team about this week's progress";

function composerProps({
  className,
  placeholder = "Start by typing...",
  models = defaultModels,
  apps = defaultApps,
  folders = defaultFolders,
  dictation = defaultDictation,
  loadMs = 1300,
  approval = "ask",
  tray = true,
  foot,
  folder,
  connectedApps,
  onAttach,
  onRequestApproval,
  onApprovalChange,
  onLearnMore,
  onModelChange,
  onAppsChange,
  onFolderChange,
  onSend,
  ...rest
}: ChatComposerProps) {
  return {
    className,
    placeholder,
    foot,
    rest,
    options: {
      models,
      apps,
      folders,
      dictation,
      loadMs,
      approval,
      tray,
      folder,
      connectedApps,
      onAttach,
      onRequestApproval,
      onApprovalChange,
      onLearnMore,
      onModelChange,
      onAppsChange,
      onFolderChange,
      onSend,
    },
  };
}
export function ChatComposer(props: ChatComposerProps) {
  const { className, placeholder, foot, rest, options } = composerProps(props);
  const showTray = options.tray && (options.apps.length > 0 || options.folders.length > 0);
  const state = useComposerState(options);
  return (
    <div
      {...rest}
      data-slot="chat-composer"
      data-recording={state.recording || undefined}
      className={cn(
        chatComposerVariants,
        chatCard,
        "bg-[color-mix(in_srgb,var(--ui-card,var(--card))_96%,var(--ui-foreground,var(--foreground)))] dark:bg-background",
        className,
      )}
    >
      <style>{chatMotion}</style>
      <span aria-live="polite" className="sr-only">
        {state.recording ? "正在听写" : state.notice}
      </span>
      <ComposerWrite state={state} placeholder={placeholder} />
      {showTray && <ComposerFoot state={state} />}
      {foot}
    </div>
  );
}
