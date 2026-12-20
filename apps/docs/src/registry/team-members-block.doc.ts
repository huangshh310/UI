import type { ComponentDoc } from "./registry.types";

export const TEAM_MEMBERS_BLOCK_DOC: ComponentDoc = {
  slug: "team-members-block",
  name: "Team Members Block",
  description:
    "团队成员与角色权限管理区块。成员数据与角色体系由使用者提供并可经 adapter 从自有接口转换；支持受控搜索与角色筛选、加载 / 空 / 错误状态，邀请、改角色与移除只触发回调，由使用者更新数据。",
  category: "blocks",
  registryName: "team-members-block",
  createdAt: "2026-11-22",
  usage: `import { TeamMembersBlock, type TeamMemberItem } from "@/components/ui/team-members-block";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface UsersResponse {
  users: { uid: string; nickname: string; mail: string; group: string }[];
}

const toMembers = (res: UsersResponse): TeamMemberItem[] =>
  res.users.map((u) => ({ id: u.uid, name: u.nickname, email: u.mail, role: u.group }));

export function MembersCard({ response, isLoading, error, refetch, api }: {
  response?: UsersResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  api: MembersApi;
}) {
  return (
    <TeamMembersBlock
      data={response}
      adapter={toMembers}
      roles={[
        { value: "admin", label: "管理员", badge: "soft" },
        { value: "dev", label: "开发" },
      ]}
      maxSeats={10}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onInvite={(payload) => api.invite(payload).then(refetch)}
      onRoleChange={(id, role) => api.updateRole(id, role).then(refetch)}
      onRemove={(id) => api.remove(id).then(refetch)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "成员筛选、角色切换与邀请弹窗",
      description:
        "成员数据由示例持有：邀请、改角色与移除回调后由使用者更新 data；支持席位统计、按姓名/邮箱与角色计数筛选。",
      file: "team-members-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动成员区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "team-members-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 TeamMemberItem[]；同时演示 labels 英文覆盖。",
      file: "team-members-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "精简只读成员列表",
      description:
        '组合 compact、variant="subtle" 与 maxSeats；未提供动作回调时不渲染邀请、改角色与移除入口。',
      file: "team-members-block/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TeamMemberItem[] | TSource",
      defaultValue: "—",
      description: "成员列表：id、name、email、role，可选 initials、status；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TeamMemberItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 TeamMemberItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有成员为 success，无成员为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    { name: "emptyState", type: "ReactNode", defaultValue: "空态", description: "替换默认空态。" },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<TeamMembersBlockLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：人数/席位模板、邀请、搜索、筛选、无结果、在线状态、邀请表单与状态文案。",
    },
    {
      name: "roles",
      type: "TeamRoleOption[]",
      defaultValue: "按成员角色推导",
      description: "角色选项 { value, label, badge? }，决定筛选项、角色下拉与徽章文字。",
    },
    { name: "title", type: "ReactNode", defaultValue: "labels.title", description: "区块主标题。" },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "区块副标题说明。" },
    {
      name: "variant",
      type: '"default" | "elevated" | "subtle"',
      defaultValue: '"default"',
      description: "外层卡片容器变体。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑成员行布局。",
    },
    {
      name: "maxSeats",
      type: "number",
      defaultValue: "—",
      description: "最大席位数，传入后在标题旁展示席位占比，满员时禁用邀请。",
    },
    { name: "query", type: "string", defaultValue: "—", description: "受控搜索关键字。" },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索关键字。",
    },
    {
      name: "roleFilter",
      type: "string | null",
      defaultValue: "—",
      description: "受控角色筛选，null 表示全部角色。",
    },
    {
      name: "defaultRoleFilter",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始角色筛选。",
    },
    {
      name: "inviteOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控邀请弹窗打开状态。",
    },
    {
      name: "defaultInviteOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始邀请弹窗打开状态。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键字变化时触发。",
    },
    {
      name: "onRoleFilterChange",
      type: "(role: string | null) => void",
      defaultValue: "—",
      description: "角色筛选变化时触发。",
    },
    {
      name: "onInviteOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "邀请弹窗打开或关闭时触发。",
    },
    {
      name: "onInvite",
      type: "(payload: TeamMemberInvitePayload) => void",
      defaultValue: "—",
      description:
        "提交邀请表单时回调 { name, email, role }，成员 id 由使用者生成；未提供时不渲染邀请入口。",
    },
    {
      name: "onRoleChange",
      type: "(id: string, role: string) => void",
      defaultValue: "—",
      description: "切换成员角色时触发；未提供时角色只读展示。",
    },
    {
      name: "onRemove",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "移除成员时触发；未提供时不渲染移除按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "搜索输入框、角色筛选按钮组（role=group + aria-pressed）、角色下拉框与移除按钮均带可经 labels 覆盖的可访问名称。",
    "成员在线状态同时通过头像角标圆点与文字状态呈现（紧凑模式下文字保留给读屏），避免纯色表达。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；邀请弹窗由 SettleModal 提供焦点陷阱与 Escape 关闭恢复焦点。",
  ],
};
