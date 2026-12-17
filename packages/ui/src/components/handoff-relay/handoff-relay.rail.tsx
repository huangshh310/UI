import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, useRef, useState } from "react";
import { RelayAgentCardPopup } from "./handoff-relay.card.js";
import { RelayPixelMark } from "./handoff-relay.glyph.js";
import type { RelayAgentSnapshot } from "./handoff-relay.model.js";
import { relayStatusBadge } from "./handoff-relay.variants.js";

function RelayConnectorLine({
  lit,
  paused,
  index,
}: {
  lit: boolean;
  paused: boolean;
  index: number;
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="relay-connector"
      data-lit={lit ? "true" : undefined}
      className="relative mt-[18px] h-[2px] min-w-5 flex-1 overflow-hidden rounded-full bg-border"
    >
      {lit && (
        <>
          <span className="absolute inset-0 bg-trail" />
          <span
            data-slot="relay-spark"
            data-paused={paused ? "true" : undefined}
            className="absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/90 to-transparent"
            style={{ animationDelay: `${index * 0.45}s` }}
          />
        </>
      )}
    </div>
  );
}

function buildAgentAriaLabel(snap: RelayAgentSnapshot): string {
  return [snap.agent.name, snap.agent.role, snap.agent.model]
    .filter(Boolean)
    .concat(relayStatusBadge[snap.status].label)
    .join("，");
}

function RelayAgentTileFace({ snap }: { snap: RelayAgentSnapshot }) {
  const isWorking = snap.status === "working";
  return (
    <>
      <span
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-xl bg-card ring-1 transition-shadow duration-(--ui-duration-fast)",
          isWorking ? "shadow-sm ring-trail/55" : "shadow-2xs ring-border group-hover:ring-input",
        )}
      >
        <RelayPixelMark agentId={snap.agent.id} tone={snap.tone} status={snap.status} />
      </span>
      <span className="flex max-w-[80px] flex-col items-center text-center">
        <span
          data-slot="relay-agent-name"
          data-working={isWorking ? "true" : undefined}
          className="w-full truncate text-[12px] leading-4 font-semibold text-foreground"
        >
          {snap.agent.name}
        </span>
        {snap.agent.role && (
          <span className="w-full truncate text-[11px] leading-3.5 text-muted-foreground">
            {snap.agent.role}
          </span>
        )}
      </span>
    </>
  );
}

function RelayAgentTileButton({
  snap,
  tabbable,
  registerRef,
  onFocusIndex,
  onKeyMove,
  controlled,
  formatCost,
  onJump,
}: {
  snap: RelayAgentSnapshot;
  tabbable: boolean;
  registerRef: (el: HTMLButtonElement | null) => void;
  onFocusIndex: () => void;
  onKeyMove: (event: KeyboardEvent<HTMLButtonElement>) => void;
  controlled: boolean;
  formatCost: (amount: number) => string;
  onJump: (ms: number) => void;
}) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        ref={registerRef}
        tabIndex={tabbable ? 0 : -1}
        aria-label={buildAgentAriaLabel(snap)}
        onFocus={onFocusIndex}
        onKeyDown={onKeyMove}
        data-slot="relay-agent-node"
        data-status={snap.status}
        className={cn(
          "group m-0 flex min-w-[72px] shrink-0 cursor-pointer appearance-none flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent px-1.5 py-1 font-sans outline-none transition-opacity duration-(--ui-duration-normal) focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          snap.status === "waiting" && "opacity-55 hover:opacity-80",
        )}
      >
        <RelayAgentTileFace snap={snap} />
      </BasePopover.Trigger>
      <RelayAgentCardPopup
        snap={snap}
        controlled={controlled}
        formatCost={formatCost}
        onJump={onJump}
      />
    </BasePopover.Root>
  );
}

function resolveRailMove(key: string, index: number, total: number): number | null {
  if (key === "ArrowRight") return Math.min(total - 1, index + 1);
  if (key === "ArrowLeft") return Math.max(0, index - 1);
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

export interface RelayAgentRailProps {
  snapshots: readonly RelayAgentSnapshot[];
  paused: boolean;
  controlled: boolean;
  formatCost: (amount: number) => string;
  onJump: (ms: number) => void;
}

export function RelayAgentRail(props: RelayAgentRailProps) {
  const { snapshots, paused, controlled, formatCost, onJump } = props;
  const [rovingIndex, setRovingIndex] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyMove = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveRailMove(event.key, index, snapshots.length);
    if (next === null) return;
    event.preventDefault();
    setRovingIndex(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 智能体接力轨道为 WAI-ARIA group；fieldset 会引入表单联想
      role="group"
      aria-label="智能体接力轨道"
      data-slot="relay-rail"
      className="flex items-start gap-1 overflow-x-auto px-4 py-3.5 [scrollbar-width:thin]"
    >
      {snapshots.map((snap, index) => {
        const nextSnap = snapshots[index + 1];
        const connectorLit = nextSnap !== undefined && nextSnap.status !== "waiting";
        return (
          <div
            key={snap.agent.id}
            className={cn("flex items-start", nextSnap ? "min-w-0 flex-1" : "shrink-0")}
          >
            <RelayAgentTileButton
              snap={snap}
              tabbable={index === Math.min(rovingIndex, Math.max(0, snapshots.length - 1))}
              registerRef={(el) => {
                refs.current[index] = el;
              }}
              onFocusIndex={() => setRovingIndex(index)}
              onKeyMove={(e) => handleKeyMove(index, e)}
              controlled={controlled}
              formatCost={formatCost}
              onJump={onJump}
            />
            {nextSnap && <RelayConnectorLine lit={connectorLit} paused={paused} index={index} />}
          </div>
        );
      })}
    </div>
  );
}
