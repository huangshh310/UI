"use client";

import { cn } from "@matt-ui/utils";
import { Globe, Lightbulb } from "lucide-react";
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import { EffortRadioGroup, PickerFooter, PickerSwitchRow } from "./model-picker.controls.js";
import type { PickerModelSection } from "./model-picker.groups.js";
import { ModelOptionRow } from "./model-picker.rows.js";
import type { ModelPickerController } from "./model-picker.state.js";
import { PickerGroupTabs } from "./model-picker.tabs.js";
import type {
  ModelPickerAlign,
  ModelPickerSide,
  ModelPickerSurface,
  PickerGroup,
} from "./model-picker.types.js";
import { modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerListSectionProps {
  baseId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}

interface PickerSettingsSectionProps {
  showThinking: boolean;
  showWebSearch: boolean;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}

export interface PickerPanelProps {
  baseId: string;
  panelId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  side: ModelPickerSide;
  align: ModelPickerAlign;
  showAllGroup: boolean;
  showThinking: boolean;
  showWebSearch: boolean;
  currencySymbol: string;
  controller: ModelPickerController;
}

function PickerSectionHeading({
  group,
  surface,
}: {
  group: PickerGroup;
  surface: ModelPickerSurface;
}) {
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div
      role="presentation"
      data-slot="model-picker-section-header"
      className={styles.sectionHeader}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
        {group.icon && (
          <span aria-hidden="true" className="inline-flex shrink-0">
            {group.icon}
          </span>
        )}
        <span className="truncate">{group.label}</span>
      </span>
      {group.meta && (
        <span className="shrink-0 text-[10px] font-normal text-muted-foreground">{group.meta}</span>
      )}
    </div>
  );
}

function PickerSectionBlock(props: {
  baseId: string;
  section: PickerModelSection;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}) {
  const { baseId, section, surface, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className="flex flex-col gap-0.5">
      {section.dividerBefore && <div className={cn("my-0.5", styles.divider)} />}
      {section.group && <PickerSectionHeading group={section.group} surface={surface} />}
      {section.entries.map(({ model, flatIndex }) => {
        const isPreview = flatIndex === controller.previewIndex;
        return (
          <ModelOptionRow
            key={model.id}
            id={`${baseId}-opt-${flatIndex}`}
            model={model}
            selected={flatIndex === controller.selectedVisibleIndex}
            barsHighlighted={isPreview}
            rowHighlighted={controller.isExploring && isPreview}
            dimmed={controller.isExploring && !isPreview}
            surface={surface}
            onSelect={() => controller.selectByVisibleIndex(flatIndex, true)}
            onHover={() => controller.setHoveredIndex(flatIndex)}
          />
        );
      })}
    </div>
  );
}

function PickerListSection(props: PickerListSectionProps) {
  const { baseId, listboxRef, surface, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const activeOptionId =
    controller.visibleModels.length > 0 ? `${baseId}-opt-${controller.activeIndex}` : undefined;
  const activeMeta = controller.groupLayout === "tabs" ? controller.activeGroup?.meta : undefined;

  return (
    <>
      <div data-slot="model-picker-header" className={styles.header}>
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <span className={styles.headerText}>模型</span>
          {activeMeta && (
            <span className="truncate text-[10px] font-normal text-muted-foreground">
              · {activeMeta}
            </span>
          )}
        </span>
        <div data-slot="model-picker-metrics" className="flex items-center gap-2 text-center">
          <span className={cn("w-10", styles.headerText)}>速度</span>
          <span className={cn("w-10", styles.headerText)}>质量</span>
          <span className={cn("w-10", styles.headerText)}>成本</span>
        </div>
      </div>

      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 自定义模型列表包含多列评分条与图标，原生 select 无法承载
        role="listbox"
        ref={listboxRef}
        tabIndex={0}
        aria-label="可用模型"
        aria-activedescendant={activeOptionId}
        data-slot="model-picker-list"
        data-scrollable={controller.visibleModels.length > 5 ? "true" : undefined}
        onFocus={() => controller.setListFocused(true)}
        onBlur={() => controller.setListFocused(false)}
        onPointerLeave={() => controller.setHoveredIndex(null)}
        onKeyDown={controller.onListKeyDown}
        className="flex flex-col gap-0.5 p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {controller.sections.map((section) => (
          <PickerSectionBlock
            key={section.key}
            baseId={baseId}
            section={section}
            surface={surface}
            controller={controller}
          />
        ))}
      </div>
    </>
  );
}

