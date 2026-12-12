"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowUp, Check, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import type {
  AgentCursorsProps,
  CursorAgent,
  DocComment,
  DocSuggestion,
} from "./agent-cursors.types.js";

const annotationAction =
  "m-0 box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-full border-0 py-0 font-sans text-xs font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const annotationPrimary = `${annotationAction} bg-foreground text-background hover:bg-foreground/90`;
const annotationIcon = `${annotationPrimary} w-7 px-0`;

function useAnnotation(initiallyOpen: boolean) {
  const [mode, setMode] = useState<"closed" | "preview" | "pinned">(
    initiallyOpen ? "pinned" : "closed",
  );
  const triggerRef = useRef<HTMLElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const keepOpen = () =>
    mode === "pinned" ||
    triggerRef.current?.matches(":focus-visible") ||
    popupRef.current?.matches(":focus-within");
  const restoreFocus = (reason: string) => {
    if (
      (reason === "escape-key" || reason === "close-press") &&
      popupRef.current?.matches(":focus-within")
    )
      triggerRef.current?.focus({ preventScroll: true });
  };
  const onOpenChange: NonNullable<React.ComponentProps<typeof Popover.Root>["onOpenChange"]> = (
    next,
    details,
  ) => {
    if (details.reason === "trigger-hover") {
      if (keepOpen()) {
        details.cancel();
        return;
      }
      setMode(next ? "preview" : "closed");
      return;
    }
    // 指针按下时可能先触发 focus，随后的首次点击仍应展开。
    if (!next && details.reason === "trigger-press" && mode === "preview") {
      details.cancel();
      setMode("pinned");
      return;
    }
    if (!next) restoreFocus(details.reason);
    setMode(next ? "pinned" : "closed");
  };
  return { mode, setMode, triggerRef, popupRef, onOpenChange };
}

