"use client";

import { StretchSwitch } from "@matt-ui/motion";
import { useState, type FormEvent } from "react";

/** 表单校验：required 开关未开启时提交，显示 error 并标记 aria-invalid */
export default function StretchSwitchValidationDemo() {
  const [accepted, setAccepted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="mx-auto grid w-full max-w-sm gap-3">
      <StretchSwitch
        variant="card"
        name="terms"
        required
        label="同意数据处理协议"
        description="开启后才能为工作区启用模型训练。"
        checked={accepted}
        onCheckedChange={setAccepted}
        error={submitted && !accepted ? "请先同意数据处理协议" : undefined}
      />
      <button
        type="submit"
        className="h-8 rounded-lg bg-foreground px-3 text-xs font-medium text-background"
      >
        {submitted && accepted ? "已提交" : "提交"}
      </button>
    </form>
  );
}
