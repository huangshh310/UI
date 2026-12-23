/**
 * AppShell 与 AppShellInset 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 四种应用外壳布局变体：内嵌白卡、平铺细线、浮动卡片、岛式嵌板 */
export type AppShellFrameVariant = "inset" | "flat" | "floating" | "island";

/** 主导航项 */
export interface AppShellNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number | string;
}

/** 项目分组下的嵌套会话项 */
export interface AppShellChatItem {
  id: string;
  title: string;
  projectId: string;
  pinned?: boolean;
  updatedAt?: string;
}

/** 侧边栏项目条目 */
export interface AppShellProjectItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number | string;
}

/** 侧边栏底部叠加公告卡片 */
export interface AppShellAnnouncement {
  id: string;
  eyebrow?: string;
  title: string;
  actionLabel?: string;
}

/** 侧边栏底部新手引导进度卡片 */
export interface AppShellGettingStarted {
  title: string;
  percent: number;
  statusText?: string;
}

/** 工作区或账户下拉菜单项 */
export interface AppShellMenuItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  hasSubmenu?: boolean;
  danger?: boolean;
}

/** 命令面板条目 */
export interface AppShellCommandItem {
  id: string;
  label: string;
  description?: string;
  group: string;
  shortcut?: string;
  icon?: ReactNode;
}

/** 右侧工作区标签页 */
export interface AppShellWorkspaceTab {
  id: string;
  title: string;
  url?: string;
}

/** 右侧工作区工具列表项 */
export interface AppShellWorkspaceTool {
  id: string;
  label: string;
  shortcut?: string;
  icon?: ReactNode;
}

/** 右侧工作区推荐来源项 */
export interface AppShellSuggestedSource {
  id: string;
  title: string;
  domain: string;
  monogram?: string;
  href?: string;
}

/** 工作区身份信息 */
export interface AppShellWorkspaceInfo {
  name: string;
  monogram?: string;
  icon?: ReactNode;
}

/** 账户信息 */
export interface AppShellUserInfo {
  name: string;
  email?: string;
  initials?: string;
}

