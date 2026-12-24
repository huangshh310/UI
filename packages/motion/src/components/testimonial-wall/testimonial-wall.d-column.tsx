import type { RefObject } from "react";
import {
  COLUMN_PHASE_OFFSETS,
  COLUMN_SPEED_FACTORS,
  type IndexedTestimonial,
} from "./testimonial-wall.a-model.js";
import { useWallColumnEngine } from "./testimonial-wall.b-engine.js";
import { TestimonialCard } from "./testimonial-wall.c-card.js";
import type {
  TestimonialItem,
  TestimonialWallStyleVariant,
  TestimonialWallTextLabels,
} from "./testimonial-wall.types.js";

export interface TestimonialColumnProps {
  colIndex: number;
  entries: readonly IndexedTestimonial[];
  speed: number;
  pauseOnHover: boolean;
  variant: TestimonialWallStyleVariant;
  reducedMotion: boolean;
  labels: TestimonialWallTextLabels;
  onDraggingChange?: (dragging: boolean) => void;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

function WallColumnSet({
  copyIndex,
  entries,
  variant,
  labels,
  setRef,
  onSelectItem,
}: {
  copyIndex: number;
  entries: readonly IndexedTestimonial[];
  variant: TestimonialWallStyleVariant;
  labels: TestimonialWallTextLabels;
  setRef?: RefObject<HTMLUListElement | null>;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}) {
  const isDuplicate = copyIndex > 0;
  const itemGap = variant === "classic" ? "pb-4" : "pb-3.5";

  return (
    <ul
      ref={setRef}
      data-tw-set={copyIndex}
      aria-hidden={isDuplicate ? true : undefined}
      inert={isDuplicate ? true : undefined}
      className="m-0 flex shrink-0 list-none flex-col p-0"
    >
      {entries.map((entry) => (
        <li
          key={`${copyIndex}-${entry.item.id ?? `${entry.originalIndex}-${entry.item.name}`}`}
          className={itemGap}
        >
          <TestimonialCard
            item={entry.item}
            originalIndex={entry.originalIndex}
            variant={variant}
            decorativeCopy={isDuplicate}
            labels={labels}
            onSelectItem={onSelectItem}
          />
        </li>
      ))}
    </ul>
  );
}

const resolveColumnKinematics = (colIndex: number, speed: number) => ({
  speed: speed * (COLUMN_SPEED_FACTORS[colIndex % COLUMN_SPEED_FACTORS.length] ?? 1),
  phaseRatio: COLUMN_PHASE_OFFSETS[colIndex % COLUMN_PHASE_OFFSETS.length] ?? 0,
  dirSign: (colIndex % 2 === 1 ? -1 : 1) as 1 | -1,
});

export function TestimonialColumn(props: TestimonialColumnProps) {
  const kinematics = resolveColumnKinematics(props.colIndex, props.speed);
  const { viewRef, trackRef, firstSetRef, copies, dragging, handlers } = useWallColumnEngine({
    ...kinematics,
    pauseOnHover: props.pauseOnHover,
    reducedMotion: props.reducedMotion,
    onDraggingChange: props.onDraggingChange,
  });

  if (props.reducedMotion) {
    return (
      <div data-tw-col={props.colIndex} className="flex min-w-0 flex-col">
        <WallColumnSet
          copyIndex={0}
          entries={props.entries}
          variant={props.variant}
          labels={props.labels}
          onSelectItem={props.onSelectItem}
        />
      </div>
    );
  }

  const copyIndices = Array.from({ length: copies }, (_, idx) => idx);
  const cursorClass = dragging ? "cursor-grabbing" : "cursor-grab";
  return (
    <div
      ref={viewRef}
      data-tw-col={props.colIndex}
      data-dragging={dragging ? "true" : undefined}
      className={`relative h-full min-w-0 overflow-hidden touch-pan-y select-none ${cursorClass}`}
      {...handlers}
    >
      <div ref={trackRef} data-tw-track="" className="flex flex-col will-change-transform">
        {copyIndices.map((copyIndex) => (
          <WallColumnSet
            key={copyIndex}
            copyIndex={copyIndex}
            entries={props.entries}
            variant={props.variant}
            labels={props.labels}
            setRef={copyIndex === 0 ? firstSetRef : undefined}
            onSelectItem={props.onSelectItem}
          />
        ))}
      </div>
    </div>
  );
}
