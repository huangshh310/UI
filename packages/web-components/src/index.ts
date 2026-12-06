/**
 * @matt-ui/web-components 公开入口。
 * 导入入口即注册自定义元素，同时导出元素类供框架类型适配使用。
 */
import { MattAccordion } from "./components/accordion.js";
import { MattAccordionItem } from "./components/accordion-item.js";
import { MattAvatar } from "./components/avatar.js";
import { MattButton } from "./components/button.js";
import { MattCheckbox } from "./components/checkbox.js";
import { MattCollapsible } from "./components/collapsible.js";
import { MattCombobox } from "./components/combobox.js";
import { MattDataTable } from "./components/data-table.js";
import { MattDataCell, MattDataColumn, MattDataRow } from "./components/data-table-data.js";
import { MattDialog } from "./components/dialog.js";
import { MattInput } from "./components/input.js";
import { MattMenu } from "./components/menu.js";
import { MattMenuItem } from "./components/menu-item.js";
import { MattMeter } from "./components/meter.js";
import { MattOption } from "./components/option.js";
import { MattPopover } from "./components/popover.js";
import { MattRadio } from "./components/radio.js";
import { MattRadioGroup } from "./components/radio-group.js";
import { MattSwitch } from "./components/switch.js";
import { MattTab } from "./components/tab.js";
import { MattTabList } from "./components/tab-list.js";
import { MattTabPanel } from "./components/tab-panel.js";
import { MattTabs } from "./components/tabs.js";
import { MattSelect } from "./components/select.js";
import { MattSlider } from "./components/slider.js";
import { MattTextarea } from "./components/textarea.js";
import { MattToggle } from "./components/toggle.js";
import { defineElement } from "./utils/dom.js";

export {
  MattAccordion,
  MattAccordionItem,
  MattAvatar,
  MattButton,
  MattCheckbox,
  MattCollapsible,
  MattCombobox,
  MattDataCell,
  MattDataColumn,
  MattDataRow,
  MattDataTable,
  MattDialog,
  MattInput,
  MattMenu,
  MattMenuItem,
  MattMeter,
  MattOption,
  MattPopover,
  MattRadio,
  MattRadioGroup,
  MattSwitch,
  MattTab,
  MattTabList,
  MattTabPanel,
  MattTabs,
  MattSelect,
  MattSlider,
  MattTextarea,
  MattToggle,
};

export const registerMattElements = (): void => {
  defineElement("matt-accordion", MattAccordion);
  defineElement("matt-accordion-item", MattAccordionItem);
  defineElement("matt-avatar", MattAvatar);
  defineElement("matt-button", MattButton);
  defineElement("matt-checkbox", MattCheckbox);
  defineElement("matt-collapsible", MattCollapsible);
  defineElement("matt-combobox", MattCombobox);
  defineElement("matt-data-table", MattDataTable);
  defineElement("matt-data-column", MattDataColumn);
  defineElement("matt-data-row", MattDataRow);
  defineElement("matt-data-cell", MattDataCell);
  defineElement("matt-dialog", MattDialog);
  defineElement("matt-input", MattInput);
  defineElement("matt-menu", MattMenu);
  defineElement("matt-menu-item", MattMenuItem);
  defineElement("matt-meter", MattMeter);
  defineElement("matt-option", MattOption);
  defineElement("matt-popover", MattPopover);
  defineElement("matt-radio", MattRadio);
  defineElement("matt-radio-group", MattRadioGroup);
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
