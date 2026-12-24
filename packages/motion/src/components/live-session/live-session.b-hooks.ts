import type { StreamMessage, StreamSend } from "@matt-ui/ui/collaboration-stream";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  applyLiveSessionSimulationBeat,
  DEFAULT_LIVE_SESSION_LABELS,
  deriveAgentReply,
  estimateTokensForText,
  formatSessionClock,
  incrementContextTokens,
  projectSteerSteps,
  resolveReplyAgent,
  toRuntimeState,
  type LiveSessionRuntimeState,
} from "./live-session.a-model.js";
import type { LiveSessionData, LiveSessionProps } from "./live-session.types.js";

const MAX_SIMULATION_BEAT = 4;

interface SessionOverrideState {
  source: LiveSessionData;
  beat: number;
  runtime: LiveSessionRuntimeState;
}

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReducedMotion = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

function useSessionReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);
}

function useControllableId(
  controlled: string | null | undefined,
  defaultValue: string | null | undefined,
  onChange: ((id: string | null) => void) | undefined,
) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const value = controlled === undefined ? internal : controlled;
  const update = useCallback(
    (next: string | null) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, update] as const;
}

function resolveOverrideState(
  prev: SessionOverrideState | null,
  source: LiveSessionData,
): SessionOverrideState {
  if (prev && prev.source === source) return prev;
  return { source, beat: 0, runtime: toRuntimeState(source) };
}

function isSessionDataEmpty(data: LiveSessionData | undefined): boolean {
  if (!data) return true;
  return data.agents.length === 0 && data.messages.length === 0 && data.steps.length === 0;
}

function createOutgoingPair(seq: number, payload: StreamSend, responderId?: string) {
  const userId = `live-user-${seq}`;
  const replyId = `live-reply-${seq}`;
  const userMsg: StreamMessage = {
    id: userId,
    from: "you",
    to: payload.to[0] ?? "all",
    kind: payload.replyTo ? "reply" : "ask",
    text: payload.text,
    replyTo: payload.replyTo,
    at: formatSessionClock(),
  };
  const typingMsg: StreamMessage | null = responderId
    ? {
        id: replyId,
        from: responderId,
        to: "you",
        kind: "reply",
        replyTo: userId,
        text: "",
        typing: true,
      }
    : null;
  return { replyId, userMsg, typingMsg };
}

function appendUserAndTyping(
  runtime: LiveSessionRuntimeState,
  userMessage: StreamMessage,
  typingMessage: StreamMessage | null,
): LiveSessionRuntimeState {
  const messages = typingMessage
    ? [...runtime.messages, userMessage, typingMessage]
    : [...runtime.messages, userMessage];
  return {
    ...runtime,
    messages,
    context: incrementContextTokens(runtime.context, estimateTokensForText(userMessage.text)),
  };
}

function settleTypingReply(
  runtime: LiveSessionRuntimeState,
  replyId: string,
  replyText: string,
): LiveSessionRuntimeState {
  const messages = runtime.messages.map((msg) =>
    msg.id === replyId ? { ...msg, typing: false, text: replyText, at: formatSessionClock() } : msg,
  );
  return {
    ...runtime,
    messages,
    context: incrementContextTokens(runtime.context, estimateTokensForText(replyText)),
  };
}

interface SimulationEffectOptions {
  enabled: boolean;
  intervalMs: number;
  adapted: LiveSessionData | undefined;
  setOverride: React.Dispatch<React.SetStateAction<SessionOverrideState | null>>;
}

function useLiveSimulationEffect({
  enabled,
  intervalMs,
  adapted,
  setOverride,
}: SimulationEffectOptions) {
  useEffect(() => {
    if (!enabled || !adapted) return;
    const timer = window.setInterval(
      () => {
        setOverride((prev) => {
          const current = resolveOverrideState(prev, adapted);
          if (current.beat >= MAX_SIMULATION_BEAT) {
            window.clearInterval(timer);
            return current;
          }
          const nextBeat = current.beat + 1;
          return {
            source: adapted,
            beat: nextBeat,
            runtime: applyLiveSessionSimulationBeat(current.runtime, nextBeat),
          };
        });
      },
      Math.max(900, intervalMs),
    );
    return () => window.clearInterval(timer);
  }, [enabled, intervalMs, adapted, setOverride]);
}

