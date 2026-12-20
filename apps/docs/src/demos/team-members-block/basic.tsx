"use client";

/**
 * 示例：成员数据由使用者持有，邀请、改角色与移除回调后由使用者更新 data。
 */
import { TeamMembersBlock, type TeamMemberItem } from "@matt-ui/ui";
import { useState } from "react";
import { TEAM_MEMBERS, TEAM_ROLES } from "./data";

export default function TeamMembersBlockBasicDemo() {
  const [members, setMembers] = useState<TeamMemberItem[]>(TEAM_MEMBERS);
  const [notice, setNotice] = useState("");
  return (
    <div className="flex w-full flex-col gap-2">
      <TeamMembersBlock
        data={members}
        roles={TEAM_ROLES}
        description="管理工作区协作成员、角色策略与发布权限。"
        maxSeats={10}
        onInvite={(payload) => {
          setMembers((prev) => [
            { id: `m-${prev.length + 1}-${payload.email}`, ...payload, status: "online" },
            ...prev,
          ]);
          setNotice(`已向 ${payload.name} 发送邀请`);
        }}
        onRoleChange={(id, role) =>
          setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
        }
        onRemove={(id) => setMembers((prev) => prev.filter((m) => m.id !== id))}
      />
      {notice && <p className="m-0 px-1 font-mono text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}
