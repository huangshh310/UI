/**
 * React 适配入口。
 * React 19 原生支持自定义元素；本模块只负责注册元素并补全 JSX 类型。
 */
import { registerBrowserElements } from "./utils/register-browser.js";
import type * as React from "react";
import type {
  MattAccordionAttributes,
  MattAccordionItemAttributes,
  MattAvatarAttributes,
  MattButtonAttributes,
  MattButtonGroupAttributes,
  MattCheckboxAttributes,
  MattCascaderAttributes,
  MattCascaderOptionAttributes,
  MattCollapsibleAttributes,
  MattComboboxAttributes,
  MattDataCellAttributes,
  MattDataColumnAttributes,
  MattDataRowAttributes,
  MattDataTableAttributes,
  MattDialogAttributes,
  MattFileTypeAttributes,
  MattIconTileAttributes,
  MattItemAttributes,
  MattItemGroupAttributes,
  MattKbdAttributes,
  MattKbdGroupAttributes,
  MattInputAttributes,
  MattInputGroupAttributes,
  MattMenuAttributes,
  MattMenuItemAttributes,
  MattMeterAttributes,
  MattNumberInputAttributes,
  MattOptionAttributes,
  MattPopoverAttributes,
  MattRadioAttributes,
  MattFrameAttributes,
  MattRatingAttributes,
  MattRadioGroupAttributes,
  MattReasoningEffortAttributes,
  MattSwitchAttributes,
  MattTabAttributes,
  MattTabListAttributes,
  MattTabPanelAttributes,
  MattTabsAttributes,
  MattSelectAttributes,
  MattSliderAttributes,
  MattTextareaAttributes,
  MattToggleAttributes,
  MattUxElementAttributes,
} from "./framework-types.js";
import type { MattAccordion } from "./components/accordion.js";
import type { MattAccordionItem } from "./components/accordion-item.js";
import type { MattAvatar } from "./components/avatar.js";
import type { MattButton } from "./components/button.js";
import type { MattButtonGroup } from "./components/button-group.js";
import type { MattCheckbox } from "./components/checkbox.js";
import type { MattCollapsible } from "./components/collapsible.js";
import type { MattCascaderOption } from "./components/cascader-option.js";
import type { MattCascader } from "./components/cascader.js";
import type { MattCombobox } from "./components/combobox.js";
import type { MattDataTable } from "./components/data-table.js";
import type { MattDataCell, MattDataColumn, MattDataRow } from "./components/data-table-data.js";
import type { MattDialog } from "./components/dialog.js";
import type { MattFileType } from "./components/file-type.js";
import type { MattIconTile } from "./components/icon-tile.js";
import type { MattItem, MattItemGroup } from "./components/item.js";
import type { MattKbd, MattKbdGroup } from "./components/kbd.js";
import type { MattInput } from "./components/input.js";
import type { MattInputGroup } from "./components/input-group.js";
import type { MattMenu } from "./components/menu.js";
import type { MattMenuItem } from "./components/menu-item.js";
import type { MattMeter } from "./components/meter.js";
import type { MattNumberInput } from "./components/number-input.js";
import type { MattOption } from "./components/option.js";
import type { MattPopover } from "./components/popover.js";
import type { MattRadio } from "./components/radio.js";
import type { MattFrame } from "./components/frame.js";
import type { MattRating } from "./components/rating.js";
import type { MattRadioGroup } from "./components/radio-group.js";
import type { MattReasoningEffort } from "./components/reasoning-effort.js";
import type { MattSwitch } from "./components/switch.js";
import type { MattTab } from "./components/tab.js";
import type { MattTabList } from "./components/tab-list.js";
import type { MattTabPanel } from "./components/tab-panel.js";
import type { MattTabs } from "./components/tabs.js";
import type { MattSelect } from "./components/select.js";
import type { MattSlider } from "./components/slider.js";
import type { MattTextarea } from "./components/textarea.js";
import type { MattToggle } from "./components/toggle.js";
import type { MattUxElement } from "./components/ux-element.js";
import type { MattUxTagName } from "./ux/tags.js";

interface MattReactCustomEvents {
  /** React 19 自定义元素无冲突 change 监听（避免被内置 ChangeEventPlugin 拦截） */
  "onmatt-change"?: (event: CustomEvent) => void;
  /** React 19 自定义元素无冲突 select 监听（避免被内置 SelectEventPlugin 拦截） */
  "onmatt-select"?: (event: CustomEvent) => void;
  /** React 19 小写原生事件直通监听 */
  onselect?: (event: CustomEvent) => void;
}

