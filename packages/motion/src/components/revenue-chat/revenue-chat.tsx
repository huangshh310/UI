"use client";

import { ChatComposer } from "@matt-ui/ui/chat-composer";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { type ComponentProps, type RefObject, useId, useMemo, useRef } from "react";
import {
  DEFAULT_REVENUE_CHAT_LABELS,
  DEFAULT_REVENUE_MODELS,
  DEFAULT_REVENUE_STARTERS,
} from "./revenue-chat.a-model.js";
import {
  RevenuePixelMark,
  RevenueThinkingRow,
  RevenueUserBubble,
} from "./revenue-chat.d-chrome.js";
import { RevenueAssistantBlock } from "./revenue-chat.d-turn.js";
import { useRevenueChatController } from "./revenue-chat.e-hooks.js";
import type {
  RevenueChatData,
  RevenueChatLabels,
  RevenueChatProps,
  RevenueChatSurface,
  RevenueChatTurn,
} from "./revenue-chat.types.js";
import { rcbNextChipClass, rcbRootClass } from "./revenue-chat.variants.js";

const EMPTY_RCB_TURNS: readonly RevenueChatTurn[] = [];

const pickRcbSectionAttrs = (
  props: RevenueChatProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    turns: _tu,
    defaultTurns: _dtu,
    onAsk: _oa,
    liveIntro: _li,
    placeholder: _ph,
    starterPrompts: _sp,
    models: _ms,
    defaultModel: _dm,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function RevenueEmptyStarter({
  starters,
  surface,
  reducedMotion,
  labels,
  onPick,
}: {
  starters: readonly string[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onPick: (prompt: string) => void;
}) {
  return (
    <div
      data-rcb-empty=""
      className="mx-auto flex w-full max-w-[540px] flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center"
    >
      <RevenuePixelMark busy={false} reducedMotion={reducedMotion} />
      <h3 className="m-0 text-base leading-6 font-semibold tracking-tight text-foreground">
        {labels.emptyHeading}
      </h3>
      <p className="m-0 text-[13px] leading-5 text-muted-foreground">{labels.emptySubtitle}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {starters.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onPick(prompt)}
            className={rcbNextChipClass(surface)}
          >
            <span>{prompt}</span>
            <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" className="opacity-55" />
          </button>
        ))}
      </div>
    </div>
  );
}

type RcbController = ReturnType<typeof useRevenueChatController>;

function RevenueThreadItem({
  turn,
  idx,
  lastAssistantIdx,
  ctrl,
  surface,
  reducedMotion,
  labels,
}: {
  turn: RevenueChatTurn;
  idx: number;
  lastAssistantIdx: number;
  ctrl: RcbController;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
}) {
  const key = turn.id ?? `rcb-t-${idx}`;
  if (turn.role === "user") {
    return <RevenueUserBubble turn={turn} reducedMotion={reducedMotion} />;
  }
  const streaming = ctrl.isStreamingTurn(idx, turn);
  const visibleText = streaming ? turn.text.slice(0, ctrl.streamChars) : turn.text;
  return (
    <RevenueAssistantBlock
      turn={turn}
      turnKey={key}
      visibleText={visibleText}
      streaming={streaming}
      showVisuals={!streaming}
      isLatest={idx === lastAssistantIdx && !ctrl.thinking}
      surface={surface}
      reducedMotion={reducedMotion}
      copied={ctrl.copiedId === key}
      helpful={ctrl.helpfulIds.has(key)}
      labels={labels}
      onAskFocus={(q, focus) => void ctrl.ask(q, focus)}
      onPickNext={(q) => void ctrl.ask(q)}
      onCopy={() => ctrl.copyTurn(key, turn.text)}
      onExport={() => ctrl.setNotice(labels.exportedLabel)}
      onHelpful={() => ctrl.toggleHelpful(key)}
      onRetry={() => ctrl.replayTurn(idx)}
    />
  );
}

function RevenueThreadList({
  ctrl,
  surface,
  reducedMotion,
  labels,
}: {
  ctrl: RcbController;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
}) {
  const lastAssistantIdx = ctrl.turns.reduce(
    (acc, t, idx) => (t.role === "assistant" ? idx : acc),
    -1,
  );
  return (
    <div className="mx-auto flex w-[min(760px,calc(100%-32px))] flex-col gap-7 py-6">
      {ctrl.turns.map((turn, idx) => (
        <RevenueThreadItem
          key={turn.id ?? `rcb-t-${idx}`}
          turn={turn}
          idx={idx}
          lastAssistantIdx={lastAssistantIdx}
          ctrl={ctrl}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
        />
      ))}
      {ctrl.thinking ? (
        <RevenueThinkingRow label={labels.thinkingLabel} reducedMotion={reducedMotion} />
      ) : null}
    </div>
  );
}

