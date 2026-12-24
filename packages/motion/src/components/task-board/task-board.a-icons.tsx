import { useState } from "react";
import { extractInitials, sanitizeAvatarSrc } from "./task-board.a-model.js";
import type {
  TaskBoardStyleVariant,
  TaskPerson,
  TaskPriorityLevel,
  TaskStatusIconKind,
} from "./task-board.types.js";

export function StatusGlyph({
  icon = "todo",
  variant = "clean",
}: {
  icon?: TaskStatusIconKind;
  variant?: TaskBoardStyleVariant;
}) {
  const accent = variant === "classic" && icon !== "todo" ? "text-signal" : "text-muted-foreground";
  if (icon === "done") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-3.5 shrink-0 ${accent}`}>
        <rect x="2" y="2" width="12" height="12" rx="3.5" className="fill-current" />
        <path
          d="M5.2 8.2 7.1 10.1 11 6.1"
          fill="none"
          stroke="var(--ui-card)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-3.5 shrink-0 fill-none stroke-current ${accent}`}
      strokeWidth="1.4"
    >
      {icon === "review" ? (
        <>
          <circle cx="8" cy="8" r="5.5" strokeDasharray="2.2 2.2" />
          <circle cx="8" cy="8" r="2.2" className="fill-current stroke-none" />
        </>
      ) : icon === "progress" ? (
        <>
          <circle cx="8" cy="8" r="5.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v3.2l2.1 1.3" />
        </>
      ) : (
        <rect x="2.5" y="2.5" width="11" height="11" rx="3" />
      )}
    </svg>
  );
}

const priorityActiveColor = (level: TaskPriorityLevel, variant: TaskBoardStyleVariant): string => {
  if (variant === "classic") return "text-foreground";
  if (level === 3) return "text-palette-red";
  if (level === 2) return "text-palette-amber";
  if (level === 1) return "text-palette-blue";
  return "text-muted-foreground";
};

export function PriorityGlyph({
  priority,
  variant = "clean",
}: {
  priority: TaskPriorityLevel;
  variant?: TaskBoardStyleVariant;
}) {
  if (priority === 4) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`size-3.5 shrink-0 ${variant === "classic" ? "text-foreground" : "text-palette-red"}`}
      >
        <rect x="2" y="2" width="12" height="12" rx="3" className="fill-current" />
        <path d="M8 5v4" stroke="var(--ui-card)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="8" cy="11.3" r="0.9" fill="var(--ui-card)" />
      </svg>
    );
  }
  const activeColor = priorityActiveColor(priority, variant);
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <rect
        x="2.2"
        y="9.5"
        width="2.6"
        height="4"
        rx="0.7"
        className={priority >= 1 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
      <rect
        x="6.7"
        y="6.5"
        width="2.6"
        height="7"
        rx="0.7"
        className={priority >= 2 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
      <rect
        x="11.2"
        y="3.5"
        width="2.6"
        height="10"
        rx="0.7"
        className={priority >= 3 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
    </svg>
  );
}

export function SubtaskProgressRing({ done, total }: { done: number; total: number }) {
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const r = 5;
  const circ = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3 shrink-0 -rotate-90">
      <circle cx="7" cy="7" r={r} fill="none" stroke="var(--ui-border-strong)" strokeWidth="1.6" />
      <circle
        cx="7"
        cy="7"
        r={r}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth="1.6"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - ratio)}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TaskAvatar({ person, size = "sm" }: { person?: TaskPerson; size?: "sm" | "xs" }) {
  const [failed, setFailed] = useState(false);
  if (!person) return null;
  const dim = size === "xs" ? "size-4 text-[9px]" : "size-5 text-[10px]";
  const safeSrc = !failed ? sanitizeAvatarSrc(person.avatar) : undefined;
  if (safeSrc) {
    return (
      <img
        src={safeSrc}
        alt={person.name}
        title={person.name}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]`}
      />
    );
  }
  return (
    <span
      title={person.name}
      aria-label={person.name}
      style={person.tint ? { backgroundColor: person.tint } : undefined}
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${
        person.tint ? "" : "bg-signal"
      }`}
    >
      {extractInitials(person.name)}
    </span>
  );
}
