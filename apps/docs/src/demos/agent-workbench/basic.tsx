"use client";

import { AgentWorkbench, FileType, type WorkbenchTool, type WorkbenchFile } from "@matt-ui/ui";
import { GoogleDriveLogoIcon } from "@phosphor-icons/react";
import { CalendarDays, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GmailLogo } from "@/demos/agent-mailroom/logos";

const agent = {
  id: "assistant",
  name: "日程助手",
  subtitle: "使用你的 Google 账号",
  details: [
    { label: "模型", value: "Claude Sonnet 4.5" },
    { label: "授权范围", value: "发送邮件前需确认" },
    { label: "开始时间", value: "上午 9:41" },
  ],
};
const user = {
  name: "林晨",
  photo:
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces",
  message: "下周帮我和周明约 30 分钟讨论项目进度。开会之前，把第四季度的预算表发给他。",
};
const files: WorkbenchFile[] = [
  {
    id: "budget",
    name: "第四季度预算.xlsx",
    meta: "48 KB",
    logo: <FileType type="xlsx" variant="solid" size="mini" glyph />,
    details: [
      { label: "类型", value: "Excel 电子表格" },
      { label: "工作表", value: "3 张" },
      { label: "上传人", value: user.name },
      { label: "上传时间", value: "今天 9:40" },
    ],
  },
  {
    id: "brief",
    name: "项目启动简报.docx",
    meta: "6 页",
    logo: <FileType type="docx" size="mini" variant="solid" glyph />,
    details: [
      { label: "类型", value: "Word 文档" },
      { label: "上传人", value: user.name },
    ],
  },
  {
    id: "contract",
    name: "供应商合同.pdf",
    meta: "12 页",
    logo: <FileType type="pdf" size="mini" variant="solid" glyph />,
    details: [
      { label: "类型", value: "PDF 文档" },
      { label: "上传人", value: user.name },
    ],
  },
];
const tools: WorkbenchTool[] = [
  {
    id: "mail",
    name: "Gmail",
    logo: <GmailLogo />,
    scope: "读取和发送 · lin@example.com",
    last: "发送每周摘要",
    when: "2 小时前",
    details: [
      { label: "权限", value: "读取、起草、发送" },
      { label: "账号", value: "lin@example.com" },
      { label: "连接日期", value: "3 月 4 日" },
    ],
  },
  {
    id: "calendar",
    name: "Google 日历",
    logo: <CalendarDays className="text-info" />,
    scope: "查询和预订 · 工作",
    last: "调整设计评审时间",
    when: "昨天",
    details: [
      { label: "权限", value: "查询和创建日程" },
      { label: "日历", value: "工作" },
      { label: "时区", value: "上海" },
    ],
  },
  {
    id: "drive",
    name: "Google 云端硬盘",
    logo: <GoogleDriveLogoIcon weight="fill" className="text-success" />,
    scope: "读取和共享 · 财务",
    last: "查找第三季度报告",
    when: "周一",
    details: [
      { label: "权限", value: "读取和共享" },
      { label: "文件夹", value: "财务" },
    ],
  },
];
const actions = [
  { id: "request", at: "user", text: "读取林晨的请求" },
  { id: "read", at: "files", text: "读取第四季度预算.xlsx" },
  { id: "check", at: "calendar", text: "查询下周的空闲时段" },
  { id: "book", at: "calendar", text: "预订周二 10:30 至 11:00" },
  { id: "share", at: "drive", text: "向周明共享第四季度预算表" },
  { id: "invite", at: "mail", text: "向周明发送会议邀请" },
];
const delays = [600, 1600, 2000, 2200, 1600, 1800, 2000];
function useWorkbenchReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0),
    [visible, setVisible] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      if (media.matches) setFrame(delays.length);
    };
    finish();
    media.addEventListener("change", finish);
    const observer = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", finish);
    };
  }, []);
  useEffect(() => {
    if (!visible || frame === delays.length) return;
    const timer = setTimeout(() => setFrame(frame + 1), delays[frame]);
    return () => clearTimeout(timer);
  }, [visible, frame]);
  return { root, frame, replay: () => setFrame(0) };
}
export function AgentWorkbenchBasic() {
  const { root, frame, replay } = useWorkbenchReplay();
  const steps = actions.slice(0, frame).map((step, i) => ({ ...step, running: i === frame - 1 }));
  const recent = new Map<string, string>();
  for (const step of steps) if (!step.running) recent.set(step.at, step.text);
  const apps = tools.map((tool) =>
    recent.has(tool.id) ? { ...tool, last: recent.get(tool.id), when: "刚刚" } : tool,
  );
  return (
    <div ref={root} className="mx-auto w-full max-w-[804px]">
      <AgentWorkbench
        user={user}
        agent={agent}
        tools={apps}
        files={files}
        steps={steps}
        reading={frame === 2 ? "budget" : undefined}
        done={frame === delays.length}
      />
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-card px-3 py-1.5 font-sans text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={replay}
        >
          <RotateCcw aria-hidden size={12} />
          重新播放
        </button>
      </div>
    </div>
  );
}
