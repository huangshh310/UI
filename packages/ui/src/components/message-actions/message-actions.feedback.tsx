import { Check, X } from "lucide-react";
import { type RefObject, useEffect } from "react";
import type { MessageActionsController } from "./message-actions.state.js";
import type { MessageActionsLabels, MessageActionsSurface } from "./message-actions.types.js";
import { messageActionsSurfaceStyles } from "./message-actions.variants.js";

function FeedbackSubmitControl({
  thanksVisible,
  canSend,
  surface,
  labels,
  onSubmit,
}: {
  labels: MessageActionsLabels;
  thanksVisible: boolean;
  canSend: boolean;
  surface: MessageActionsSurface;
  onSubmit: () => void;
}) {
  if (thanksVisible) {
    return (
      <span
        data-slot="message-feedback-thanks"
        className="inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-full bg-kept/16 px-3 text-[12px] font-medium text-success ring-1 ring-kept/30 ring-inset @max-[320px]:w-full"
      >
        <Check aria-hidden="true" className="size-3.5 stroke-[2.5]" />
        <span>{labels.thanks}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={!canSend}
      onClick={onSubmit}
      className={messageActionsSurfaceStyles[surface].sendBtn}
    >
      {labels.send}
    </button>
  );
}

function FeedbackReasonChips({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {controller.reasons.map((reason) => {
        const selected = controller.selectedReasonId === reason.id;
        return (
          <button
            key={reason.id}
            type="button"
            aria-pressed={selected}
            onClick={() => controller.onSelectReason(reason.id)}
            className={selected ? styles.chipSelected : styles.chipIdle}
          >
            {reason.label}
          </button>
        );
      })}
    </div>
  );
}

function FeedbackCustomInput({
  value,
  canSend,
  labels,
  onChange,
  onSubmit,
}: {
  labels: MessageActionsLabels;
  value: string;
  canSend: boolean;
  onChange: (next: string) => void;
  onSubmit: () => void;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && canSend) {
          e.preventDefault();
          onSubmit();
        }
      }}
      aria-label={labels.customReason}
      placeholder={labels.customReasonPlaceholder}
      className="h-8.5 w-full rounded-lg border border-solid border-border bg-background px-2.5 font-sans text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    />
  );
}

function FeedbackDrawerInner({
  controller,
  surface,
  onCloseAndReturnFocus,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  onCloseAndReturnFocus: () => void;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  const { labels } = controller;
  const activeReason = controller.reasons.find((r) => r.id === controller.selectedReasonId);
  const needsInput = Boolean(activeReason?.requiresInput);
  const canSend = Boolean(activeReason) && (!needsInput || controller.customText.trim().length > 0);

  return (
    <div className={styles.drawerCard}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">{labels.feedbackTitle}</span>
        <button
          type="button"
          aria-label={labels.closeFeedback}
          onClick={onCloseAndReturnFocus}
          className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <FeedbackReasonChips controller={controller} surface={surface} />
        <FeedbackSubmitControl
          thanksVisible={controller.thanksVisible}
          canSend={canSend}
          surface={surface}
          labels={labels}
          onSubmit={controller.onSubmitFeedback}
        />
      </div>

      {needsInput && (
        <FeedbackCustomInput
          value={controller.customText}
          canSend={canSend}
          labels={labels}
          onChange={controller.onCustomTextChange}
          onSubmit={controller.onSubmitFeedback}
        />
      )}
    </div>
  );
}

export function MessageFeedbackDrawer({
  panelId,
  controller,
  surface,
  badBtnRef,
}: {
  panelId: string;
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  badBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  const closeAndReturn = () => {
    controller.onCloseDrawer();
    badBtnRef.current?.focus();
  };

  useEffect(() => {
    if (!controller.drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      controller.onCloseDrawer();
      badBtnRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [badBtnRef, controller]);

  return (
    <div
      id={panelId}
      data-slot="message-feedback-drawer"
      data-open={controller.drawerOpen ? "true" : undefined}
      className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: controller.drawerOpen ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden" inert={!controller.drawerOpen}>
        <FeedbackDrawerInner
          controller={controller}
          surface={surface}
          onCloseAndReturnFocus={closeAndReturn}
        />
      </div>
    </div>
  );
}
