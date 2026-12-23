"use client";

/**
 * FoldersOverviewScreen 文件模板预览分区，复用 FileType 组件渲染折角文档缩略图。
 */
import { ArrowUpRight } from "lucide-react";
import { FileType } from "@matt-ui/ui/file-type";
import { formatFoldersOverviewNumber } from "./folders-overview-screen.a-model.js";
import type {
  FoldersOverviewScreenLabels,
  FoldersOverviewTemplateItem,
  FoldersOverviewTone,
} from "./folders-overview-screen.types.js";
import { foldersOverviewTemplateCardClass } from "./folders-overview-screen.variants.js";

const resolveTemplateFileType = (tone?: FoldersOverviewTone): string => {
  if (tone === "success") return "xlsx";
  if (tone === "info") return "docx";
  if (tone === "warning") return "pptx";
  if (tone === "signal") return "fig";
  if (tone === "neutral") return "md";
  return "pdf";
};

export interface FoldersOverviewTemplatesProps {
  templates: readonly FoldersOverviewTemplateItem[];
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}

const FolderTemplateCard = (p: {
  template: FoldersOverviewTemplateItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onUseTemplate?: (template: FoldersOverviewTemplateItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-template-card"
    data-template-id={p.template.id}
    onClick={() => p.onUseTemplate?.(p.template)}
    className={foldersOverviewTemplateCardClass}
  >
    <div
      aria-hidden="true"
      className="flex h-[126px] w-full items-center justify-center rounded-xl bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) group-hover:bg-secondary/75"
    >
      <FileType type={resolveTemplateFileType(p.template.tone)} size="lg" />
    </div>
    <div className="min-w-0 px-0.5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12.5px] font-semibold text-foreground">
          {p.template.title}
        </span>
        <ArrowUpRight
          className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>
      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground tabular-nums">
        {[
          p.template.category,
          p.template.fileCount !== undefined
            ? p.labels.templateFilesCount(
                formatFoldersOverviewNumber(p.template.fileCount, p.formatValue),
              )
            : undefined,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </div>
  </button>
);

export const FoldersOverviewTemplatesSection = (p: FoldersOverviewTemplatesProps) => {
  if (p.templates.length === 0) return null;
  return (
    <section data-slot="folders-overview-templates" className="flex flex-col gap-3 pt-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          <span>{p.labels.templatesHeading}</span>
          <span className="font-mono font-normal tabular-nums">
            {formatFoldersOverviewNumber(p.templates.length, p.formatValue)}
          </span>
        </div>
        <span className="hidden text-[11.5px] text-muted-foreground @[640px]:inline">
          {p.labels.templatesSubtitle}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 @[540px]:grid-cols-2 @[860px]:grid-cols-3">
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
