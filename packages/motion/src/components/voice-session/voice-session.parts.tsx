import { Check, Hand, Pause, Play, SlidersHorizontal } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { VoiceSessionStatus, VoiceSettingsSection } from "./voice-session.types.js";
import { voiceStatusBadgeVariants } from "./voice-session.variants.js";

export const STATUS_LABELS: Record<VoiceSessionStatus, string> = {
  connecting: "连接中",
  listening: "聆听中",
  thinking: "思考中",
  speaking: "回复中",
  ended: "已结束",
};

export function AgentPixelGlyph({ color }: { color?: string }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.45, 1, 0.45, 1, 0.35, 1, 0.45, 1, 0.45];
  return (
    <span
      aria-hidden="true"
      className="inline-grid size-7 shrink-0 grid-cols-3 gap-0.5 rounded-md border border-border bg-muted/40 p-1.5"
    >
      {opacities.map((opacity, idx) => (
        <span className="rounded-[1px]" key={idx} style={{ backgroundColor: fill, opacity }} />
      ))}
    </span>
  );
}

function VoiceSettingsPopover({
  id,
  sections,
  onClose,
}: {
  id: string;
  sections: readonly VoiceSettingsSection[];
  onClose: () => void;
}) {
  return (
    <dialog
      aria-label="语音会话设置"
      className="inset-auto end-0 start-auto top-9 z-20 m-0 w-56 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-[var(--ui-shadow-md)]"
      id={id}
      open
    >
      <div className="flex flex-col gap-2">
        {sections.map((section) => (
          <div className="flex flex-col gap-1" key={section.id}>
            <div className="px-2 text-[11px] font-medium text-muted-foreground">
              {section.label}
            </div>
            {section.options.map((opt) => (
              <button
                aria-pressed={Boolean(opt.active)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  opt.active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
                key={opt.id}
                onClick={() => {
                  opt.onSelect?.();
                  onClose();
                }}
                type="button"
              >
                <span>{opt.label}</span>
                {opt.active ? (
                  <Check aria-hidden="true" className="size-3.5 text-trail-strong" />
                ) : null}
              </button>
            ))}
          </div>
        ))}
      </div>
    </dialog>
  );
}

function SettingsTrigger({
  settings,
  settingsId,
  settingsOpen,
  onToggle,
  onClose,
}: {
  settings: readonly VoiceSettingsSection[];
  settingsId: string;
  settingsOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative">
      <button
        aria-controls={settingsId}
        aria-expanded={settingsOpen}
        aria-label="语音会话设置"
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={onToggle}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
      </button>
      {settingsOpen ? (
        <VoiceSettingsPopover id={settingsId} onClose={onClose} sections={settings} />
      ) : null}
    </div>
  );
}

export interface VoiceHeaderProps {
  agentName: string;
  agentColor?: string;
  title?: string;
  subtitle?: string;
  status: VoiceSessionStatus;
  paused: boolean;
  turnCount: number;
  settings?: readonly VoiceSettingsSection[];
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  settingsId: string;
}

export function VoiceSessionHeader(props: VoiceHeaderProps) {
  const badgeTone = props.paused ? "paused" : props.status;
  const badgeText = props.paused ? "已暂停" : STATUS_LABELS[props.status];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <AgentPixelGlyph color={props.agentColor} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">
            {props.title ?? props.agentName}
          </div>
          {props.subtitle ? (
            <div className="truncate text-xs text-muted-foreground">{props.subtitle}</div>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
          第 {Math.max(1, props.turnCount)} 轮
        </span>
        <output className={voiceStatusBadgeVariants({ tone: badgeTone })}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          <span>{badgeText}</span>
        </output>
        {props.settings && props.settings.length > 0 ? (
          <SettingsTrigger
            onClose={props.onCloseSettings}
            onToggle={props.onToggleSettings}
            settings={props.settings}
            settingsId={props.settingsId}
            settingsOpen={props.settingsOpen}
          />
        ) : null}
      </div>
    </div>
  );
}

export function VoiceSessionFooter({
  durationLabel,
  turnCount,
  p50Ms,
  paused,
  canBargeIn,
  onTogglePause,
  onBargeIn,
}: {
  durationLabel?: string;
  turnCount: number;
  p50Ms: number | null;
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause: () => void;
  onBargeIn?: () => void;
}) {
  const btnCls =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-3 tabular-nums text-muted-foreground">
        {durationLabel ? <span>{durationLabel}</span> : null}
        <span>{turnCount} 轮对话</span>
        {p50Ms !== null ? <span>P50 {p50Ms} ms</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <button aria-pressed={paused} className={btnCls} onClick={onTogglePause} type="button">
          {paused ? (
            <Play aria-hidden="true" className="size-3.5" />
          ) : (
            <Pause aria-hidden="true" className="size-3.5" />
          )}
          <span>{paused ? "继续" : "暂停"}</span>
        </button>
        {onBargeIn ? (
          <button
            className={cn(btnCls, "disabled:cursor-not-allowed disabled:opacity-45")}
            disabled={!canBargeIn}
            onClick={onBargeIn}
            type="button"
          >
            <Hand aria-hidden="true" className="size-3.5" />
            <span>插话</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
