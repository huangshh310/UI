/**
 * McpInstall 的头部连接徽章、自适应客户端标签栏与单选分段开关组。
 */
import { Lock } from "lucide-react";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import type {
  McpClient,
  McpClientId,
  McpInstallLabels,
  McpScope,
  McpStatus,
  McpTransport,
} from "./mcp-install.types.js";
import {
  miClientTile,
  miConnectorConnected,
  miConnectorIdle,
  miSegActive,
  miSegGroup,
  miSegIdle,
  miServerTile,
  miTabActive,
  miTabIdle,
  miTabList,
} from "./mcp-install.variants.js";

export function McpInstallHeader({
  serverName,
  serverIcon,
  client,
  description,
  authLabel,
  status,
  labels,
}: {
  serverName: string;
  serverIcon: ReactNode;
  client: McpClient;
  description?: string;
  authLabel: string;
  status: McpStatus;
  labels: McpInstallLabels;
}) {
  return (
    <header className="flex flex-col items-center text-center">
      <div className="mb-3 flex items-center gap-2">
        <span aria-hidden="true" className={miServerTile}>
          {serverIcon}
        </span>
        <span
          aria-hidden="true"
          data-slot="mcp-install-connector"
          className={status === "connected" ? miConnectorConnected : miConnectorIdle}
        />
        <span aria-hidden="true" className={miClientTile}>
          {client.icon}
        </span>
      </div>
      <p className="m-0 text-[15px] font-semibold tracking-tight text-foreground">
        {labels.titleFor(serverName, client.label)}
      </p>
      <p className="mt-1 mb-0 flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
        {description && <span>{description}</span>}
        {description && <span aria-hidden="true">·</span>}
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{authLabel}</span>
        </span>
      </p>
    </header>
  );
}

function resolveNextTabIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight") return (index + 1) % total;
  if (key === "ArrowLeft") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

function McpClientTabItem({
  client,
  selected,
  panelId,
  onRef,
  onClick,
  onKeyDown,
}: {
  client: McpClient;
  selected: boolean;
  panelId: string;
  onRef: (el: HTMLButtonElement | null) => void;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onRef}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelId}
      aria-label={client.label}
      tabIndex={selected ? 0 : -1}
      className={selected ? miTabActive : miTabIdle}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
        {client.icon}
      </span>
      {selected && <span className="truncate">{client.label}</span>}
    </button>
  );
}

export function McpClientTabs({
  clients,
  activeId,
  panelId,
  ariaLabel,
  onSelect,
}: {
  clients: readonly McpClient[];
  activeId: McpClientId;
  panelId: string;
  ariaLabel: string;
  onSelect: (id: McpClientId) => void;
}) {
  const tabRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const onTabKey = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveNextTabIndex(event.key, index, clients.length);
    if (next < 0) return;
    event.preventDefault();
    const target = clients[next];
    if (!target) return;
    onSelect(target.id);
    tabRefs.current.get(next)?.focus();
  };

  return (
    <div role="tablist" aria-label={ariaLabel} className={miTabList}>
      {clients.map((client, index) => (
        <McpClientTabItem
          key={client.id}
          client={client}
          selected={client.id === activeId}
          panelId={panelId}
          onRef={(el) => {
            if (el) tabRefs.current.set(index, el);
            else tabRefs.current.delete(index);
          }}
          onClick={() => onSelect(client.id)}
          onKeyDown={(e) => onTabKey(index, e)}
        />
      ))}
    </div>
  );
}

interface SegOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

function SegmentedRadios<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: readonly SegOption<T>[];
  onChange: (next: T) => void;
}) {
  const groupName = useId();
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={miSegGroup}>
      {options.map((opt) => {
        const checked = opt.value === value;
        const labelClass = checked ? miSegActive : miSegIdle;
        return (
          <label
            key={opt.value}
            className={`${labelClass} ${opt.disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-ring`}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={checked}
              disabled={opt.disabled}
              className="sr-only"
              onChange={() => onChange(opt.value)}
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}

export function McpOptionToggles({
  hasLocal,
  transport,
  scope,
  supportsProject,
  labels,
  onTransportChange,
  onScopeChange,
}: {
  hasLocal: boolean;
  transport: McpTransport;
  scope: McpScope;
  supportsProject: boolean;
  labels: McpInstallLabels;
  onTransportChange: (value: McpTransport) => void;
  onScopeChange: (value: McpScope) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {hasLocal ? (
        <SegmentedRadios<McpTransport>
          ariaLabel={labels.transportAria}
          value={transport}
          options={[
            { value: "remote", label: labels.remoteLabel },
            { value: "local", label: labels.localLabel },
          ]}
          onChange={onTransportChange}
        />
      ) : (
        <span />
      )}
      <SegmentedRadios<McpScope>
        ariaLabel={labels.scopeAria}
        value={scope}
        options={[
          { value: "project", label: labels.projectLabel, disabled: !supportsProject },
          { value: "global", label: labels.globalLabel },
        ]}
        onChange={onScopeChange}
      />
    </div>
  );
}
