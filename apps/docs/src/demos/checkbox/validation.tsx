"use client";

import { Button, Checkbox } from "@matt-ui/ui";
import { useState } from "react";

export default function CheckboxValidationDemo() {
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const error = submitted && !agreed ? "请先勾选同意驻留安全须知后再提交" : undefined;

  return (
    <div className="flex w-full max-w-sm flex-col gap-3.5">
      <Checkbox
        tone="signal"
        checked={agreed}
        onCheckedChange={(next) => {
          setAgreed(next);
          if (next) setSubmitted(false);
        }}
        label="我已阅读并同意工坊高温电窑操作守则"
        description="首次预约需确认安全须知，后续预约将自动跳过。"
        error={error}
      />
      <Checkbox disabled defaultChecked label="自动同步每日作品备份（团队默认开启）" />
      <div className="flex items-center gap-2 pt-1">
        <Button size="sm" variant="signal" onClick={() => setSubmitted(true)}>
          提交申请
        </Button>
        {submitted && agreed && (
          <span className="text-xs font-medium text-info">已确认，欢迎入驻！</span>
        )}
      </div>
    </div>
  );
}