interface SendHandlerOptions {
  adapted: LiveSessionData | undefined;
  runtime: LiveSessionRuntimeState | undefined;
  replyFallback: string;
  disableAutoReply?: boolean;
  replyDelayMs?: number;
  onSend?: (payload: StreamSend) => void;
  setOverride: React.Dispatch<React.SetStateAction<SessionOverrideState | null>>;
}

function useSessionSendHandler(options: SendHandlerOptions) {
  const { adapted, runtime, replyFallback, disableAutoReply, replyDelayMs, onSend, setOverride } =
    options;
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
      timers.length = 0;
    };
  }, []);

  return useCallback(
    (payload: StreamSend) => {
      onSend?.(payload);
      if (!adapted) return;
      const agents = runtime?.agents ?? adapted.agents;
      const responder = disableAutoReply ? undefined : resolveReplyAgent(payload, agents);
      seqRef.current += 1;
      const { replyId, userMsg, typingMsg } = createOutgoingPair(
        seqRef.current,
        payload,
        responder?.id,
      );
      setOverride((prev) => {
        const cur = resolveOverrideState(prev, adapted);
        return { ...cur, runtime: appendUserAndTyping(cur.runtime, userMsg, typingMsg) };
      });
      if (!responder) return;
      const replyText = deriveAgentReply(payload, responder, replyFallback);
      const timerId = window.setTimeout(
        () => {
          setOverride((prev) => {
            const cur = resolveOverrideState(prev, adapted);
            return { ...cur, runtime: settleTypingReply(cur.runtime, replyId, replyText) };
          });
        },
        Math.max(0, replyDelayMs ?? 320),
      );
      timersRef.current.push(timerId);
    },
    [adapted, disableAutoReply, onSend, replyDelayMs, replyFallback, runtime, setOverride],
  );
}

function useSessionSelections<TSource>(props: LiveSessionProps<TSource>) {
  const [activeFocus, handleFocusChange] = useControllableId(
    props.focusAgent,
    props.defaultFocusAgent,
    props.onFocusAgentChange,
  );
  const [selectedMessage, handleSelectedChange] = useControllableId(
    props.selectedMessage,
    props.defaultSelectedMessage,
    props.onSelectedMessageChange,
  );
  return { activeFocus, handleFocusChange, selectedMessage, handleSelectedChange };
}

export function useLiveSessionController<TSource>(props: LiveSessionProps<TSource>) {
  const adapted = useAdaptedData<LiveSessionData, TSource>(props);
  const reducedMotion = useSessionReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_LIVE_SESSION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [override, setOverride] = useState<SessionOverrideState | null>(null);
  const selection = useSessionSelections(props);
  const runtime = useMemo(
    () => (adapted ? resolveOverrideState(override, adapted).runtime : undefined),
    [adapted, override],
  );
  const status = resolveDataStatus(props.status, isSessionDataEmpty(adapted));
  const runState = props.runState ?? adapted?.runState ?? "running";
  const simEnabled =
    Boolean(props.liveSimulation) &&
    !reducedMotion &&
    status === "success" &&
    runState === "running";

  useLiveSimulationEffect({
    enabled: simEnabled,
    intervalMs: props.liveIntervalMs ?? 2800,
    adapted,
    setOverride,
  });
  const handleSend = useSessionSendHandler({
    adapted,
    runtime,
    replyFallback: labels.replyFallback,
    disableAutoReply: props.disableAutoReply,
    replyDelayMs: props.replyDelayMs,
    onSend: props.onSend,
    setOverride,
  });
  const steerSteps = useMemo(
    () => (runtime ? projectSteerSteps(runtime.steps, selection.activeFocus) : []),
    [runtime, selection.activeFocus],
  );

  return { adapted, runtime, status, labels, runState, ...selection, handleSend, steerSteps };
}
