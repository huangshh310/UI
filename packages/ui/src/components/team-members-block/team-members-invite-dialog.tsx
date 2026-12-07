"use client";

/**
 * TeamMembersBlock 的成员邀请弹窗子组件。
 */
import { useId, useState, type FormEvent } from "react";
import { Button } from "../button/index.js";
import { SettleModal } from "../settle-modal/index.js";
import { SpringSelect } from "../spring-select/index.js";
import type { TeamRole } from "./team-members-block.types.js";
import { TEAM_ROLE_OPTIONS } from "./team-members-block.variants.js";

const TextField = ({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (next: string) => void;
}) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9.5 rounded-xl border border-solid border-border/80 bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-1 focus:ring-ring focus:ring-inset dark:border-white/12 dark:bg-card"
      />
    </div>
  );
};

const InviteActions = ({ onCancel }: { onCancel: () => void }) => (
  <div className="flex justify-end gap-2 pt-2">
    <Button type="button" variant="outline" size="sm" onClick={onCancel}>
      取消
    </Button>
    <Button type="submit" variant="signal" size="sm">
      发送邀请
    </Button>
  </div>
);

const useInviteFormState = (
  existingEmails: Set<string>,
  onOpenChange: (next: boolean) => void,
  onSubmit: (payload: { name: string; email: string; role: TeamRole }) => void,
) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("开发");
  const [formError, setFormError] = useState<string | null>(null);

  const resetAndClose = (next: boolean) => {
    if (!next) {
      setName("");
      setEmail("");
      setRole("开发");
      setFormError(null);
    }
    onOpenChange(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;
    if (existingEmails.has(trimmedEmail.toLowerCase())) {
      setFormError("该邮箱已在团队成员列表中");
      return;
    }
    onSubmit({ name: trimmedName, email: trimmedEmail, role });
    resetAndClose(false);
  };

  return {
    name,
    setName,
    email,
    setEmail,
    role,
    setRole,
    formError,
    setFormError,
    resetAndClose,
    handleSubmit,
  };
};

export const InviteDialog = ({
  open,
  existingEmails,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  existingEmails: Set<string>;
  onOpenChange: (next: boolean) => void;
  onSubmit: (payload: { name: string; email: string; role: TeamRole }) => void;
}) => {
  const f = useInviteFormState(existingEmails, onOpenChange, onSubmit);
  return (
    <SettleModal
      open={open}
      onOpenChange={f.resetAndClose}
      title="邀请新成员"
      description="邀请后将通过邮件发送工作区加入链接。"
    >
      <form onSubmit={f.handleSubmit} className="flex flex-col gap-3.5">
        <TextField label="成员姓名" value={f.name} placeholder="例如：沈清" onChange={f.setName} />
        <TextField
          label="成员邮箱"
          type="email"
          value={f.email}
          placeholder="member@company.com"
          onChange={(next) => {
            f.setEmail(next);
            f.setFormError(null);
          }}
        />
        {f.formError && (
          <p role="alert" className="m-0 text-xs text-destructive">
            {f.formError}
          </p>
        )}
        <SpringSelect
          label="默认角色"
          options={TEAM_ROLE_OPTIONS}
          value={f.role}
          onValueChange={(n) => n && f.setRole(n as TeamRole)}
        />
        <InviteActions onCancel={() => f.resetAndClose(false)} />
      </form>
    </SettleModal>
  );
};
