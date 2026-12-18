import { File, FileText, ImageIcon, Link2, Mail, MessageSquareText, Table2 } from "lucide-react";
import type { MemoryArtifact, MemoryTool } from "./memory-graph.types.js";

function ArtifactGlyph({ artifact }: { artifact: MemoryArtifact }) {
  const kind = (artifact.kind ?? artifact.name.split(".").at(-1))?.toLowerCase();
  if (kind === "chat") return <MessageSquareText className="text-trail" />;
  if (kind === "link") return <Link2 className="text-trail-strong" />;
  if (kind === "pdf") return <FileText className="text-destructive" />;
  return fileGlyph(kind ?? "");
}

function fileGlyph(kind: string) {
  if (["email", "mail"].includes(kind)) return <Mail className="text-commit-fix" />;
  if (["xlsx", "xls", "csv"].includes(kind)) return <Table2 className="text-success" />;
  if (["docx", "doc", "txt", "md"].includes(kind))
    return <FileText className="text-trail-strong" />;
  if (["png", "jpg", "jpeg", "webp"].includes(kind)) return <ImageIcon className="text-signal" />;
  return <File />;
}

export function ArtifactMark({ artifact }: { artifact: MemoryArtifact }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-full [&_img]:size-full"
    >
      {artifact.logo ?? <ArtifactGlyph artifact={artifact} />}
    </span>
  );
}

export function ToolMark({ tool }: { tool: MemoryTool }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-xs font-semibold text-foreground [&_svg]:size-full [&_img]:size-full"
    >
      {tool.logo ?? tool.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AgentPixels({ working }: { working: boolean }) {
  return (
    <svg
      viewBox="0 0 15 15"
      className="size-3.5 fill-trail"
      data-mg-working={working ? "" : undefined}
      aria-hidden
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width={3}
          height={3}
          rx={0.6}
          key={i}
        />
      ))}
    </svg>
  );
}
