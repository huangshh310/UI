"use client";

import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useEffect, useRef, useState } from "react";
import {
  createBlankClient,
  DEFAULT_CLIENT_CONTEXT_LABELS,
  filterContextEntries,
  isClientContextEmpty,
  normalizeClientContextData,
} from "./client-context.a-model.js";
import type {
  ClientContextClient,
  ClientContextEntry,
  ClientContextEntryFilter,
  ClientContextFile,
  ClientContextProps,
  ClientContextSettingKey,
  ClientContextSettings,
  ClientContextTab,
} from "./client-context.types.js";

const DEFAULT_SETTINGS: Required<ClientContextSettings> = {
  integrationApp: "Stripe",
  integrationDescription: "每小时自动同步营收与结算流水",
  integrationConnected: true,
  useInAiAnswers: true,
  dailyDigest: false,
  shareReports: false,
};

const useUiPanelState = (defaultTab: ClientContextTab) => {
  const [innerTab, setInnerTab] = useState<ClientContextTab>(defaultTab);
  const [focusedKpiId, setFocusedKpiId] = useState<string | null>(null);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [regeneratedId, setRegeneratedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ClientContextEntryFilter>("all");
  const [draft, setDraft] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<ClientContextFile[]>([]);
  return {
    innerTab,
    setInnerTab,
    focusedKpiId,
    setFocusedKpiId,
    expandedReportId,
    setExpandedReportId,
    regeneratedId,
    setRegeneratedId,
    query,
    setQuery,
    filter,
    setFilter,
    draft,
    setDraft,
    attachedFiles,
    setAttachedFiles,
  };
};

const useSyncStatus = () => {
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "just-now">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const triggerSync = (callback?: () => void) => {
    setSyncState("syncing");
    callback?.();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSyncState("just-now"), 550);
  };
  return { syncState, setSyncState, triggerSync };
};

const useClientMutations = (initialClientId: string) => {
  const [createdClients, setCreatedClients] = useState<ClientContextClient[]>([]);
  const [innerClientId, setInnerClientId] = useState(initialClientId);
  const [addedByClient, setAddedByClient] = useState<Record<string, ClientContextEntry[]>>({});
  const [removedIds, setRemovedIds] = useState<Record<string, boolean>>({});
  const [settingsByClient, setSettingsByClient] = useState<
    Record<string, Partial<ClientContextSettings>>
  >({});
  const seqRef = useRef(0);
  return {
    createdClients,
    setCreatedClients,
    innerClientId,
    setInnerClientId,
    addedByClient,
    setAddedByClient,
    removedIds,
    setRemovedIds,
    settingsByClient,
    setSettingsByClient,
    nextSeq: () => {
      seqRef.current += 1;
      return seqRef.current;
    },
  };
};

const buildEntryActions = <TSource>(
  props: ClientContextProps<TSource>,
  activeClient: ClientContextClient | undefined,
  me: { name: string; initials?: string },
  justNowLabel: string,
  ui: ReturnType<typeof useUiPanelState>,
  mut: ReturnType<typeof useClientMutations>,
) => ({
  handleAddContext: () => {
    const trimmed = ui.draft.trim();
    if (!activeClient || (!trimmed && ui.attachedFiles.length === 0)) return;
    const entry: ClientContextEntry = {
      id: `ctx-local-${mut.nextSeq()}`,
      kind: trimmed ? "note" : "files",
      author: me.name,
      authorInitials: me.initials,
      timestamp: justNowLabel,
      text: trimmed || undefined,
      files: ui.attachedFiles.length > 0 ? [...ui.attachedFiles] : undefined,
    };
    mut.setAddedByClient((prev) => ({
      ...prev,
      [activeClient.id]: [entry, ...(prev[activeClient.id] ?? [])],
    }));
    props.onAddContext?.(activeClient.id, trimmed, ui.attachedFiles);
    ui.setDraft("");
    ui.setAttachedFiles([]);
  },
  handleRemoveEntry: (entryId: string) => {
    if (!activeClient) return;
    mut.setRemovedIds((prev) => ({ ...prev, [entryId]: true }));
    props.onRemoveContext?.(activeClient.id, entryId);
  },
  handleToggleSetting: (key: ClientContextSettingKey, value: boolean) => {
    if (!activeClient) return;
    mut.setSettingsByClient((prev) => ({
      ...prev,
      [activeClient.id]: { ...prev[activeClient.id], [key]: value },
    }));
    props.onToggleSetting?.(activeClient.id, key, value);
  },
});

