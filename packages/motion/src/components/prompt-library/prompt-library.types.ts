import type { ComponentProps } from "react";

export type PromptLibrarySurface = "clean" | "classic";

export type PromptCategoryTone = "blue" | "violet" | "amber" | "green" | "gray";

export interface PromptVariableMeta {
  description?: string;
  default?: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category?: string;
  tone?: PromptCategoryTone;
  /** 包含 {varName} 占位符的模板正文 */
  body: string;
  variables?: Record<string, PromptVariableMeta>;
}

export interface PromptLibraryProps extends Omit<
  ComponentProps<"article">,
  "onSelect" | "onCopy" | "title"
> {
  templates: PromptTemplate[];
  value?: string;
  defaultValue?: string;
  onSelect?: (id: string) => void;
  onUse?: (prompt: string, template: PromptTemplate, values: Record<string, string>) => void;
  onCopy?: (prompt: string) => void;
  title?: string;
  useLabel?: string;
  surface?: PromptLibrarySurface;
}
