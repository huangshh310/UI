"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import type { ToasterId, ToasterItem, ToasterSurface, ToasterType } from "./toaster.types.js";
import {
  TOASTER_ACTION_BTN_CLASS,
  TOASTER_PROGRESS_BAR_CLASS,
  TOASTER_PROGRESS_TRACK_CLASS,
} from "./toaster.variants.js";

function LoadingIcon({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg viewBox="0 0 18 18" className="size-4 text-muted-foreground" aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.25"
      />
      <motion.circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="16 28"
        style={{ transformOrigin: "9px 9px" }}
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
      />
    </svg>
  );
}

function StatusGlyphIcon({
  type,
  reducedMotion,
}: {
  type: "success" | "error" | "info";
  reducedMotion: boolean;
}) {
  const tone =
    type === "success"
      ? "text-context-summary"
      : type === "error"
        ? "text-palette-red"
        : "text-palette-blue";
  const path =
    type === "success" ? "M5.75 9.25L8 11.5L12.5 6.75" : "M6.5 6.5L11.5 11.5M11.5 6.5L6.5 11.5";
  return (
    <svg viewBox="0 0 18 18" className={cn("size-4", tone)} aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.32"
      />
      {type === "info" ? (
        <>
          <path d="M9 8.25V12.25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="9" cy="5.75" r="0.95" fill="currentColor" />
        </>
      ) : (
        <motion.path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
        />
      )}
    </svg>
  );
}

export function ToasterStatusIcon({
  type,
  icon,
  reducedMotion,
}: {
  type: ToasterType;
  icon?: ReactNode;
  reducedMotion: boolean;
}) {
  if (type === "default" && !icon) return null;
  const content =
    type === "default" ? (
      icon
    ) : type === "loading" ? (
      <LoadingIcon reducedMotion={reducedMotion} />
    ) : (
      <StatusGlyphIcon type={type} reducedMotion={reducedMotion} />
    );
  return (
    <span
      data-slot="toaster-icon"
      aria-hidden="true"
      className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      {content}
    </span>
  );
}

export function useToastTimer(
  duration: number,
  paused: boolean,
  revision: number,
  barRef: { current: HTMLDivElement | null },
  onExpire: () => void,
): boolean {
  const finite = Number.isFinite(duration) && duration > 0;
  const remainingRef = useRef(duration);
  const resetKeyRef = useRef(`${duration}:${revision}`);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const nextKey = `${duration}:${revision}`;
    if (resetKeyRef.current !== nextKey) {
      resetKeyRef.current = nextKey;
      remainingRef.current = duration;
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }
    if (!finite || paused) return undefined;
    const startedAt = Date.now();
    const startRemaining = remainingRef.current;
    const timer = window.setTimeout(() => {
      remainingRef.current = 0;
      if (barRef.current) barRef.current.style.transform = "scaleX(0)";
      onExpireRef.current();
    }, startRemaining);
    let rafId = 0;
    const tick = () => {
      const left = Math.max(0, startRemaining - (Date.now() - startedAt));
      if (barRef.current) barRef.current.style.transform = `scaleX(${left / duration})`;
      if (left > 0) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
      remainingRef.current = Math.max(0, startRemaining - (Date.now() - startedAt));
    };
  }, [duration, paused, revision, finite, barRef]);

  return finite;
}

export function useCardMeasure(
  nodeRef: { current: HTMLLIElement | null },
  id: ToasterId,
  onMeasure: (id: ToasterId, height: number) => void,
) {
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return undefined;
    const report = () => {
      if (node.offsetHeight > 0) onMeasure(id, node.offsetHeight);
    };
    report();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(report);
    observer.observe(node);
    return () => observer.disconnect();
  }, [nodeRef, id, onMeasure]);
}

export interface ToasterCardBodyProps {
  item: ToasterItem;
  surface: ToasterSurface;
  reducedMotion: boolean;
  hidden: boolean;
  showProgress: boolean;
  barRef: { current: HTMLDivElement | null };
  onDismiss: (id: ToasterId) => void;
}

export function ToasterCardBody(props: ToasterCardBodyProps) {
  const { item, surface, reducedMotion, hidden, showProgress, barRef, onDismiss } = props;
  const handleAction = (event: MouseEvent<HTMLButtonElement>) => {
    item.action?.onClick(event);
    if (!event.defaultPrevented) onDismiss(item.id);
  };
  const bodyClass = cn(
    "flex items-start gap-2.5 px-3.5 py-3 transition-opacity duration-(--ui-duration-fast)",
    hidden ? "pointer-events-none opacity-0" : "opacity-100",
  );
  return (
    <>
      <div className={bodyClass}>
        <ToasterStatusIcon type={item.type} icon={item.icon} reducedMotion={reducedMotion} />
        <div className="min-w-0 flex-1" key={item.revision}>
          <p className="m-0 text-[13px] leading-[18px] font-medium text-foreground">{item.title}</p>
          {item.description != null && (
            <p className="m-0 mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
        {item.action && (
          <button
            type="button"
            className={TOASTER_ACTION_BTN_CLASS[surface]}
            onClick={handleAction}
          >
            {item.action.label}
          </button>
        )}
      </div>
      {showProgress && !hidden && (
        <div className={TOASTER_PROGRESS_TRACK_CLASS} aria-hidden="true">
          <div ref={barRef} data-slot="toaster-progress" className={TOASTER_PROGRESS_BAR_CLASS} />
        </div>
      )}
    </>
  );
}
