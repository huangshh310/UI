import { cn } from "@matt-ui/utils";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
  Volume2,
} from "lucide-react";
import type { ReactNode, Ref } from "react";
import type { MessageActionsController } from "./message-actions.state.js";
import type { MessageActionsSurface } from "./message-actions.types.js";
import { messageActionsSurfaceStyles } from "./message-actions.variants.js";

function ActionTip({ text, forceShow }: { text: string; forceShow?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute bottom-full left-1/2 z-(--ui-z-tooltip) mb-1.5 -translate-x-1/2 rounded-md bg-popover px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-popover-foreground shadow-sm ring-1 ring-border transition-opacity duration-(--ui-duration-fast)",
        forceShow
          ? "opacity-100"
          : "opacity-0 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100 [@media(pointer:coarse)]:hidden",
      )}
    >
      {text}
    </span>
  );
}

function ActionIconBtn({
  ref,
  label,
  tip,
  forceTip,
  pressed,
  expanded,
  controls,
  activeClass,
  surface,
  onClick,
  children,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  tip: string;
  forceTip?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  activeClass?: string;
  surface: MessageActionsSurface;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={cn(messageActionsSurfaceStyles[surface].iconBtn, activeClass)}
    >
      {children}
      <ActionTip text={tip} forceShow={forceTip} />
    </button>
  );
}

export function CopyActionButton({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <ActionIconBtn
      label={controller.copied ? controller.labels.copied : controller.labels.copy}
      tip={controller.copied ? controller.labels.copied : controller.labels.copyTip}
      forceTip={controller.copied}
      surface={surface}
      onClick={controller.onCopyClick}
    >
      {controller.copied ? (
        <span data-slot="message-action-copied" className={styles.copiedBadge}>
          <Check aria-hidden="true" className="size-3 stroke-[2.5]" />
        </span>
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
    </ActionIconBtn>
  );
}

function VersionSwitcher({
  controller,
  onStep,
}: {
  controller: MessageActionsController;
  onStep: (delta: number) => void;
}) {
  const { versionIndex, versionCount, labels } = controller;
  const btnCls =
    "m-0 inline-flex h-7 w-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35";

  return (
    <span
      data-slot="message-version-switcher"
      className="inline-flex items-center gap-0.5 px-0.5 text-[12px] text-muted-foreground tabular-nums"
    >
      <button
        type="button"
        aria-label={labels.previousVersion}
        disabled={versionIndex <= 0}
        onClick={() => onStep(-1)}
        className={btnCls}
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <span
        aria-label={labels.versionStatus(versionIndex + 1, versionCount)}
        className="px-0.5 font-medium"
      >
        <span className="text-foreground">{versionIndex + 1}</span>
        <span className="mx-0.5 opacity-60">/</span>
        <span>{versionCount}</span>
      </span>
      <button
        type="button"
        aria-label={labels.nextVersion}
        disabled={versionIndex >= versionCount - 1}
        onClick={() => onStep(1)}
        className={btnCls}
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  );
}

export function RegenerateActionGroup({
  controller,
  surface,
  showButton,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  showButton: boolean;
}) {
  const { labels } = controller;
  return (
    <span className="inline-flex items-center">
      {showButton && (
        <ActionIconBtn
          label={controller.spinning ? labels.regenerating : labels.regenerate}
          tip={labels.regenerate}
          surface={surface}
          onClick={controller.onRegenerateClick}
        >
          <RotateCw
            aria-hidden="true"
            data-slot={controller.spinning ? "message-action-spin" : undefined}
            className="size-3.5"
          />
        </ActionIconBtn>
      )}
      {controller.versionCount >= 2 && (
        <VersionSwitcher controller={controller} onStep={controller.onStepVersion} />
      )}
    </span>
  );
}

function VoteGlyph({
  direction,
  active,
  popping,
}: {
  direction: "up" | "down";
  active: boolean;
  popping: boolean;
}) {
  const Icon = direction === "up" ? ThumbsUp : ThumbsDown;
  return (
    <Icon
      aria-hidden="true"
      data-slot={popping ? "message-action-pop" : undefined}
      className={cn("size-3.5", active && "fill-current")}
    />
  );
}

export function VoteActionButtons({
  controller,
  surface,
  panelId,
  badBtnRef,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  panelId?: string;
  badBtnRef: Ref<HTMLButtonElement>;
}) {
  const { labels } = controller;
  const activeCls = messageActionsSurfaceStyles[surface].iconBtnActive;
  const isUp = controller.vote === "up";
  const isDown = controller.vote === "down";

  return (
    <>
      <ActionIconBtn
        label={labels.like}
        tip={labels.likeTip}
        pressed={isUp}
        activeClass={isUp ? activeCls : undefined}
        surface={surface}
        onClick={() => controller.onVoteClick("up")}
      >
        <VoteGlyph direction="up" active={isUp} popping={controller.popVote === "up"} />
      </ActionIconBtn>
      <ActionIconBtn
        ref={badBtnRef}
        label={labels.dislike}
        tip={labels.dislikeTip}
        pressed={isDown}
        expanded={panelId ? controller.drawerOpen : undefined}
        controls={panelId}
        activeClass={isDown ? activeCls : undefined}
        surface={surface}
        onClick={() => controller.onVoteClick("down")}
      >
        <VoteGlyph direction="down" active={isDown} popping={controller.popVote === "down"} />
      </ActionIconBtn>
    </>
  );
}

const EQ_BARS = [
  { height: 7, delay: "0ms" },
  { height: 12, delay: "160ms" },
  { height: 9, delay: "320ms" },
  { height: 13, delay: "110ms" },
];

export function SpeakActionButton({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <ActionIconBtn
      label={controller.speaking ? controller.labels.stopSpeaking : controller.labels.speak}
      tip={controller.speaking ? controller.labels.stopTip : controller.labels.speakTip}
      pressed={controller.speaking}
      activeClass={controller.speaking ? styles.speakActive : undefined}
      surface={surface}
      onClick={controller.onSpeakClick}
    >
      {controller.speaking ? (
        <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
          {EQ_BARS.map((bar, idx) => (
            <span
              key={idx}
              data-slot="message-eq-bar"
              className="w-[2px] rounded-full bg-current"
              style={{ height: bar.height, animationDelay: bar.delay }}
            />
          ))}
        </span>
      ) : (
        <Volume2 aria-hidden="true" className="size-3.5" />
      )}
    </ActionIconBtn>
  );
}
