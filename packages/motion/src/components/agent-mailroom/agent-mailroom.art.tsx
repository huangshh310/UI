import { Mail } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { MailroomSource, MailroomTeam } from "./agent-mailroom.types.js";

const teamPalette = [
  "var(--ui-palette-pink)",
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-purple)",
];

export function teamColor(team: MailroomTeam | undefined, index: number): string {
  if (team?.color) return team.color;
  return teamPalette[index % teamPalette.length]!;
}

function hash(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

export function MailPixelMark(props: {
  id: string;
  color?: string;
  size?: number;
  working?: boolean;
}) {
  const seed = hash(props.id);
  const size = props.size ?? 14;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color: props.color ?? "var(--mr-blue)" }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.22}
          className={cn(
            props.working && i === seed % 9 && "animate-pulse motion-reduce:animate-none",
          )}
        />
      ))}
    </svg>
  );
}

export function SourceGlyph({ source }: { source?: MailroomSource }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5"
    >
      {source?.icon ?? <Mail size={13} />}
    </span>
  );
}
