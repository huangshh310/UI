"use client";

/**
 * 基础用法：速度自适应笔锋书写，受控 JSON 笔画实时回显字节数；
 * 提交按钮通过命令式 ref 导出 SVG 预览。
 */
import { SignaturePad } from "@matt-ui/ui";
import type { SignaturePadRef } from "@matt-ui/ui";
import { useRef, useState } from "react";

export default function SignaturePadBasicDemo() {
  const padRef = useRef<SignaturePadRef>(null);
  const [value, setValue] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <span className="font-sans text-sm font-medium text-foreground">采购合同签署</span>
        <span className="font-sans text-xs text-muted-foreground tabular-nums">
          {value ? `${new Blob([value]).size} 字节笔画数据` : "等待签名"}
        </span>
      </div>
      <SignaturePad
        ref={padRef}
        className="h-44"
        placeholder="请在框内手写签名"
        value={value}
        onValueChange={setValue}
        actions={
          <button
            type="button"
            onClick={() => padRef.current?.clear()}
            className="appearance-none rounded-lg border border-solid border-border/70 bg-card px-2.5 py-1 font-sans text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/70 hover:text-foreground dark:border-white/15"
          >
            重写
          </button>
        }
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!value}
          onClick={() => setPreview(padRef.current?.toSVG(300) ?? null)}
          className="appearance-none rounded-lg border border-solid border-signal/40 bg-signal/10 px-3 py-1.5 font-sans text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-signal/15 disabled:pointer-events-none disabled:opacity-45"
        >
          提交签名
        </button>
        {preview && <span className="font-sans text-xs text-success">已生成矢量签章预览</span>}
      </div>
      {preview && (
        <div
          className="rounded-xl border border-solid border-border/60 bg-card p-3 [&_svg]:h-24 [&_svg]:w-full dark:border-white/12"
          // 预览为本组件即时生成的 SVG 字符串，非外部输入
          dangerouslySetInnerHTML={{ __html: preview }}
        />
      )}
    </div>
  );
}
