"use client";

/**
 * PromptTray：带顶部附件托盘、模式与功能开关 `+` 菜单、分组模型选择器、
 * 语音备忘录制条、超长粘贴折叠与思考耗时状态行的 AI 指令输入工作台。
 */
import { cn } from "@matt-ui/utils";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type RefObject,
} from "react";
import {
  usePromptTrayHandle,
  usePromptTrayState,
  usePtClickOutside,
  usePtThinkingTimer,
  usePtVoiceTimer,
} from "./prompt-tray.hooks.js";
import { ptBrowserFilesToTrayFiles } from "./prompt-tray.interactions.js";
import { DEFAULT_PROMPT_TRAY_LABELS } from "./prompt-tray.model.js";
import { PromptTrayPopovers } from "./prompt-tray.popovers.js";
import { HiddenFileInput, PromptTrayFrame } from "./prompt-tray.sheet.js";
import type { PromptTrayMode, PromptTrayModel, PromptTrayProps } from "./prompt-tray.types.js";
import { ptRoot } from "./prompt-tray.variants.js";

const EMPTY_MODELS: readonly PromptTrayModel[] = [];
const EMPTY_MODES: readonly PromptTrayMode[] = [];

function nativePtDivProps(props: PromptTrayProps) {
  const {
    handleRef: _handleRef,
    models: _models,
    model: _model,
    defaultModel: _defaultModel,
    onModelChange: _onModelChange,
    modes: _modes,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    files: _files,
    defaultFiles: _defaultFiles,
    onFilesChange: _onFilesChange,
    web: _web,
    defaultWeb: _defaultWeb,
    onWebChange: _onWebChange,
    think: _think,
    defaultThink: _defaultThink,
    onThinkChange: _onThinkChange,
    placeholder: _placeholder,
    limit: _limit,
    busy: _busy,
    disabled: _disabled,
    voice: _voice,
    onSend: _onSend,
    onStop: _onStop,
    onAttach: _onAttach,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useAutoResizeTextarea(ref: RefObject<HTMLTextAreaElement | null>, value: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = value.length === 0 ? "52px" : "auto";
    el.style.height = `${Math.min(220, Math.max(52, el.scrollHeight))}px`;
  }, [ref, value]);
}

function usePromptTrayMenus(
  rootRef: RefObject<HTMLDivElement | null>,
  popoverRef: RefObject<HTMLDivElement | null>,
) {
  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const closeMenus = useCallback(() => {
    setPlusOpen(false);
    setModelOpen(false);
  }, []);
  const togglePlus = useCallback(() => {
    setModelOpen(false);
    setPlusOpen((open) => !open);
  }, []);
  const toggleModel = useCallback(() => {
    setPlusOpen(false);
    setModelOpen((open) => !open);
  }, []);
  usePtClickOutside(rootRef, popoverRef, plusOpen || modelOpen, closeMenus);
  return { plusOpen, modelOpen, closeMenus, togglePlus, toggleModel };
}

function usePromptTrayUi(
  props: PromptTrayProps,
  rootRef: RefObject<HTMLDivElement | null>,
  popoverRef: RefObject<HTMLDivElement | null>,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const models = props.models ?? EMPTY_MODELS;
  const modes = props.modes ?? EMPTY_MODES;
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_TRAY_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = usePromptTrayState(props);
  const menus = usePromptTrayMenus(rootRef, popoverRef);
  const [recording, setRecording] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  usePromptTrayHandle(props.handleRef, ctrl, textareaRef);
  useAutoResizeTextarea(textareaRef, ctrl.value);
  const voiceSeconds = usePtVoiceTimer(recording);
  const thinkingSeconds = usePtThinkingTimer(Boolean(props.busy) && ctrl.think);
  const focusTextarea = useCallback(() => textareaRef.current?.focus(), [textareaRef]);
  const attachVoice = useCallback(() => {
    ctrl.attachFiles([buildVoiceFile(labels.voiceNoteName, voiceSeconds)]);
    setRecording(false);
    focusTextarea();
  }, [ctrl, focusTextarea, labels.voiceNoteName, voiceSeconds]);

  return {
    models,
    modes,
    labels,
    ctrl,
    ...menus,
    recording,
    setRecording,
    dragOver,
    setDragOver,
    voiceSeconds,
    thinkingSeconds,
    focusTextarea,
    attachVoice,
  };
}

