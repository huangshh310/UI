/**
 * 第 3 批：9 套工作区与业务工具屏幕模板文档定义。
 */
import type { ComponentDoc } from "./registry.types";
import { createScreenDoc } from "./screen-doc-builder";

export const SCREEN_WORKSPACE_DOCS: ComponentDoc[] = [
  createScreenDoc({
    slug: "folders-overview-screen",
    name: "Folders / Overview",
    exportName: "FoldersOverviewScreen",
    dataType: "FoldersOverviewScreenData",
    description: "文件夹总览工作台：视图页签、搜索排序、网格/列表双视图切换与文件模板入口。",
    extraApi: [
      {
        name: "onSelectFolder",
        type: "(folderId: string) => void",
        defaultValue: "—",
        description: "点击文件夹进入详情时触发。",
      },
      {
        name: "onCreateFolder",
        type: "() => void",
        defaultValue: "—",
        description: "点击新建文件夹时触发。",
      },
      {
        name: "onUseTemplate",
        type: "(templateId: string) => void",
        defaultValue: "—",
        description: "选用文件模板创建时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "folder-detail-screen",
    name: "Folders / Detail",
    exportName: "FolderDetailScreen",
    dataType: "FolderDetailScreenData",
    description:
      "文件夹详情页：面包屑路径、文件类型筛选与带预览缩略区的文件卡片，内置空文件夹引导态。",
    extraApi: [
      {
        name: "onNavigateBreadcrumb",
        type: "(id: string) => void",
        defaultValue: "—",
        description: "点击面包屑层级跳转时触发。",
      },
      {
        name: "onOpenFile",
        type: "(fileId: string) => void",
        defaultValue: "—",
        description: "打开文件时触发。",
      },
      {
        name: "onUploadFile",
        type: "() => void",
        defaultValue: "—",
        description: "点击上传文件时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "integrations-screen",
    name: "Integrations",
    exportName: "IntegrationsScreen",
    dataType: "IntegrationsScreenData",
    description: "应用集成目录页：吸顶搜索栏、分类胶囊筛选与一键连接、配置、断开状态管理。",
    extraApi: [
      {
        name: "onConnect",
        type: "(appId: string) => void",
        defaultValue: "—",
        description: "连接应用时触发。",
      },
      {
        name: "onConfigure",
        type: "(appId: string) => void",
        defaultValue: "—",
        description: "配置已连接应用时触发。",
      },
      {
        name: "onDisconnect",
        type: "(appId: string) => void",
        defaultValue: "—",
        description: "断开应用连接时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "crm-screen",
    name: "CRM",
    exportName: "CrmScreen",
    dataType: "CrmScreenData",
    description: "客户与商机管理工作台：销售管道汇总条、多视图可关闭页签与支持行内编辑的数据表。",
    extraApi: [
      {
        name: "onEditRecord",
        type: "(payload: CrmRecordEditPayload) => void",
        defaultValue: "—",
        description: "行内编辑客户记录字段时触发。",
      },
      {
        name: "onCreateCompany",
        type: "(input: CrmCreateCompanyInput) => void",
        defaultValue: "—",
        description: "提交新建客户表单时触发。",
      },
      {
        name: "onSelectCompany",
        type: "(companyId: string) => void",
        defaultValue: "—",
        description: "选中客户记录时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "kanban-board-screen",
    name: "Kanban Board",
    exportName: "KanbanBoardScreen",
    dataType: "KanbanBoardData",
    description: "按优先级组织的看板与列表双视图页：支持拖拽与键盘跨列移动、筛选、排序与新建任务。",
    extraApi: [
      {
        name: "onMoveIssue",
        type: "(payload: KanbanMoveIssuePayload) => void",
        defaultValue: "—",
        description: "跨列移动任务卡片时触发。",
      },
      {
        name: "onSelectIssue",
        type: "(issueId: string) => void",
        defaultValue: "—",
        description: "选中任务卡片查看详情时触发。",
      },
      {
        name: "onCreateIssue",
        type: "(input: KanbanCreateIssueInput) => void",
        defaultValue: "—",
        description: "提交新建任务表单时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "workflow-builder-screen",
    name: "Workflow Builder",
    exportName: "WorkflowBuilderScreen",
    dataType: "WorkflowBuilderData",
    description:
      "节点曲线画布构建器：从左侧面板拖入节点、右侧配置参数并运行工作流实时点亮每一步轨迹。",
    extraApi: [
      {
        name: "onAddNode",
        type: "(kind: WorkflowBuilderNodeKind) => void",
        defaultValue: "—",
        description: "向画布添加节点时触发。",
      },
      {
        name: "onUpdateNode",
        type: "(node: WorkflowBuilderNode) => void",
        defaultValue: "—",
        description: "保存节点配置参数时触发。",
      },
      {
        name: "onRunWorkflow",
        type: "() => void",
        defaultValue: "—",
        description: "启动工作流试运行时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "schedule-screen",
    name: "Schedule",
    exportName: "ScheduleScreen",
    dataType: "ScheduleScreenData",
    description:
      "会议日程应用页：顶部即将开始会议与入会链接、日/周/月/年四视图切换及右侧参会人详情栏。",
    extraApi: [
      {
        name: "onJoinMeeting",
        type: "(meetingId: string) => void",
        defaultValue: "—",
        description: "点击加入会议时触发。",
      },
      {
        name: "onSelectMeeting",
        type: "(meetingId: string) => void",
        defaultValue: "—",
        description: "选中会议查看议程与成员时触发。",
      },
      {
        name: "onCreateMeeting",
        type: "() => void",
        defaultValue: "—",
        description: "点击新建会议时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "accounts-database-screen",
    name: "Accounts / Database",
    exportName: "AccountsDatabaseScreen",
    dataType: "AccountsDatabaseScreenData",
    description:
      "智能体追踪企业数据库：展示企业字标、最新信号、团队增速与匹配度评分条及侧栏档案详情。",
    extraApi: [
      {
        name: "onSelectAccount",
        type: "(accountId: string) => void",
        defaultValue: "—",
        description: "点击企业行查看档案详情时触发。",
      },
      {
        name: "onSaveAccount",
        type: "(accountId: string, saved: boolean) => void",
        defaultValue: "—",
        description: "收藏或取消收藏企业时触发。",
      },
    ],
  }),
  createScreenDoc({
    slug: "mail-inbox-screen",
    name: "Mail / Inbox",
    exportName: "MailInboxScreen",
    dataType: "MailInboxScreenData",
    description:
      "智能分拣收件箱：按待处理、已起草回复与仅知会更新折叠分组，支持审阅编辑并发送 AI 草稿。",
    extraApi: [
      {
        name: "onSendReply",
        type: "(mailId: string, content: string) => void",
        defaultValue: "—",
        description: "发送审阅后的邮件回复时触发。",
      },
      {
        name: "onArchiveMail",
        type: "(mailId: string) => void",
        defaultValue: "—",
        description: "归档邮件时触发。",
      },
      {
        name: "onMarkRead",
        type: "(mailId: string, read: boolean) => void",
        defaultValue: "—",
        description: "切换已读/未读状态时触发。",
      },
    ],
  }),
];
