"use client";

import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { motion, type PanInfo } from "motion/react";
import { useRef } from "react";
import { ToasterCardBody, useCardMeasure, useToastTimer } from "./toaster.b-a-parts.js";
import type { ToasterId, ToasterItem, ToasterLabels, ToasterSurface } from "./toaster.types.js";
import {
  TOASTER_CLOSE_BTN_CLASS,
  TOASTER_ITEM_CLASS,
  TOASTER_SURFACE_CLASS,
} from "./toaster.variants.js";

const SWIPE_DISMISS_OFFSET = 72;
const COLLAPSE_STEP_Y = 10;
const COLLAPSE_STEP_SCALE = 0.05;

export interface ToasterCardProps {
  item: ToasterItem;
  index: number;
  expanded: boolean;
  isBottom: boolean;
  surface: ToasterSurface;
  reducedMotion: boolean;
  paused: boolean;
  defaultDuration: number;
  yOffset: number;
  collapsedHeight: number;
  labels: ToasterLabels;
  onDismiss: (id: ToasterId) => void;
  onAutoClose: (id: ToasterId) => void;
  onMeasure: (id: ToasterId, height: number) => void;
  registerNode: (id: ToasterId, node: HTMLLIElement | null) => void;
}

function buildCardAnimation(props: ToasterCardProps) {
  const dir = props.isBottom ? -1 : 1;
  const y = props.expanded ? props.yOffset * dir : props.index * COLLAPSE_STEP_Y * dir;
  const scale = props.expanded ? 1 : Math.max(0.85, 1 - props.index * COLLAPSE_STEP_SCALE);
  if (props.reducedMotion) {
    return {
      initial: { opacity: 0, y },
      animate: { opacity: 1, y, scale },
      exit: { opacity: 0 },
      transition: { duration: 0.1 },
    };
  }
  return {
    initial: { opacity: 0, y: dir * -12, scale: 0.96 },
    animate: { opacity: 1, y, scale },
    exit: { opacity: 0, scale: 0.94, y: y + dir * -6 },
    transition: { type: "spring", stiffness: 420, damping: 32 } as const,
  };
}

function buildMotionProps(props: ToasterCardProps, hidden: boolean) {
  const surfaceStyle =
    hidden && props.collapsedHeight > 0
      ? { height: props.collapsedHeight, overflow: "hidden" as const }
      : undefined;
  const canDismiss = props.item.dismissible && !hidden;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) >= SWIPE_DISMISS_OFFSET) props.onDismiss(props.item.id);
  };
  return {
    canDismiss,
    surfaceStyle,
    liProps: {
      tabIndex: -1 as const,
      "data-slot": "toaster-item",
      "data-type": props.item.type,
      "data-surface": props.surface,
      "data-updated": props.item.revision > 0 ? "true" : undefined,
      "aria-live": (props.item.type === "error" ? "assertive" : "polite") as "assertive" | "polite",
      "aria-atomic": true as const,
      drag: (canDismiss ? "x" : false) as "x" | false,
      dragSnapToOrigin: true,
      dragElastic: 0.8,
      onDragEnd,
      ...buildCardAnimation(props),
      style: { zIndex: 50 - props.index },
      className: cn(TOASTER_ITEM_CLASS, props.isBottom ? "bottom-0" : "top-0"),
    },
  };
}

function resolveCardDuration(item: ToasterItem, defaultDuration: number) {
  return item.type === "loading" ? Number.POSITIVE_INFINITY : (item.duration ?? defaultDuration);
}

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} className={TOASTER_CLOSE_BTN_CLASS} onClick={onClick}>
      <X className="size-3" aria-hidden="true" />
    </button>
  );
}

export function ToasterCard(props: ToasterCardProps) {
  const { item, index, expanded, surface, reducedMotion } = props;
  const nodeRef = useRef<HTMLLIElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const hidden = !expanded && index > 0;
  const showProgress = useToastTimer(
    resolveCardDuration(item, props.defaultDuration),
    props.paused,
    item.revision,
    barRef,
    () => props.onAutoClose(item.id),
  );
  useCardMeasure(nodeRef, item.id, props.onMeasure);
  const { canDismiss, surfaceStyle, liProps } = buildMotionProps(props, hidden);

  return (
    <motion.li
      ref={(node) => {
        nodeRef.current = node;
        props.registerNode(item.id, node);
      }}
      {...liProps}
    >
      {canDismiss && (
        <CloseButton label={props.labels.closeAria} onClick={() => props.onDismiss(item.id)} />
      )}
      <div className={TOASTER_SURFACE_CLASS[surface]} style={surfaceStyle}>
        <ToasterCardBody
          item={item}
          surface={surface}
          reducedMotion={reducedMotion}
          hidden={hidden}
          showProgress={showProgress}
          barRef={barRef}
          onDismiss={props.onDismiss}
        />
      </div>
    </motion.li>
  );
}
