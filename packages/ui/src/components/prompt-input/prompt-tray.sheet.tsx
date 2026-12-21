/**
 * PromptTray 的写作纸张主体与浮层菜单容器。
 */
import { cn } from "@matt-ui/utils";
import type { RefObject } from "react";
import { PromptTrayToolbar, PromptTrayVoiceBar } from "./prompt-tray.bars.js";
import type { PromptTrayController } from "./prompt-tray.hooks.js";
import {
  ptBrowserFilesToTrayFiles,
  ptHandleComposerKeyDown,
  ptHandleComposerPaste,
} from "./prompt-tray.interactions.js";
import { PromptTrayShelf, PromptTrayThinkingRow } from "./prompt-tray.shelf.js";
import type {
  PromptTrayLabels,
  PromptTrayMode,
  PromptTrayModel,
  PromptTrayProps,
} from "./prompt-tray.types.js";
import {
  ptSheet,
  ptTextarea,
  ptTrayBase,
  ptTrayDragActive,
  ptTrayEmpty,
  ptTrayWithFiles,
} from "./prompt-tray.variants.js";

export interface PromptTraySheetProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  placeholder: string;
  busy: boolean;
  disabled: boolean;
  canSend: boolean;
  recording: boolean;
  voiceSeconds: number;
  voiceEnabled: boolean;
  plusOpen: boolean;
  modelOpen: boolean;
  plusMenuId: string;
  modelMenuId: string;
  activeMode: PromptTrayMode | undefined;
  activeModel: PromptTrayModel | undefined;
  hasModels: boolean;
  limit: number | undefined;
  closeMenus: () => void;
  setRecording: (v: boolean) => void;
  onTogglePlus: () => void;
  onToggleModel: () => void;
  onTriggerFiles: () => void;
  onAttachVoice: () => void;
  onFocusTextarea: () => void;
}

function PromptTraySheetFooter({ plusBtnRef, modelBtnRef, ...p }: PromptTraySheetProps) {
  if (p.recording) {
    return (
      <PromptTrayVoiceBar
        seconds={p.voiceSeconds}
        labels={p.labels}
        onDiscard={() => {
          p.setRecording(false);
          p.onFocusTextarea();
        }}
        onAttach={p.onAttachVoice}
      />
    );
  }
  return (
    <PromptTrayToolbar
      plusBtnRef={plusBtnRef}
      modelBtnRef={modelBtnRef}
      plusOpen={p.plusOpen}
      plusMenuId={p.plusMenuId}
      modelOpen={p.modelOpen}
      modelMenuId={p.modelMenuId}
      voiceEnabled={p.voiceEnabled}
      activeMode={p.activeMode}
      activeModel={p.activeModel}
      web={p.ctrl.web}
      think={p.ctrl.think}
      busy={p.busy}
      disabled={p.disabled}
      canSend={p.canSend}
      charCount={p.ctrl.value.length}
      limit={p.limit}
      labels={p.labels}
      onTogglePlus={p.onTogglePlus}
      onStartVoice={() => {
        p.closeMenus();
        p.setRecording(true);
      }}
      onClearMode={() => p.ctrl.setModeId(null)}
      onDisableWeb={() => p.ctrl.setWeb(false)}
      onDisableThink={() => p.ctrl.setThink(false)}
      onToggleModel={p.onToggleModel}
      onSend={p.ctrl.sendNow}
      onStop={p.ctrl.stopNow}
    />
  );
}

export function PromptTraySheet({ textareaRef, ...p }: PromptTraySheetProps) {
  return (
    <div data-slot="prompt-tray-sheet" className={ptSheet}>
      <textarea
        ref={textareaRef}
        rows={2}
        value={p.ctrl.value}
        disabled={p.disabled || p.busy}
        placeholder={p.placeholder}
        aria-label={p.labels.composerLabel}
        className={ptTextarea}
        onChange={(e) => p.ctrl.setValue(e.target.value)}
        onKeyDown={(e) =>
          ptHandleComposerKeyDown(e, {
            value: p.ctrl.value,
            hasModels: p.hasModels,
            plusOpen: p.plusOpen,
            modelOpen: p.modelOpen,
            recording: p.recording,
            busy: p.busy,
            closeMenus: p.closeMenus,
            setRecording: p.setRecording,
            toggleModelMenu: p.onToggleModel,
            openPlusMenu: p.onTogglePlus,
            triggerFiles: p.onTriggerFiles,
            attachVoice: p.onAttachVoice,
            send: p.ctrl.sendNow,
            stop: p.ctrl.stopNow,
          })
        }
        onPaste={(e) => ptHandleComposerPaste(e, p.labels, p.ctrl.attachFiles)}
      />
      <PromptTraySheetFooter textareaRef={textareaRef} {...p} />
    </div>
  );
}