/** 中央主内容区顶部动作行配置 */
export interface AppShellHeaderConfig {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

/** AppShell 数据模型：由使用者直接提供或经 adapter 转换 */
export interface AppShellData {
  workspace?: AppShellWorkspaceInfo;
  user?: AppShellUserInfo;
  navItems?: readonly AppShellNavItem[];
  projects?: readonly AppShellProjectItem[];
  chats?: readonly AppShellChatItem[];
  announcements?: readonly AppShellAnnouncement[];
  gettingStarted?: AppShellGettingStarted;
  workspaceMenuItems?: readonly AppShellMenuItem[];
  userMenuItems?: readonly AppShellMenuItem[];
  commands?: readonly AppShellCommandItem[];
  workspaceTabs?: readonly AppShellWorkspaceTab[];
  workspaceTools?: readonly AppShellWorkspaceTool[];
  suggestedSources?: readonly AppShellSuggestedSource[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AppShellLabels extends DataStateLabels {
  workspaceFallback: string;
  mainNavLabel: string;
  projectsHeading: string;
  searchPlaceholder: string;
  searchShortcut: string;
  collapseSidebar: string;
  expandSidebar: string;
  openSidebar: string;
  closeSidebar: string;
  resizeSidebar: string;
  workspacePanelLabel: string;
  openWorkspace: string;
  closeWorkspace: string;
  resizeWorkspace: string;
  newTab: string;
  closeTab: (title: string) => string;
  workspaceSearchPlaceholder: string;
  toolsHeading: string;
  suggestedHeading: string;
  moreForTool: (label: string) => string;
  dismissAnnouncement: string;
  gettingStartedProgress: (percent: string) => string;
  userMenuTrigger: string;
  workspaceMenuTrigger: string;
  shareAction: string;
  moreAction: string;
  commandDialogLabel: string;
  commandPlaceholder: string;
  commandEmpty: string;
  commandFooterHint: string;
  commandAskQuery: (query: string) => string;
  emptySlotTitle: string;
  emptySlotDescription: string;
  pinChat: string;
  unpinChat: string;
}

export interface AppShellBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 外壳表面形态变体，默认 inset */
  frame?: AppShellFrameVariant;
  /** 中央区域顶部动作条配置；flat 变体默认展示当前导航标题，传 false 显式隐藏 */
  header?: AppShellHeaderConfig | false;
  /** 主内容区页面内容 */
  children?: ReactNode;
  /** 替换右侧工作区默认 Tools / Suggested 内容 */
  workspaceContent?: ReactNode;
  /** 是否显示右侧工作区面板能力，默认 true */
  showWorkspace?: boolean;
  /** 受控当前激活导航或项目 ID */
  activeNav?: string;
  /** 非受控初始激活导航 ID */
  defaultActiveNav?: string;
  /** 导航或项目切换回调 */
  onNavChange?: (navId: string) => void;
  /** 受控左栏折叠态 */
  sidebarCollapsed?: boolean;
  /** 非受控初始左栏折叠态 */
  defaultSidebarCollapsed?: boolean;
  /** 左栏折叠切换回调 */
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  /** 受控右栏展开态 */
  workspaceOpen?: boolean;
  /** 非受控初始右栏展开态 */
  defaultWorkspaceOpen?: boolean;
  /** 右栏展开切换回调 */
  onWorkspaceOpenChange?: (open: boolean) => void;
  /** 受控左栏宽度（px） */
  sidebarWidth?: number;
  /** 非受控初始左栏宽度（px） */
  defaultSidebarWidth?: number;
  /** 左栏拖拽调宽回调 */
  onSidebarWidthChange?: (width: number) => void;
  /** 受控右栏宽度（px） */
  workspaceWidth?: number;
  /** 非受控初始右栏宽度（px） */
  defaultWorkspaceWidth?: number;
  /** 右栏拖拽调宽回调 */
  onWorkspaceWidthChange?: (width: number) => void;
  /** 受控激活的右栏标签页 ID */
  activeTabId?: string;
  /** 非受控初始右栏标签页 ID */
  defaultActiveTabId?: string;
  /** 切换右栏标签页回调 */
  onActiveTabChange?: (tabId: string) => void;
  /** 受控命令面板打开状态 */
  commandOpen?: boolean;
  /** 非受控初始命令面板状态 */
  defaultCommandOpen?: boolean;
  /** 命令面板状态变更回调 */
  onCommandOpenChange?: (open: boolean) => void;
  /** 选择项目下嵌套会话回调 */
  onSelectChat?: (chatId: string) => void;
  /** 固定或取消固定会话回调 */
  onPinChat?: (chatId: string, pinned: boolean) => void;
  /** 关闭公告卡片回调 */
  onDismissAnnouncement?: (announcementId: string) => void;
  /** 点击公告卡片操作行回调 */
  onAnnouncementAction?: (announcementId: string) => void;
  /** 点击新手引导进度卡回调 */
  onGettingStartedClick?: () => void;
  /** 点击工作区菜单项回调 */
  onWorkspaceMenuAction?: (itemId: string) => void;
  /** 点击用户菜单项回调 */
  onUserMenuAction?: (itemId: string) => void;
  /** 执行命令面板条目或自定义查询回调 */
  onCommandSelect?: (commandId: string, query?: string) => void;
  /** 点击顶部标题下拉回调 */
  onHeaderTitleClick?: () => void;
  /** 点击顶部分享按钮回调 */
  onShare?: () => void;
  /** 点击顶部更多按钮回调 */
  onMore?: () => void;
  /** 在右侧工作区提交搜索或网址回调 */
  onWorkspaceSearch?: (query: string) => void;
  /** 点击工作区工具回调 */
  onToolSelect?: (toolId: string) => void;
  /** 点击工作区工具更多菜单回调 */
  onToolMore?: (toolId: string) => void;
  /** 点击工作区推荐来源回调 */
  onSuggestedSelect?: (sourceId: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍名称 */
  labels?: Partial<AppShellLabels>;
}

export type AppShellProps<TSource = AppShellData> = AppShellBaseProps &
  DataSourceProps<AppShellData, TSource>;

export type AppShellInsetProps<TSource = AppShellData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellData, TSource>;