function PickerSettingsSection(props: PickerSettingsSectionProps) {
  const { showThinking, showWebSearch, surface, controller } = props;
  if (!showThinking && !showWebSearch) return null;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    <>
      <div className={styles.divider} />
      <div data-slot="model-picker-settings" className="flex flex-col py-1">
        {showThinking && (
          <>
            <PickerSwitchRow
              icon={<Lightbulb className="size-3.5" />}
              label="深度思考"
              checked={controller.thinking}
              surface={surface}
              onToggle={controller.onThinkingToggle}
            />
            <EffortRadioGroup
              open={controller.thinking}
              value={controller.effort}
              surface={surface}
              onChange={controller.onEffortSelect}
            />
          </>
        )}
        {showWebSearch && (
          <PickerSwitchRow
            icon={<Globe className="size-3.5" />}
            label="联网搜索"
            checked={controller.webSearch}
            surface={surface}
            onToggle={controller.onWebSearchToggle}
          />
        )}
      </div>
    </>
  );
}

function useViewportClampShift(panelRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      const prevTransform = el.style.transform;
      el.style.transform = "none";
      const rect = el.getBoundingClientRect();
      el.style.transform = prevTransform;
      if (rect.width === 0) return;
      const pad = 12;
      const vw = window.innerWidth;
      if (rect.left < pad) setShiftX(Math.ceil(pad - rect.left));
      else if (rect.right > vw - pad) setShiftX(Math.floor(vw - pad - rect.right));
      else setShiftX(0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, panelRef]);

  return shiftX;
}

function renderPanelFooter(props: PickerPanelProps) {
  const { controller, currencySymbol, surface } = props;
  return (
    <PickerFooter
      model={controller.previewModel}
      thinking={controller.thinking}
      effort={controller.effort}
      currencySymbol={currencySymbol}
      surface={surface}
    />
  );
}

export function PickerPanel(props: PickerPanelProps) {
  const { surface, side, align, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const panelRef = useRef<HTMLDivElement | null>(null);
  const shiftX = useViewportClampShift(panelRef, controller.open);

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 锚定式非模态浮层使用 role="dialog" 配合 inert 控制交互边界
      role="dialog"
      ref={panelRef}
      id={props.panelId}
      aria-label="模型选择菜单"
      data-slot="model-picker-panel"
      data-open={controller.open ? "true" : "false"}
      data-grouped={controller.hasGroups ? "true" : undefined}
      data-side={side}
      data-align={align}
      inert={!controller.open}
      style={{ "--mp-shift-x": `${shiftX}px` } as CSSProperties}
      className={styles.panelShell}
    >
      <div className={styles.panelCard}>
        <PickerGroupTabs
          surface={surface}
          showAllGroup={props.showAllGroup}
          listboxRef={props.listboxRef}
          controller={controller}
        />
        <PickerListSection
          baseId={props.baseId}
          listboxRef={props.listboxRef}
          surface={surface}
          controller={controller}
        />
        <PickerSettingsSection
          showThinking={props.showThinking}
          showWebSearch={props.showWebSearch}
          surface={surface}
          controller={controller}
        />
        {surface === "clean" && renderPanelFooter(props)}
      </div>
      {surface === "classic" && renderPanelFooter(props)}
    </div>
  );
}
