"use client";

/**
 * TeamMembersBlock 的成员邀请弹窗子组件：只负责表单采集与重复邮箱校验，提交结果交给 onInvite。
 */
import { useId, useState, type FormEvent } from "react";
import { Button } from "../button/index.js";
import { SettleModal } from "../settle-modal/index.js";
import { SpringSelect } from "../spring-select/index.js";
import type {
  TeamMemberInvitePayload,
  TeamMembersBlockLabels,
  TeamRoleOption,
} from "./team-members-block.types.js";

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

interface InviteDialogProps {
  open: boolean;
  roles: TeamRoleOption[];
  existingEmails: Set<string>;
  labels: TeamMembersBlockLabels;
  onOpenChange: (next: boolean) => void;
  onSubmit: (payload: TeamMemberInvitePayload) => void;
}

const useInviteFormState = ({
  roles,
  existingEmails,
  labels,
  onOpenChange,
  onSubmit,
}: InviteDialogProps) => {
  const initialRole = roles[0]?.value ?? "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(initialRole);
  const [formError, setFormError] = useState<string | null>(null);

  const resetAndClose = (next: boolean) => {
    if (!next) {
      setName("");
      setEmail("");
      setRole(initialRole);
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
      setFormError(labels.duplicateEmail);
      return;
    }
    onSubmit({ name: trimmedName, email: trimmedEmail, role: role || initialRole });
    resetAndClose(false);
  };

  const changeEmail = (next: string) => {
    setEmail(next);
    setFormError(null);
  };

  return {
    name,
    setName,
    email,
    changeEmail,
    role,
    setRole,
    formError,
    resetAndClose,
    handleSubmit,
  };
};

export const InviteDialog = (props: InviteDialogProps) => {
  const { labels } = props;
  const f = useInviteFormState(props);
  return (
    <SettleModal
      open={props.open}
      onOpenChange={f.resetAndClose}
      title={labels.inviteTitle}
      description={labels.inviteDescription}
    >
      <form onSubmit={f.handleSubmit} className="flex flex-col gap-3.5">
        <TextField
          label={labels.inviteName}
          value={f.name}
          placeholder={labels.inviteNamePlaceholder}
          onChange={f.setName}
        />
        <TextField
          label={labels.inviteEmail}
          type="email"
          value={f.email}
          placeholder={labels.inviteEmailPlaceholder}
          onChange={f.changeEmail}
        />
        {f.formError && (
          <p role="alert" className="m-0 text-xs text-destructive">
            {f.formError}
          </p>
        )}
        {props.roles.length > 0 && (
          <SpringSelect
            label={labels.inviteRole}
            options={props.roles}
            value={f.role}
            onValueChange={(next) => next && f.setRole(next)}
          />
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={() => f.resetAndClose(false)}>
            {labels.inviteCancel}
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {labels.inviteSubmit}
          </Button>
        </div>
      </form>
    </SettleModal>
  );
};