function AnnotationPopup({
  label,
  pinId,
  initiallyOpen = false,
  trigger,
  children,
}: {
  label: string;
  pinId?: string;
  initiallyOpen?: boolean;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const { mode, setMode, triggerRef, popupRef, onOpenChange } = useAnnotation(initiallyOpen);
  const isPin = pinId !== undefined;

  return (
    <Popover.Root open={mode !== "closed"} onOpenChange={onOpenChange}>
      <Popover.Trigger
        ref={(el: HTMLElement | null) => {
          triggerRef.current = el;
        }}
        data-comment-pin={pinId}
        aria-label={label}
        nativeButton={isPin}
        render={isPin ? <button type="button" aria-label={label} /> : <span />}
        openOnHover
        delay={100}
        closeDelay={140}
        onFocus={() => {
          if (mode === "closed") setMode("preview");
        }}
        className={
          isPin
            ? "pointer-events-auto m-0 box-border grid size-[28px] cursor-pointer appearance-none place-items-center overflow-hidden rounded-full border-0 bg-foreground p-0 font-sans text-xs font-semibold text-background shadow-sm ring-2 ring-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
            : "inline cursor-pointer text-foreground outline-none select-text hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
        }
      >
        {trigger}
      </Popover.Trigger>
      <AnnotationSurface popupRef={popupRef}>{children}</AnnotationSurface>
    </Popover.Root>
  );
}

function AnnotationSurface({
  popupRef,
  children,
}: {
  popupRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <Popover.Portal>
      <Popover.Positioner
        positionMethod="fixed"
        align="start"
        sideOffset={6}
        collisionPadding={8}
        collisionAvoidance={{ side: "flip", align: "shift" }}
        className="z-(--ui-z-popover) outline-none"
      >
        <Popover.Popup
          ref={popupRef}
          initialFocus={false}
          finalFocus={false}
          tabIndex={0}
          className="box-border flex max-h-(--available-height) w-72 max-w-(--available-width) flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-xl border border-solid border-border bg-popover p-3 font-sans text-sm leading-5 wrap-anywhere text-popover-foreground shadow-lg outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
function AnnotationFace({ agent, name }: { agent: CursorAgent | undefined; name: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground font-sans text-xs font-semibold text-background [&_img]:size-full [&_img]:object-cover [&_svg]:size-4"
    >
      {agent?.avatar ?? name[Symbol.iterator]().next().value}
    </span>
  );
}

function SuggestionActions({
  onAccept,
  onReject,
  suggestion,
}: {
  suggestion: DocSuggestion;
  onAccept: AgentCursorsProps["onAccept"];
  onReject: AgentCursorsProps["onReject"];
}) {
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <Popover.Close
        disabled={!onReject}
        onClick={() => onReject?.(suggestion)}
        className={`${annotationAction} bg-secondary px-3 text-secondary-foreground hover:bg-accent`}
      >
        <X aria-hidden="true" size={14} />
        拒绝
      </Popover.Close>
      <Popover.Close
        disabled={!onAccept}
        onClick={() => onAccept?.(suggestion)}
        className={`${annotationPrimary} px-3`}
      >
        <Check aria-hidden="true" size={14} />
        接受
      </Popover.Close>
    </div>
  );
}
export function SuggestionText({
  suggestion,
  agent,
  removed,
  onAccept,
  onReject,
}: {
  suggestion: DocSuggestion;
  agent: CursorAgent | undefined;
  removed: string;
  onAccept: AgentCursorsProps["onAccept"];
  onReject: AgentCursorsProps["onReject"];
}) {
  const name = agent?.name ?? suggestion.agent;
  const { insert = "", note } = suggestion;
  const change = removed
    ? insert
      ? `将「${removed}」改为「${insert}」`
      : `删除「${removed}」`
    : `添加「${insert}」`;

  return (
    <AnnotationPopup
      label={name + " 建议：" + removed + insert}
      trigger={
        <span style={{ color: agent?.color }}>
          {removed && (
            <del data-source={suggestion.at} className="bg-current/5 line-through opacity-70">
              {removed}
            </del>
          )}
          {insert && (
            <ins data-insert={suggestion.id} className="bg-current/10 underline underline-offset-4">
              {insert}
            </ins>
          )}
        </span>
      }
    >
      <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
        <AnnotationFace agent={agent} name={name} />
        {name} 的建议
      </Popover.Title>
      <Popover.Description className="m-0 whitespace-pre-wrap">{change}</Popover.Description>
      {note && (
        <p className="m-0 text-xs leading-5 whitespace-pre-wrap text-muted-foreground">{note}</p>
      )}
      <SuggestionActions suggestion={suggestion} onAccept={onAccept} onReject={onReject} />
    </AnnotationPopup>
  );
}

function ReplyField({
  comment,
  onReply,
}: {
  comment: DocComment;
  onReply: NonNullable<AgentCursorsProps["onReply"]>;
}) {
  const [draft, setDraft] = useState("");
  const reply = draft.trim();
  const send = () => {
    if (!reply || !onReply) return;
    onReply(comment, reply);
    setDraft("");
  };

  return (
    <div className="flex items-center gap-1.5">
      <input
        aria-label="回复评论"
        placeholder="回复…"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        className="m-0 box-border h-8 min-w-0 flex-1 appearance-none rounded-lg border border-solid border-input bg-background px-2.5 py-0 font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring"
      />
      <button
        type="button"
        aria-label="发送回复"
        className={annotationIcon}
        disabled={!reply}
        onClick={send}
      >
        <ArrowUp aria-hidden="true" size={16} />
      </button>
    </div>
  );
}
export function CommentPin({
  comment,
  agent,
  onResolveComment,
  onReply,
}: {
  comment: DocComment;
  agent: CursorAgent | undefined;
  onResolveComment: AgentCursorsProps["onResolveComment"];
  onReply: AgentCursorsProps["onReply"];
}) {
  const name = agent?.name ?? comment.agent;
  return (
    <AnnotationPopup
      key={comment.open ? "auto" : "manual"}
      initiallyOpen={!!comment.open}
      pinId={comment.id}
      label={`${name} 的评论`}
      trigger={<AnnotationFace agent={agent} name={name} />}
    >
      <div className="flex items-center justify-between gap-2">
        <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
          <AnnotationFace agent={agent} name={name} />
          {name}
          <span className="sr-only">的评论</span>
        </Popover.Title>
        {onResolveComment && (
          <Popover.Close
            aria-label="解决评论"
            className={annotationIcon}
            onClick={() => onResolveComment(comment)}
          >
            <Check aria-hidden="true" size={16} />
          </Popover.Close>
        )}
      </div>
      <Popover.Description data-comment-text={comment.id} className="m-0 whitespace-pre-wrap">
        {comment.text}
      </Popover.Description>
      {onReply && <ReplyField comment={comment} onReply={onReply} />}
    </AnnotationPopup>
  );
}
