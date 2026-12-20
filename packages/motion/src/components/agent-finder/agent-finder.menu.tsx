import { ContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@matt-ui/utils";
import { Copy, Eye, FolderOpen, Info, Pause, Play, RotateCw, Trash2 } from "lucide-react";
import type { ReactElement } from "react";
import { useFinderText } from "./agent-finder.context.js";
import type { FinderEntry } from "./agent-finder.model.js";
import type { FinderAction } from "./agent-finder.types.js";

const commandIcons = {
  open: FolderOpen,
  info: Info,
  "quick-look": Eye,
  pause: Pause,
  start: Play,
  restart: RotateCw,
  duplicate: Copy,
  "copy-id": Copy,
  retry: RotateCw,
  "copy-request": Copy,
  "copy-response": Copy,
  remove: Trash2,
} as const;
const agentCommands = (agent: FinderEntry["agent"], entries: FinderAction[]) => {
  if (agent.status === "running") entries.push("pause");
  if (!agent.status || agent.status === "idle" || agent.status === "waiting") entries.push("start");
  entries.push(agent.status === "failed" ? "retry" : "restart");
};
const actionsFor = ({ agent, file }: FinderEntry, mutable: boolean) => {
  const entries: FinderAction[] = ["open", "info"];
  if (file) {
    entries.push("quick-look");
    if (file.failed && mutable) entries.push("retry");
    if (file.request !== undefined) entries.push("copy-request");
    if (file.response !== undefined) entries.push("copy-response");
  } else {
    if (mutable) agentCommands(agent, entries);
    entries.push("copy-id");
  }
  if (mutable) entries.push("duplicate", "remove");
  return entries;
};

interface MenuProps {
  children: ReactElement;
  entry: FinderEntry;
  mutable: boolean;
  select: () => void;
  action: (id: FinderAction) => void;
}
export const EntryMenu = ({ children, entry, mutable, select, action }: MenuProps) => {
  const { labels } = useFinderText();
  return (
    <ContextMenu.Root
      onOpenChange={(open) => {
        if (open) select();
      }}
    >
      <ContextMenu.Trigger render={children} />
      <ContextMenu.Portal>
        <ContextMenu.Positioner className="z-(--ui-z-popover) outline-none">
          <ContextMenu.Popup className="box-border w-48 max-w-[var(--available-width)] rounded-xl border border-solid border-border bg-popover p-1 font-sans text-xs text-popover-foreground shadow-lg outline-none">
            {actionsFor(entry, mutable).map((id) => {
              const title = labels.actions[id];
              const Icon = commandIcons[id];
              return (
                <ContextMenu.Item
                  key={id}
                  label={title}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 outline-none data-highlighted:bg-accent [@media(pointer:coarse)]:py-2.5",
                    id === "remove" && "text-destructive",
                  )}
                  onClick={() => action(id)}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {title}
                </ContextMenu.Item>
              );
            })}
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
};
