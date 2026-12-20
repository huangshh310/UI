"use client";

/**
 * 示例：CheckboxGroup 的受控数组值、父级全选控制与必选校验。
 */
import { CheckboxGroup } from "@matt-ui/ui";
import { useState } from "react";
import { NOTIFY_CHANNELS } from "./data";

export default function CheckboxGroupBasic() {
  const [value, setValue] = useState<string[]>(["email"]);
  return (
    <CheckboxGroup
      aria-label="通知渠道"
      showParent
      labels={{ parent: "全部渠道" }}
      value={value}
      onValueChange={setValue}
      error={value.length ? undefined : "至少选择一个通知渠道"}
      options={NOTIFY_CHANNELS}
      className="max-w-sm"
    />
  );
}
