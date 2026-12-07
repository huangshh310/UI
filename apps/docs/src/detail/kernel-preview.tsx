"use client";

/**
 * 共享 Web Components 内核的真实实时预览。
 * markup 来自本站受控的 registry 数据；核心元素与扩展画廊元素按需分流注册，避免首屏加载全量 480 个规格。
 */
import { useEffect } from "react";

const CORE_TAGS = new Set([
  "matt-accordion",
  "matt-accordion-item",
  "matt-avatar",
  "matt-button",
  "matt-checkbox",
  "matt-collapsible",
  "matt-combobox",
  "matt-data-table",
  "matt-data-column",
  "matt-data-row",
  "matt-data-cell",
  "matt-dialog",
  "matt-input",
  "matt-menu",
  "matt-menu-item",
  "matt-meter",
  "matt-number-input",
  "matt-option",
  "matt-popover",
  "matt-radio",
  "matt-radio-group",
  "matt-reasoning-effort",
  "matt-select",
  "matt-slider",
  "matt-switch",
  "matt-tab",
  "matt-tab-list",
  "matt-tab-panel",
  "matt-tabs",
  "matt-textarea",
  "matt-toggle",
]);

const needsUxKernel = (markup: string): boolean => {
  for (const match of markup.matchAll(/<(matt-[a-z0-9-]+)/g)) {
    const tag = match[1];
    if (tag && !CORE_TAGS.has(tag)) return true;
  }
  return false;
};

const ensureWebComponents = (markup: string) => {
  if (typeof window === "undefined") return;
  void import("@matt-ui/web-components");
  if (needsUxKernel(markup)) {
    void import("@matt-ui/web-components/ux").then((mod) => mod.registerMattUxElements());
  }
};

export const KernelPreview = ({
  markup,
  showLabel = true,
}: {
  markup: string;
  showLabel?: boolean;
}) => {
  useEffect(() => {
    ensureWebComponents(markup);
  }, [markup]);

  return (
    <div data-testid="kernel-preview" className="w-full max-w-2xl">
      {showLabel && (
        <div className="mb-3 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-(--ui-signal)" aria-hidden="true" />
          Web Components 内核实时预览
        </div>
      )}
      <div
        className="rounded-2xl bg-background p-5 text-foreground shadow-xs ring-1 ring-border/60"
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </div>
  );
};
