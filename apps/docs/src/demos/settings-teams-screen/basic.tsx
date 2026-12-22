"use client";

import { SettingsTeamsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_TEAMS_SAMPLE_DATA } from "./data";

export default function SettingsTeamsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <SettingsTeamsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SETTINGS_TEAMS_SAMPLE_DATA}
        onSelectSettingsSection={(sectionId) => setLastEvent(`切换设置分组：${sectionId}`)}
        onExportMembers={(ids) => setLastEvent(`已导出 ${ids.length} 位成员明细`)}
        onInviteMember={(payload) =>
          setLastEvent(`已向 ${payload.email} 发送邀请（角色：${payload.role}）`)
        }
        onChangeMemberRole={(memberId, role) =>
          setLastEvent(`成员 ${memberId} 的角色已调整为 ${role}`)
        }
        onBulkRoleChange={(ids, role) =>
          setLastEvent(`已批量将 ${ids.length} 位成员的角色调整为 ${role}`)
        }
        onBulkRemove={(ids) => setLastEvent(`已批量移出 ${ids.length} 位成员`)}
        onSelectTeam={(teamId) => setLastEvent(`选中团队分组：${teamId}`)}
        onCreateTeam={(payload) => setLastEvent(`已创建团队分组：${payload.name}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
