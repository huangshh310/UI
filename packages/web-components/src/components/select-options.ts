/** matt-select/matt-menu 的 light DOM 选项数据读取。 */
import type { ListItemData } from "../utils/list-navigation.js";

export type SelectOptionData = ListItemData;

export const readOptionData = (host: HTMLElement, tagName: string): SelectOptionData[] =>
  [...host.querySelectorAll(tagName)].map((option) => ({
    value: option.getAttribute("value") ?? "",
    label: option.textContent?.trim() ?? "",
    disabled: option.hasAttribute("disabled"),
  }));

export const readSelectOptions = (host: HTMLElement): SelectOptionData[] =>
  readOptionData(host, "matt-option");
