"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useId, useMemo, useState } from "react";
import { buildHandoffPixelGrid, HOQ_MAX_VISIBLE_AGENTS } from "./handoff-request.a-model.js";
import type { HandoffAgent, HandoffRequestLabels } from "./handoff-request.types.js";
import { HOQ_CHIP_SPRING, HOQ_CLS, hoqChipButtonClass } from "./handoff-request.variants.js";

const PIXEL_CELL_POS = [1.4, 5.1, 8.8] as const;

function AgentPixelGridSvg({ seedKey, color }: { seedKey: string; color?: string }) {
  const cells = useMemo(() => buildHandoffPixelGrid(seedKey), [seedKey]);
  const fill = color ?? "var(--ui-palette-blue)";
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-agent-pixels"
      className="block size-3 shrink-0"
    >
      {cells.map((active, idx) =>
        active ? (
          <rect
            key={idx}
            x={PIXEL_CELL_POS[idx % 3]}
            y={PIXEL_CELL_POS[Math.floor(idx / 3)]}
            width={2.5}
            height={2.5}
            rx={0.55}
            fill={fill}
          />
        ) : null,
      )}
    </svg>
  );
}

function HumanPixelGridSvg() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-human-pixels"
      className="block size-3 shrink-0"
    >
      {PIXEL_CELL_POS.map((y, row) =>
        PIXEL_CELL_POS.map((x, col) => (
          <rect
            key={`${row}-${col}`}
            x={x}
            y={y}
            width={2.5}
            height={2.5}
            rx={0.55}
            fill="var(--ui-foreground)"
          />
        )),
      )}
    </svg>
  );
}

interface AvatarChipProps {
  chipKey: string;
  slot: string;
  label: string;
  ariaLabel?: string;
  dimmed: boolean;
  overflow?: boolean;
  hovered: boolean;
  tooltipId: string;
  zIndex: number;
  reducedMotion: boolean;
  animatedEntry?: boolean;
  onHoverChange: (key: string | null) => void;
  children: ReactNode;
}

function AvatarChip(p: AvatarChipProps) {
  const show = () => p.onHoverChange(p.chipKey);
  const hide = () => p.onHoverChange(null);
  const slideIn = p.animatedEntry && !p.reducedMotion;
  return (
    <motion.li
      layout={!p.reducedMotion}
      initial={slideIn ? { opacity: 0, x: -8, scale: 0.72 } : false}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={slideIn ? { opacity: 0, x: -8, scale: 0.72 } : { opacity: 0 }}
      transition={p.reducedMotion ? { duration: 0 } : HOQ_CHIP_SPRING}
      style={{ zIndex: p.hovered ? 25 : p.zIndex }}
      className={HOQ_CLS.avatarItem}
    >
      <button
        type="button"
        data-slot={p.slot}
        data-dimmed={p.dimmed ? "true" : "false"}
        aria-label={p.ariaLabel ?? p.label}
        aria-describedby={p.hovered ? p.tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={hoqChipButtonClass(p.dimmed, p.hovered, p.overflow)}
      >
        {p.children}
      </button>
      {p.hovered ? (
        <span
          id={p.tooltipId}
          role="tooltip"
          data-slot="hoq-chip-tooltip"
          className={HOQ_CLS.avatarTooltip}
        >
          {p.label}
        </span>
      ) : null}
    </motion.li>
  );
}

interface AgentChipListProps {
  visible: readonly HandoffAgent[];
  overflow: readonly HandoffAgent[];
  isTaken: boolean;
  hoveredKey: string | null;
  idPrefix: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
  onHoverChange: (key: string | null) => void;
}

function AgentChipList(p: AgentChipListProps) {
  const overflowNames = p.overflow.map((agent) => agent.name).join("、");
  return (
    <>
      {p.visible.map((agent, index) => {
        const key = agent.id ?? `${agent.name}-${index}`;
        const seed = agent.id ?? agent.name;
        return (
          <AvatarChip
            key={key}
            chipKey={key}
            slot="hoq-agent-chip"
            label={agent.name}
            dimmed={p.isTaken}
            hovered={p.hoveredKey === key}
            tooltipId={`${p.idPrefix}-agent-${index}`}
            zIndex={8 - index}
            reducedMotion={p.reducedMotion}
            onHoverChange={p.onHoverChange}
          >
            {agent.icon ?? <AgentPixelGridSvg seedKey={seed} color={agent.color} />}
          </AvatarChip>
        );
      })}
      {p.overflow.length > 0 ? (
        <AvatarChip
          chipKey="overflow"
          slot="hoq-overflow-chip"
          label={overflowNames}
          ariaLabel={p.labels.overflowAgentsAria(p.overflow.length, overflowNames)}
          dimmed={p.isTaken}
          overflow
          hovered={p.hoveredKey === "overflow"}
          tooltipId={`${p.idPrefix}-overflow`}
          zIndex={1}
          reducedMotion={p.reducedMotion}
          onHoverChange={p.onHoverChange}
        >
          +{p.overflow.length}
        </AvatarChip>
      ) : null}
    </>
  );
}

export interface HandoffAvatarStackProps {
  agents: readonly HandoffAgent[];
  isTaken: boolean;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
}

export function HandoffAvatarStack(p: HandoffAvatarStackProps) {
  const idPrefix = useId();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const visible = p.agents.slice(0, HOQ_MAX_VISIBLE_AGENTS);
  const overflow = p.agents.slice(HOQ_MAX_VISIBLE_AGENTS);
  if (!p.isTaken && visible.length === 0) return null;

  return (
    <ul
      aria-label={p.labels.agentsListLabel}
      data-slot="hoq-avatars"
      className={HOQ_CLS.avatarList}
    >
      <AnimatePresence initial={false}>
        {p.isTaken ? (
          <AvatarChip
            key="human"
            chipKey="human"
            slot="hoq-human-chip"
            label={p.labels.humanName}
            dimmed={false}
            hovered={hoveredKey === "human"}
            tooltipId={`${idPrefix}-human`}
            zIndex={10}
            reducedMotion={p.reducedMotion}
            animatedEntry
            onHoverChange={setHoveredKey}
          >
            <HumanPixelGridSvg />
          </AvatarChip>
        ) : null}
      </AnimatePresence>
      <AgentChipList
        visible={visible}
        overflow={overflow}
        isTaken={p.isTaken}
        hoveredKey={hoveredKey}
        idPrefix={idPrefix}
        labels={p.labels}
        reducedMotion={p.reducedMotion}
        onHoverChange={setHoveredKey}
      />
    </ul>
  );
}
