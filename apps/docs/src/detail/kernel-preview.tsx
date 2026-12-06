"use client";

/**
 * 共享 Web Components 内核的真实实时预览。
 * markup 来自本站受控的 registry 数据；客户端导入公开入口后元素自动升级。
 */
import { useEffect } from "react";

const ensureWebComponents = () => {
  if (typeof window !== "undefined") {
    void import("@matt-ui/web-components");
  }
};

ensureWebComponents();

export const KernelPreview = ({
  markup,
  showLabel = true,
}: {
  markup: string;
  showLabel?: boolean;
}) => {
  useEffect(() => {
    ensureWebComponents();
  }, []);

  return (
    <div data-testid="kernel-preview" className="w-full max-w-2xl">
      {showLabel && (
        <div className="mb-3 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-(--ui-signal)" aria-hidden="true" />
          Web Components 内核实时预览
        </div>
      )}
      <div
        className="rounded-2xl bg-background p-5 text-foreground shadow-xs ring-1 ring-border/60"
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </div>
  );
};
