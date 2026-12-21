"use client";

import { Dropzone, SegmentedControl } from "@matt-ui/motion";
import { useState } from "react";
import { SETTLED_UPLOAD_ITEMS } from "./data";

type FormMode = "error" | "disabled" | "readonly";

const MODE_ITEMS: { value: FormMode; label: string }[] = [
  { value: "error", label: "表单校验错误" },
  { value: "disabled", label: "禁用态" },
  { value: "readonly", label: "只读态" },
];

const isFormMode = (v: string): v is FormMode => MODE_ITEMS.some((item) => item.value === v);

export default function DropzoneFormStatesDemo() {
  const [mode, setMode] = useState<FormMode>("error");

  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <SegmentedControl
        ariaLabel="表单状态"
        value={mode}
        onValueChange={(v) => {
          if (isFormMode(v)) setMode(v);
        }}
        items={MODE_ITEMS}
      />
      <Dropzone
        accept={[".pdf", ".png"]}
        maxSize={10 * 1024 * 1024}
        required
        disabled={mode === "disabled"}
        readOnly={mode === "readonly"}
        error={mode === "error" ? "请先上传至少一份 PDF 或 PNG 凭证。" : undefined}
        items={mode === "readonly" ? SETTLED_UPLOAD_ITEMS.slice(0, 2) : []}
      />
    </div>
  );
}