const buildNavigationActions = <TSource>(
  props: ClientContextProps<TSource>,
  activeClient: ClientContextClient | undefined,
  ui: ReturnType<typeof useUiPanelState>,
  sync: ReturnType<typeof useSyncStatus>,
  mut: ReturnType<typeof useClientMutations>,
) => {
  const handleSelectClient = (nextId: string) => {
    mut.setInnerClientId(nextId);
    ui.setFocusedKpiId(null);
    ui.setExpandedReportId(null);
    ui.setQuery("");
    ui.setFilter("all");
    sync.setSyncState("idle");
    props.onClientChange?.(nextId);
  };
  return {
    handleSelectClient,
    handleCreateClient: (name: string) => {
      const created = createBlankClient(name, mut.nextSeq());
      mut.setCreatedClients((prev) => [...prev, created]);
      handleSelectClient(created.id);
      props.onCreateClient?.(created.name);
    },
    handleSync: () => activeClient && sync.triggerSync(() => props.onSync?.(activeClient.id)),
    handleToggleKpi: (kpiId: string) => {
      const next = ui.focusedKpiId === kpiId ? null : kpiId;
      ui.setFocusedKpiId(next);
      if (next) ui.setInnerTab("financials");
    },
    handleJumpToReport: (title: string) => {
      const match = activeClient?.reports.find((item) => item.title === title);
      ui.setInnerTab("reports");
      if (match) ui.setExpandedReportId(match.id);
    },
    handleMentionReport: (title: string) => {
      ui.setInnerTab("context");
      ui.setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${title} `);
    },
    handleRegenerateReport: (reportId: string) => {
      if (!activeClient) return;
      ui.setRegeneratedId(reportId);
      props.onRegenerateReport?.(activeClient.id, reportId);
    },
  };
};

const deriveActiveClientSlice = (
  clients: readonly ClientContextClient[],
  clientId: string,
  mut: ReturnType<typeof useClientMutations>,
) => {
  const activeClient = clients.find((item) => item.id === clientId) ?? clients[0];
  const localAdded = activeClient ? (mut.addedByClient[activeClient.id] ?? []) : [];
  const allEntries = [...localAdded, ...(activeClient?.context ?? [])].filter(
    (entry) => !mut.removedIds[entry.id],
  );
  const override = activeClient ? mut.settingsByClient[activeClient.id] : undefined;
  return {
    activeClient,
    allEntries,
    resolvedSettings: { ...DEFAULT_SETTINGS, ...activeClient?.settings, ...override },
  };
};

export const useClientContextState = <TSource>(props: ClientContextProps<TSource>) => {
  const adapted = useAdaptedData(props);
  const model = normalizeClientContextData(adapted);
  const labels = { ...DEFAULT_CLIENT_CONTEXT_LABELS, ...props.labels };
  const initialId = props.defaultClientId ?? model.activeClientId ?? model.clients[0]?.id ?? "";
  const mut = useClientMutations(initialId);
  const ui = useUiPanelState(props.defaultTab ?? "context");
  const sync = useSyncStatus();

  const clients = [...model.clients, ...mut.createdClients];
  const slice = deriveActiveClientSlice(clients, props.clientId ?? mut.innerClientId, mut);

  return {
    model,
    labels,
    clients,
    activeClient: slice.activeClient,
    activeTab: props.activeTab ?? ui.innerTab,
    syncState: sync.syncState,
    ...ui,
    allEntries: slice.allEntries,
    visibleEntries: filterContextEntries(slice.allEntries, ui.query, ui.filter),
    resolvedSettings: slice.resolvedSettings,
    resolvedStatus: resolveDataStatus(props.status, isClientContextEmpty(model)),
    setActiveTab: ui.setInnerTab,
    ...buildNavigationActions(props, slice.activeClient, ui, sync, mut),
    ...buildEntryActions(
      props,
      slice.activeClient,
      model.me ?? { name: "林澈", initials: "LC" },
      labels.justNowLabel,
      ui,
      mut,
    ),
  };
};
