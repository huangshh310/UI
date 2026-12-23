/**
 * 应用外壳模板示例共用数据。
 */
import type { AppShellData } from "@matt-ui/screens";
import {
  FileText,
  Folder,
  FolderKanban,
  Globe,
  LayoutGrid,
  Sparkles,
  SquarePen,
  Terminal,
} from "lucide-react";

export const APP_SHELL_SAMPLE_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  user: { name: "林澈", email: "lin@nova.example", initials: "LC" },
  navItems: [
    { id: "new-chat", label: "新建对话", icon: <SquarePen className="size-4" /> },
    { id: "folders", label: "文件夹", icon: <Folder className="size-4" />, count: 14 },
    { id: "integrations", label: "集成目录", icon: <LayoutGrid className="size-4" /> },
  ],
  projects: [
    { id: "q3-campaign", label: "Q3 推广计划", icon: <FolderKanban className="size-4" /> },
    { id: "brand-assets", label: "品牌资产", icon: <FolderKanban className="size-4" /> },
    { id: "hiring", label: "团队招聘", icon: <FolderKanban className="size-4" /> },
    { id: "research", label: "竞品研究", icon: <FolderKanban className="size-4" /> },
  ],
  announcements: [
    {
      id: "ann-shared-folders",
      eyebrow: "新功能发布",
      title: "共享文件夹与权限策略",
      actionLabel: "查看完整更新日志",
    },
    {
      id: "ann-multi-tab",
      eyebrow: "工作区升级",
      title: "右侧多标签工具工作区",
      actionLabel: "了解工作区用法",
    },
  ],
  gettingStarted: {
    title: "快速开始",
    percent: 28,
    statusText: "进展顺利",
  },
  workspaceMenuItems: [
    { id: "invite", label: "邀请成员", group: "core" },
    { id: "settings", label: "工作区设置", group: "core" },
    { id: "analytics", label: "使用分析", group: "core" },
    { id: "billing", label: "账单与配额", group: "core" },
    { id: "members", label: "成员管理", group: "core" },
    { id: "learn", label: "产品文档", group: "extra", hasSubmenu: true },
    { id: "switch", label: "切换工作区", group: "extra", hasSubmenu: true },
  ],
  userMenuItems: [
    { id: "lang", label: "语言设置", group: "pref", hasSubmenu: true },
    { id: "theme", label: "外观主题", group: "pref", hasSubmenu: true },
    { id: "integrations", label: "个人集成", group: "pref" },
    { id: "settings", label: "账户设置", group: "pref" },
    { id: "apps", label: "下载桌面端", group: "apps" },
    { id: "changelog", label: "更新日志", group: "help" },
    { id: "logout", label: "退出登录", group: "danger", danger: true },
  ],
  commands: [
    {
      id: "ask-assistant",
      label: "调用智能助手",
      description: "摘要、起草、分析",
      group: "推荐操作",
      shortcut: "⌘1",
      icon: <Sparkles className="size-3.5" />,
    },
    {
      id: "new-doc",
      label: "新建文档",
      group: "常规",
      shortcut: "N",
      icon: <FileText className="size-3.5" />,
    },
    {
      id: "go-folders",
      label: "前往文件夹",
      group: "快捷跳转",
      icon: <Folder className="size-3.5" />,
    },
    {
      id: "go-integrations",
      label: "前往集成目录",
      group: "快捷跳转",
      icon: <LayoutGrid className="size-3.5" />,
    },
  ],
  workspaceTabs: [{ id: "tab-main", title: "新建标签页" }],
  workspaceTools: [
    { id: "terminal", label: "终端", shortcut: "⌃`", icon: <Terminal className="size-3.5" /> },
    { id: "browser", label: "浏览器", shortcut: "⌘⇧B", icon: <Globe className="size-3.5" /> },
    { id: "notes", label: "笔记", shortcut: "⌘⇧N", icon: <FileText className="size-3.5" /> },
  ],
  suggestedSources: [
    {
      id: "src-geo",
      title: "生成式检索优化研究综述",
      domain: "docs.nova.example",
      monogram: "G",
      href: "https://docs.nova.example/geo",
    },
    {
      id: "src-tokens",
      title: "设计变量命名与对比度规范",
      domain: "wiki.nova.example",
      monogram: "D",
      href: "https://wiki.nova.example/tokens",
    },
    {
      id: "src-launch",
      title: "Q3 上线核对清单",
      domain: "tasks.nova.example",
      monogram: "Q",
      href: "https://tasks.nova.example/q3",
    },
    {
      id: "src-budget",
      title: "Q3 预算分配明细表",
      domain: "sheets.nova.example",
      monogram: "B",
      href: "https://sheets.nova.example/budget",
    },
  ],
};

export interface RawWorkspaceBootstrap {
  orgName: string;
  memberName: string;
  memberEmail: string;
  menu: { key: string; title: string; badgeCount?: number }[];
  quickTools: { key: string; title: string; hotkey?: string }[];
}

export const RAW_WORKSPACE_BOOTSTRAP: RawWorkspaceBootstrap = {
  orgName: "Atlas Ops",
  memberName: "周砚",
  memberEmail: "zhou@atlas.example",
  menu: [
    { key: "home", title: "工作台首页" },
    { key: "files", title: "项目文档", badgeCount: 26 },
    { key: "apps", title: "连接器" },
  ],
  quickTools: [
    { key: "shell", title: "沙箱终端", hotkey: "⌃`" },
    { key: "preview", title: "预览浏览器", hotkey: "⌘⇧B" },
  ],
};
