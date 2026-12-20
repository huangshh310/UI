/**
 * 示例：ToggleGroup 的非受控单选与受控多选。
 */
import { ToggleGroup } from "@matt-ui/ui";
import { useState } from "react";

const ToggleGroupBasic = () => {
  const [styles, setStyles] = useState<string[]>(["bold"]);

  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup
        aria-label="文本对齐"
        defaultValue={["left"]}
        options={[
          { value: "left", label: "左对齐" },
          { value: "center", label: "居中" },
          { value: "right", label: "右对齐" },
        ]}
      />
      <ToggleGroup
        aria-label="文字样式"
        multiple
        value={styles}
        onValueChange={setStyles}
        options={[
          { value: "bold", label: "加粗" },
          { value: "italic", label: "斜体" },
          { value: "underline", label: "下划线" },
        ]}
      />
      <span className="text-xs text-muted-foreground">
        已启用：{styles.length > 0 ? styles.join("、") : "无"}
      </span>
    </div>
  );
};

export default ToggleGroupBasic;
