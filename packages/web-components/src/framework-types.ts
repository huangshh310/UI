/** 跨框架自定义元素标签到公开 attribute 契约的统一映射，供 Vue / Svelte 等模板类型复用。 */
import type {
  MattAccordionAttributes,
  MattAccordionItemAttributes,
  MattAvatarAttributes,
  MattButtonAttributes,
  MattButtonGroupAttributes,
  MattCascaderAttributes,
  MattCascaderOptionAttributes,
  MattCheckboxAttributes,
  MattCollapsibleAttributes,
  MattComboboxAttributes,
  MattDataCellAttributes,
  MattDataColumnAttributes,
  MattDataRowAttributes,
  MattDataTableAttributes,
  MattDialogAttributes,
  MattFileTypeAttributes,
  MattFrameAttributes,
  MattIconTileAttributes,
  MattInputAttributes,
  MattInputGroupAttributes,
  MattItemAttributes,
  MattItemGroupAttributes,
  MattKbdAttributes,
  MattKbdGroupAttributes,
  MattMenuAttributes,
  MattMenuItemAttributes,
  MattMeterAttributes,
  MattNumberInputAttributes,
  MattOptionAttributes,
  MattPopoverAttributes,
  MattRadioAttributes,
  MattRadioGroupAttributes,
  MattRatingAttributes,
  MattReasoningEffortAttributes,
  MattSelectAttributes,
  MattSliderAttributes,
  MattSwitchAttributes,
  MattTabAttributes,
  MattTabListAttributes,
  MattTabPanelAttributes,
  MattTabsAttributes,
  MattTextareaAttributes,
  MattToggleAttributes,
} from "./framework-attributes.js";

export type {
  MattAccordionAttributes,
  MattAccordionItemAttributes,
  MattButtonAttributes,
  MattInputAttributes,
  MattNumberInputAttributes,
  MattCheckboxAttributes,
  MattSwitchAttributes,
  MattToggleAttributes,
  MattCollapsibleAttributes,
  MattAvatarAttributes,
  MattButtonGroupAttributes,
  MattFileTypeAttributes,
  MattInputGroupAttributes,
  MattItemAttributes,
  MattItemGroupAttributes,
  MattKbdAttributes,
  MattKbdGroupAttributes,
  MattIconTileAttributes,
  MattMeterAttributes,
  MattFrameAttributes,
  MattRatingAttributes,
  MattTextareaAttributes,
  MattSliderAttributes,
  MattRadioAttributes,
  MattRadioGroupAttributes,
  MattReasoningEffortAttributes,
  MattTabAttributes,
  MattTabListAttributes,
  MattTabPanelAttributes,
  MattTabsAttributes,
  MattDialogAttributes,
  MattPopoverAttributes,
  MattOptionAttributes,
  MattSelectAttributes,
  MattMenuAttributes,
  MattMenuItemAttributes,
  MattCascaderAttributes,
  MattCascaderOptionAttributes,
  MattComboboxAttributes,
  MattDataTableAttributes,
  MattDataColumnAttributes,
  MattDataRowAttributes,
  MattDataCellAttributes,
  MattUxElementAttributes,
} from "./framework-attributes.js";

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
  "matt-button-group": MattButtonGroupAttributes;
  "matt-file-type": MattFileTypeAttributes;
  "matt-icon-tile": MattIconTileAttributes;
  "matt-input-group": MattInputGroupAttributes;
  "matt-item": MattItemAttributes;
  "matt-item-group": MattItemGroupAttributes;
  "matt-kbd": MattKbdAttributes;
  "matt-kbd-group": MattKbdGroupAttributes;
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
  "matt-frame": MattFrameAttributes;
  "matt-rating": MattRatingAttributes;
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
