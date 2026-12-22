"use client";

/**
 * 示例：DrawCheckbox 的路径绘制勾选与半选态。
 */
import { DrawCheckbox } from "@matt-ui/ui";
import { useState } from "react";

const DrawCheckboxBasic = () => {
  const [agreed, setAgreed] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <DrawCheckbox
        label="发布前自动校验无障碍规则"
        description="在构建阶段检查色彩对比度与焦点可达性。"
        checked={agreed}
        onCheckedChange={setAgreed}
      />
      <DrawCheckbox
        label="同步生成跨框架自定义元素类型"
        description="默认采用单色深墨勾选态，保持表单表面克制统一。"
        defaultChecked
      />
      <DrawCheckbox label="包含部分子模块" indeterminate />
    </div>
  );
};

export default DrawCheckboxBasic;
