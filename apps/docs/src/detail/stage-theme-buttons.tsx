"use client";

import { Moon, Sun } from "lucide-react";
import type { StageTheme } from "./fullscreen-preview-modal";

export const StageThemeButtons = ({
  value,
  onChange,
  surfaceClass = "bg-secondary",
}: {
  value: StageTheme;
  onChange: (next: StageTheme) => void;
  surfaceClass?: string;
}) => (
  <fieldset
    aria-label="舞台局部主题"
    className={`m-0 hidden items-center gap-0.5 rounded-full border-0 p-[3px] sm:inline-flex ${surfaceClass}`}
  >
    {(
      [
        ["light", "浅色预览", Sun],
        ["dark", "深色预览", Moon],
      ] as const
    ).map(([id, label, Icon]) => (
      <button
        key={id}
        type="button"
        aria-label={label}
        aria-pressed={value === id}
        title={label}
        onClick={() => onChange(value === id ? "inherit" : id)}
        className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full border-0 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring ${
          value === id
            ? "bg-(--site-surface) text-foreground shadow-xs"
            : "bg-transparent text-muted-foreground hover:text-foreground"
        }`}
      >
        <Icon className="size-3.5" aria-hidden="true" />
      </button>
    ))}
  </fieldset>
);
