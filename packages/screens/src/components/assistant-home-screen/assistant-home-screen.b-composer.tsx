"use client";

import { ArrowUp, Check, ChevronDown, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import type {
  AssistantHomeModel,
  AssistantHomeScreenLabels,
  AssistantHomeTool,
} from "./assistant-home-screen.types.js";
import {
  assistantHomeComposerClass,
  assistantHomeModelMenuClass,
  assistantHomeModelTriggerClass,
  assistantHomeSendButtonClass,
  assistantHomeToolButtonVariants,
} from "./assistant-home-screen.variants.js";

interface HomeModelPickerProps {
  models: readonly AssistantHomeModel[];
  selectedModelId: string;
  labels: AssistantHomeScreenLabels;
  onSelect: (modelId: string) => void;
}

const useModelPickerOutsideClose = (
  ref: RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [ref, open, onClose]);
};

const HomeModelOptionRow = ({
  item,
  active,
  onPick,
}: {
  item: AssistantHomeModel;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={active}
    onClick={onPick}
    className="box-border flex w-full cursor-pointer appearance-none items-start justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
  >
    <span className="min-w-0 flex-1">
      <span className="flex items-center gap-1.5 font-medium">
        <span className="truncate">{item.name}</span>
        {item.badge && (
          <span className="shrink-0 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {item.badge}
          </span>
        )}
      </span>
      {item.description && (
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.description}</span>
      )}
    </span>
    {active && <Check className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />}
  </button>
);

const HomeModelPicker = ({ models, selectedModelId, labels, onSelect }: HomeModelPickerProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useModelPickerOutsideClose(containerRef, open, () => setOpen(false));
  if (models.length === 0) return null;
  const current = models.find((item) => item.id === selectedModelId) ?? models[0]!;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        title={labels.modelSelectorLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        data-slot="assistant-home-model-trigger"
        onClick={() => setOpen((prev) => !prev)}
        className={assistantHomeModelTriggerClass}
      >
        <span className="sr-only">{labels.modelSelectorLabel}</span>
        <Sparkles className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="max-w-32 truncate text-foreground">{current.name}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={labels.modelListLabel}
          data-slot="assistant-home-model-menu"
          className={assistantHomeModelMenuClass}
        >
          {models.map((item) => (
            <HomeModelOptionRow
              key={item.id}
              item={item}
              active={item.id === current.id}
              onPick={() => {
                onSelect(item.id);
                setOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface HomeToolToggleGroupProps {
  tools: readonly AssistantHomeTool[];
  enabledToolIds: readonly string[];
  label: string;
  onToggle: (toolId: string) => void;
}

const HomeToolToggleGroup = ({
  tools,
  enabledToolIds,
  label,
  onToggle,
}: HomeToolToggleGroupProps) => {
  if (tools.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {tools.map((tool) => {
        const active = enabledToolIds.includes(tool.id);
        return (
          <button
            key={tool.id}
            type="button"
            aria-pressed={active}
            title={tool.description}
            data-slot="assistant-home-tool"
            onClick={() => onToggle(tool.id)}
            className={assistantHomeToolButtonVariants({ active })}
          >
            {active && (
              <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
            )}
            {tool.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {tool.icon}
              </span>
            )}
            <span>{tool.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
};

export interface AssistantHomeComposerProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  prompt: string;
  placeholder: string;
  tools: readonly AssistantHomeTool[];
  enabledToolIds: readonly string[];
  models: readonly AssistantHomeModel[];
  selectedModelId: string;
  labels: AssistantHomeScreenLabels;
  onPromptChange: (value: string) => void;
  onToggleTool: (toolId: string) => void;
  onSelectModel: (modelId: string) => void;
  onSubmit: () => void;
}

const HomeComposerFooter = ({
  canSubmit,
  tools,
  enabledToolIds,
  models,
  selectedModelId,
  labels,
  onToggleTool,
  onSelectModel,
  onSubmit,
}: Omit<AssistantHomeComposerProps, "textareaRef" | "prompt" | "placeholder" | "onPromptChange"> & {
  canSubmit: boolean;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1 pb-2.5">
    <HomeToolToggleGroup
      tools={tools}
      enabledToolIds={enabledToolIds}
      label={labels.toolsGroupLabel}
      onToggle={onToggleTool}
    />
    <div className="ml-auto flex items-center gap-1.5">
      <HomeModelPicker
        models={models}
        selectedModelId={selectedModelId}
        labels={labels}
        onSelect={onSelectModel}
      />
      <button
        type="button"
        disabled={!canSubmit}
        aria-label={labels.sendAction}
        data-slot="assistant-home-send"
        onClick={onSubmit}
        className={assistantHomeSendButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

export const AssistantHomeComposer = ({
  textareaRef,
  prompt,
  placeholder,
  tools,
  enabledToolIds,
  models,
  selectedModelId,
  labels,
  onPromptChange,
  onToggleTool,
  onSelectModel,
  onSubmit,
}: AssistantHomeComposerProps) => {
  const canSubmit = prompt.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div data-slot="assistant-home-composer" className={assistantHomeComposerClass}>
      <textarea
        ref={textareaRef}
        rows={2}
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={labels.promptInputLabel}
        className="box-border min-h-[44px] w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-1.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
      />
      <HomeComposerFooter
        canSubmit={canSubmit}
        tools={tools}
        enabledToolIds={enabledToolIds}
        models={models}
        selectedModelId={selectedModelId}
        labels={labels}
        onToggleTool={onToggleTool}
        onSelectModel={onSelectModel}
        onSubmit={onSubmit}
      />
    </div>
  );
};
