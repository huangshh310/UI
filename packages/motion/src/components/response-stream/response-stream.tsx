"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { StreamFooter } from "./response-stream.footer.js";
import {
  bufferStreamingText,
  latestCompletedSentence,
  parseStreamBlocks,
} from "./response-stream.parse.js";
import { AgentMark, SteerStrip, StreamBody } from "./response-stream.parts.js";
import type {
  ResponseAgent,
  ResponseStreamProps,
  ResponseStreamStatus,
} from "./response-stream.types.js";
import { streamIndent, streamRoot } from "./response-stream.variants.js";

const motionQuery =
  typeof window === "undefined" ? null : window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeMotion(listener: () => void) {
  motionQuery?.addEventListener("change", listener);
  return () => motionQuery?.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () => motionQuery?.matches ?? false,
    () => false,
  );
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return target.isContentEditable || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function useEscToStop(enabled: boolean, onStop?: () => void) {
  useEffect(() => {
    if (!enabled || !onStop) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      onStop();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [enabled, onStop]);
}

function useDismissAnimation(reduced: boolean, onDismiss?: () => void) {
  const [dismissing, setDismissing] = useState(false);
  useEffect(() => {
    if (!dismissing) return;
    const timer = window.setTimeout(() => onDismiss?.(), reduced ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [dismissing, reduced, onDismiss]);
  return { dismissing, startDismiss: onDismiss ? () => setDismissing(true) : undefined };
}

function getAnnouncement(status: ResponseStreamStatus, text: string, error?: string) {
  if (status === "stopped") return "回答已停止。";
  if (status === "failed") return error ? `回答失败：${error}` : "回答生成失败。";
  if (status === "done") return "回答生成完成。";
  return latestCompletedSentence(text);
}

function StreamHeader({
  agent,
  streaming,
  reduced,
}: {
  agent: ResponseAgent;
  streaming: boolean;
  reduced: boolean;
}) {
  return (
    <header className="mb-1 flex min-h-5 items-center gap-2">
      <AgentMark agent={agent} streaming={streaming} reduced={reduced} />
      <span className="truncate text-[0.8125rem] leading-5 font-semibold text-card-foreground">
        {agent.name}
      </span>
      {streaming && <span className="text-xs leading-4 text-muted-foreground">生成中</span>}
    </header>
  );
}

const defaultAgent: ResponseAgent = { id: "assistant", name: "Assistant" };

const customKeys = new Set([
  "text",
  "status",
  "error",
  "steer",
  "bends",
  "agent",
  "meta",
  "showRate",
  "surface",
  "escToStop",
  "feedback",
  "onStop",
  "onContinue",
  "onRetry",
  "onDismiss",
  "onRemoveSteer",
  "onSteer",
  "onCopy",
  "onRegenerate",
  "onFeedback",
  "className",
]);

function splitStreamProps(raw: ResponseStreamProps) {
  const articleProps: Record<string, unknown> = Object.create(null);
  for (const [key, value] of Object.entries(raw)) {
    if (!customKeys.has(key)) articleProps[key] = value;
  }
  return {
    articleProps,
    agent: raw.agent ?? defaultAgent,
    surface: raw.surface ?? "clean",
    footerProps: {
      status: raw.status,
      text: raw.text,
      meta: raw.meta,
      showRate: raw.showRate ?? false,
      escToStop: raw.escToStop ?? true,
      feedback: raw.feedback,
      onStop: raw.onStop,
      onContinue: raw.onContinue,
      onRetry: raw.onRetry,
      onSteer: raw.onSteer,
      onCopy: raw.onCopy,
      onRegenerate: raw.onRegenerate,
      onFeedback: raw.onFeedback,
    },
  };
}

export function ResponseStream(raw: ResponseStreamProps) {
  const { articleProps, agent, surface, footerProps } = splitStreamProps(raw);
  const reduced = useReducedMotionPref();
  const streaming = raw.status === "streaming";
  useEscToStop(streaming && footerProps.escToStop, raw.onStop);
  const { dismissing, startDismiss } = useDismissAnimation(reduced, raw.onDismiss);
  const shown = useMemo(() => bufferStreamingText(raw.text, streaming), [raw.text, streaming]);
  const blocks = useMemo(() => parseStreamBlocks(shown, raw.bends), [shown, raw.bends]);
  const note = useMemo(
    () => getAnnouncement(raw.status, shown, raw.error),
    [raw.status, shown, raw.error],
  );
  const label = (articleProps["aria-label"] as string | undefined) ?? `${agent.name} 回答`;

  return (
    <motion.article
      {...articleProps}
      data-slot="response-stream"
      data-surface={surface}
      data-status={raw.status}
      aria-label={label}
      aria-busy={streaming ? "true" : "false"}
      animate={dismissing ? { opacity: 0, y: reduced ? 0 : -4 } : { opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.18, ease: "easeOut" }}
      className={cn(streamRoot, raw.className)}
    >
      <SteerStrip items={raw.steer ?? []} onRemove={raw.onRemoveSteer} />
      <StreamHeader agent={agent} streaming={streaming} reduced={reduced} />
      <div className={streamIndent}>
        <StreamBody blocks={blocks} streaming={streaming} reduced={reduced} />
        {raw.status === "failed" && raw.error && (
          <p className="m-0 mt-2 text-xs leading-5 text-destructive">{raw.error}</p>
        )}
        <StreamFooter {...footerProps} onDismissStart={startDismiss} />
      </div>
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {note}
      </output>
    </motion.article>
  );
}
