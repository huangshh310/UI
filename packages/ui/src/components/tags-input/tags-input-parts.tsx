/**
 * TagsInput 的内部视觉部件：标签芯片、移除与清空按钮。
 */
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { tagsInputTagVariants } from "./tags-input.variants.js";

const iconButtonClass =
  "inline-flex size-4 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";

export const TagChip = ({
  tag,
  trailing,
  removeLabel,
  removable,
  onRemove,
}: {
  tag: string;
  trailing?: ReactNode;
  removeLabel: string;
  removable: boolean;
  onRemove: () => void;
}) => (
  <span data-slot="tags-input-tag" className={tagsInputTagVariants()}>
    <span className="truncate">{tag}</span>
    {trailing}
    {removable && (
      <button type="button" aria-label={removeLabel} onClick={onRemove} className={iconButtonClass}>
        <X aria-hidden="true" className="size-2.5" />
      </button>
    )}
  </span>
);

export const ClearTagsButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    aria-label={label}
    data-slot="tags-input-clear"
    onClick={onClear}
    className="ml-auto inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);
