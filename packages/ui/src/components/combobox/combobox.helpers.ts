import type { ComboboxOption } from "./combobox.types.js";

export interface ComboboxOptionGroup {
  value: string;
  items: ComboboxOption[];
}

export function getComboboxInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

export function matchComboboxOption(item: ComboboxOption, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  if (item.label.toLowerCase().includes(needle)) return true;
  if (item.hint?.toLowerCase().includes(needle)) return true;
  if (item.description?.toLowerCase().includes(needle)) return true;
  if (item.group?.toLowerCase().includes(needle)) return true;
  return Boolean(item.keywords?.some((kw) => kw.toLowerCase().includes(needle)));
}

export function hasExactComboboxMatch(options: readonly ComboboxOption[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return options.some(
    (item) => item.label.trim().toLowerCase() === needle || item.value.toLowerCase() === needle,
  );
}

export function groupComboboxOptions(options: readonly ComboboxOption[]): {
  grouped: boolean;
  groups: ComboboxOptionGroup[];
} {
  const grouped = options.some((item) => Boolean(item.group));
  if (!grouped) return { grouped: false, groups: [] };

  const order: string[] = [];
  const buckets = new Map<string, ComboboxOption[]>();
  for (const item of options) {
    const key = item.group ?? "";
    const list = buckets.get(key);
    if (list) {
      list.push(item);
    } else {
      order.push(key);
      buckets.set(key, [item]);
    }
  }
  return {
    grouped: true,
    groups: order.map((value) => ({ value, items: buckets.get(value) ?? [] })),
  };
}

export function buildCreatedOption(
  rawQuery: string,
  onCreate?: (text: string) => ComboboxOption | void,
): ComboboxOption {
  const text = rawQuery.trim();
  const custom = onCreate?.(text);
  if (custom) return custom;
  return { value: text, label: text };
}
