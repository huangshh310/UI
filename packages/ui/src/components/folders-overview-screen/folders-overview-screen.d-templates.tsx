"use client";

import { ArrowUpRight, FileStack } from "lucide-react";
import { formatFoldersOverviewNumber } from "./folders-overview-screen.a-model.js";
import type {
  FoldersOverviewScreenLabels,
  FoldersOverviewTemplateItem,
} from "./folders-overview-screen.types.js";
import {
  foldersOverviewBadgeVariants,
  foldersOverviewTemplateCardClass,
  foldersOverviewToneVariants,
} from "./folders-overview-screen.variants.js";

export interface FoldersOverviewTemplatesProps {
  templates: readonly FoldersOverviewTemplateItem[];
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

interface FolderTemplateCardProps {
  template: FoldersOverviewTemplateItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

const FolderTemplateFooter = ({
  fileCount,
  labels,
  formatValue,
}: {
  fileCount?: number;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="mt-auto flex w-full items-center justify-between gap-2 pt-1 text-xs">
    <span className="font-mono text-muted-foreground">
      {fileCount !== undefined
        ? labels.templateFilesCount(formatFoldersOverviewNumber(fileCount, formatValue))
        : ""}
    </span>
    <span className="inline-flex items-center gap-1 font-medium text-info">
      <span>{labels.useTemplateAction}</span>
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </span>
  </div>
);

const FolderTemplateCard = (p: FolderTemplateCardProps) => (
  <button
    type="button"
    data-slot="folders-overview-template-card"
    data-template-id={p.template.id}
    onClick={() => p.onUseTemplate?.(p.template)}
    className={foldersOverviewTemplateCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <span
        className={foldersOverviewToneVariants({
          tone: p.template.tone ?? "neutral",
          size: "sm",
        })}
        aria-hidden="true"
      >
        <FileStack className="size-4" />
      </span>
      {p.template.category && (
        <span className={foldersOverviewBadgeVariants({ kind: "category" })}>
          {p.template.category}
        </span>
      )}
    </div>
    <div className="min-w-0">
      <span className="block truncate text-sm font-semibold text-foreground">
        {p.template.title}
      </span>
      {p.template.description && (
        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
          {p.template.description}
        </span>
      )}
    </div>
    <FolderTemplateFooter
      fileCount={p.template.fileCount}
      labels={p.labels}
      formatValue={p.formatValue}
    />
  </button>
);

export const FoldersOverviewTemplatesSection = (p: FoldersOverviewTemplatesProps) => {
  if (p.templates.length === 0) return null;
  return (
    <section
      data-slot="folders-overview-templates"
      className="flex flex-col gap-3 border-t border-border pt-5"
    >
      <div className="min-w-0">
        <h2 className="m-0 text-sm font-semibold text-foreground">{p.labels.templatesHeading}</h2>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{p.labels.templatesSubtitle}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[880px]:grid-cols-3">
        {p.templates.map((template) => (
          <FolderTemplateCard
            key={template.id}
            template={template}
            labels={p.labels}
            formatValue={p.formatValue}
            onUseTemplate={p.onUseTemplate}
          />
        ))}
      </div>
    </section>
  );
};
