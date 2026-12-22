"use client";

/** Autocomplete 的输入组：前置图标、文本输入与清除按钮。 */
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { autocompleteGroupVariants } from "./autocomplete.variants.js";

const inputClass =
  "h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground";
const actionClass =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

export const AutocompleteControl = ({
  id,
  ariaLabel,
  describedBy,
  placeholder,
  invalid,
  required,
  prefix,
  clearLabel,
}: {
  id: string;
  ariaLabel?: string;
  describedBy?: string;
  placeholder?: string;
  invalid: boolean;
  required?: boolean;
  prefix?: ReactNode;
  clearLabel: string;
}) => (
  <BaseAutocomplete.InputGroup
    data-slot="autocomplete-control"
    className={autocompleteGroupVariants()}
  >
    <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground/80">
      {prefix ?? <Search className="size-3.5" />}
    </span>
    <BaseAutocomplete.Input
      id={id}
      aria-label={ariaLabel}
      aria-invalid={invalid ? true : undefined}
      aria-required={required || undefined}
      aria-describedby={describedBy}
      placeholder={placeholder}
      className={inputClass}
    />
    <BaseAutocomplete.Clear
      aria-label={clearLabel}
      data-slot="autocomplete-clear"
      className={actionClass}
    >
      <X aria-hidden="true" className="size-3.5" />
    </BaseAutocomplete.Clear>
  </BaseAutocomplete.InputGroup>
);
