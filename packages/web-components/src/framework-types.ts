/** 跨框架自定义元素的共享 attribute 契约。 */

export interface MattAccordionAttributes {
  indicator?: "chevron" | "plus";
  multiple?: boolean | string;
  variant?: "default" | "card" | "separated" | "divided" | "boxed";
}

export interface MattAccordionItemAttributes {
  disabled?: boolean | string;
  open?: boolean | string;
  value?: string;
}

export interface MattButtonAttributes {
  disabled?: boolean | string;
  loading?: boolean | string;
  radius?: "default" | "pill";
  size?: "sm" | "md" | "lg" | "icon";
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link" | "signal";
}

export interface MattInputAttributes {
  disabled?: boolean | string;
  name?: string;
  placeholder?: string;
  radius?: "md" | "lg" | "pill";
  readonly?: boolean | string;
  required?: boolean | string;
  size?: "sm" | "md" | "lg";
  type?: string;
  value?: string;
  variant?: "default" | "filled" | "ghost";
}

export interface MattNumberInputAttributes {
  disabled?: boolean | string;
  invalid?: boolean | string;
  label?: string;
  max?: number | string;
  min?: number | string;
  name?: string;
  readonly?: boolean | string;
  required?: boolean | string;
  size?: "sm" | "md" | "lg";
  step?: number | string;
  value?: number | string;
  variant?: "default" | "filled" | "stepper";
}

export interface MattCheckboxAttributes {
  checked?: boolean | string;
  disabled?: boolean | string;
  label?: string;
  name?: string;
  required?: boolean | string;
  shape?: "rounded" | "circle" | "square";
  size?: "sm" | "md" | "lg";
  tone?: "primary" | "signal" | "destructive";
  value?: string;
}

export interface MattSwitchAttributes {
  checked?: boolean | string;
  disabled?: boolean | string;
  label?: string;
  name?: string;
  size?: "sm" | "md";
  value?: string;
}

export interface MattToggleAttributes {
  disabled?: boolean | string;
  pressed?: boolean | string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline";
}

export interface MattCollapsibleAttributes {
  disabled?: boolean | string;
  open?: boolean | string;
}

export interface MattAvatarAttributes {
  name?: string;
  size?: "sm" | "md" | "lg";
  src?: string;
}

export interface MattFileTypeAttributes {
  glyph?: boolean | string;
  label?: string;
  size?: "mini" | "xs" | "sm" | "default" | "lg" | "xl";
  type?: string;
  variant?: "outline" | "solid" | "light" | "mono";
}

export interface MattIconTileAttributes {
  radius?: "default" | "full";
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  variant?: "outline" | "elevated" | "soft" | "solid" | "frame";
}

export interface MattMeterAttributes {
  label?: string;
  max?: number | string;
  min?: number | string;
  tone?: "default" | "success" | "warning" | "destructive";
  value?: number | string;
}

export interface MattTextareaAttributes {
  disabled?: boolean | string;
  name?: string;
  placeholder?: string;
  radius?: "md" | "lg" | "pill";
  readonly?: boolean | string;
  required?: boolean | string;
  rows?: number | string;
  size?: "sm" | "md" | "lg";
  value?: string;
  variant?: "default" | "filled" | "ghost";
}

export interface MattSliderAttributes {
  disabled?: boolean | string;
  label?: string;
  max?: number | string;
  min?: number | string;
  name?: string;
  required?: boolean | string;
  step?: number | string;
  value?: number | string;
}

export interface MattRadioAttributes {
  checked?: boolean | string;
  disabled?: boolean | string;
  value?: string;
}

export interface MattRadioGroupAttributes {
  disabled?: boolean | string;
  label?: string;
  name?: string;
  orientation?: "vertical" | "horizontal";
  value?: string;
  variant?: "default" | "card" | "minimal";
}

export interface MattReasoningEffortAttributes {
  "budget-label"?: string;
  disabled?: boolean | string;
  label?: string;
  "model-label"?: string;
  name?: string;
  "show-meta"?: boolean | string;
  value?: "low" | "medium" | "high" | "max";
  variant?:
    | "stepped"
    | "segmented"
    | "popover"
    | "icon"
    | "budget"
    | "cards"
    | "dial"
    | "spectrum"
    | "orbit"
    | "rack"
    | "matrix";
}

