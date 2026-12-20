"use client";

/**
 * FallbackChain：一个请求按顺序回退到多个模型，展示失败、超时、回答与跳过。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与全部失败后的重试回调。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { RotateCcw } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { FallbackChainLinks } from "./fallback-chain.connections.js";
import {
  DEFAULT_FALLBACK_CHAIN_LABELS,
  fbkFormatCost,
  fbkFormatDuration,
  fbkNextWaitingIndex,
  fbkResolveResponseMeta,
  fbkSummaryState,
  fbkTotals,
  fbkTriedCount,
  fbkTryingIndex,
  type FallbackChainView,
} from "./fallback-chain.data.js";
import { FallbackChainEndpoint } from "./fallback-chain.endpoint.js";
import { FallbackChainModelRow } from "./fallback-chain.model-row.js";
import { FallbackChainSummary } from "./fallback-chain.summary.js";
import type {
  ChainEnd,
  FallbackAttempt,
  FallbackChainBaseProps,
  FallbackChainData,
  FallbackChainProps,
} from "./fallback-chain.types.js";
import {
  fbkBarClass,
  fbkCardClass,
  fbkFlowClass,
  fbkLinksInClass,
  fbkLinksOutClass,
  fbkLinksTreeClass,
  fbkMidClass,
  fbkModelsClass,
  fbkRetryClass,
  fbkRetryWrapClass,
  fbkRootClass,
  fbkTitleClass,
  fallbackChainStyles,
} from "./fallback-chain.variants.js";

function nativeDivProps<TSource>(props: FallbackChainProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    now: _now,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useFallbackClock(attempts: readonly FallbackAttempt[], now?: number) {
  const active = attempts.find((a) => a.status === "trying");
  const [tick, set] = useState(0);
  const current = now ?? tick;
  const live = active?.id;
  const [stamp, save] = useState({ id: live, time: current });
  if (stamp.id !== live || (!stamp.time && current && now === undefined)) {
    save({ id: live, time: current });
  }
  useEffect(() => {
    if (live === undefined || now !== undefined) return;
    const interval = setInterval(() => set(Date.now()), 100);
    return () => clearInterval(interval);
  }, [live, now]);
  const starts = new Map<string, number>();
  if (active) starts.set(active.id, stamp.time);
  return { now: current, starts };
}

function useFallbackView(props: FallbackChainBaseProps): FallbackChainView {
  const labels = useMemo(
    () => ({ ...DEFAULT_FALLBACK_CHAIN_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatDuration: props.formatDuration ?? fbkFormatDuration,
    formatCost: props.formatValue ?? fbkFormatCost,
  };
}

interface FbkModelsProps {
  attempts: readonly FallbackAttempt[];
  nextWaiting: number;
  now: number;
  starts: ReadonlyMap<string, number>;
  uid: string;
  view: FallbackChainView;
}

function FbkModels({ attempts, nextWaiting, now, starts, uid, view }: FbkModelsProps) {
  return (
    <ol
      data-slot="fallback-chain-models"
      className={fbkModelsClass}
      aria-label={view.labels.modelsListAria}
    >
      {attempts.map((attempt, index) => (
        <FallbackChainModelRow
          key={attempt.id}
          attempt={attempt}
          index={index}
          isNext={index === nextWaiting}
          now={now}
          startedAt={starts.get(attempt.id)}
          tooltipId={`${uid}-m-${index}`}
          view={view}
        />
      ))}
    </ol>
  );
}

interface FbkFlowProps extends FbkModelsProps {
  request?: ChainEnd;
  response?: ChainEnd;
  route?: string;
  responseStatus: "pending" | "answered" | "failed";
  responseSub: string;
  answered?: FallbackAttempt;
  tried: number;
  time: string;
  cost: string;
}

function FbkFlow(props: FbkFlowProps) {
  const { attempts, request, response, route, responseStatus, responseSub, answered } = props;
  const { now, starts, nextWaiting, tried, time, cost, uid, view } = props;
  return (
    <div data-slot="fallback-chain-flow" className={fbkFlowClass}>
      <FallbackChainEndpoint
        side="from"
        route={route}
        end={request}
        tooltipId={`${uid}-req`}
        status="pending"
        tried={tried}
        total={attempts.length}
        time={time}
        cost={cost}
        view={view}
      />
      <FallbackChainLinks kind="in" attempts={attempts} className={fbkLinksInClass} />
      <div className={fbkMidClass}>
        <FbkModels
          attempts={attempts}
          nextWaiting={nextWaiting}
          now={now}
          starts={starts}
          uid={uid}
          view={view}
        />
      </div>
      <FallbackChainLinks kind="out" attempts={attempts} className={fbkLinksOutClass} />
      <FallbackChainEndpoint
        side="to"
        sub={responseSub}
        end={response}
        tooltipId={`${uid}-res`}
        status={responseStatus}
        answeredModel={answered?.model}
        note={answered?.note}
        tried={tried}
        total={attempts.length}
        time={time}
        cost={cost}
        view={view}
      />
      <FallbackChainLinks kind="tree" attempts={attempts} className={fbkLinksTreeClass} />
    </div>
  );
}

function useFlow(
  data: FallbackChainData | undefined,
  now: number | undefined,
  view: FallbackChainView,
) {
  const attempts = data?.attempts ?? [];
  const clock = useFallbackClock(attempts, now);
  const uid = useId();
  const summaryState = fbkSummaryState(attempts);
  const nextWaiting = fbkNextWaitingIndex(attempts, fbkTryingIndex(attempts));
  const totals = fbkTotals(attempts, clock.now, clock.starts);
  const answered = attempts.find((attempt) => attempt.status === "answered");
  const failedAll = summaryState === "failed";
  const res = fbkResolveResponseMeta(answered, failedAll, view);
  const flowProps: FbkFlowProps = {
    attempts,
    request: data?.request,
    response: data?.response,
    route: data?.route,
    responseStatus: res.status,
    responseSub: res.sub,
    answered,
    nextWaiting,
    tried: fbkTriedCount(attempts),
    now: clock.now,
    starts: clock.starts,
    uid,
    time: view.formatDuration(totals.time),
    cost: view.formatCost(totals.cost),
    view,
  };
  return { flowProps, clock, summaryState, failedAll, attempts };
}

function FbkCardBody({
  props,
  status,
  flowProps,
  failedAll,
  view,
}: {
  props: FallbackChainBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  flowProps: FbkFlowProps;
  failedAll: boolean;
  view: FallbackChainView;
}) {
  return (
    <div data-slot="fallback-chain-card" className={fbkCardClass}>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <FbkFlow {...flowProps} />
        {failedAll && props.onRetry && (
          <div data-slot="fallback-chain-retry" className={fbkRetryWrapClass}>
            <button type="button" className={fbkRetryClass} onClick={props.onRetry}>
              <RotateCcw size={12} aria-hidden />
              {view.labels.retryAll}
            </button>
          </div>
        )}
      </DataState>
    </div>
  );
}

export function FallbackChain<TSource = FallbackChainData>(props: FallbackChainProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.attempts.length === 0);
  const view = useFallbackView(props);
  const { clock, flowProps, summaryState, failedAll, attempts } = useFlow(data, props.now, view);
  const title = props.title ?? view.labels.request;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="fallback-chain"
      data-status={status}
      data-state={status === "success" ? summaryState : undefined}
      className={cn(fbkRootClass, props.className)}
    >
      <style>{fallbackChainStyles}</style>
      <header data-slot="fallback-chain-header" className={fbkBarClass}>
        <span
          data-slot="fallback-chain-title"
          className={fbkTitleClass}
          title={typeof title === "string" ? title : undefined}
        >
          {title}
        </span>
        {status === "success" && (
          <FallbackChainSummary
            attempts={attempts}
            now={clock.now}
            starts={clock.starts}
            view={view}
          />
        )}
      </header>
      <FbkCardBody
        props={props}
        status={status}
        flowProps={flowProps}
        failedAll={failedAll}
        view={view}
      />
    </div>
  );
}
