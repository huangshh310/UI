"use client";

/**
 * 共享 Web Components 内核的真实实时预览（仅在非 React 框架详情路由挂载）。
 * 核心元素同步注册以确保首帧即升级，扩展画廊元素按标签名精确分片按需加载。
 */
import { registerMattElements } from "@matt-ui/web-components";
import { registerMattUxTags } from "@matt-ui/web-components/ux-lazy";
import { useEffect } from "react";

const CORE_TAGS = new Set([
  "matt-accordion",
  "matt-accordion-item",
  "matt-avatar",
  "matt-button",
  "matt-button-group",
  "matt-cascader",
  "matt-cascader-option",
  "matt-checkbox",
  "matt-collapsible",
  "matt-combobox",
  "matt-data-table",
  "matt-data-column",
  "matt-data-row",
  "matt-data-cell",
  "matt-dialog",
  "matt-file-type",
  "matt-frame",
  "matt-icon-tile",
  "matt-input",
  "matt-input-group",
  "matt-item",
  "matt-item-group",
  "matt-kbd",
  "matt-kbd-group",
  "matt-menu",
  "matt-menu-item",
  "matt-meter",
  "matt-number-input",
  "matt-option",
  "matt-popover",
  "matt-radio",
  "matt-radio-group",
  "matt-rating",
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

const extractUxTags = (markup: string): string[] => {
  const found = new Set<string>();
  for (const match of markup.matchAll(/<(matt-[a-z0-9-]+)/g)) {
    const tag = match[1];
    if (tag && !CORE_TAGS.has(tag)) found.add(tag);
  }
  return [...found];
};

const ensureWebComponents = (markup: string) => {
  if (typeof window === "undefined") return;
  registerMattElements();
  const uxTags = extractUxTags(markup);
  if (uxTags.length > 0) {
    void registerMattUxTags(uxTags);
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
