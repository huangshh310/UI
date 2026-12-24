"use client";

import { cn } from "@matt-ui/utils";
import { Check, ChevronsUpDown, Plus, RefreshCw } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from "react";
import type {
  ClientContextClient,
  ClientContextLabels,
  ClientContextStyleVariant,
} from "./client-context.types.js";
import {
  CLIENT_CONTEXT_MARK_TONES,
  clientContextActionBtnClass,
  clientContextPrimaryBtnClass,
} from "./client-context.variants.js";

export interface ClientContextHeaderProps {
  client: ClientContextClient;
  clients: readonly ClientContextClient[];
  variant: ClientContextStyleVariant;
  syncState: "idle" | "syncing" | "just-now";
  labels: ClientContextLabels;
  onSync: () => void;
  onSelectClient: (clientId: string) => void;
  onCreateClient: (name: string) => void;
}

const useDismissOnOutside = (
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, onClose]);
};

const ClientMarkBadge = ({
  client,
  size = "md",
}: {
  client: Pick<ClientContextClient, "mark" | "markTone">;
  size?: "sm" | "md";
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex shrink-0 items-center justify-center font-semibold select-none",
      size === "md" ? "size-9 rounded-[10px] text-sm" : "size-5 rounded-[5px] text-[10px]",
      CLIENT_CONTEXT_MARK_TONES[client.markTone ?? "signal"],
    )}
  >
    {client.mark}
  </span>
);

const ClientCreateInlineForm = ({
  labels,
  onCreate,
}: {
  labels: ClientContextLabels;
  onCreate: (name: string) => void;
}) => {
  const [newName, setNewName] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setNewName("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-1.5 flex items-center gap-1.5 border-t border-border/50 pt-1.5"
    >
      <input
        type="text"
        aria-label={labels.newClientPlaceholder}
        placeholder={labels.newClientPlaceholder}
        value={newName}
        onChange={(event) => setNewName(event.target.value)}
        className="box-border h-7 min-w-0 flex-1 rounded-md border-0 bg-secondary/45 px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <button type="submit" disabled={!newName.trim()} className={clientContextPrimaryBtnClass}>
        <Plus className="size-3" aria-hidden="true" />
        {labels.addClientAction}
      </button>
    </form>
  );
};

const ClientSwitcherOption = ({
  item,
  selected,
  onSelect,
}: {
  item: ClientContextClient;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      selected
        ? "bg-secondary/80 font-medium text-foreground"
        : "bg-transparent text-foreground hover:bg-secondary/50",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <ClientMarkBadge client={item} size="sm" />
      <span className="truncate">{item.name}</span>
    </span>
    {selected && <Check className="size-3.5 shrink-0 text-signal" aria-hidden="true" />}
  </button>
);

const ClientSwitcherMenu = ({
  clients,
  activeClientId,
  labels,
  onSelect,
  onCreate,
  onClose,
}: {
  clients: readonly ClientContextClient[];
  activeClientId: string;
  labels: ClientContextLabels;
  onSelect: (clientId: string) => void;
  onCreate: (name: string) => void;
  onClose: () => void;
}) => (
  <div
    data-slot="client-context-switcher-popover"
    className="absolute top-full right-0 z-(--ui-z-popover) mt-1.5 w-64 rounded-xl bg-popover p-1.5 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-6px_rgba(0,0,0,0.12)]"
  >
    <div role="menu" aria-label={labels.clientMenuLabel} className="flex flex-col gap-0.5">
      {clients.map((item) => (
        <ClientSwitcherOption
          key={item.id}
          item={item}
          selected={item.id === activeClientId}
          onSelect={() => {
            onSelect(item.id);
            onClose();
          }}
        />
      ))}
    </div>
    <ClientCreateInlineForm
      labels={labels}
      onCreate={(name) => {
        onCreate(name);
        onClose();
      }}
    />
  </div>
);

const SyncStatusButton = ({
  variant,
  syncState,
  syncedLabel,
  labels,
  onSync,
}: {
  variant: ClientContextStyleVariant;
  syncState: "idle" | "syncing" | "just-now";
  syncedLabel?: string;
  labels: ClientContextLabels;
  onSync: () => void;
}) => {
  const text =
    syncState === "syncing"
      ? labels.syncingLabel
      : syncState === "just-now"
        ? labels.syncedJustNow
        : (syncedLabel ?? labels.syncedFallback);

  return (
    <button
      type="button"
      onClick={onSync}
      disabled={syncState === "syncing"}
      className={cn(clientContextActionBtnClass, "text-muted-foreground hover:text-foreground")}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-1.5 rounded-full",
          variant === "classic" || syncState === "just-now"
            ? "bg-success"
            : "bg-muted-foreground/50",
        )}
      />
      <span className="tabular-nums">{text}</span>
      <RefreshCw
        className={cn(
          "size-3",
          syncState === "syncing" && "animate-spin motion-reduce:animate-none",
        )}
        aria-hidden="true"
      />
    </button>
  );
};

const ClientIdentityTitle = ({ client }: { client: ClientContextClient }) => {
  const headingId = useId();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ClientMarkBadge client={client} size="md" />
      <div className="min-w-0">
        <h2
          id={headingId}
          className="m-0 truncate text-[17px] leading-snug font-semibold tracking-[-0.02em] text-foreground"
        >
          {client.name}
        </h2>
        <p className="m-0 truncate text-xs text-muted-foreground">{client.meta}</p>
      </div>
    </div>
  );
};

export const ClientContextHeader = (props: ClientContextHeaderProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismissOnOutside(menuOpen, menuRef, () => setMenuOpen(false));

  return (
    <header
      data-slot="client-context-header"
      className="flex flex-wrap items-center justify-between gap-3 px-0.5"
    >
      <ClientIdentityTitle client={props.client} />
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <SyncStatusButton
          variant={props.variant}
          syncState={props.syncState}
          syncedLabel={props.client.syncedLabel}
          labels={props.labels}
          onSync={props.onSync}
        />
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={clientContextActionBtnClass}
          >
            <span>{props.labels.switchClient}</span>
            <ChevronsUpDown className="size-3 text-muted-foreground" aria-hidden="true" />
          </button>
          {menuOpen && (
            <ClientSwitcherMenu
              clients={props.clients}
              activeClientId={props.client.id}
              labels={props.labels}
              onSelect={props.onSelectClient}
              onCreate={props.onCreateClient}
              onClose={() => setMenuOpen(false)}
            />
          )}
        </div>
      </div>
    </header>
  );
};