export interface PromptTrayFrameProps {
  props: PromptTrayProps;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  plusMenuId: string;
  modelMenuId: string;
  plusOpen: boolean;
  modelOpen: boolean;
  recording: boolean;
  dragOver: boolean;
  voiceSeconds: number;
  thinkingSeconds: number;
  activeModel: PromptTrayModel | undefined;
  activeMode: PromptTrayMode | undefined;
  hasModels: boolean;
  closeMenus: () => void;
  setRecording: (v: boolean) => void;
  onTogglePlus: () => void;
  onToggleModel: () => void;
  onTriggerFiles: () => void;
  onAttachVoice: () => void;
  onFocusTextarea: () => void;
}

function resolveCanSend(props: PromptTrayProps, value: string, fileCount: number): boolean {
  if (props.busy || props.disabled) return false;
  if (props.limit !== undefined && value.length > props.limit) return false;
  return value.trim().length > 0 || fileCount > 0;
}

function toSheetProps(f: PromptTrayFrameProps): PromptTraySheetProps {
  return {
    textareaRef: f.textareaRef,
    plusBtnRef: f.plusBtnRef,
    modelBtnRef: f.modelBtnRef,
    ctrl: f.ctrl,
    labels: f.labels,
    placeholder: f.activeMode?.placeholder ?? f.props.placeholder ?? f.labels.placeholder,
    busy: Boolean(f.props.busy),
    disabled: Boolean(f.props.disabled),
    canSend: resolveCanSend(f.props, f.ctrl.value, f.ctrl.files.length),
    recording: f.recording,
    voiceSeconds: f.voiceSeconds,
    voiceEnabled: f.props.voice !== false,
    plusOpen: f.plusOpen,
    modelOpen: f.modelOpen,
    plusMenuId: f.plusMenuId,
    modelMenuId: f.modelMenuId,
    activeMode: f.activeMode,
    activeModel: f.activeModel,
    hasModels: f.hasModels,
    limit: f.props.limit,
    closeMenus: f.closeMenus,
    setRecording: f.setRecording,
    onTogglePlus: f.onTogglePlus,
    onToggleModel: f.onToggleModel,
    onTriggerFiles: f.onTriggerFiles,
    onAttachVoice: f.onAttachVoice,
    onFocusTextarea: f.onFocusTextarea,
  };
}

export function PromptTrayFrame(f: PromptTrayFrameProps) {
  const frameClass = cn(
    ptTrayBase,
    f.ctrl.files.length > 0 ? ptTrayWithFiles : ptTrayEmpty,
    f.dragOver && ptTrayDragActive,
  );

  return (
    <div className={frameClass}>
      <PromptTrayShelf
        files={f.ctrl.files}
        labels={f.labels}
        onRemove={f.ctrl.removeFile}
        onFocusComposer={f.onFocusTextarea}
      />
      <PromptTraySheet {...toSheetProps(f)} />
      {f.props.busy && (
        <PromptTrayThinkingRow
          modelLabel={f.activeModel?.short ?? f.activeModel?.name ?? "AI"}
          showTimer={f.ctrl.think}
          elapsedSeconds={f.thinkingSeconds}
          labels={f.labels}
        />
      )}
    </div>
  );
}

export function HiddenFileInput({
  inputRef,
  onFiles,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onFiles: (files: ReturnType<typeof ptBrowserFilesToTrayFiles>) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      multiple
      tabIndex={-1}
      aria-hidden="true"
      className="hidden"
      onChange={(e) => {
        if (e.target.files?.length) onFiles(ptBrowserFilesToTrayFiles(e.target.files));
        e.target.value = "";
      }}
    />
  );
}