export interface MattTabAttributes {
  disabled?: boolean | string;
  selected?: boolean | string;
  value?: string;
}
export interface MattTabListAttributes {
  [key: string]: unknown;
}
export interface MattTabPanelAttributes {
  hidden?: boolean | string;
  value?: string;
}
export interface MattTabsAttributes {
  "full-width"?: boolean | string;
  size?: "sm" | "md" | "lg";
  value?: string;
  variant?: "pill" | "line" | "card" | "enclosed" | "underline";
}

export interface MattDialogAttributes {
  label?: string;
  open?: boolean | string;
}

export interface MattPopoverAttributes {
  label?: string;
  open?: boolean | string;
}

export interface MattOptionAttributes {
  disabled?: boolean | string;
  value?: string;
}

export interface MattSelectAttributes {
  disabled?: boolean | string;
  label?: string;
  name?: string;
  open?: boolean | string;
  placeholder?: string;
  value?: string;
}

export interface MattMenuAttributes {
  label?: string;
  open?: boolean | string;
}
export interface MattMenuItemAttributes {
  disabled?: boolean | string;
  value?: string;
}

export interface MattCascaderAttributes {
  disabled?: boolean | string;
  label?: string;
  name?: string;
  open?: boolean | string;
  placeholder?: string;
  required?: boolean | string;
  value?: string;
}

export interface MattCascaderOptionAttributes {
  disabled?: boolean | string;
  label?: string;
  parent?: string;
  value?: string;
}

export interface MattComboboxAttributes {
  disabled?: boolean | string;
  label?: string;
  name?: string;
  open?: boolean | string;
  placeholder?: string;
  required?: boolean | string;
  value?: string;
}

export interface MattDataTableAttributes {
  direction?: "ascending" | "descending";
  label?: string;
  page?: number | string;
  "page-size"?: number | string;
  searchable?: boolean | string;
  selectable?: boolean | string;
  selected?: string;
  sort?: string;
}

export interface MattDataColumnAttributes {
  align?: "left" | "center" | "right";
  header?: string;
  key?: string;
  sortable?: boolean | string;
}

export interface MattDataRowAttributes {
  id?: string;
}

export interface MattDataCellAttributes {
  key?: string;
}

export interface MattUxElementAttributes {
  fit?: boolean | string;
  "reduced-motion"?: boolean | string;
  theme?: "light" | "dark";
}

/** 核心自定义元素标签到公开 attribute 契约的统一映射，供 Vue / Svelte 等模板类型复用。 */
export interface MattCoreElementAttributeMap {
  "matt-accordion": MattAccordionAttributes;
  "matt-accordion-item": MattAccordionItemAttributes;
  "matt-avatar": MattAvatarAttributes;
  "matt-button": MattButtonAttributes;
  "matt-checkbox": MattCheckboxAttributes;
  "matt-collapsible": MattCollapsibleAttributes;
  "matt-cascader": MattCascaderAttributes;
  "matt-cascader-option": MattCascaderOptionAttributes;
  "matt-combobox": MattComboboxAttributes;
  "matt-data-table": MattDataTableAttributes;
  "matt-data-column": MattDataColumnAttributes;
  "matt-data-row": MattDataRowAttributes;
  "matt-data-cell": MattDataCellAttributes;
  "matt-dialog": MattDialogAttributes;
  "matt-file-type": MattFileTypeAttributes;
  "matt-icon-tile": MattIconTileAttributes;
  "matt-input": MattInputAttributes;
  "matt-menu": MattMenuAttributes;
  "matt-menu-item": MattMenuItemAttributes;
  "matt-meter": MattMeterAttributes;
  "matt-number-input": MattNumberInputAttributes;
  "matt-option": MattOptionAttributes;
  "matt-popover": MattPopoverAttributes;
  "matt-radio": MattRadioAttributes;
  "matt-radio-group": MattRadioGroupAttributes;
  "matt-reasoning-effort": MattReasoningEffortAttributes;
  "matt-select": MattSelectAttributes;
  "matt-slider": MattSliderAttributes;
  "matt-switch": MattSwitchAttributes;
  "matt-tab": MattTabAttributes;
  "matt-tab-list": MattTabListAttributes;
  "matt-tab-panel": MattTabPanelAttributes;
  "matt-tabs": MattTabsAttributes;
  "matt-textarea": MattTextareaAttributes;
  "matt-toggle": MattToggleAttributes;
}
