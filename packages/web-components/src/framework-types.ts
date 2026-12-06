/** 跨框架自定义元素的共享 attribute 契约。 */

export interface MattButtonAttributes {
  disabled?: boolean | string;
  loading?: boolean | string;
  variant?: "primary" | "secondary";
}

export interface MattInputAttributes {
  disabled?: boolean | string;
  placeholder?: string;
  type?: string;
  value?: string;
}

export interface MattCheckboxAttributes {
  checked?: boolean | string;
  disabled?: boolean | string;
}

export interface MattSwitchAttributes {
  checked?: boolean | string;
  disabled?: boolean | string;
}

export interface MattToggleAttributes {
  disabled?: boolean | string;
  pressed?: boolean | string;
}

export interface MattCollapsibleAttributes {
  disabled?: boolean | string;
  open?: boolean | string;
}

export interface MattAvatarAttributes {
  name?: string;
  src?: string;
}

export interface MattMeterAttributes {
  label?: string;
  max?: number | string;
  min?: number | string;
  value?: number | string;
}

export interface MattTextareaAttributes {
  disabled?: boolean | string;
  placeholder?: string;
  rows?: number | string;
  value?: string;
}

export interface MattSliderAttributes {
  disabled?: boolean | string;
  label?: string;
  max?: number | string;
  min?: number | string;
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
  value?: string;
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
  value?: string;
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

export interface MattComboboxAttributes {
  disabled?: boolean | string;
  label?: string;
  open?: boolean | string;
  placeholder?: string;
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
