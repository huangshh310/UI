import { cn } from "@matt-ui/utils";
import {
  Check,
  Clock,
  Gauge,
  Hand,
  MessageSquare,
  Pause,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import type { ReactNode } from "react";
import type { VoiceView } from "./voice-session.model.js";
import type { VoiceSessionState, VoiceSettingsSection } from "./voice-session.types.js";
import { voiceStatusBadgeVariants } from "./voice-session.variants.js";

export function AgentPixelGlyph({ color, compact = false }: { color?: string; compact?: boolean }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.4, 1, 0.4, 1, 0.35, 1, 0.4, 1, 0.4];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 grid-cols-3 gap-[1.5px]",
        compact ? "size-3" : "size-3.5",
      )}
    >
      {opacities.map((opacity, idx) => (
        <span className="rounded-[1px]" key={idx} style={{ backgroundColor: fill, opacity }} />
      ))}
    </span>
  );
}

function SettingsSectionGroup({
  section,
  onSelect,
  onClose,
}: {
  section: VoiceSettingsSection;
  onSelect: (sectionId: string, optionId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="px-2 text-[11px] font-medium text-muted-foreground">{section.label}</div>
      {section.options.map((opt) => {
        const active = section.value === opt.id;
        return (
          <button
            aria-pressed={active}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between rounded-md border-0 bg-transparent px-2 py-1.5 text-left font-sans text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
            key={opt.id}
            onClick={() => {
              onSelect(section.id, opt.id);
              onClose();
            }}
            type="button"
          >
            <span>{opt.label}</span>
            {active ? <Check aria-hidden="true" className="size-3.5 text-trail-strong" /> : null}
          </button>
        );
      })}
    </div>
  );
}

interface SettingsTriggerProps {
  label: string;
  settings: readonly VoiceSettingsSection[];
  settingsId: string;
  settingsOpen: boolean;
  onSelect: (sectionId: string, optionId: string) => void;
  onToggle: () => void;
  onClose: () => void;
}

function SettingsTrigger(props: SettingsTriggerProps) {
  const { label, settings, settingsId, settingsOpen, onSelect, onToggle, onClose } = props;
  return (
    <div className="relative">
      <button
        aria-controls={settingsId}
        aria-expanded={settingsOpen}
        aria-label={label}
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={onToggle}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
      </button>
      {settingsOpen ? (
        <dialog
          aria-label={label}
          className="inset-auto end-0 start-auto top-8 z-20 m-0 w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-[var(--ui-shadow-md)]"
          id={settingsId}
          open
        >
          <div className="flex flex-col gap-2">
            {settings.map((section) => (
              <SettingsSectionGroup
                key={section.id}
                onClose={onClose}
                onSelect={onSelect}
                section={section}
              />
            ))}
          </div>
        </dialog>
      ) : null}
    </div>
  );
}

function HeaderSessionMeta({
  sessionState,
  paused,
  turnCount,
  view,
}: {
  sessionState?: VoiceSessionState;
  paused: boolean;
  turnCount?: number;
  view: VoiceView;
}) {
  if (!sessionState || turnCount === undefined) return null;
  const badgeTone = paused ? "paused" : sessionState;
  const badgeText = paused ? view.labels.paused : view.labels[sessionState];
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {view.labels.turnIndex(Math.max(1, turnCount))}
      </span>
      <output className={voiceStatusBadgeVariants({ tone: badgeTone })}>
        <span>{badgeText}</span>
      </output>
    </div>
  );
}

export interface VoiceHeaderProps {
  agentName?: string;
  agentColor?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  sessionState?: VoiceSessionState;
  paused: boolean;
  turnCount?: number;
  settings?: readonly VoiceSettingsSection[];
  onSettingChange?: (sectionId: string, optionId: string) => void;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  settingsId: string;
  view: VoiceView;
}

export function VoiceSessionHeader(props: VoiceHeaderProps) {
  const { labels } = props.view;
  const heading = props.title ?? props.agentName ?? labels.empty;
  const showSettings = Boolean(props.settings?.length && props.onSettingChange);

  return (
    <div data-slot="voice-session-header" className="flex flex-col gap-2.5 px-4 pt-3.5 pb-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {props.agentName ? <AgentPixelGlyph color={props.agentColor} /> : null}
          <span className="truncate text-sm font-semibold text-foreground">{heading}</span>
          {props.subtitle ? (
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">
              {props.subtitle}
            </span>
          ) : null}
        </div>
        {showSettings && props.settings && props.onSettingChange ? (
          <SettingsTrigger
            label={labels.settings}
            onClose={props.onCloseSettings}
            onSelect={props.onSettingChange}
            onToggle={props.onToggleSettings}
            settings={props.settings}
            settingsId={props.settingsId}
            settingsOpen={props.settingsOpen}
          />
        ) : null}
      </div>
      <HeaderSessionMeta
        paused={props.paused}
        sessionState={props.sessionState}
        turnCount={props.turnCount}
        view={props.view}
      />
    </div>
  );
}

const METRIC_PILL_CLS =
  "inline-flex items-center gap-1 rounded-md bg-muted/65 px-2 py-1 text-[11px] font-medium tabular-nums text-muted-foreground";

function FooterMetrics(props: {
  durationMs?: number;
  turnCount: number;
  p50Ms: number | null;
  view: VoiceView;
}) {
  const { durationMs, turnCount, p50Ms, view } = props;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {durationMs !== undefined && (
        <span className={METRIC_PILL_CLS}>
          <Clock aria-hidden="true" className="size-3" />
          <span>{view.formatDuration(durationMs)}</span>
        </span>
      )}
      <span className={METRIC_PILL_CLS}>
        <MessageSquare aria-hidden="true" className="size-3" />
        <span>{view.labels.turnCount(turnCount)}</span>
      </span>
      {p50Ms !== null && (
        <span className={METRIC_PILL_CLS}>
          <Gauge aria-hidden="true" className="size-3" />
          <span>{view.labels.p50(view.formatLatency(p50Ms))}</span>
        </span>
      )}
    </div>
  );
}

function FooterActions({
  paused,
  canBargeIn,
  onTogglePause,
  onBargeIn,
  view,
}: {
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause?: () => void;
  onBargeIn?: () => void;
  view: VoiceView;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {onTogglePause ? (
        <button
          aria-pressed={paused}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={onTogglePause}
          type="button"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3" />
          ) : (
            <Pause aria-hidden="true" className="size-3" />
          )}
          <span>{paused ? view.labels.resume : view.labels.pause}</span>
        </button>
      ) : null}
      {onBargeIn ? (
        <button
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
          disabled={!canBargeIn}
          onClick={onBargeIn}
          type="button"
        >
          <Hand aria-hidden="true" className="size-3" />
          <span>{view.labels.bargeIn}</span>
        </button>
      ) : null}
    </div>
  );
}

export function VoiceSessionFooter(props: {
  durationMs?: number;
  turnCount: number;
  p50Ms: number | null;
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause?: () => void;
  onBargeIn?: () => void;
  view: VoiceView;
}) {
  return (
    <div
      data-slot="voice-session-footer"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2.5 text-xs"
    >
      <FooterMetrics
        durationMs={props.durationMs}
        p50Ms={props.p50Ms}
        turnCount={props.turnCount}
        view={props.view}
      />
      <FooterActions
        canBargeIn={props.canBargeIn}
        onBargeIn={props.onBargeIn}
        onTogglePause={props.onTogglePause}
        paused={props.paused}
        view={props.view}
      />
    </div>
  );
}
