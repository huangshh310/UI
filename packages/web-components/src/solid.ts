/**
 * Solid 适配入口。
 * Solid 原生支持自定义元素；本模块只负责注册元素并补全 JSX 类型。
 */
import { registerBrowserElements } from "./utils/register-browser.js";
import type { JSX as SolidJSX } from "@solidjs/web";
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

type SolidCustomElement<
  Element extends HTMLElement,
  Attributes,
> = SolidJSX.HTMLAttributes<Element> & Attributes;

type MattUxSolidElements = Record<
  MattUxTagName,
  SolidCustomElement<MattUxElement, MattUxElementAttributes>
>;

declare module "@solidjs/web" {
  namespace JSX {
    interface IntrinsicElements extends MattUxSolidElements {
      "matt-accordion": SolidCustomElement<MattAccordion, MattAccordionAttributes>;
      "matt-accordion-item": SolidCustomElement<MattAccordionItem, MattAccordionItemAttributes>;
      "matt-avatar": SolidCustomElement<MattAvatar, MattAvatarAttributes>;
      "matt-button": SolidCustomElement<MattButton, MattButtonAttributes>;
      "matt-button-group": SolidCustomElement<MattButtonGroup, MattButtonGroupAttributes>;
      "matt-checkbox": SolidCustomElement<MattCheckbox, MattCheckboxAttributes>;
      "matt-collapsible": SolidCustomElement<MattCollapsible, MattCollapsibleAttributes>;
      "matt-cascader": SolidCustomElement<MattCascader, MattCascaderAttributes>;
      "matt-cascader-option": SolidCustomElement<MattCascaderOption, MattCascaderOptionAttributes>;
      "matt-combobox": SolidCustomElement<MattCombobox, MattComboboxAttributes>;
      "matt-data-table": SolidCustomElement<MattDataTable, MattDataTableAttributes>;
      "matt-data-column": SolidCustomElement<MattDataColumn, MattDataColumnAttributes>;
      "matt-data-row": SolidCustomElement<MattDataRow, MattDataRowAttributes>;
      "matt-data-cell": SolidCustomElement<MattDataCell, MattDataCellAttributes>;
      "matt-dialog": SolidCustomElement<MattDialog, MattDialogAttributes>;
      "matt-file-type": SolidCustomElement<MattFileType, MattFileTypeAttributes>;
      "matt-icon-tile": SolidCustomElement<MattIconTile, MattIconTileAttributes>;
      "matt-item": SolidCustomElement<MattItem, MattItemAttributes>;
      "matt-item-group": SolidCustomElement<MattItemGroup, MattItemGroupAttributes>;
      "matt-kbd": SolidCustomElement<MattKbd, MattKbdAttributes>;
      "matt-kbd-group": SolidCustomElement<MattKbdGroup, MattKbdGroupAttributes>;
      "matt-input": SolidCustomElement<MattInput, MattInputAttributes>;
      "matt-input-group": SolidCustomElement<MattInputGroup, MattInputGroupAttributes>;
      "matt-menu": SolidCustomElement<MattMenu, MattMenuAttributes>;
      "matt-menu-item": SolidCustomElement<MattMenuItem, MattMenuItemAttributes>;
      "matt-meter": SolidCustomElement<MattMeter, MattMeterAttributes>;
      "matt-number-input": SolidCustomElement<MattNumberInput, MattNumberInputAttributes>;
      "matt-option": SolidCustomElement<MattOption, MattOptionAttributes>;
      "matt-popover": SolidCustomElement<MattPopover, MattPopoverAttributes>;
      "matt-radio": SolidCustomElement<MattRadio, MattRadioAttributes>;
      "matt-frame": SolidCustomElement<MattFrame, MattFrameAttributes>;
      "matt-rating": SolidCustomElement<MattRating, MattRatingAttributes>;
      "matt-radio-group": SolidCustomElement<MattRadioGroup, MattRadioGroupAttributes>;
      "matt-reasoning-effort": SolidCustomElement<
        MattReasoningEffort,
        MattReasoningEffortAttributes
      >;
      "matt-select": SolidCustomElement<MattSelect, MattSelectAttributes>;
      "matt-slider": SolidCustomElement<MattSlider, MattSliderAttributes>;
      "matt-switch": SolidCustomElement<MattSwitch, MattSwitchAttributes>;
      "matt-tab": SolidCustomElement<MattTab, MattTabAttributes>;
      "matt-tab-list": SolidCustomElement<MattTabList, MattTabListAttributes>;
      "matt-tab-panel": SolidCustomElement<MattTabPanel, MattTabPanelAttributes>;
      "matt-tabs": SolidCustomElement<MattTabs, MattTabsAttributes>;
      "matt-textarea": SolidCustomElement<MattTextarea, MattTextareaAttributes>;
      "matt-toggle": SolidCustomElement<MattToggle, MattToggleAttributes>;
    }
  }
}

export const registerMattSolidElements = (): Promise<void> => registerBrowserElements();

void registerMattSolidElements();
