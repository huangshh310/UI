"use client";

import { Archive, Code2, FileSpreadsheet, FileText, Image, Presentation } from "lucide-react";
import { isSafeFolderDetailUrl } from "./folder-detail-screen.a-model.js";
import type {
  FolderDetailFileItem,
  FolderDetailFileKind,
  FolderDetailScreenLabels,
} from "./folder-detail-screen.types.js";
import {
  folderDetailKindBadgeVariants,
  folderDetailPreviewSurfaceClass,
} from "./folder-detail-screen.variants.js";

const FileKindIcon = ({ kind }: { kind: FolderDetailFileKind }) => {
  if (kind === "sheet") return <FileSpreadsheet className="size-3.5" aria-hidden="true" />;
  if (kind === "slide") return <Presentation className="size-3.5" aria-hidden="true" />;
  if (kind === "image") return <Image className="size-3.5" aria-hidden="true" />;
  if (kind === "code") return <Code2 className="size-3.5" aria-hidden="true" />;
  if (kind === "archive") return <Archive className="size-3.5" aria-hidden="true" />;
  return <FileText className="size-3.5" aria-hidden="true" />;
};

const FileKindPreviewGraphic = ({ file }: { file: FolderDetailFileItem }) => {
  if (file.kind === "sheet") {
    return (
      <div
        aria-hidden="true"
        className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-card p-1.5"
      >
        <span className="h-2 rounded-xs bg-success/25" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-muted" />
        <span className="h-2 rounded-xs bg-success/20" />
      </div>
    );
  }
  if (file.kind === "code") {
    return (
      <div
        aria-hidden="true"
        className="flex flex-col gap-1 rounded-lg border border-border bg-card px-2 py-1.5 font-mono text-[10px] text-muted-foreground"
      >
        <span className="truncate">{file.previewSummary ?? "export const handler = () => {}"}</span>
      </div>
    );
  }
  if (file.kind === "slide") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2"
      >
        <span className="h-2.5 w-1/2 rounded-xs bg-warning/30" />
        <span className="size-5 rounded-md bg-muted" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-2"
    >
      <span className="h-2 w-3/4 rounded-xs bg-muted" />
      <span className="h-2 w-1/2 rounded-xs bg-muted" />
    </div>
  );
};

export interface FolderDetailFilePreviewProps {
  file: FolderDetailFileItem;
  labels: FolderDetailScreenLabels;
}

export const FolderDetailFilePreview = ({ file, labels }: FolderDetailFilePreviewProps) => {
  const safeThumb = isSafeFolderDetailUrl(file.thumbnailUrl) ? file.thumbnailUrl : undefined;
  return (
    <div data-slot="folder-detail-preview" className={folderDetailPreviewSurfaceClass}>
      <div className="flex items-center justify-between gap-2">
        <span className={folderDetailKindBadgeVariants({ kind: file.kind })}>
          <FileKindIcon kind={file.kind} />
          <span>{labels.kindLabels[file.kind]}</span>
        </span>
        {file.previewMeta && (
          <span className="font-mono text-[11px] text-muted-foreground">{file.previewMeta}</span>
        )}
      </div>
      {safeThumb ? (
        <img
          src={safeThumb}
          alt=""
          aria-hidden="true"
          className="h-14 w-full rounded-lg border border-border object-cover"
        />
      ) : (
        <FileKindPreviewGraphic file={file} />
      )}
    </div>
  );
};
