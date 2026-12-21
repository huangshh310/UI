/**
 * AskFilter 的核心状态机 Hook：管理查询文本、解析分句、歧义计数与命令式句柄。
 */
import {
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type AfOpenMenuState,
  useAfDisambiguationKeys,
  useAfEscapeShortcut,
  useAfSubmitAction,
} from "./ask-filter.effects.js";
import {
  computeAfCountRange,
  computeAfOptionCounts,
  extractAfResolvedFilters,
  isAfClauseUnsure,
} from "./ask-filter.model.js";
import type {
  AskFilterClause,
  AskFilterHandle,
  AskFilterItem,
  AskFilterReader,
} from "./ask-filter.types.js";

export interface UseAskFilterRuntimeParams {
  read?: AskFilterReader;
  count?: (filters: AskFilterItem[]) => number;
  defaultQuery: string;
  defaultClauses: AskFilterClause[];
  disabled: boolean;
  readOnly: boolean;
  errorFallback: string;
  handleRef?: Ref<AskFilterHandle>;
  onFilters?: (filters: AskFilterItem[]) => void;
  onQueryChange?: (query: string) => void;
  onClausesChange?: (clauses: AskFilterClause[]) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  rootRef: RefObject<HTMLDivElement | null>;
  chipRefs: RefObject<Map<string, HTMLElement>>;
}

const useAfDerivedMetrics = (
  clauses: AskFilterClause[],
  hasSubmitted: boolean,
  count?: (filters: AskFilterItem[]) => number,
) => {
  const unsureClause = useMemo(
    () => clauses.find((clause) => isAfClauseUnsure(clause)) ?? null,
    [clauses],
  );
  const resolvedFilters = useMemo(() => extractAfResolvedFilters(clauses), [clauses]);
  const optionCounts = useMemo(
    () => (unsureClause && count ? computeAfOptionCounts(clauses, unsureClause, count) : []),
    [clauses, count, unsureClause],
  );
  const countRange = useMemo(() => computeAfCountRange(optionCounts), [optionCounts]);
  const exactCount = useMemo(
    () => (hasSubmitted && !unsureClause && count ? count(resolvedFilters) : null),
    [count, hasSubmitted, resolvedFilters, unsureClause],
  );
  return { unsureClause, resolvedFilters, optionCounts, countRange, exactCount };
};

const useAfStateStore = (defaultQuery: string, defaultClauses: AskFilterClause[]) => {
  const [query, setQuery] = useState(defaultQuery);
  const [parsedQuery, setParsedQuery] = useState(defaultClauses.length > 0 ? defaultQuery : "");
  const [clauses, setClauses] = useState<AskFilterClause[]>(defaultClauses);
  const [hasSubmitted, setHasSubmitted] = useState(defaultClauses.length > 0);
  const [reading, setReading] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<AfOpenMenuState | null>(null);
  const [hoveredClauseId, setHoveredClauseId] = useState<string | null>(null);
  const [parseGeneration, setParseGeneration] = useState(defaultClauses.length > 0 ? 1 : 0);

  return {
    query,
    setQuery,
    parsedQuery,
    setParsedQuery,
    clauses,
    setClauses,
    hasSubmitted,
    setHasSubmitted,
    reading,
    setReading,
    internalError,
    setInternalError,
    openMenu,
    setOpenMenu,
    hoveredClauseId,
    setHoveredClauseId,
    parseGeneration,
    setParseGeneration,
  };
};

type AfStateStore = ReturnType<typeof useAfStateStore>;

const useAfBasicMutations = (
  store: AfStateStore,
  abortRef: RefObject<AbortController | null>,
  callbacks: Pick<UseAskFilterRuntimeParams, "onClausesChange" | "onFilters" | "onQueryChange">,
) => {
  const { onClausesChange, onFilters, onQueryChange } = callbacks;
  const commitClauses = useCallback(
    (next: AskFilterClause[]) => {
      store.setClauses(next);
      onClausesChange?.(next);
      onFilters?.(extractAfResolvedFilters(next));
    },
    [onClausesChange, onFilters, store],
  );
  const stopReading = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    store.setReading(false);
  }, [abortRef, store]);
  const updateQuery = useCallback(
    (next: string) => {
      store.setQuery(next);
      store.setInternalError(null);
      onQueryChange?.(next);
    },
    [onQueryChange, store],
  );
  return { commitClauses, stopReading, updateQuery };
};

