"use client";

import type { CommandMenuGroup } from "@matt-ui/ui";
import {
  BarChart3,
  Calendar,
  CheckSquare,
  CircleHelp,
  FilePlus2,
  FileText,
  Hash,
  Home,
  Inbox,
  Mail,
  Moon,
  Settings,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";

export const INLINE_COMMAND_GROUPS: CommandMenuGroup[] = [
  {
    id: "suggestions",
    heading: "推荐操作",
    quickShortcuts: true,
    items: [
      {
        id: "write-email",
        label: "撰写邮件",
        hint: "收件箱",
        keywords: ["email", "mail", "compose"],
        tile: true,
        icon: <Mail className="size-3 text-destructive" />,
      },
      {
        id: "ask-assistant",
        label: "询问智能助手",
        hint: "摘要、草稿与问答",
        keywords: ["ai", "assistant", "summary"],
        tile: true,
        icon: <Sparkles className="size-3 text-signal" />,
      },
      {
        id: "create-task",
        label: "新建任务",
        hint: "项目管理",
        keywords: ["task", "todo", "issue"],
        tile: true,
        icon: <CheckSquare className="size-3 text-context-file" />,
      },
      {
        id: "add-contact",
        label: "添加客户联系人",
        hint: "客户关系",
        keywords: ["crm", "contact"],
        tile: true,
        icon: <UserPlus className="size-3 text-conflict" />,
      },
      {
        id: "schedule-meeting",
        label: "安排会议日程",
        hint: "日历",
        keywords: ["calendar", "meeting"],
        tile: true,
        icon: <Calendar className="size-3 text-trail" />,
      },
    ],
  },
  {
    id: "share",
    heading: "协作分享",
    items: [
      {
        id: "post-update",
        label: "发布团队动态",
        hint: "#团队进展",
        keywords: ["channel", "share", "post"],
        tile: true,
        icon: <Hash className="size-3 text-context-tool" />,
      },
      {
        id: "save-page",
        label: "保存为知识文档",
        hint: "文档库 · 会议纪要",
        keywords: ["notes", "wiki", "doc"],
        tile: true,
        icon: <FileText className="size-3 text-foreground" />,
      },
    ],
  },
  {
    id: "general",
    heading: "常规操作",
    items: [
      {
        id: "new-doc",
        label: "新建空白文档",
        shortcut: "N",
        icon: <FilePlus2 className="size-3.5" />,
      },
      { id: "invite", label: "邀请团队成员", shortcut: "I", icon: <Users className="size-3.5" /> },
      { id: "upload", label: "上传本地文件", shortcut: "U", icon: <Upload className="size-3.5" /> },
      {
        id: "dark-mode",
        label: "切换深色外观",
        shortcut: "⇧ D",
        icon: <Moon className="size-3.5" />,
      },
    ],
  },
  {
    id: "goto",
    heading: "快速跳转",
    items: [
      { id: "go-home", label: "工作台首页", shortcut: "G H", icon: <Home className="size-3.5" /> },
      {
        id: "go-inbox",
        label: "消息收件箱",
        shortcut: "G I",
        icon: <Inbox className="size-3.5" />,
      },
      {
        id: "go-reports",
        label: "数据报表",
        shortcut: "G R",
        icon: <BarChart3 className="size-3.5" />,
      },
      {
        id: "go-settings",
        label: "系统设置",
        shortcut: "G S",
        icon: <Settings className="size-3.5" />,
      },
      {
        id: "go-help",
        label: "帮助与反馈",
        shortcut: "?",
        icon: <CircleHelp className="size-3.5" />,
      },
    ],
  },
];
