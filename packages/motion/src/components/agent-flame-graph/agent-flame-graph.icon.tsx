import { Cpu, Terminal } from "lucide-react";
import type { FlameNode } from "./agent-flame-graph.types.js";

function PixelMark({ id }: { id: string }) {
  let hash = 17;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span className="grid size-3 grid-cols-3 gap-[1.5px] text-(--fg-blue)">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="rounded-[20%] bg-current"
          style={{ opacity: (hash >> i) & 1 ? 1 : 0.24 }}
        />
      ))}
    </span>
  );
}
export function FlameIcon({ node }: { node: FlameNode }) {
  const Icon = node.kind === "llm" ? Cpu : Terminal;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
    >
      {node.icon ?? (node.kind === "agent" ? <PixelMark id={node.id} /> : <Icon size={12} />)}
    </span>
  );
}
