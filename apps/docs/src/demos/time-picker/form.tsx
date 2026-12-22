"use client";

/**
 * 表单提交：name 渲染隐藏 input 同步 24h 值参与 FormData，
 * required 由提交时校验演示——未选择时展示错误，提交后回显序列化结果。
 */
import { TimePicker } from "@matt-ui/ui";
import { useState } from "react";
import type { FormEvent } from "react";

export default function TimePickerFormDemo() {
  const [value, setValue] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value) {
      setError("请选择期望送达时间");
      setSubmitted(null);
      return;
    }
    setError(undefined);
    const data = new FormData(event.currentTarget);
    setSubmitted(`deliver_at=${String(data.get("deliver_at"))}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xs flex-col gap-3" noValidate>
      <TimePicker
        label="期望送达时间"
        name="deliver_at"
        required
        error={error}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setError(undefined);
        }}
        hourCycle={12}
        locale="zh-CN"
        min="09:00"
        max="21:00"
        step={15}
        clearable
        placeholder="选择送达时间"
      />
      <div className="flex items-center gap-2 px-1">
        <button
          type="submit"
          className="h-8 cursor-pointer appearance-none rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          提交预约
        </button>
        <span className="font-mono text-[11px] text-muted-foreground">
          {submitted ?? "未选择直接提交可查看校验"}
        </span>
      </div>
    </form>
  );
}
