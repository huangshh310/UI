/**
 * 示例：ToggleGroup 的基本用法。
 */
import { ToggleGroup } from "@matt-ui/ui";

export const ToggleGroupBasic = () => (
  <ToggleGroup
    aria-label="文本对齐"
    defaultValue={["left"]}
    options={[
      { value: "left", label: "左对齐" },
      { value: "center", label: "居中" },
      { value: "right", label: "右对齐" },
    ]}
  />
);
