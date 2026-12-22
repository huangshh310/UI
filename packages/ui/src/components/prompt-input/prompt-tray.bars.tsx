/**
 * PromptTray 的底部工具栏、语音录制控制栏与思考状态行。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Globe,
  Lightbulb,
  Mic,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import type { RefObject } from "react";
import { ptFormatClock } from "./prompt-tray.model.js";
import type { PromptTrayLabels, PromptTrayMode, PromptTrayModel } from "./prompt-tray.types.js";
import {
  ptIconBtn,
  ptIconBtnActive,
  ptModePill,
  ptModelBtn,
  ptSendBtn,
  ptToolbar,
} from "./prompt-tray.variants.js";

const WAVE_BARS = [4, 7, 10, 6, 12, 8, 5, 11, 14, 7, 9, 13, 6, 8, 11, 5, 9, 12, 7, 6];

function VoiceWaveBars() {
  return (
    <div aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
      {WAVE_BARS.map((height, idx) => (
        <span
          key={idx}
          className="w-[2px] shrink-0 rounded-full bg-muted-foreground/60 motion-safe:animate-pulse"
          style={{ height, animationDelay: `${(idx % 5) * 90}ms` }}
        />
      ))}
    </div>
  );
}

export function PromptTrayVoiceBar({
  seconds,
  labels,
  onDiscard,
  onAttach,
}: {
  seconds: number;
  labels: PromptTrayLabels;
  onDiscard: () => void;
  onAttach: () => void;
}) {
  return (
    <div data-slot="prompt-tray-voice-bar" className={ptToolbar}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-1">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full bg-destructive motion-safe:animate-pulse"
        />
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {ptFormatClock(seconds)}
        </span>
        <VoiceWaveBars />
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={labels.voiceDiscard}
          className={ptIconBtn}
          onClick={onDiscard}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.voiceAttach}
          className={ptSendBtn}
          onClick={onAttach}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface PromptTrayToolbarProps {
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  plusOpen: boolean;
  plusMenuId: string;
  modelOpen: boolean;
  modelMenuId: string;
  voiceEnabled: boolean;
  activeMode: PromptTrayMode | undefined;
  activeModel: PromptTrayModel | undefined;
  web: boolean;
  think: boolean;
  busy: boolean;
  disabled: boolean;
  canSend: boolean;
  charCount: number;
  limit: number | undefined;
  labels: PromptTrayLabels;
  onTogglePlus: () => void;
  onStartVoice: () => void;
  onClearMode: () => void;
  onDisableWeb: () => void;
  onDisableThink: () => void;
  onToggleModel: () => void;
  onSend: () => void;
  onStop: () => void;
}

function ActiveModeChip({
  mode,
  ariaLabel,
  onClear,
}: {
  mode: PromptTrayMode;
  ariaLabel: string;
  onClear: () => void;
}) {
  return (
    <button type="button" aria-label={ariaLabel} className={ptModePill} onClick={onClear}>
      {mode.icon && (
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 items-center justify-center"
          style={mode.color ? { color: mode.color } : undefined}
        >
          {mode.icon}
        </span>
      )}
      <span>{mode.label}</span>
    </button>
  );
}

function ActiveSwitchToggles(props: PromptTrayToolbarProps) {
  return (
    <>
      {props.web && (
        <button
          type="button"
          aria-label={props.labels.webSearchOnAria}
          className={ptIconBtnActive}
          onClick={props.onDisableWeb}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {props.think && (
        <button
          type="button"
          aria-label={props.labels.extendedThinkingOnAria}
          className={ptIconBtnActive}
          onClick={props.onDisableThink}
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
}

function ToolbarLeftActions({ plusBtnRef, ...props }: PromptTrayToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        ref={plusBtnRef}
        type="button"
        aria-label={props.labels.plusButton}
        aria-expanded={props.plusOpen}
        aria-controls={props.plusOpen ? props.plusMenuId : undefined}
        disabled={props.disabled}
        className={props.plusOpen ? ptIconBtnActive : ptIconBtn}
        onClick={props.onTogglePlus}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
      {props.voiceEnabled && (
        <button
          type="button"
          aria-label={props.labels.voiceButton}
          disabled={props.disabled || props.busy}
          className={ptIconBtn}
          onClick={props.onStartVoice}
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {props.activeMode && (
        <ActiveModeChip
          mode={props.activeMode}
          ariaLabel={props.labels.modeActiveAria(props.activeMode.label)}
          onClear={props.onClearMode}
        />
      )}
      <ActiveSwitchToggles plusBtnRef={plusBtnRef} {...props} />
    </div>
  );
}

function ModelTriggerButton({ modelBtnRef, ...props }: PromptTrayToolbarProps) {
  if (!props.activeModel) return null;
  return (
    <button
      ref={modelBtnRef}
      type="button"
      aria-label={props.labels.modelPickerAria(props.activeModel.name)}
      aria-haspopup="menu"
      aria-expanded={props.modelOpen}
      aria-controls={props.modelOpen ? props.modelMenuId : undefined}
      disabled={props.disabled}
      className={cn(ptModelBtn, props.modelOpen && "bg-muted")}
      onClick={props.onToggleModel}
    >
      {props.activeModel.icon && (
        <span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center">
          {props.activeModel.icon}
        </span>
      )}
      <span>{props.activeModel.short ?? props.activeModel.name}</span>
      <ChevronDown
        className={cn(
          "h-3.5 w-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          props.modelOpen && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
  );
}

function SendOrStopButton(props: PromptTrayToolbarProps) {
  if (props.busy) {
    return (
      <button
        type="button"
        aria-label={props.labels.stopButton}
        className={ptSendBtn}
        onClick={props.onStop}
      >
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={props.labels.sendButton}
      disabled={!props.canSend}
      className={ptSendBtn}
      onClick={props.onSend}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function PromptTrayToolbar(props: PromptTrayToolbarProps) {
  const showCounter = props.limit !== undefined && props.charCount >= props.limit * 0.9;
  const overLimit = props.limit !== undefined && props.charCount > props.limit;

  return (
    <div data-slot="prompt-tray-toolbar" className={ptToolbar}>
      <ToolbarLeftActions {...props} />
      <div className="flex items-center gap-1.5">
        {showCounter && props.limit !== undefined && (
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              overLimit ? "font-medium text-destructive" : "text-muted-foreground",
            )}
          >
            {props.charCount} / {props.limit}
          </span>
        )}
        <ModelTriggerButton {...props} />
        <SendOrStopButton {...props} />
      </div>
    </div>
  );
}