function useRevenueChatSetup<TSource>(
  props: RevenueChatProps<TSource>,
  scrollRef: RefObject<HTMLDivElement | null>,
) {
  const raw = props as RevenueChatProps<unknown>;
  const adapted = useAdaptedData<RevenueChatData, TSource>(props);
  const initialTurns = props.turns ?? props.defaultTurns ?? adapted?.turns ?? EMPTY_RCB_TURNS;
  const starters = props.starterPrompts ?? adapted?.starterPrompts ?? DEFAULT_REVENUE_STARTERS;
  const reducedMotion = Boolean(useReducedMotion());
  const ctrl = useRevenueChatController(raw, initialTurns, reducedMotion, scrollRef);
  const labels = useMemo(
    () => ({ ...DEFAULT_REVENUE_CHAT_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    ctrl,
    starters,
    labels,
    reducedMotion,
    surface: props.surface ?? ("clean" as const),
    models: props.models ?? DEFAULT_REVENUE_MODELS,
  };
}

interface RevenueChatBodyProps {
  sectionId: string;
  scrollRef: RefObject<HTMLDivElement | null>;
  showEmpty: boolean;
  setup: ReturnType<typeof useRevenueChatSetup>;
  defaultModel?: string;
  placeholder?: string;
}

function RevenueChatBody({ scrollRef, ...p }: RevenueChatBodyProps) {
  const { setup } = p;
  return (
    <>
      <div
        ref={scrollRef}
        aria-label={`${setup.labels.threadLabel} ${p.sectionId}`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 独立滚动对话区支持键盘焦点滚动
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {p.showEmpty ? (
          <RevenueEmptyStarter
            starters={setup.starters}
            surface={setup.surface}
            reducedMotion={setup.reducedMotion}
            labels={setup.labels}
            onPick={(prompt) => void setup.ctrl.ask(prompt)}
          />
        ) : (
          <RevenueThreadList
            ctrl={setup.ctrl}
            surface={setup.surface}
            reducedMotion={setup.reducedMotion}
            labels={setup.labels}
          />
        )}
      </div>
      <div className="mx-auto w-[min(760px,calc(100%-32px))] shrink-0 pt-2 pb-4">
        <ChatComposer
          tray={false}
          dictation="对比欧洲区与北美区 Q3 营收增速"
          defaultApproval="ask"
          models={setup.models}
          defaultModel={p.defaultModel ?? setup.models[0]?.id}
          placeholder={p.placeholder ?? setup.labels.composerPlaceholder}
          onSend={(message) => void setup.ctrl.ask(message)}
          className={
            setup.surface === "classic"
              ? "max-w-none rounded-2xl bg-card ring-border"
              : "max-w-none rounded-2xl bg-card shadow-xs ring-border/65"
          }
        />
      </div>
    </>
  );
}

export function RevenueChat<TSource = RevenueChatData>(props: RevenueChatProps<TSource>) {
  const sectionId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const setup = useRevenueChatSetup(props, scrollRef);
  const showEmpty =
    props.status === "empty" || (setup.ctrl.turns.length === 0 && !setup.ctrl.thinking);
  const statusInput = props.status === "empty" ? "success" : props.status;
  const resolvedStatus = resolveDataStatus(statusInput, false);

  return (
    <section
      aria-label={props.label ?? `${setup.labels.regionLabel} ${sectionId}`}
      data-surface={setup.surface}
      className={rcbRootClass(props.className)}
      {...pickRcbSectionAttrs(props as RevenueChatProps<unknown>)}
    >
      <span aria-live="polite" className="sr-only">
        {setup.ctrl.notice}
      </span>
      <DataState
        status={resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={setup.labels}
        skeletonRows={5}
        className="flex min-h-0 flex-1 flex-col"
      >
        <RevenueChatBody
          sectionId={sectionId}
          scrollRef={scrollRef}
          showEmpty={showEmpty}
          setup={setup}
          defaultModel={props.defaultModel}
          placeholder={props.placeholder}
        />
      </DataState>
    </section>
  );
}
