"use client";

import { useCallback, useMemo, useState } from "react";
import {
  computeBlendedCost,
  computeCostDeltaPercent,
  isPolicyEqual,
  normalizeStrategyShares,
  roundDisplayShares,
  sanitizeFallback,
  sanitizePolicy,
} from "./model-router.logic.js";
import type {
  ModelRouterData,
  ModelRouterLabels,
  ModelRouterSurface,
  RouterModel,
  RouterPolicy,
  RouterStrategy,
} from "./model-router.types.js";

export type RouterDeployState = "live" | "dirty" | "deploying" | "deployed";

export interface RouterViewConfig {
  surface: ModelRouterSurface;
  currencySymbol: string;
  palette: readonly string[];
  formatValue?: (cost: number, currencySymbol: string) => string;
  labels: ModelRouterLabels;
}

export interface ModelRouterController {
  draft: RouterPolicy;
  livePolicy: RouterPolicy;
  version: number;
  deployState: RouterDeployState;
  isDirty: boolean;
  canDeploy: boolean;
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

interface ControllerOptions {
  data: ModelRouterData | undefined;
  policy?: RouterPolicy;
  defaultPolicy?: RouterPolicy;
  onPolicyChange?: (policy: RouterPolicy) => void;
  onDeploy?: (policy: RouterPolicy) => void | Promise<void>;
  labels: ModelRouterLabels;
  deployBtnRef: React.RefObject<HTMLButtonElement | null>;
}

const EMPTY_MODELS: readonly RouterModel[] = [];
const EMPTY_STRATEGIES: readonly RouterStrategy[] = [];
const EMPTY_POLICY: RouterPolicy = {
  strategy: "",
  fallback: { enabled: false, from: "", to: "" },
};

function useDraftPolicyState(
  options: ControllerOptions,
  models: readonly RouterModel[],
  strategies: readonly RouterStrategy[],
  livePolicy: RouterPolicy,
) {
  const rawLive = options.data?.live;
  const [innerState, setInnerState] = useState<{
    baseLive: RouterPolicy | undefined;
    value: RouterPolicy;
  }>(() => ({
    baseLive: rawLive,
    value: sanitizePolicy(options.defaultPolicy ?? livePolicy, models, strategies),
  }));
  const [deploying, setDeploying] = useState(false);
  const [justDeployed, setJustDeployed] = useState(false);

  const effectiveInner = innerState.baseLive === rawLive ? innerState.value : livePolicy;
  const draft = useMemo(
    () => sanitizePolicy(options.policy ?? effectiveInner, models, strategies),
    [options.policy, effectiveInner, models, strategies],
  );
  const setInnerDraft = useCallback(
    (next: RouterPolicy) => setInnerState({ baseLive: rawLive, value: next }),
    [rawLive],
  );

  return { draft, setInnerDraft, deploying, setDeploying, justDeployed, setJustDeployed };
}

function swapFallbackEndpoint(
  prev: RouterPolicy["fallback"],
  field: "from" | "to",
  value: string,
  models: readonly RouterModel[],
) {
  const next =
    field === "from"
      ? { ...prev, from: value, to: prev.to === value ? prev.from : prev.to }
      : { ...prev, from: prev.from === value ? prev.to : prev.from, to: value };
  return sanitizeFallback(next, models);
}

function useRouterDraftActions(
  options: ControllerOptions,
  models: readonly RouterModel[],
  strategies: readonly RouterStrategy[],
  state: ReturnType<typeof useDraftPolicyState>,
  setAnnounce: (msg: string) => void,
) {
  const { policy, onPolicyChange, labels } = options;

  const commitDraft = useCallback(
    (next: RouterPolicy, announcement: string) => {
      const clean = sanitizePolicy(next, models, strategies);
      if (policy === undefined) state.setInnerDraft(clean);
      state.setJustDeployed(false);
      onPolicyChange?.(clean);
      setAnnounce(announcement);
    },
    [models, onPolicyChange, policy, setAnnounce, state, strategies],
  );

  const selectStrategy = useCallback(
    (strategyId: string) => {
      const label = strategies.find((s) => s.id === strategyId)?.label ?? strategyId;
      commitDraft({ ...state.draft, strategy: strategyId }, labels.announceStrategy(label));
    },
    [commitDraft, labels, state.draft, strategies],
  );

  const toggleFallback = useCallback(() => {
    const nextEnabled = !state.draft.fallback.enabled;
    const msg = nextEnabled ? labels.announceFallbackEnabled : labels.announceFallbackDisabled;
    commitDraft(
      { ...state.draft, fallback: { ...state.draft.fallback, enabled: nextEnabled } },
      msg,
    );
  }, [commitDraft, labels, state.draft]);

  const updateEndpoint = useCallback(
    (field: "from" | "to", value: string) => {
      const fallback = swapFallbackEndpoint(state.draft.fallback, field, value, models);
      const msg = field === "from" ? labels.announceFallbackFrom : labels.announceFallbackTo;
      commitDraft({ ...state.draft, fallback }, msg);
    },
    [commitDraft, labels, models, state.draft],
  );

  return {
    selectStrategy,
    toggleFallback,
    setFallbackFrom: (id: string) => updateEndpoint("from", id),
    setFallbackTo: (id: string) => updateEndpoint("to", id),
  };
}

function useDerivedRouterMetrics(
  models: readonly RouterModel[],
  strategies: readonly RouterStrategy[],
  livePolicy: RouterPolicy,
  draft: RouterPolicy,
  deploying: boolean,
  justDeployed: boolean,
) {
  return useMemo(() => {
    const draftStrategy = strategies.find((s) => s.id === draft.strategy);
    const liveStrategy = strategies.find((s) => s.id === livePolicy.strategy);
    const exactShares = normalizeStrategyShares(models, draftStrategy);
    const liveShares = normalizeStrategyShares(models, liveStrategy);
    const displayShares = roundDisplayShares(models, exactShares);
    const draftCost = computeBlendedCost(models, exactShares);
    const liveCost = computeBlendedCost(models, liveShares);
    const isDirty = !isPolicyEqual(draft, livePolicy);
    const deltaPercent = isDirty ? computeCostDeltaPercent(draftCost, liveCost) : null;
    const deployState: RouterDeployState = deploying
      ? "deploying"
      : isDirty
        ? "dirty"
        : justDeployed
          ? "deployed"
          : "live";

    return { exactShares, displayShares, draftCost, isDirty, deltaPercent, deployState };
  }, [models, strategies, deploying, draft, justDeployed, livePolicy]);
}

function useDeployAndRevert(
  options: ControllerOptions,
  livePolicy: RouterPolicy,
  state: ReturnType<typeof useDraftPolicyState>,
  isDirty: boolean,
  setAnnounce: (msg: string) => void,
) {
  const revert = () => {
    if (options.policy === undefined) state.setInnerDraft(livePolicy);
    state.setJustDeployed(false);
    options.onPolicyChange?.(livePolicy);
    setAnnounce(options.labels.announceReverted);
    options.deployBtnRef.current?.focus();
  };

  const deploy = async () => {
    if (!options.onDeploy || !isDirty || state.deploying) return;
    state.setDeploying(true);
    setAnnounce(options.labels.announceDeploying);
    try {
      await options.onDeploy(state.draft);
      state.setJustDeployed(true);
      setAnnounce(options.labels.announceDeployed);
    } finally {
      state.setDeploying(false);
    }
  };

  return { revert, deploy };
}

export function useModelRouterController(options: ControllerOptions): ModelRouterController {
  const models = options.data?.models ?? EMPTY_MODELS;
  const strategies = options.data?.strategies ?? EMPTY_STRATEGIES;
  const livePolicy = useMemo(
    () => sanitizePolicy(options.data?.live ?? EMPTY_POLICY, models, strategies),
    [models, options.data?.live, strategies],
  );
  const state = useDraftPolicyState(options, models, strategies, livePolicy);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const actions = useRouterDraftActions(options, models, strategies, state, setAnnounce);
  const metrics = useDerivedRouterMetrics(
    models,
    strategies,
    livePolicy,
    state.draft,
    state.deploying,
    state.justDeployed,
  );
  const lifecycle = useDeployAndRevert(options, livePolicy, state, metrics.isDirty, setAnnounce);

  return {
    draft: state.draft,
    livePolicy,
    version: options.data?.version ?? 1,
    canDeploy: Boolean(options.onDeploy),
    ...metrics,
    hoveredId,
    announce,
    setHoveredId,
    ...actions,
    ...lifecycle,
  };
}
