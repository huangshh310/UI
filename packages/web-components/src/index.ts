/**
 * @matt-ui/web-components 公开入口。
 * 导入入口即注册自定义元素，同时导出元素类供框架类型适配使用。
 */
import { MattAccordion } from "./components/accordion.js";
import { MattAccordionItem } from "./components/accordion-item.js";
import { MattAvatar } from "./components/avatar.js";
import { MattButton } from "./components/button.js";
import { MattButtonGroup } from "./components/button-group.js";
import { MattCheckbox } from "./components/checkbox.js";
import { MattCollapsible } from "./components/collapsible.js";
import { MattCascaderOption } from "./components/cascader-option.js";
import { MattCascader } from "./components/cascader.js";
import { MattCombobox } from "./components/combobox.js";
import { MattDataTable } from "./components/data-table.js";
import { MattDataCell, MattDataColumn, MattDataRow } from "./components/data-table-data.js";
import { MattDialog } from "./components/dialog.js";
import { MattFileType } from "./components/file-type.js";
import { MattIconTile } from "./components/icon-tile.js";
import { MattInput } from "./components/input.js";
import { MattInputGroup } from "./components/input-group.js";
import { MattItem, MattItemGroup } from "./components/item.js";
import { MattKbd, MattKbdGroup } from "./components/kbd.js";
import { MattMenu } from "./components/menu.js";
import { MattMenuItem } from "./components/menu-item.js";
import { MattMeter } from "./components/meter.js";
import { MattNumberInput } from "./components/number-input.js";
import { MattOption } from "./components/option.js";
import { MattPopover } from "./components/popover.js";
import { MattRadio } from "./components/radio.js";
import { MattFrame } from "./components/frame.js";
import { MattRating } from "./components/rating.js";
import { MattRadioGroup } from "./components/radio-group.js";
import { MattReasoningEffort } from "./components/reasoning-effort.js";
import { MattSwitch } from "./components/switch.js";
import { MattTab } from "./components/tab.js";
import { MattTabList } from "./components/tab-list.js";
import { MattTabPanel } from "./components/tab-panel.js";
import { MattTabs } from "./components/tabs.js";
import { MattSelect } from "./components/select.js";
import { MattSlider } from "./components/slider.js";
import { MattTextarea } from "./components/textarea.js";
import { MattToggle } from "./components/toggle.js";
import { MattUxElement } from "./components/ux-element.js";
import { defineElement } from "./utils/dom.js";
export {
  FILE_TYPE_CATEGORIES,
  getFileType,
  getFileTypeCategory,
} from "./components/file-type-resolve.js";

/** 按需加载并注册全部 480 个跨框架 UX/UI 自定义元素，不阻塞核心元素首屏升级 */
export const registerMattUxElements = async (): Promise<readonly string[]> => {
  const { registerMattUxElements: registerAll } = await import("./ux/register.js");
  return registerAll();
};

export {
  MattAccordion,
  MattAccordionItem,
  MattAvatar,
  MattButton,
  MattButtonGroup,
  MattCheckbox,
  MattCollapsible,
  MattCascader,
  MattCascaderOption,
  MattCombobox,
  MattDataCell,
  MattDataColumn,
  MattDataRow,
  MattDataTable,
  MattDialog,
  MattFileType,
  MattIconTile,
  MattInput,
  MattInputGroup,
  MattItem,
  MattItemGroup,
  MattKbd,
  MattKbdGroup,
  MattMenu,
  MattMenuItem,
  MattMeter,
  MattNumberInput,
  MattOption,
  MattPopover,
  MattRadio,
  MattRadioGroup,
  MattFrame,
  MattRating,
  MattReasoningEffort,
  MattSwitch,
  MattTab,
  MattTabList,
  MattTabPanel,
  MattTabs,
  MattSelect,
  MattSlider,
  MattTextarea,
  MattToggle,
  MattUxElement,
};

export const registerMattElements = (): void => {
  defineElement("matt-accordion", MattAccordion);
  defineElement("matt-accordion-item", MattAccordionItem);
  defineElement("matt-avatar", MattAvatar);
  defineElement("matt-button", MattButton);
  defineElement("matt-button-group", MattButtonGroup);
  defineElement("matt-checkbox", MattCheckbox);
  defineElement("matt-collapsible", MattCollapsible);
  defineElement("matt-cascader", MattCascader);
  defineElement("matt-cascader-option", MattCascaderOption);
  defineElement("matt-combobox", MattCombobox);
  defineElement("matt-data-table", MattDataTable);
  defineElement("matt-data-column", MattDataColumn);
  defineElement("matt-data-row", MattDataRow);
  defineElement("matt-data-cell", MattDataCell);
  defineElement("matt-dialog", MattDialog);
  defineElement("matt-file-type", MattFileType);
  defineElement("matt-icon-tile", MattIconTile);
  defineElement("matt-input", MattInput);
  defineElement("matt-input-group", MattInputGroup);
  defineElement("matt-item", MattItem);
  defineElement("matt-item-group", MattItemGroup);
  defineElement("matt-kbd", MattKbd);
  defineElement("matt-kbd-group", MattKbdGroup);
  defineElement("matt-menu", MattMenu);
  defineElement("matt-menu-item", MattMenuItem);
  defineElement("matt-meter", MattMeter);
  defineElement("matt-number-input", MattNumberInput);
  defineElement("matt-option", MattOption);
  defineElement("matt-popover", MattPopover);
  defineElement("matt-radio", MattRadio);
  defineElement("matt-rating", MattRating);
  defineElement("matt-frame", MattFrame);
  defineElement("matt-radio-group", MattRadioGroup);
  defineElement("matt-reasoning-effort", MattReasoningEffort);
  defineElement("matt-select", MattSelect);
  defineElement("matt-slider", MattSlider);
  defineElement("matt-switch", MattSwitch);
  defineElement("matt-tab", MattTab);
  defineElement("matt-tab-list", MattTabList);
  defineElement("matt-tab-panel", MattTabPanel);
  defineElement("matt-tabs", MattTabs);
  defineElement("matt-textarea", MattTextarea);
  defineElement("matt-toggle", MattToggle);
};

registerMattElements();
