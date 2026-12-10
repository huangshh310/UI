"use client";

/**
 * 表单提交：name + format=json 渲染隐藏 input 同步笔画数据，
 * 提交时校验非空并回显 FormData 序列化结果。
 */
import { SignaturePad } from "@matt-ui/ui";
import { useState } from "react";
import type { FormEvent } from "react";

export default function SignaturePadFormDemo() {
  const [empty, setEmpty] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const signature = String(data.get("signature") ?? "");
    if (!signature) {
      setEmpty(true);
      setSubmitted(null);
      return;
    }
    setEmpty(false);
    setSubmitted(`signature=${signature.slice(0, 72)}…（共 ${signature.length} 字符）`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-3" noValidate>
      <span className="font-sans text-sm font-medium text-foreground">离职交接确认</span>
      <SignaturePad
        name="signature"
        format="json"
        className="h-40"
        placeholder="本人确认已完成交接"
      />
      {empty && (
        <p role="alert" className="font-sans text-xs text-destructive">
          请先完成手写签名再提交
        </p>
      )}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="appearance-none rounded-lg border border-solid border-signal/40 bg-signal/10 px-3 py-1.5 font-sans text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-signal/15"
        >
          提交表单
        </button>
      </div>
      {submitted && (
        <output className="block rounded-xl border border-solid border-border/60 bg-card p-3 font-mono text-xs break-all text-muted-foreground dark:border-white/12">
          {submitted}
        </output>
      )}
    </form>
  );
}
