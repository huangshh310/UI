import type { ComponentProps } from "react";

export type WritingAssistantSurface = "clean" | "classic";

export interface WritingAssistantProps extends Omit<ComponentProps<"div">, "children"> {
  name?: string;
  tagline?: string;
  greeting?: string;
  suggestions?: readonly string[];
  placeholder?: string;
  respond?: (message: string) => string | Promise<string>;
  speech?: "auto" | "simulate";
  dictation?: string;
  surface?: WritingAssistantSurface;
}
