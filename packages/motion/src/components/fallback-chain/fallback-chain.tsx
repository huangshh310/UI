"use client";

/**
 * FallbackChain：一个请求按顺序回退到多个模型，展示失败、超时、回答与跳过。
 */
import { RotateCcw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "@matt-ui/utils";
import { FallbackChainLinks } from "./fallback-chain.connections.js";
import {
  fbkFormatCost,
  fbkFormatDuration,
  fbkNextWaitingIndex,
  fbkSummaryState,
  fbkTotals,
  fbkTriedCount,
  fbkTryingIndex,
} from "./fallback-chain.data.js";
import { FallbackChainEndpoint } from "./fallback-chain.endpoint.js";
import { FallbackChainModelRow } from "./fallback-chain.model-row.js";
import { FallbackChainSummary } from "./fallback-chain.summary.js";
import type { ChainEnd, FallbackAttempt, FallbackChainProps } from "./fallback-chain.types.js";
import {
  fbkBarClass,
  fbkCardClass,
  fbkEmptyClass,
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

function useFallbackClock(attempts: readonly FallbackAttempt[], now?: number) {
  const active = attempts.find((a) => a.status === "trying");
  const [tick, set] = useState(0);
  const current = now ?? tick;
  const live = active?.id;
  const [stamp, save] = useState({ id: live, time: current });
  if (stamp.id !== live || (!stamp.time && current && now === undefined))
    save({ id: live, time: current });
  useEffect(() => {
    if (live === undefined || now !== undefined) return;
    const interval = setInterval(() => set(Date.now()), 100);
    return () => clearInterval(interval);
  }, [live, now]);
  const starts = new Map<string, number>();
  if (active) starts.set(active.id, stamp.time);
  return { now: current, starts };
}
interface FbkModelsProps {
  attempts: readonly FallbackAttempt[];
  nextWaiting: number;
  now: number;
  starts: ReadonlyMap<string, number>;
  uid: string;
}

function FbkModels({ attempts, nextWaiting, now, starts, uid }: FbkModelsProps) {
  return (
    <>
      <ol className={fbkModelsClass} aria-label="Models, in the order they're tried">
        {attempts.map((attempt, index) => (
          <FallbackChainModelRow
            key={attempt.id}
            attempt={attempt}
            index={index}
            isNext={index === nextWaiting}
            now={now}
            startedAt={starts.get(attempt.id)}
            tooltipId={`${uid}-m-${index}`}
          />
        ))}
      </ol>
      {attempts.length === 0 && <div className={fbkEmptyClass}>No models available</div>}
    </>
  );
}

interface FbkFlowProps extends FbkModelsProps {
  attempts: readonly FallbackAttempt[];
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
  const { now, starts, nextWaiting, tried, time, cost, uid } = props;
  const empty = attempts.length === 0;
  return (
    <div className={fbkFlowClass} data-empty={empty ? "true" : undefined}>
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
      />
      {!empty && <FallbackChainLinks kind="in" attempts={attempts} className={fbkLinksInClass} />}
      <div className={fbkMidClass}>
        <FbkModels
          attempts={attempts}
          nextWaiting={nextWaiting}
          now={now}
          starts={starts}
          uid={uid}
        />
      </div>
      {!empty && <FallbackChainLinks kind="out" attempts={attempts} className={fbkLinksOutClass} />}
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
      />
      {!empty && (
        <FallbackChainLinks kind="tree" attempts={attempts} className={fbkLinksTreeClass} />
      )}
    </div>
  );
}

export function FallbackChain({
  attempts,
  title = "Request",
  route,
  request,
  response,
  now,
  onRetry,
  className,
  ...props
}: FallbackChainProps) {
  const { clock, flowProps, summaryState, failedAll } = useFlow({
    attempts,
    request,
    response,
    route,
    now,
  });
  return (
    <div
      {...props}
      data-slot="fallback-chain"
      data-state={summaryState}
      className={cn(fbkRootClass, className)}
    >
      <style>{fallbackChainStyles}</style>
      <header className={fbkBarClass}>
        <span className={fbkTitleClass} title={title}>
          {title}
        </span>
        <FallbackChainSummary attempts={attempts} now={clock.now} starts={clock.starts} />
      </header>
      <div className={fbkCardClass}>
        <FbkFlow {...flowProps} />
        {failedAll && onRetry && (
          <div className={fbkRetryWrapClass}>
            <button type="button" className={fbkRetryClass} onClick={onRetry}>
              <RotateCcw size={12} aria-hidden />
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function useFlow({ attempts, request, response, route, now }: FallbackChainProps) {
  const clock = useFallbackClock(attempts, now);
  const uid = useId();
  const summaryState = fbkSummaryState(attempts);
  const tryingIndex = fbkTryingIndex(attempts);
  const nextWaiting = fbkNextWaitingIndex(attempts, tryingIndex);
  const tried = fbkTriedCount(attempts);
  const totals = fbkTotals(attempts, clock.now, clock.starts);
  const answered = attempts.find((attempt) => attempt.status === "answered");
  const failedAll = summaryState === "failed";
  const responseStatus = answered ? "answered" : failedAll ? "failed" : "pending";
  const responseSub = answered ? (answered.note ?? "Ready") : failedAll ? "Failed" : "Waiting…";
  const flowProps: FbkFlowProps = {
    attempts,
    request,
    response,
    route,
    responseStatus,
    responseSub,
    answered,
    nextWaiting,
    tried,
    now: clock.now,
    starts: clock.starts,
    uid,
    time: fbkFormatDuration(totals.time),
    cost: fbkFormatCost(totals.cost),
  };
  return { flowProps, clock, summaryState, failedAll };
}
