"use client";

import { ComputerUse } from "@matt-ui/motion";
import { STATIC_FAILED_SAMPLE, STATIC_TAKEOVER_SAMPLE } from "./data";

function CompactBrowserCanvas({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-card px-5 text-center">
      <p className="m-0 text-xs font-semibold text-foreground">{title}</p>
      <p className="mt-1 mb-0 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function ComputerUseClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-6 p-4">
      <div className="flex w-full flex-col items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 显式边框 · 用户接管态（游标降透明并显示交还智能体）
        </span>
        <ComputerUse data={STATIC_TAKEOVER_SAMPLE} surface="classic">
          <CompactBrowserCanvas
            title="对外回复语气配置"
            hint="当前由你直接操作浏览器视口，完成后可点击交还智能体继续。"
          />
        </ComputerUse>
      </div>
      <div className="flex w-full flex-col items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 显式边框 · 已停止失败态（顶栏展示已停止状态胶囊）
        </span>
        <ComputerUse data={STATIC_FAILED_SAMPLE} surface="classic">
          <CompactBrowserCanvas
            title="账单核验表单响应超时"
            hint="自动步骤已中止，可点击接管屏幕手动完成剩余核对。"
          />
        </ComputerUse>
      </div>
    </div>
  );
}