type ReactCustomElement<Element extends HTMLElement, Attributes> = React.DetailedHTMLProps<
  React.HTMLAttributes<Element>,
  Element
> &
  Attributes &
  MattReactCustomEvents;

type MattUxReactElements = Record<
  MattUxTagName,
  ReactCustomElement<MattUxElement, MattUxElementAttributes>
>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends MattUxReactElements {
      "matt-accordion": ReactCustomElement<MattAccordion, MattAccordionAttributes>;
      "matt-accordion-item": ReactCustomElement<MattAccordionItem, MattAccordionItemAttributes>;
      "matt-avatar": ReactCustomElement<MattAvatar, MattAvatarAttributes>;
      "matt-button": ReactCustomElement<MattButton, MattButtonAttributes>;
      "matt-button-group": ReactCustomElement<MattButtonGroup, MattButtonGroupAttributes>;
      "matt-checkbox": ReactCustomElement<MattCheckbox, MattCheckboxAttributes>;
      "matt-collapsible": ReactCustomElement<MattCollapsible, MattCollapsibleAttributes>;
      "matt-cascader": ReactCustomElement<MattCascader, MattCascaderAttributes>;
      "matt-cascader-option": ReactCustomElement<MattCascaderOption, MattCascaderOptionAttributes>;
      "matt-combobox": ReactCustomElement<MattCombobox, MattComboboxAttributes>;
      "matt-data-table": ReactCustomElement<MattDataTable, MattDataTableAttributes>;
      "matt-data-column": ReactCustomElement<MattDataColumn, MattDataColumnAttributes>;
      "matt-data-row": ReactCustomElement<MattDataRow, MattDataRowAttributes>;
      "matt-data-cell": ReactCustomElement<MattDataCell, MattDataCellAttributes>;
      "matt-dialog": ReactCustomElement<MattDialog, MattDialogAttributes>;
      "matt-file-type": ReactCustomElement<MattFileType, MattFileTypeAttributes>;
      "matt-icon-tile": ReactCustomElement<MattIconTile, MattIconTileAttributes>;
      "matt-item": ReactCustomElement<MattItem, MattItemAttributes>;
      "matt-item-group": ReactCustomElement<MattItemGroup, MattItemGroupAttributes>;
      "matt-kbd": ReactCustomElement<MattKbd, MattKbdAttributes>;
      "matt-kbd-group": ReactCustomElement<MattKbdGroup, MattKbdGroupAttributes>;
      "matt-input": ReactCustomElement<MattInput, MattInputAttributes>;
      "matt-input-group": ReactCustomElement<MattInputGroup, MattInputGroupAttributes>;
      "matt-menu": ReactCustomElement<MattMenu, MattMenuAttributes>;
      "matt-menu-item": ReactCustomElement<MattMenuItem, MattMenuItemAttributes>;
      "matt-meter": ReactCustomElement<MattMeter, MattMeterAttributes>;
      "matt-number-input": ReactCustomElement<MattNumberInput, MattNumberInputAttributes>;
      "matt-option": ReactCustomElement<MattOption, MattOptionAttributes>;
      "matt-popover": ReactCustomElement<MattPopover, MattPopoverAttributes>;
      "matt-radio": ReactCustomElement<MattRadio, MattRadioAttributes>;
      "matt-frame": ReactCustomElement<MattFrame, MattFrameAttributes>;
      "matt-rating": ReactCustomElement<MattRating, MattRatingAttributes>;
      "matt-radio-group": ReactCustomElement<MattRadioGroup, MattRadioGroupAttributes>;
      "matt-reasoning-effort": ReactCustomElement<
        MattReasoningEffort,
        MattReasoningEffortAttributes
      >;
      "matt-select": ReactCustomElement<MattSelect, MattSelectAttributes>;
      "matt-slider": ReactCustomElement<MattSlider, MattSliderAttributes>;
      "matt-switch": ReactCustomElement<MattSwitch, MattSwitchAttributes>;
      "matt-tab": ReactCustomElement<MattTab, MattTabAttributes>;
      "matt-tab-list": ReactCustomElement<MattTabList, MattTabListAttributes>;
      "matt-tab-panel": ReactCustomElement<MattTabPanel, MattTabPanelAttributes>;
      "matt-tabs": ReactCustomElement<MattTabs, MattTabsAttributes>;
      "matt-textarea": ReactCustomElement<MattTextarea, MattTextareaAttributes>;
      "matt-toggle": ReactCustomElement<MattToggle, MattToggleAttributes>;
    }
  }
}

export const registerMattReactElements = (): Promise<void> => registerBrowserElements();

void registerMattReactElements();
