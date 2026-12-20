/**
 * ChatComposer 的选择类状态：模型、文件夹、应用、审批策略与计划模式，均支持受控与非受控。
 */
import { useState } from "react";
import type {
  ChatApprovalMode,
  ChatComposerApp,
  ChatComposerLabels,
  ChatComposerModel,
  ChatComposerProps,
  ChatComposerTool,
} from "./chat-composer.types.js";

export type ComposerOptions = ChatComposerProps & {
  models: readonly ChatComposerModel[];
  apps: readonly ChatComposerApp[];
  folders: readonly string[];
  tools: readonly ChatComposerTool[];
  tray: boolean;
  labels: ChatComposerLabels;
};

/** 受控值优先；非受控时写入内部状态，两种模式都回调新值 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

const NO_APPS: readonly string[] = [];

export function useChoices(options: ComposerOptions) {
  const { labels } = options;
  const [notice, say] = useState("");
  const [modelId, setModelId] = useControllable(options.model, options.defaultModel);
  const model = options.models.find((m) => m.id === modelId) ?? options.models[0];
  const [folder, setFolder] = useControllable(
    options.folder,
    options.defaultFolder ?? null,
    options.onFolderChange,
  );
  const [ids, setIds] = useControllable<readonly string[]>(
    options.connectedApps,
    options.defaultConnectedApps ?? NO_APPS,
  );
  const connected = ids.filter((id) => options.apps.some((app) => app.id === id));
  function pickModel(next: ChatComposerModel) {
    setModelId(next.id);
    options.onModelChange?.(next);
    say(labels.modelSelected(next.name));
  }
  function pickFolder(name: string) {
    const next = folder === name ? null : name;
    setFolder(next);
    say(next ? labels.folderSelected(next) : labels.folderLeft);
  }
  function toggleApp(app: ChatComposerApp) {
    const removing = connected.includes(app.id);
    const next = removing ? connected.filter((id) => id !== app.id) : [...connected, app.id];
    setIds(next);
    options.onConnectedAppsChange?.(next);
    say((removing ? labels.appDisconnected : labels.appConnected)(app.name));
  }
  return { model, folder, connected, pickModel, pickFolder, toggleApp, notice, say };
}

export function usePermissions(options: ComposerOptions) {
  const [approval, approve] = useControllable<ChatApprovalMode>(
    options.approval,
    options.defaultApproval ?? "ask",
    options.onApprovalChange,
  );
  const [plan, setPlan] = useControllable(
    options.plan,
    options.defaultPlan ?? false,
    options.onPlanChange,
  );
  const busy = Boolean(options.approvalLoading);
  function request() {
    if (!busy) options.onRequestApproval?.();
  }
  return { approval, approve, plan, setPlan, busy, request };
}