function createDropHandlers(
  disabled: boolean,
  setDragOver: (v: boolean) => void,
  attachFiles: (files: ReturnType<typeof ptBrowserFilesToTrayFiles>) => void,
) {
  return {
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!disabled) setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      if (!disabled && e.dataTransfer.files.length > 0) {
        attachFiles(ptBrowserFilesToTrayFiles(e.dataTransfer.files));
      }
    },
  };
}

function buildVoiceFile(name: string, seconds: number) {
  return {
    id: `voice-${Date.now()}`,
    name,
    size: 0,
    kind: "voice" as const,
    duration: Math.max(1, seconds),
  };
}

interface TrayBodyProps {
  ui: ReturnType<typeof usePromptTrayUi>;
  props: PromptTrayProps;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
}

function PromptTrayBody({
  ui,
  props,
  textareaRef,
  fileInputRef,
  plusBtnRef,
  modelBtnRef,
  popoverRef,
}: TrayBodyProps) {
  const plusMenuId = useId();
  const modelMenuId = useId();
  const activeModel = ui.models.find((m) => m.id === ui.ctrl.modelId) ?? ui.models[0];
  const activeMode = ui.modes.find((m) => m.id === ui.ctrl.modeId);
  const triggerFiles = () => fileInputRef.current?.click();

  return (
    <>
      <HiddenFileInput inputRef={fileInputRef} onFiles={ui.ctrl.attachFiles} />
      <PromptTrayFrame
        {...ui}
        props={props}
        textareaRef={textareaRef}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        plusMenuId={plusMenuId}
        modelMenuId={modelMenuId}
        activeModel={activeModel}
        activeMode={activeMode}
        hasModels={ui.models.length > 0}
        onTogglePlus={ui.togglePlus}
        onToggleModel={ui.toggleModel}
        onTriggerFiles={triggerFiles}
        onAttachVoice={ui.attachVoice}
        onFocusTextarea={ui.focusTextarea}
      />
      <PromptTrayPopovers
        {...ui}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        popoverRef={popoverRef}
        plusMenuId={plusMenuId}
        modelMenuId={modelMenuId}
        activeModelId={activeModel?.id ?? ""}
        onCloseMenus={ui.closeMenus}
        onTriggerFiles={triggerFiles}
        onFocusTextarea={ui.focusTextarea}
      />
    </>
  );
}

export function PromptTray(props: PromptTrayProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const plusBtnRef = useRef<HTMLButtonElement | null>(null);
  const modelBtnRef = useRef<HTMLButtonElement | null>(null);
  const ui = usePromptTrayUi(props, rootRef, popoverRef, textareaRef);
  const dropHandlers = createDropHandlers(
    Boolean(props.disabled),
    ui.setDragOver,
    ui.ctrl.attachFiles,
  );

  return (
    <div
      ref={rootRef}
      data-slot="prompt-tray"
      data-files={ui.ctrl.files.length > 0 ? "true" : undefined}
      data-busy={props.busy ? "true" : undefined}
      className={cn(ptRoot, props.className)}
      {...dropHandlers}
      {...nativePtDivProps(props)}
    >
      <PromptTrayBody
        ui={ui}
        props={props}
        textareaRef={textareaRef}
        fileInputRef={fileInputRef}
        plusBtnRef={plusBtnRef}
        modelBtnRef={modelBtnRef}
        popoverRef={popoverRef}
      />
    </div>
  );
}
