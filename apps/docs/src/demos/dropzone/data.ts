import type { DropzoneItem, DropzoneUploader } from "@matt-ui/motion";

export const DEMO_MAX_SIZE = 25 * 1024 * 1024;
export const DEMO_ACCEPT = [".pdf", ".png", ".jpg", ".xlsx", ".mp4"];

/** 结束稳态示例：2 个成功、1 个可重试失败、1 个超出体积上限拒绝 */
export const SETTLED_UPLOAD_ITEMS: DropzoneItem[] = [
  {
    id: "demo-pdf",
    name: "Q3-Board-Report.pdf",
    size: 4_404_019,
    status: "done",
    progress: 1,
  },
  {
    id: "demo-png",
    name: "Hero-Shot.png",
    size: 2_726_298,
    status: "done",
    progress: 1,
  },
  {
    id: "demo-xlsx",
    name: "Budget-2027.xlsx",
    size: 1_363_149,
    status: "error",
    progress: 0.54,
    error: "网络连接中断",
  },
  {
    id: "demo-mp4",
    name: "Product-Demo.mp4",
    size: 33_344_717,
    status: "rejected",
    progress: 0,
    error: "文件过大，超出上限 25 MB",
  },
];

/** 上传进行中快照：展示进度条、已传体积与剩余时间估算 */
export const UPLOADING_SNAPSHOT_ITEMS: DropzoneItem[] = [
  {
    id: "up-pdf",
    name: "Q3-Board-Report.pdf",
    size: 4_404_019,
    status: "uploading",
    progress: 0.24,
    remainingSeconds: 3,
  },
  {
    id: "up-png",
    name: "Hero-Shot.png",
    size: 2_726_298,
    status: "uploading",
    progress: 0.23,
    remainingSeconds: 3,
  },
  {
    id: "up-xlsx",
    name: "Budget-2027.xlsx",
    size: 1_363_149,
    status: "uploading",
    progress: 0.16,
    remainingSeconds: 3,
  },
  {
    id: "up-mp4",
    name: "Product-Demo.mp4",
    size: 33_344_717,
    status: "rejected",
    progress: 0,
    error: "文件过大，超出上限 25 MB",
  },
];

/** 仅用于展示站演示的上传适配器：按步进上报进度并支持 AbortSignal 取消 */
export const demoUploadFile: DropzoneUploader = (_file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let step = 0;
    const totalSteps = 8;
    const timer = window.setInterval(() => {
      if (signal.aborted) {
        window.clearInterval(timer);
        reject(new Error("已取消上传"));
        return;
      }
      step += 1;
      onProgress(step / totalSteps);
      if (step >= totalSteps) {
        window.clearInterval(timer);
        resolve();
      }
    }, 140);
  });
