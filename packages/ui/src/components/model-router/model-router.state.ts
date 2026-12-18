"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeBlendedCost,
  computeCostDeltaPercent,
  isPolicyEqual,
  normalizeStrategyShares,
  roundDisplayShares,
  sanitizeFallback,
  sanitizePolicy,
} from "./model-router.logic.js";
import type { ModelRouterProps, RouterPolicy } from "./model-router.types.js";

export type RouterDeployState = "live" | "dirty" | "deploying" | "deployed";

export interface ModelRouterController {
  draft: RouterPolicy;
  livePolicy: RouterPolicy;
  version: number;
  deployState: RouterDeployState;
  isDirty: boolean;
  exactShares: Record<string, number>;
  displayShares: Record<string, number>;
  draftCost: number;
  deltaPercent: number | null;
  hoveredId: string | null;
  announce: string;
  setHoveredId: (id: string | null) => void;
  selectStrategy: (strategyId: string) => void;
  toggleFallback: () => void;
  setFallbackFrom: (modelId: string) => void;
  setFallbackTo: (modelId: string) => void;
  revert: () => void;
  deploy: () => Promise<void>;
}

function useSyncedLivePolicy(props: ModelRouterProps) {
  const initialLive = sanitizePolicy(props.live, props.models, props.strategies);
  const [livePolicy, setLivePolicy] = useState<RouterPolicy>(initialLive);
  const [draft, setDraft] = useState<RouterPolicy>(initialLive);
  const [version, setVersion] = useState(props.version ?? 1);
  const [deploying, setDeploying] = useState(false);
  const [justDeployed, setJustDeployed] = useState(false);
  const prevLiveRef = useRef(props.live);
  const prevVersionRef = useRef(props.version);

  useEffect(() => {
    if (props.live !== prevLiveRef.current) {
      prevLiveRef.current = props.live;
      const next = sanitizePolicy(props.live, props.models, props.strategies);
      setLivePolicy(next);
      setDraft(next);
      setJustDeployed(false);
    }
  }, [props.live, props.models, props.strategies]);

  useEffect(() => {
    if (props.version !== undefined && props.version !== prevVersionRef.current) {
      prevVersionRef.current = props.version;
      setVersion(props.version);
    }
  }, [props.version]);

  return {
    livePolicy,
    setLivePolicy,
    draft,
    setDraft,
    version,
    setVersion,
    deploying,
    setDeploying,
    justDeployed,
    setJustDeployed,
  };
}

function useRouterDraftActions(
  props: ModelRouterProps,
  state: ReturnType<typeof useSyncedLivePolicy>,
  setAnnounce: (msg: string) => void,
) {
  const commitDraft = useCallback(
    (next: RouterPolicy, announcement: string) => {
      const clean = sanitizePolicy(next, props.models, props.strategies);
      state.setDraft(clean);
      state.setJustDeployed(false);
      props.onChange?.(clean);
      setAnnounce(announcement);
    },
    [props, setAnnounce, state],
  );

  const selectStrategy = useCallback(
    (strategyId: string) => {
      const label = props.strategies.find((s) => s.id === strategyId)?.label ?? strategyId;
      commitDraft({ ...state.draft, strategy: strategyId }, `已切换策略为 ${label}`);
    },
    [commitDraft, props.strategies, state.draft],
  );

  const toggleFallback = useCallback(() => {
    const nextEnabled = !state.draft.fallback.enabled;
    commitDraft(
      { ...state.draft, fallback: { ...state.draft.fallback, enabled: nextEnabled } },
      nextEnabled ? "已开启故障回退" : "已关闭故障回退",
    );
  }, [commitDraft, state.draft]);

  const setFallbackFrom = useCallback(
    (from: string) => {
      const prev = state.draft.fallback;
      const to = prev.to === from ? prev.from : prev.to;
      const fallback = sanitizeFallback({ ...prev, from, to }, props.models);
      commitDraft({ ...state.draft, fallback }, "已更新回退触发模型");
    },
    [commitDraft, props.models, state.draft],
  );

  const setFallbackTo = useCallback(
    (to: string) => {
      const prev = state.draft.fallback;
      const from = prev.from === to ? prev.to : prev.from;
      const fallback = sanitizeFallback({ ...prev, from, to }, props.models);
      commitDraft({ ...state.draft, fallback }, "已更新回退目标模型");
    },
    [commitDraft, props.models, state.draft],
  );

  return { selectStrategy, toggleFallback, setFallbackFrom, setFallbackTo };
}

function deriveRouterMetrics(
  props: ModelRouterProps,
  state: ReturnType<typeof useSyncedLivePolicy>,
) {
  const draftStrategy = props.strategies.find((s) => s.id === state.draft.strategy);
  const liveStrategy = props.strategies.find((s) => s.id === state.livePolicy.strategy);
  const exactShares = normalizeStrategyShares(props.models, draftStrategy);
  const liveShares = normalizeStrategyShares(props.models, liveStrategy);
  const displayShares = roundDisplayShares(props.models, exactShares);
  const draftCost = computeBlendedCost(props.models, exactShares);
  const liveCost = computeBlendedCost(props.models, liveShares);
  const isDirty = !isPolicyEqual(state.draft, state.livePolicy);
  const deltaPercent = isDirty ? computeCostDeltaPercent(draftCost, liveCost) : null;
  const deployState: RouterDeployState = state.deploying
    ? "deploying"
    : isDirty
      ? "dirty"
      : state.justDeployed
        ? "deployed"
        : "live";

  return { exactShares, displayShares, draftCost, isDirty, deltaPercent, deployState };
}

export function useModelRouterController(
  props: ModelRouterProps,
  deployBtnRef: React.RefObject<HTMLButtonElement | null>,
): ModelRouterController {
  const state = useSyncedLivePolicy(props);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const actions = useRouterDraftActions(props, state, setAnnounce);
  const metrics = deriveRouterMetrics(props, state);

  const revert = () => {
    state.setDraft(state.livePolicy);
    state.setJustDeployed(false);
    props.onChange?.(state.livePolicy);
    setAnnounce("已撤销未保存变更");
    deployBtnRef.current?.focus();
  };

  const deploy = async () => {
    if (!metrics.isDirty || state.deploying) return;
    state.setDeploying(true);
    setAnnounce("正在部署路由策略");
    try {
      await props.onDeploy?.(state.draft);
      state.setLivePolicy(state.draft);
      state.setVersion((prev) => prev + 1);
      state.setJustDeployed(true);
      setAnnounce("路由策略已部署");
    } finally {
      state.setDeploying(false);
    }
  };

  return {
    draft: state.draft,
    livePolicy: state.livePolicy,
    version: state.version,
    ...metrics,
    hoveredId,
    announce,
    setHoveredId,
    ...actions,
    revert,
    deploy,
  };
}