const useAfClauseActions = (
  store: AfStateStore,
  isInteractive: boolean,
  abortRef: RefObject<AbortController | null>,
  params: Pick<UseAskFilterRuntimeParams, "onClausesChange" | "onFilters" | "onQueryChange">,
) => {
  const base = useAfBasicMutations(store, abortRef, params);
  const { onClausesChange, onFilters, onQueryChange } = params;
  const choose = useCallback(
    (clauseId: string, readingIndex: number) => {
      if (!isInteractive) return;
      store.setClauses((prev) => {
        const next = prev.map((item) =>
          item.id === clauseId && readingIndex >= 0 && readingIndex < item.readings.length
            ? { ...item, selectedIndex: readingIndex }
            : item,
        );
        onClausesChange?.(next);
        onFilters?.(extractAfResolvedFilters(next));
        return next;
      });
      store.setOpenMenu(null);
    },
    [isInteractive, onClausesChange, onFilters, store],
  );
  const clear = useCallback(() => {
    if (!isInteractive) return;
    base.stopReading();
    store.setQuery("");
    store.setParsedQuery("");
    store.setHasSubmitted(false);
    store.setInternalError(null);
    store.setOpenMenu(null);
    store.setHoveredClauseId(null);
    onQueryChange?.("");
    base.commitClauses([]);
  }, [base, isInteractive, onQueryChange, store]);

  return { ...base, choose, clear };
};

const useAfSubmitHandlers = (
  store: AfStateStore,
  commitClauses: (next: AskFilterClause[]) => void,
  onQueryChange?: (query: string) => void,
) =>
  useMemo(
    () => ({
      onQuerySync: (text: string) => {
        store.setQuery(text);
        onQueryChange?.(text);
      },
      onStart: () => {
        store.setReading(true);
        store.setInternalError(null);
        store.setOpenMenu(null);
      },
      onSuccess: (rawText: string, nextClauses: AskFilterClause[]) => {
        store.setParsedQuery(rawText);
        store.setHasSubmitted(true);
        store.setParseGeneration((prev) => prev + 1);
        commitClauses(nextClauses);
      },
      onFailure: (message: string) => store.setInternalError(message),
      onFinish: () => store.setReading(false),
    }),
    [commitClauses, onQueryChange, store],
  );

interface AfControlsInput {
  store: AfStateStore;
  actions: ReturnType<typeof useAfClauseActions>;
  metrics: ReturnType<typeof useAfDerivedMetrics>;
  isInteractive: boolean;
  params: UseAskFilterRuntimeParams;
  queryRef: RefObject<string>;
  submit: (overrideText?: string) => Promise<void>;
}

const useAfImperativeControls = ({
  store,
  actions,
  metrics,
  isInteractive,
  params,
  queryRef,
  submit,
}: AfControlsInput) => {
  const closeMenu = useCallback(() => store.setOpenMenu(null), [store]);
  const answer = useCallback(
    (index: number) => {
      if (metrics.unsureClause) actions.choose(metrics.unsureClause.id, index);
    },
    [actions, metrics.unsureClause],
  );
  const open = useCallback(
    (clauseId: string) => {
      if (!isInteractive) return;
      const anchor = params.chipRefs.current.get(clauseId) ?? null;
      store.setOpenMenu({ clauseId, anchor });
    },
    [isInteractive, params.chipRefs, store],
  );
  useImperativeHandle(
    params.handleRef,
    () => ({
      type: actions.updateQuery,
      submit,
      answer,
      open,
      choose: actions.choose,
      clear: actions.clear,
    }),
    [actions, answer, open, submit],
  );
  useAfDisambiguationKeys(metrics.unsureClause, isInteractive, actions.choose);
  useAfEscapeShortcut({
    openMenu: store.openMenu,
    closeMenu,
    hasSubmitted: store.hasSubmitted,
    queryRef,
    rootRef: params.rootRef,
    inputRef: params.inputRef,
    clear: actions.clear,
  });
  return { closeMenu, answer };
};

export const useAskFilterRuntime = (params: UseAskFilterRuntimeParams) => {
  const store = useAfStateStore(params.defaultQuery, params.defaultClauses);
  const abortRef = useRef<AbortController | null>(null);
  const queryRef = useRef(store.query);
  useEffect(() => {
    queryRef.current = store.query;
  }, [store.query]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const isInteractive = !params.disabled && !params.readOnly;
  const actions = useAfClauseActions(store, isInteractive, abortRef, params);
  const handlers = useAfSubmitHandlers(store, actions.commitClauses, params.onQueryChange);
  const submit = useAfSubmitAction({
    read: params.read,
    isInteractive,
    errorFallback: params.errorFallback,
    queryRef,
    abortRef,
    handlers,
  });
  const metrics = useAfDerivedMetrics(store.clauses, store.hasSubmitted, params.count);
  const controls = useAfImperativeControls({
    store,
    actions,
    metrics,
    isInteractive,
    params,
    queryRef,
    submit,
  });

  const isDirty = store.hasSubmitted && store.query !== store.parsedQuery;
  return {
    ...metrics,
    ...actions,
    ...controls,
    query: store.query,
    clauses: store.clauses,
    hasSubmitted: store.hasSubmitted,
    reading: store.reading,
    internalError: store.internalError,
    openMenu: store.openMenu,
    setOpenMenu: store.setOpenMenu,
    hoveredClauseId: store.hoveredClauseId,
    setHoveredClauseId: store.setHoveredClauseId,
    parseGeneration: store.parseGeneration,
    isDirty,
    showThreads: !isDirty && store.clauses.length > 0,
    submit,
  };
};
