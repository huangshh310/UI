/**
 * FlowBuilder 的连接线与「+」菜单：线上一点加一步，菜单是真菜单（Base UI Menu）。
 * 菜单在画布内定位：下方放不下时翻到上方，并保持在卡片内。
 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import { Plus } from "lucide-react";
import type { FlowTemplate } from "./flow-builder.types.js";
import { FlowIcon, FlowMark } from "./flow-builder.marks.js";
import {
  flowBuilderDot,
  flowBuilderDotLit,
  flowBuilderLine,
  flowBuilderLineIdle,
  flowBuilderLineLit,
  flowBuilderLineSkipped,
  flowBuilderLink,
  flowBuilderMenuItem,
  flowBuilderMenuIcon,
  flowBuilderMenuDetail,
  flowBuilderMenuPopup,
  flowBuilderMenuText,
  flowBuilderMenuTitle,
  flowBuilderPlus,
  flowBuilderPulse,
} from "./flow-builder.variants.js";

export interface FlowLinkProps {
  /** 线的点亮程度：idle 未到达、lit 已经过、skipped 跳过 */
  tone: "idle" | "lit" | "skipped";
  /** 是否有光点正在沿线下行 */
  running: boolean;
  /** 「+」的无障碍名称，说明加在哪里 */
  label: string;
  templates: readonly FlowTemplate[];
  /** 省略时（只读或没有模板）不渲染「+」 */
  onPick?: (template: FlowTemplate) => void;
  position: "between" | "lead" | "tail" | "empty";
  locked: boolean;
}

/** 菜单里的一项：图标 + 标题 + 详情 */
function TemplateItem({
  template,
  onPick,
}: {
  template: FlowTemplate;
  onPick: (template: FlowTemplate) => void;
}) {
  return (
    <BaseMenu.Item className={flowBuilderMenuItem} onClick={() => onPick(template)}>
      <span className={flowBuilderMenuIcon}>
        {template.kind === "agent" ? <FlowMark /> : <FlowIcon icon={template.icon ?? "flash"} />}
      </span>
      <span className={flowBuilderMenuText}>
        <span className={flowBuilderMenuTitle}>{template.title}</span>
        {template.detail && <span className={flowBuilderMenuDetail}>{template.detail}</span>}
      </span>
    </BaseMenu.Item>
  );
}

/** 模板菜单弹层：真菜单，打开即聚焦首项，Esc 归还焦点 */
export function FlowTemplateMenu({
  label,
  templates,
  onPick,
  children,
}: Pick<FlowLinkProps, "label" | "templates"> & {
  onPick: (template: FlowTemplate) => void;
  children: React.ReactNode;
}) {
  return (
    <BaseMenu.Root>
      {children}
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side="bottom"
          align="center"
          sideOffset={6}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup
            data-slot="flow-builder-menu"
            className={flowBuilderMenuPopup}
            aria-label={label}
          >
            {templates.map((template, index) => (
              <TemplateItem
                key={`${template.kind}-${template.title}-${index}`}
                template={template}
                onPick={onPick}
              />
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/** 「+」按钮与模板菜单 */
function PlusMenu({
  label,
  templates,
  onPick,
  locked,
}: Pick<FlowLinkProps, "label" | "templates" | "locked"> & {
  onPick: (template: FlowTemplate) => void;
}) {
  return (
    <FlowTemplateMenu label={label} templates={templates} onPick={onPick}>
      <BaseMenu.Trigger
        data-slot="flow-builder-plus"
        disabled={locked}
        className={flowBuilderPlus}
        render={<button type="button" aria-label={label} />}
      >
        <Plus aria-hidden="true" />
      </BaseMenu.Trigger>
    </FlowTemplateMenu>
  );
}

export function FlowLink({ tone, running, position, onPick, ...menu }: FlowLinkProps) {
  const dot = position === "between" || position === "tail";
  const line =
    tone === "skipped"
      ? flowBuilderLineSkipped
      : tone === "lit"
        ? flowBuilderLineLit
        : flowBuilderLineIdle;
  return (
    <div
      data-slot="flow-builder-link"
      data-position={position}
      data-flow={tone}
      className={flowBuilderLink}
    >
      <span className={cn(flowBuilderLine, line)} aria-hidden="true" />
      {dot && (
        <i className={cn(flowBuilderDot, tone === "lit" && flowBuilderDotLit)} aria-hidden="true" />
      )}
      {running && (
        <i data-slot="flow-builder-pulse" className={flowBuilderPulse} aria-hidden="true" />
      )}
      {onPick && <PlusMenu {...menu} onPick={onPick} />}
    </div>
  );
}
