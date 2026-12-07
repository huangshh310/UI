/** Autocomplete 的类型定义。 */
import type { ReactNode } from "react";

export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface AutocompleteProps {
  options: AutocompleteOption[];
  label?: string;
  placeholder?: string;
  emptyText?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  mode?: "list" | "both" | "inline" | "none";
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  hint?: string;
  error?: string;
  prefix?: ReactNode;
  className?: string;
  "aria-label"?: string;
}
