import { type RefObject, useCallback, useEffect, useState } from "react";
import { deriveBuiltInRevenueAnswer } from "./revenue-chat.a-answers.js";
import type {
  RevenueAssistantTurn,
  RevenueChatFocus,
  RevenueChatProps,
  RevenueChatTurn,
  RevenueUserTurn,
} from "./revenue-chat.types.js";

const STREAM_STEP_MS = 28;
const STREAM_CHARS_PER_TICK = 4;
const THINK_DELAY_MS = 220;

function useStreamTicker(
  turns: readonly RevenueChatTurn[],
  streamIndex: number | null,
  streamChars: number,
  reducedMotion: boolean,
  onTick: (nextChars: number) => void,
) {
  useEffect(() => {
    if (streamIndex === null || reducedMotion) return;
    const target = turns[streamIndex];
    if (!target || target.role !== "assistant" || streamChars >= target.text.length) return;
    const timer = window.setTimeout(() => {
      onTick(Math.min(target.text.length, streamChars + STREAM_CHARS_PER_TICK));
    }, STREAM_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [streamIndex, streamChars, turns, reducedMotion, onTick]);
}

function useTurnActions() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [helpfulIds, setHelpfulIds] = useState<ReadonlySet<string>>(() => new Set());
  const [notice, setNotice] = useState("");

  const copyTurn = (id: string, text: string) => {
    void navigator.clipboard?.writeText?.(text).catch(() => {});
    setCopiedId(id);
    setNotice("已复制回答");
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1_600);
  };

  const toggleHelpful = (id: string) => {
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return { copiedId, helpfulIds, notice, setNotice, copyTurn, toggleHelpful };
}

interface AskContext {
  props: RevenueChatProps<unknown>;
  turns: readonly RevenueChatTurn[];
  thinking: boolean;
  reducedMotion: boolean;
  setInnerTurns: (next: readonly RevenueChatTurn[]) => void;
  setThinking: (next: boolean) => void;
  setStream: (index: number | null, chars: number) => void;
  scrollBottom: () => void;
}

function useAppendAnswer(ctx: AskContext) {
  const { props, reducedMotion, setInnerTurns, setThinking, setStream, scrollBottom } = ctx;
  return useCallback(
    (answer: RevenueAssistantTurn, baseTurns: readonly RevenueChatTurn[]) => {
      const withId: RevenueAssistantTurn = {
        ...answer,
        id: answer.id ?? `rcb-a-${baseTurns.length}`,
      };
      const nextList = [...baseTurns, withId];
      if (props.turns === undefined) setInnerTurns(nextList);
      setThinking(false);
      setStream(reducedMotion ? null : nextList.length - 1, 0);
      window.setTimeout(scrollBottom, 30);
    },
    [props.turns, reducedMotion, scrollBottom, setInnerTurns, setStream, setThinking],
  );
}

function useAskHandler(ctx: AskContext) {
  const {
    props,
    turns,
    thinking,
    reducedMotion,
    setInnerTurns,
    setThinking,
    setStream,
    scrollBottom,
  } = ctx;
  const appendAnswer = useAppendAnswer(ctx);

  return useCallback(
    async (rawQuestion: string, focus?: RevenueChatFocus) => {
      const question = rawQuestion.trim();
      if (!question || thinking) return;
      const userTurn: RevenueUserTurn = {
        id: `rcb-u-${turns.length}`,
        role: "user",
        text: question,
        quote: focus ? { label: focus.label, detail: focus.detail } : undefined,
      };
      const nextTurns = [...turns, userTurn];
      if (props.turns === undefined) setInnerTurns(nextTurns);
      setStream(null, 0);
      setThinking(true);
      window.setTimeout(scrollBottom, 20);
      if (props.onAsk) {
        appendAnswer(await props.onAsk(question, focus), nextTurns);
        return;
      }
      const derived = deriveBuiltInRevenueAnswer(question, focus, nextTurns);
      if (reducedMotion) appendAnswer(derived, nextTurns);
      else window.setTimeout(() => appendAnswer(derived, nextTurns), THINK_DELAY_MS);
    },
    [
      thinking,
      turns,
      props,
      reducedMotion,
      appendAnswer,
      scrollBottom,
      setInnerTurns,
      setStream,
      setThinking,
    ],
  );
}

export function useRevenueChatController(
  props: RevenueChatProps<unknown>,
  initialTurns: readonly RevenueChatTurn[],
  reducedMotion: boolean,
  scrollRef: RefObject<HTMLDivElement | null>,
) {
  const [innerTurns, setInnerTurns] = useState<readonly RevenueChatTurn[]>(initialTurns);
  const [thinking, setThinking] = useState(false);
  const [streamIndex, setStreamIndex] = useState<number | null>(() =>
    props.liveIntro && !reducedMotion && initialTurns.length > 0 ? initialTurns.length - 1 : null,
  );
  const [streamChars, setStreamChars] = useState(0);
  const actions = useTurnActions();
  const turns = props.turns ?? innerTurns;

  const setStream = useCallback((idx: number | null, chars: number) => {
    setStreamIndex(idx);
    setStreamChars(chars);
  }, []);

  useStreamTicker(turns, streamIndex, streamChars, reducedMotion, setStreamChars);

  const scrollBottom = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [scrollRef]);

  const ask = useAskHandler({
    props,
    turns,
    thinking,
    reducedMotion,
    setInnerTurns,
    setThinking,
    setStream,
    scrollBottom,
  });

  const replayTurn = (index: number) => {
    if (!reducedMotion) setStream(index, 0);
  };

  const isStreamingTurn = (index: number, turn: RevenueAssistantTurn): boolean =>
    !reducedMotion && streamIndex === index && streamChars < turn.text.length;

  return { turns, thinking, ...actions, ask, replayTurn, isStreamingTurn, streamChars };
}
