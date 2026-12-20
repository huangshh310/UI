"use client";

import { Popover } from "@base-ui/react/popover";
import { useRef, useState, type ReactNode } from "react";
import type { CursorAgent } from "./agent-cursors.types.js";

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

const AnnotationSurface = ({
  popupRef,
  children,
}: {
  popupRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) => (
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

const PIN_CLASS =
  "pointer-events-auto m-0 box-border grid size-[28px] cursor-pointer appearance-none place-items-center overflow-hidden rounded-full border-0 bg-foreground p-0 font-sans text-xs font-semibold text-background shadow-sm ring-2 ring-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring";
const INLINE_CLASS =
  "inline cursor-pointer text-foreground outline-none select-text hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring";

export function AnnotationPopup({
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
        onFocus={() => mode === "closed" && setMode("preview")}
        className={isPin ? PIN_CLASS : INLINE_CLASS}
      >
        {trigger}
      </Popover.Trigger>
      <AnnotationSurface popupRef={popupRef}>{children}</AnnotationSurface>
    </Popover.Root>
  );
}

export const AnnotationFace = ({
  agent,
  name,
}: {
  agent: CursorAgent | undefined;
  name: string;
}) => (
  <span
    aria-hidden="true"
    className="pointer-events-none grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground font-sans text-xs font-semibold text-background [&_img]:size-full [&_img]:object-cover [&_svg]:size-4"
  >
    {agent?.avatar ?? name[Symbol.iterator]().next().value}
  </span>
);
