"use client";

import { cn } from "@matt-ui/utils";
import { type RefObject, useId, useRef } from "react";
import {
  CopyActionButton,
  RegenerateActionGroup,
  SpeakActionButton,
  VoteActionButtons,
} from "./message-actions.buttons.js";
import { MessageFeedbackDrawer } from "./message-actions.feedback.js";
import { useMessageActionsController } from "./message-actions.state.js";
import type {
  MessageActionItemKey,
  MessageActionsProps,
  MessageVersionTextProps,
} from "./message-actions.types.js";
import { messageActionsMotion, messageActionsSurfaceStyles } from "./message-actions.variants.js";

const DEFAULT_ACTIONS: readonly MessageActionItemKey[] = [
  "copy",
  "regenerate",
  "feedback",
  "speak",
];

function isDeclarativeMode(props: MessageActionsProps): boolean {
  return (
    props.text !== undefined ||
    props.versions !== undefined ||
    props.actions !== undefined ||
    props.onCopy !== undefined ||
    props.onRegenerate !== undefined ||
    props.onFeedback !== undefined ||
    props.onVoteChange !== undefined ||
    props.onSpeak !== undefined
  );
}

function extractDivProps(props: MessageActionsProps) {
  const {
    text: _t,
    actions: _a,
    surface: _s,
    quiet: _q,
    revealOnHover: _r,
    versions: _vs,
    version: _v,
    defaultVersion: _dv,
    onVersionChange: _ovc,
    onCopy: _oc,
    onRegenerate: _or,
    regenerating: _rg,
    vote: _vt,
    defaultVote: _dvt,
    onVoteChange: _ovtc,
    onFeedback: _of,
    reasons: _rs,
    onSpeak: _os,
    speaking: _sp,
    defaultSpeaking: _dsp,
    labels: _lbs,
    extraActions: _ea,
    className: _cn,
    children: _ch,
    ...rest
  } = props;
  return rest;
}

function ActionSlotItem({
  actionKey,
  controller,
  surface,
  panelId,
  badBtnRef,
  canRegenerate,
  hasDrawer,
}: {
  canRegenerate: boolean;
  hasDrawer: boolean;
  actionKey: MessageActionItemKey;
  controller: ReturnType<typeof useMessageActionsController>;
  surface: "clean" | "classic";
  panelId: string;
  badBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  if (actionKey === "copy") {
    return <CopyActionButton controller={controller} surface={surface} />;
  }
  if (actionKey === "regenerate") {
    return (
      <RegenerateActionGroup controller={controller} surface={surface} showButton={canRegenerate} />
    );
  }
  if (actionKey === "feedback") {
    return (
      <VoteActionButtons
        controller={controller}
        surface={surface}
        panelId={hasDrawer ? panelId : undefined}
        badBtnRef={badBtnRef}
      />
    );
  }
  return <SpeakActionButton controller={controller} surface={surface} />;
}

/** 业务动作只在提供对应回调时渲染入口；复制由组件写入剪贴板，始终可用 */
function isActionAvailable(key: MessageActionItemKey, props: MessageActionsProps): boolean {
  if (key === "regenerate") return props.onRegenerate !== undefined || hasVersions(props);
  if (key === "feedback") return props.onFeedback !== undefined || props.onVoteChange !== undefined;
  if (key === "speak") return props.onSpeak !== undefined;
  return true;
}

function hasVersions(props: MessageActionsProps): boolean {
  const { versions } = props;
  if (typeof versions === "number") return versions >= 2;
  return (versions?.length ?? 0) >= 2;
}

function DeclarativeMessageActions(props: MessageActionsProps) {
  const surface = props.surface ?? "clean";
  const actions = (props.actions ?? DEFAULT_ACTIONS).filter((key) => isActionAvailable(key, props));
  const quiet = props.quiet ?? props.revealOnHover ?? true;
  const panelId = useId();
  const badBtnRef = useRef<HTMLButtonElement | null>(null);
  const controller = useMessageActionsController(props);
  const styles = messageActionsSurfaceStyles[surface];

  return (
    <div
      data-slot="message-actions"
      data-surface={surface}
      data-quiet={quiet ? "true" : undefined}
      data-engaged={controller.engaged ? "true" : undefined}
      className={cn(styles.root, props.className)}
      {...extractDivProps(props)}
    >
      <style>{messageActionsMotion}</style>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 工具栏按钮分组采用 WAI-ARIA group；fieldset 会引入表单语义 */}
      <div role="group" aria-label={controller.labels.group} className={styles.bar}>
        {actions.map((key) => (
          <ActionSlotItem
            key={key}
            actionKey={key}
            controller={controller}
            surface={surface}
            panelId={panelId}
            badBtnRef={badBtnRef}
            canRegenerate={props.onRegenerate !== undefined}
            hasDrawer={props.onFeedback !== undefined}
          />
        ))}
        {props.extraActions}
      </div>
      {actions.includes("feedback") && props.onFeedback && (
        <MessageFeedbackDrawer
          panelId={panelId}
          controller={controller}
          surface={surface}
          badBtnRef={badBtnRef}
        />
      )}
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </div>
  );
}

export function MessageActions(props: MessageActionsProps) {
  if (isDeclarativeMode(props)) {
    return <DeclarativeMessageActions {...props} />;
  }
  const { revealOnHover = false, className, children } = props;
  return (
    <div
      data-slot="message-actions"
      className={cn(
        "flex flex-wrap items-center gap-1 group-data-[from=user]/message:justify-end group-data-[variant=flat]/message:justify-start",
        revealOnHover &&
          "opacity-100 transition-opacity duration-(--ui-duration-fast) sm:opacity-0 sm:group-focus-within/message:opacity-100 sm:group-hover/message:opacity-100",
        className,
      )}
      {...extractDivProps(props)}
    >
      {children}
    </div>
  );
}

export function MessageVersionText({
  text,
  versionKey,
  className,
  ...props
}: MessageVersionTextProps) {
  return (
    <div
      key={versionKey}
      data-slot="message-version-text"
      className={cn("font-sans text-[14px] leading-6 text-foreground", className)}
      {...props}
    >
      {text}
    </div>
  );
}
