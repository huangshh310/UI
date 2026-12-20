"use client";

/** Autocomplete 的建议面板：空状态与建议项渲染。 */
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import type { AutocompleteOption } from "./autocomplete.types.js";
import { autocompleteItemVariants, autocompletePopupVariants } from "./autocomplete.variants.js";

const AutocompleteSuggestion = ({ item }: { item: AutocompleteOption }) => (
  <BaseAutocomplete.Item
    value={item}
    data-slot="autocomplete-item"
    disabled={item.disabled}
    className={autocompleteItemVariants()}
  >
    <span className="truncate font-medium">{item.label}</span>
    {item.description && (
      <span className="truncate text-xs text-muted-foreground">{item.description}</span>
    )}
  </BaseAutocomplete.Item>
);

export const AutocompletePopup = ({ emptyText }: { emptyText: string }) => (
  <BaseAutocomplete.Portal>
    <BaseAutocomplete.Positioner
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseAutocomplete.Popup
        data-slot="autocomplete-popup"
        className={autocompletePopupVariants()}
      >
        <BaseAutocomplete.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
          {emptyText}
        </BaseAutocomplete.Empty>
        <BaseAutocomplete.List className="max-h-64 overflow-y-auto p-1 outline-none empty:hidden">
          {(item: AutocompleteOption) => <AutocompleteSuggestion key={item.value} item={item} />}
        </BaseAutocomplete.List>
      </BaseAutocomplete.Popup>
    </BaseAutocomplete.Positioner>
  </BaseAutocomplete.Portal>
);
