"use client";

import type { CommandMenuGroup } from "@matt-ui/ui";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  CircleHelp,
  FilePlus2,
  FileText,
  FolderKanban,
  GitBranch,
  Hammer,
  Hash,
  Home,
  Inbox,
  Mail,
  Moon,
  PackageCheck,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";

export const BASIC_COMMAND_GROUPS: CommandMenuGroup[] = [
  {
    heading: "快速跳转",
    items: [
      {
        id: "docs",
        label: "查看快速开始",
        keywords: ["guide", "docs"],
        icon: <BookOpen className="size-3.5" />,
        shortcut: "G D",
      },
      {
        id: "tokens",
        label: "浏览设计 Token",
        keywords: ["color", "cobalt"],
        icon: <Palette className="size-3.5" />,
      },
    ],
  },
  {
    heading: "偏好设置",
    items: [
      {
        id: "theme",
        label: "切换主题配色",
        icon: <Sparkles className="size-3.5" />,
        subPage: {
          heading: "选择主题",
          items: [
            { id: "theme-light", label: "纯净浅色" },
            { id: "theme-dark", label: "曜石深色" },
            { id: "theme-system", label: "跟随系统" },
          ],
        },
      },
    ],
  },
];

export const buildActionCommandGroups = (onLog: (msg: string) => void): CommandMenuGroup[] => [
  {
    heading: "构建与分发",
    items: [
      {
        id: "reg",
        label: "重新生成组件 Registry",
        description: "同步组件清单与源码文件",
        icon: <PackageCheck className="size-3.5" />,
        shortcut: "G R",
        onSelect: () => onLog("执行 pnpm registry:generate"),
      },
      {
        id: "build",
        label: "全量工作区构建",
        description: "通过 Turborepo 并行构建所有包",
        icon: <Hammer className="size-3.5" />,
        shortcut: "G B",
        onSelect: () => onLog("执行 pnpm build"),
      },
    ],
  },
  {
    heading: "质量门禁",
    items: [
      {
        id: "e2e",
        label: "运行 Playwright 双主题 E2E",
        icon: <TestTube2 className="size-3.5" />,
        badge: "CI",
        onSelect: () => onLog("执行 docs e2e"),
      },
      {
        id: "a11y",
        label: "审计 WCAG AA 对比度",
        icon: <ShieldCheck className="size-3.5" />,
        onSelect: () => onLog("执行对比度巡检"),
      },
    ],
  },
];

export const WORKSPACE_COMMAND_GROUPS: CommandMenuGroup[] = [
  {
    heading: "新建",
    items: [
      {
        id: "new-issue",
        label: "新建需求单",
        description: "在当前迭代中快速创建任务",
        icon: <FilePlus2 className="size-3.5" />,
        shortcut: "C",
      },
      {
        id: "new-project",
        label: "创建项目路线图",
        icon: <FolderKanban className="size-3.5" />,
        badge: "PRO",
        shortcut: "G P",
      },
    ],
  },
  {
    heading: "协作与环境",
    items: [
      {
        id: "assign",
        label: "指派协作成员",
        icon: <Users className="size-3.5" />,
        subPage: {
          heading: "选择成员",
          items: [
            { id: "assign-lin", label: "林知远", description: "设计系统负责人" },
            { id: "assign-zhou", label: "周宁", description: "前端架构师" },
          ],
        },
      },
      {
        id: "switch-branch",
        label: "切换预览分支",
        icon: <GitBranch className="size-3.5" />,
        shortcut: "⌘ B",
      },
    ],
  },
];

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
