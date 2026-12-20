"use client";

import { cn } from "@matt-ui/utils";
import type { AdventDoorColor, AdventDoorItem, AdventDoorState } from "./advent-doors.types.js";
import {
  adventCell,
  adventCellLabel,
  adventDoor,
  adventDoorShake,
} from "./advent-doors.variants.js";

interface AdventDoorCellProps {
  door: AdventDoorItem;
  state: AdventDoorState;
  color: AdventDoorColor;
  shaking: boolean;
  label: string;
  onActivate: (door: AdventDoorItem) => void;
  onShakeEnd: () => void;
}

export const AdventDoorCell = ({
  door,
  state,
  color,
  shaking,
  label,
  onActivate,
  onShakeEnd,
}: AdventDoorCellProps) => (
  <div data-slot="advent-doors-cell" className={adventCell}>
    <div aria-hidden={state !== "open"} className="flex flex-col items-center gap-0.5">
      {door.icon && (
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center [&_svg]:size-full"
        >
          {door.icon}
        </span>
      )}
      <span className={adventCellLabel}>{door.label}</span>
    </div>
    <button
      type="button"
      data-slot="advent-doors-door"
      data-state={state}
      aria-label={label}
      aria-expanded={state === "locked" ? undefined : state === "open"}
      onClick={() => onActivate(door)}
      onAnimationEnd={onShakeEnd}
      style={{ backgroundColor: color.background, color: color.foreground }}
      className={cn(adventDoor, shaking && adventDoorShake)}
    >
      {door.day}
    </button>
  </div>
);
