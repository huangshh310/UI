/** 列表型控件的 roving highlight 与 typeahead 导航。 */
export interface ListItemData {
  value: string;
  label: string;
  disabled: boolean;
}

export const firstEnabledIndex = (items: ListItemData[]): number =>
  items.findIndex((item) => !item.disabled);

export const lastEnabledIndex = (items: ListItemData[]): number => {
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (!items[index]?.disabled) return index;
  }
  return -1;
};

export const nextEnabledIndex = (items: ListItemData[], current: number, delta: number): number => {
  if (!items.some((item) => !item.disabled)) return -1;
  let index = current;
  for (let step = 0; step < items.length; step += 1) {
    index = (index + delta + items.length) % items.length;
    if (!items[index]?.disabled) return index;
  }
  return -1;
};

export const typeaheadIndex = (items: ListItemData[], current: number, key: string): number => {
  const query = key.toLocaleLowerCase();
  for (let offset = 1; offset <= items.length; offset += 1) {
    const index = (current + offset + items.length) % items.length;
    const item = items[index];
    if (item && !item.disabled && item.label.toLocaleLowerCase().startsWith(query)) return index;
  }
  return -1;
};

export class ListNavigator {
  activeIndex = -1;

  constructor(
    private readonly items: () => ListItemData[],
    private readonly activeChange: (index: number) => void,
  ) {}

  reset(preferredIndex = -1): void {
    this.activeIndex = -1;
    this.ensure(preferredIndex);
  }

  clear(): void {
    this.activeIndex = -1;
    this.emit();
  }

  ensure(preferredIndex = -1): void {
    const active = this.items()[this.activeIndex];
    if (active && !active.disabled) return;
    const preferred = this.items()[preferredIndex];
    this.activeIndex =
      preferred && !preferred.disabled ? preferredIndex : firstEnabledIndex(this.items());
    this.emit();
  }

  move(delta: number): void {
    this.activeIndex = nextEnabledIndex(this.items(), this.activeIndex, delta);
    this.emit();
  }

  edge(end: boolean): void {
    this.activeIndex = end ? lastEnabledIndex(this.items()) : firstEnabledIndex(this.items());
    this.emit();
  }

  typeahead(key: string): void {
    const index = typeaheadIndex(this.items(), this.activeIndex, key);
    if (index < 0) return;
    this.activeIndex = index;
    this.emit();
  }

  handleMovementKey(event: KeyboardEvent): boolean {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      this.move(event.key === "ArrowDown" ? 1 : -1);
      return true;
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      this.edge(event.key === "End");
      return true;
    }
    return false;
  }

  handleTypeaheadKey(event: KeyboardEvent): boolean {
    if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey) return false;
    const before = this.activeIndex;
    this.typeahead(event.key);
    if (this.activeIndex === before) return false;
    event.preventDefault();
    return true;
  }

  private emit(): void {
    this.activeChange(this.activeIndex);
  }
}
