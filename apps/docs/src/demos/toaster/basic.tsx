"use client";

import { Toaster, toast } from "@matt-ui/motion";
import { FileText, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import { HERO_INITIAL_TOASTS, runCloudSync, runUploadReport } from "./data";

const TRIGGER_BTN = [
  "inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs",
  "transition-colors duration-(--ui-duration-fast) hover:bg-accent/70",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

function triggerSaveDraft() {
  toast("草稿已保存", {
    description: "Q3 经营分析报告 · 已同步至云端文档库",
    toaster: "hero",
  });
}

function triggerTrashFile() {
  toast("已移入回收站", {
    description: "Q3 经营分析报告将在 30 天后自动清理",
    icon: <Trash2 className="size-4 text-muted-foreground" />,
    toaster: "hero",
    action: {
      label: "撤销",
      onClick: () => {
        toast.success("已恢复文档", {
          description: "Q3 经营分析报告已还原至财务部目录",
          toaster: "hero",
        });
      },
    },
  });
}

function triggerUploadReport() {
  toast.promise(
    runUploadReport,
    {
      loading: {
        title: "正在上传报告…",
        description: "校验附件并推送至对象存储网关",
      },
      success: (members) => ({
        title: "报告已上传",
        description: `已共享给财务部 ${members} 位成员`,
      }),
      error: "上传失败",
    },
    { toaster: "hero" },
  );
}

function triggerCloudSync() {
  toast.promise(
    runCloudSync,
    {
      loading: {
        title: "正在同步至云端文档库…",
        description: "比对远程修订版本",
      },
      success: "云端同步完成",
      error: (err) => ({
        title: "云端同步失败",
        description: err instanceof Error ? err.message : "对象存储网关暂不可用",
      }),
    },
    { toaster: "hero" },
  );
}

export default function ToasterBasicDemo() {
  return (
    <div className="mx-auto flex min-h-[450px] w-full max-w-[400px] flex-col items-center pt-2">
      <div className="w-full max-w-[356px] rounded-xl bg-card p-3.5 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_2px_10px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
            <FileText className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="m-0 truncate text-[13px] font-medium text-foreground">Q3 经营分析报告</p>
            <p className="m-0 text-xs text-muted-foreground">财务部 · 2 分钟前编辑</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={TRIGGER_BTN} onClick={triggerSaveDraft}>
            <Save className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>保存草稿</span>
          </button>
          <button type="button" className={TRIGGER_BTN} onClick={triggerTrashFile}>
            <Trash2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>移入回收站</span>
          </button>
          <button type="button" className={TRIGGER_BTN} onClick={triggerUploadReport}>
            <Upload className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>上传报告</span>
          </button>
          <button type="button" className={TRIGGER_BTN} onClick={triggerCloudSync}>
            <RefreshCw className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>云端同步</span>
          </button>
        </div>
      </div>

      <p className="my-3.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>按</span>
        <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground shadow-2xs">
          F8
        </kbd>
        <span>跳转至通知栈</span>
      </p>

      <div className="relative h-[245px] w-full">
        <Toaster id="hero" inline position="top-center" defaultToasts={HERO_INITIAL_TOASTS} />
      </div>
    </div>
  );
}
