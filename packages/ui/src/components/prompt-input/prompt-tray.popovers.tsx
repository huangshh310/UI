/**
 * PromptTray 的分组模型选择菜单与 Portal 浮层协调器。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { RefObject } from "react";
import { usePtFloatingPosition, type PromptTrayController } from "./prompt-tray.hooks.js";
import { PromptTrayPlusMenu, ptRenderInPortal, ptToFloatingStyle } from "./prompt-tray.menus.js";
import { ptGroupModels } from "./prompt-tray.model.js";
import type { PromptTrayLabels, PromptTrayMode, PromptTrayModel } from "./prompt-tray.types.js";
import { ptMenuItem, ptModelPopover } from "./prompt-tray.variants.js";

function ModelMenuItem({
  model,
  selected,
  onSelect,
}: {
  model: PromptTrayModel;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      className={cn(ptMenuItem, selected && "bg-muted font-medium")}
      onClick={onSelect}
    >
      <span className="flex min-w-0 items-center gap-2">
        {model.icon && (
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
          >
            {model.icon}
          </span>
        )}
        <span className="truncate">{model.name}</span>
      </span>
      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />}
    </button>
  );
}

interface ModelMenuProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  models: readonly PromptTrayModel[];
  activeModelId: string;
  onSelect: (modelId: string) => void;
}

function PromptTrayModelMenu({
  id,
  anchorRef,
  popoverRef,
  models,
  activeModelId,
  onSelect,
}: ModelMenuProps) {
  const groups = ptGroupModels(models);
  const pos = usePtFloatingPosition(anchorRef, true, "right", 228, 260);

  return ptRenderInPortal(
    <div
      ref={popoverRef}
      id={id}
      role="menu"
      data-slot="prompt-tray-model-menu"
      className={ptModelPopover}
      style={ptToFloatingStyle(pos)}
    >
      {groups.map((group, groupIdx) => (
        <div key={group.group || `g-${groupIdx}`}>
          {groupIdx > 0 && <hr className="my-1 border-0 border-t border-border/70" />}
          {group.items.map((model) => (
            <ModelMenuItem
              key={model.id}
              model={model}
              selected={model.id === activeModelId}
              onSelect={() => onSelect(model.id)}
            />
          ))}
        </div>
      ))}
    </div>,
  );
}

export interface PromptTrayPopoversProps {
  plusOpen: boolean;
  modelOpen: boolean;
  plusMenuId: string;
  modelMenuId: string;
  plusBtnRef: RefObject<HTMLButtonElement | null>;
  modelBtnRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  modes: readonly PromptTrayMode[];
  models: readonly PromptTrayModel[];
  activeModelId: string;
  ctrl: PromptTrayController;
  labels: PromptTrayLabels;
  onCloseMenus: () => void;
  onTriggerFiles: () => void;
  onFocusTextarea: () => void;
}

export function PromptTrayPopovers({
  plusBtnRef,
  modelBtnRef,
  popoverRef,
  ...p
}: PromptTrayPopoversProps) {
  const finish = () => {
    p.onCloseMenus();
    p.onFocusTextarea();
  };

  if (p.plusOpen) {
    return (
      <PromptTrayPlusMenu
        id={p.plusMenuId}
        anchorRef={plusBtnRef}
        popoverRef={popoverRef}
        modes={p.modes}
        activeModeId={p.ctrl.modeId}
        web={p.ctrl.web}
        think={p.ctrl.think}
        labels={p.labels}
        onSelectMode={(modeId) => {
          p.ctrl.setModeId(modeId);
          finish();
        }}
        onTriggerFiles={() => {
          p.onCloseMenus();
          p.onTriggerFiles();
        }}
        onToggleWeb={() => p.ctrl.setWeb(!p.ctrl.web)}
        onToggleThink={() => p.ctrl.setThink(!p.ctrl.think)}
        onClose={finish}
      />
    );
  }
  if (!p.modelOpen || p.models.length === 0) return null;
  return (
    <PromptTrayModelMenu
      id={p.modelMenuId}
      anchorRef={modelBtnRef}
      popoverRef={popoverRef}
      models={p.models}
      activeModelId={p.activeModelId}
      onSelect={(modelId) => {
        p.ctrl.setModelId(modelId);
        finish();
      }}
    />
  );
}
