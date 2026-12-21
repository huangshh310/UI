"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { buildAvatarStyle, getPersonInitials } from "./live-list.model.js";
import { LiveProgressPie, LiveRollingText } from "./live-list.rolling.js";
import type { LiveListLabels, LivePerson } from "./live-list.types.js";
import {
  LIVE_LIST_DEFAULTS,
  LIVE_LIST_EASE,
  LIVE_LIST_NEW_PILL_CLASS,
} from "./live-list.variants.js";

export const LiveAvatar = ({
  person,
  size,
  ringClassName,
}: {
  person: LivePerson;
  size: "sm" | "md";
  ringClassName?: string;
}) => (
  <span
    title={person.name}
    aria-hidden="true"
    style={buildAvatarStyle(person.hue)}
    className={cn(
      "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-[-0.02em]",
      size === "md" ? "size-[22px] text-[9px]" : "size-5 text-[8px]",
      ringClassName,
    )}
  >
    {getPersonInitials(person)}
  </span>
);

const LiveAvatarStack = ({
  people,
  labels,
}: {
  people: readonly LivePerson[];
  labels: LiveListLabels;
}) => {
  const visible = people.slice(0, LIVE_LIST_DEFAULTS.maxVisibleAvatars);
  const overflow = Math.max(0, people.length - LIVE_LIST_DEFAULTS.maxVisibleAvatars);
  return (
    <ul
      aria-label={labels.participantsAria}
      className="m-0 flex shrink-0 list-none items-center -space-x-[3px] p-0"
    >
      {visible.map((person) => (
        <li key={person.id} className="inline-flex">
          <LiveAvatar person={person} size="md" ringClassName="ring-2 ring-muted" />
          <span className="sr-only">{person.name}</span>
        </li>
      ))}
      {overflow > 0 && (
        <li className="inline-flex">
          <span
            aria-hidden="true"
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-accent text-[9.5px] font-medium text-foreground ring-2 ring-muted"
          >
            +{overflow}
          </span>
          <span className="sr-only">{labels.morePeopleAria(overflow)}</span>
        </li>
      )}
    </ul>
  );
};

export const LiveHeader = ({
  title,
  finishedCount,
  totalCount,
  people,
  labels,
}: {
  title: string;
  finishedCount: number;
  totalCount: number;
  people: readonly LivePerson[];
  labels: LiveListLabels;
}) => (
  <div
    data-slot="live-list-header"
    className="flex h-[46px] items-center justify-between gap-2 pl-3 pr-2"
  >
    <div className="min-w-0 flex-1">
      <div className="truncate text-[13px] font-medium leading-tight text-foreground">{title}</div>
      <p
        data-slot="live-list-progress"
        aria-live="polite"
        className="mt-1 flex items-center gap-1.5 text-[12px] leading-none text-muted-foreground"
      >
        <LiveProgressPie done={finishedCount} total={totalCount} />
        <span className="inline-flex items-baseline">
          <LiveRollingText value={finishedCount} proportional />
          <span>{labels.progressSuffix(totalCount)}</span>
        </span>
      </p>
    </div>
    {people.length > 0 && <LiveAvatarStack people={people} labels={labels} />}
  </div>
);

const PillAvatarRow = ({ contributors }: { contributors: readonly LivePerson[] }) =>
  contributors.length === 0 ? null : (
    <span className="flex items-center -space-x-1">
      {contributors.map((person) => (
        <LiveAvatar
          key={person.id}
          person={person}
          size="sm"
          ringClassName="ring-[1.5px] ring-foreground"
        />
      ))}
    </span>
  );

export const LiveNewPill = ({
  count,
  contributors,
  labels,
  onFlush,
}: {
  count: number;
  contributors: readonly LivePerson[];
  labels: LiveListLabels;
  onFlush: () => void;
}) => {
  const reduced = Boolean(useReducedMotion());
  const motionTransition = reduced ? { duration: 0 } : { duration: 0.18, ease: LIVE_LIST_EASE };
  return (
    <AnimatePresence>
      {count > 0 && (
        <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2">
          <motion.button
            key="new-pill"
            type="button"
            data-slot="live-list-new-pill"
            aria-label={labels.newPillAria(count)}
            onClick={onFlush}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5, scale: 0.96 }}
            transition={motionTransition}
            whileTap={reduced ? undefined : { scale: 0.96 }}
            className={cn("pointer-events-auto", LIVE_LIST_NEW_PILL_CLASS)}
          >
            <PillAvatarRow contributors={contributors} />
            <span className="inline-flex items-baseline gap-1">
              <LiveRollingText value={count} proportional />
              <span>{labels.newPillSuffix}</span>
            </span>
          </motion.button>
        </div>
      )}
    </AnimatePresence>
  );
};
