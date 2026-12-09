"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { Marker, MarkerContent, MarkerIcon } from "@matt-ui/ui";

interface ChangedFileRow {
  path: string;
  status: "added" | "modified" | "removed";
  diff: string;
}

const CHANGED_FILES: ChangedFileRow[] = [
  { path: "src/lib/rate-limit.ts", status: "added", diff: "+64" },
  { path: "src/app/api/send/route.ts", status: "modified", diff: "+18 -4" },
  { path: "src/db/schema.ts", status: "modified", diff: "+6 -1" },
  { path: "src/lib/legacy-throttle.ts", status: "removed", diff: "-91" },
  { path: "README.md", status: "modified", diff: "+3" },
];

const STATUS_META = {
  added: {
    icon: Plus,
    label: "新增",
    badgeClass: "bg-success/14 text-success dark:bg-success/16",
  },
  modified: {
    icon: Pencil,
    label: "修改",
    badgeClass: "bg-info/12 text-info dark:bg-info/16",
  },
  removed: {
    icon: Trash2,
    label: "删除",
    badgeClass: "bg-destructive/12 text-destructive dark:bg-destructive/15",
  },
} as const;

export default function MarkerChangedFilesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2.5">
      {CHANGED_FILES.map((file) => {
        const meta = STATUS_META[file.status];
        const Icon = meta.icon;
        return (
          <Marker key={file.path} variant="border">
            <MarkerIcon>
              <Icon />
            </MarkerIcon>
            <MarkerContent className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate font-mono text-xs text-foreground">
                {file.path}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span
                  className={`inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                <span className="w-12 text-right font-mono text-xs text-muted-foreground tabular-nums">
                  {file.diff}
                </span>
              </span>
            </MarkerContent>
          </Marker>
        );
      })}
    </div>
  );
}
