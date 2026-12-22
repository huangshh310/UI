import { cn } from "@matt-ui/utils";
import {
  CodeXml,
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  Folder,
  Image as ImageIcon,
  Link2,
} from "lucide-react";
import type {
  CollaborationStreamLabels,
  StreamAgent,
  StreamAttachment,
} from "./collaboration-stream.types.js";

const patterns = ["111010101", "111000111", "000111111", "101101010", "110011110", "101010101"];
const ink = [
  "text-palette-purple",
  "text-palette-cyan",
  "text-palette-blue",
  "text-palette-orange",
  "text-palette-green",
  "text-palette-pink",
];
export function streamAgentName(
  agents: readonly StreamAgent[],
  id: string,
  labels?: Pick<CollaborationStreamLabels, "self" | "everyone">,
) {
  if (id === "you") return labels?.self ?? "你";
  if (id === "all") return labels?.everyone ?? "所有人";
  return agents.find((agent) => agent.id === id)?.name ?? id;
}
export function StreamMark({
  agents,
  id,
  size,
  typing,
}: {
  agents: readonly StreamAgent[];
  id: string;
  size: number;
  typing?: boolean;
}) {
  const index = agents.findIndex((agent) => agent.id === id);
  const shape = index < 0 ? "111111111" : patterns[index % patterns.length]!;
  const avatar = agents[index]?.avatar;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 align-middle",
        avatar ? "place-items-center overflow-hidden [&>svg]:size-full" : "grid-cols-3 grid-rows-3",
        index < 0 ? "text-foreground" : ink[index % ink.length],
      )}
      style={{ width: size, height: size, gap: size / 10 }}
    >
      {avatar ??
        Array.from(shape, (cell, i) => (
          <span
            key={i}
            className={cn(cell === "1" && "bg-current", typing && "motion-safe:animate-pulse")}
            style={
              typing ? { animationDelay: `calc(var(--ui-duration-slow) * ${i / 3})` } : undefined
            }
          />
        ))}
    </span>
  );
}
const fileIcons = {
  folder: Folder,
  table: FileSpreadsheet,
  file: File,
  code: FileCode,
  tool: CodeXml,
  link: Link2,
  document: FileText,
  image: ImageIcon,
};
export function streamFileKind({
  kind,
  label,
}: StreamAttachment): NonNullable<StreamAttachment["kind"]> {
  if (kind) return kind;
  if (label.endsWith("/")) return "folder";
  const suffix = label.slice(-6).toLowerCase();
  if (/\.(csv|xlsx?|tsv)$/.test(suffix)) return "table";
  if (/\.(jpg|jpeg|png|webp|gif)$/.test(suffix)) return "image";
  if (/\.(md|docx?|pdf|txt)$/.test(suffix)) return "document";
  return "file";
}
export function StreamFileIcon({
  attachment,
  size,
}: {
  attachment: StreamAttachment;
  size: number;
}) {
  const Icon = fileIcons[streamFileKind(attachment)];
  return <Icon size={size} className="shrink-0" aria-hidden />;
}
