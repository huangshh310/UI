"use client";

import { cn } from "@matt-ui/utils";
import { Lock } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { clampPercent, resolveCursorBadgeMaxWidth } from "./computer-use.a-model.js";
import type {
  ComputerUseControl,
  ComputerUseCursor,
  ComputerUseRenderContext,
  ComputerUseSessionStatus,
} from "./computer-use.types.js";
import { CPU_CLICK_SPRING, CPU_CLS } from "./computer-use.variants.js";

type CursorVisualState = "hidden" | "dimmed" | "active";

const CURSOR_OPACITY_CLASS: Record<CursorVisualState, string> = {
  hidden: "opacity-0",
  dimmed: "opacity-45",
  active: "opacity-100",
};

const resolveCursorState = (
  sessionStatus: ComputerUseSessionStatus,
  control: ComputerUseControl,
): CursorVisualState => {
  if (sessionStatus === "done") return "hidden";
  return control === "you" ? "dimmed" : "active";
};

function BrowserAddressBar({ url, ariaLabel }: { url: string; ariaLabel: string }) {
  return (
    <div data-slot="cpu-address-bar" aria-label={ariaLabel} className={CPU_CLS.addressBar}>
      <span aria-hidden="true" className={CPU_CLS.trafficLights}>
        <span className={CPU_CLS.trafficDot} />
        <span className={CPU_CLS.trafficDot} />
        <span className={CPU_CLS.trafficDot} />
      </span>
      <div data-slot="cpu-url-pill" className={CPU_CLS.addressPill}>
        <Lock size={9} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        <span className={CPU_CLS.addressText}>{url}</span>
      </div>
      <span aria-hidden="true" className={CPU_CLS.addressSpacer} />
    </div>
  );
}

function CursorPointerSvg() {
  return (
    <svg
      width={15}
      height={18}
      viewBox="0 0 15 18"
      aria-hidden="true"
      data-slot="cpu-cursor-pointer"
      className="block h-[18px] w-[15px] -rotate-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
    >
      <path
        d="M1.5 1.4 13.2 10.6 7.8 11.4 5.2 16.4 1.5 1.4Z"
        fill="#141416"
        stroke="#ffffff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CursorBadge({ agentName, clampedX }: { agentName: string; clampedX: number }) {
  const badgeMaxWidth = resolveCursorBadgeMaxWidth(clampedX);
  return (
    <span
      data-slot="cpu-cursor-badge"
      data-edge-clamped={badgeMaxWidth ? "true" : "false"}
      style={badgeMaxWidth ? { maxWidth: badgeMaxWidth } : undefined}
      className={CPU_CLS.cursorBadge}
    >
      {agentName}
    </span>
  );
}

interface AgentCursorOverlayProps {
  cursor: ComputerUseCursor;
  agentName: string;
  control: ComputerUseControl;
  sessionStatus: ComputerUseSessionStatus;
  reducedMotion: boolean;
}

function AgentCursorOverlay({
  cursor,
  agentName,
  control,
  sessionStatus,
  reducedMotion,
}: AgentCursorOverlayProps) {
  const clampedX = clampPercent(cursor.x);
  const clampedY = clampPercent(cursor.y);
  const clickCount = cursor.click ?? 0;
  const cursorState = resolveCursorState(sessionStatus, control);
  const pressInitial = clickCount > 0 && !reducedMotion ? { scale: 0.8 } : false;
  const pressTransition = reducedMotion ? { duration: 0 } : CPU_CLICK_SPRING;

  return (
    <div aria-hidden="true" data-slot="cpu-cursor-layer" className={CPU_CLS.cursorLayer}>
      <div
        data-slot="cpu-cursor"
        data-cursor-state={cursorState}
        style={{ left: `${clampedX}%`, top: `${clampedY}%` }}
        className={cn(CPU_CLS.cursorWrap, CURSOR_OPACITY_CLASS[cursorState])}
      >
        <motion.span
          key={clickCount}
          initial={pressInitial}
          animate={{ scale: 1 }}
          transition={pressTransition}
          className={CPU_CLS.cursorPointerWrap}
        >
          <CursorPointerSvg />
        </motion.span>
        <CursorBadge agentName={agentName} clampedX={clampedX} />
      </div>
    </div>
  );
}

export interface ComputerUseViewportProps {
  url: string;
  cursor?: ComputerUseCursor;
  agentName: string;
  control: ComputerUseControl;
  sessionStatus: ComputerUseSessionStatus;
  ctx: ComputerUseRenderContext;
  children?: ReactNode;
}

export function ComputerUseViewport({
  url,
  cursor,
  agentName,
  control,
  sessionStatus,
  ctx,
  children,
}: ComputerUseViewportProps) {
  return (
    <div data-slot="cpu-browser" className={CPU_CLS.browser}>
      <BrowserAddressBar url={url} ariaLabel={ctx.labels.addressBarAria} />
      <div
        data-slot="cpu-viewport"
        aria-label={ctx.labels.viewportAria(url)}
        className={CPU_CLS.viewport}
      >
        <div data-slot="cpu-canvas" className={CPU_CLS.canvas}>
          {children}
        </div>
        {cursor ? (
          <AgentCursorOverlay
            cursor={cursor}
            agentName={agentName}
            control={control}
            sessionStatus={sessionStatus}
            reducedMotion={ctx.reducedMotion}
          />
        ) : null}
      </div>
    </div>
  );
}
