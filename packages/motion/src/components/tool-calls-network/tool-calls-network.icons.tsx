import { Database, FileText, GitBranch, Globe, Search, Terminal, Wrench } from "lucide-react";
import type { NetworkCall } from "./tool-calls-network.types.js";

function SunburstModelIcon() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-commit-release" viewBox="0 0 16 16">
      {rays.map((deg) => (
        <line
          key={deg}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.7"
          transform={`rotate(${deg} 8 8)`}
          x1="8"
          x2="8"
          y1="2.2"
          y2="5.4"
        />
      ))}
    </svg>
  );
}

function DiamondModelIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" viewBox="0 0 16 16">
      <path d="M8 1.4L9.9 6.1L14.6 8L9.9 9.9L8 14.6L6.1 9.9L1.4 8L6.1 6.1Z" fill="currentColor" />
    </svg>
  );
}

function HexModelIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-foreground" viewBox="0 0 16 16">
      <polygon
        fill="none"
        points="8,1.8 13.4,4.9 13.4,11.1 8,14.2 2.6,11.1 2.6,4.9"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="8" fill="currentColor" r="2.1" />
    </svg>
  );
}

const TOOL_ICON_RULES: readonly {
  tokens: readonly string[];
  Icon: typeof Wrench;
  tone: string;
}[] = [
  { tokens: ["git"], Icon: GitBranch, tone: "text-foreground/85" },
  { tokens: ["shell", "bash", "exec"], Icon: Terminal, tone: "text-foreground/85" },
  { tokens: ["browser", "web", "http"], Icon: Globe, tone: "text-trail-strong" },
  { tokens: ["metric", "sql", "query", "db"], Icon: Database, tone: "text-warning" },
  { tokens: ["doc", "notion", "file", "page"], Icon: FileText, tone: "text-context-file" },
  { tokens: ["search"], Icon: Search, tone: "text-trail-strong" },
];

export function CallBrandIcon({ call }: { call: NetworkCall }) {
  const key = call.name.toLowerCase();
  if (call.kind === "llm") {
    if (["claude", "sonnet", "opus"].some((t) => key.includes(t))) return <SunburstModelIcon />;
    return key.includes("gemini") ? <DiamondModelIcon /> : <HexModelIcon />;
  }
  const hit = TOOL_ICON_RULES.find((rule) => rule.tokens.some((t) => key.includes(t)));
  const Icon = hit?.Icon ?? Wrench;
  const tone = hit?.tone ?? "text-muted-foreground";
  return <Icon aria-hidden="true" className={`size-3.5 shrink-0 ${tone}`} />;
}

export function AgentPixelMark({ color }: { color?: string }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.35, 1, 0.35, 1, 0.25, 1, 0.35, 1, 0.35];
  return (
    <span aria-hidden="true" className="inline-grid size-2.5 shrink-0 grid-cols-3 gap-[1px]">
      {opacities.map((opacity, idx) => (
        <span className="rounded-[0.5px]" key={idx} style={{ backgroundColor: fill, opacity }} />
      ))}
    </span>
  );
}
