"use client";

import { UserPlus, X } from "lucide-react";
import { useId, useState } from "react";
import { isValidSettingsTeamsEmail } from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsGroupItem,
  SettingsTeamsInvitePayload,
  SettingsTeamsRoleOption,
  SettingsTeamsScreenLabels,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsInputClass,
  settingsTeamsPrimaryBtnClass,
  settingsTeamsSecondaryBtnClass,
  settingsTeamsSelectClass,
} from "./settings-teams-screen.variants.js";

export interface SettingsTeamsInviteDialogProps {
  open: boolean;
  roles: readonly SettingsTeamsRoleOption[];
  teams: readonly SettingsTeamsGroupItem[];
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
  onSubmit: (payload: SettingsTeamsInvitePayload) => void;
}

interface InviteRoleTeamSelectsProps {
  role: string;
  teamId: string;
  roles: readonly SettingsTeamsRoleOption[];
  teams: readonly SettingsTeamsGroupItem[];
  labels: SettingsTeamsScreenLabels;
  onRoleChange: (value: string) => void;
  onTeamChange: (value: string) => void;
}

const InviteRoleTeamSelects = (props: InviteRoleTeamSelectsProps) => {
  const roleId = useId();
  const teamSelectId = useId();

  return (
    <div className="grid grid-cols-1 gap-2.5 @[480px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={roleId} className="text-xs font-medium text-foreground">
          {props.labels.inviteRoleLabel}
        </label>
        <select
          id={roleId}
          value={props.role}
          onChange={(event) => props.onRoleChange(event.target.value)}
          className={settingsTeamsSelectClass}
        >
          {props.roles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={teamSelectId} className="text-xs font-medium text-foreground">
          {props.labels.inviteTeamLabel}
        </label>
        <select
          id={teamSelectId}
          value={props.teamId}
          onChange={(event) => props.onTeamChange(event.target.value)}
          className={settingsTeamsSelectClass}
        >
          <option value="">{props.labels.inviteNoTeamOption}</option>
          {props.teams.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

const InviteDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <UserPlus className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.inviteDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const InviteEmailField = ({
  email,
  error,
  labels,
  onEmailChange,
}: {
  email: string;
  error: string;
  labels: SettingsTeamsScreenLabels;
  onEmailChange: (value: string) => void;
}) => {
  const emailId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={emailId} className="text-xs font-medium text-foreground">
        {labels.inviteEmailLabel}
      </label>
      <input
        id={emailId}
        type="email"
        value={email}
        placeholder={labels.inviteEmailPlaceholder}
        onChange={(event) => onEmailChange(event.target.value)}
        className={settingsTeamsInputClass}
      />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

const InviteDialogFooter = ({
  labels,
  onClose,
  onSubmit,
}: {
  labels: SettingsTeamsScreenLabels;
  onClose: () => void;
  onSubmit: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button type="button" onClick={onClose} className={settingsTeamsSecondaryBtnClass}>
      {labels.cancelAction}
    </button>
    <button
      type="button"
      data-slot="settings-teams-invite-submit"
      onClick={onSubmit}
      className={settingsTeamsPrimaryBtnClass}
    >
      {labels.inviteSubmitAction}
    </button>
  </div>
);

const useInviteFormState = (
  defaultRole: string,
  invalidEmailError: string,
  onSubmit: (payload: SettingsTeamsInvitePayload) => void,
) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState("");

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (error) setError("");
  };
  const handleSubmit = () => {
    if (!isValidSettingsTeamsEmail(email)) {
      setError(invalidEmailError);
      return;
    }
    onSubmit({ email: email.trim(), role, teamId: teamId || undefined });
    setEmail("");
    setTeamId("");
    setError("");
  };

  return { email, role, teamId, error, setRole, setTeamId, handleEmailChange, handleSubmit };
};

export const SettingsTeamsInviteDialog = (props: SettingsTeamsInviteDialogProps) => {
  const titleId = useId();
  const form = useInviteFormState(
    props.roles[2]?.id ?? props.roles[0]?.id ?? "member",
    props.labels.inviteInvalidEmailError,
    props.onSubmit,
  );
  if (!props.open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-teams-invite-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-foreground shadow-lg"
      >
        <InviteDialogHeader titleId={titleId} labels={props.labels} onClose={props.onClose} />
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {props.labels.inviteDialogDescription}
        </p>
        <InviteEmailField
          email={form.email}
          error={form.error}
          labels={props.labels}
          onEmailChange={form.handleEmailChange}
        />
        <InviteRoleTeamSelects
          role={form.role}
          teamId={form.teamId}
          roles={props.roles}
          teams={props.teams}
          labels={props.labels}
          onRoleChange={form.setRole}
          onTeamChange={form.setTeamId}
        />
        <InviteDialogFooter
          labels={props.labels}
          onClose={props.onClose}
          onSubmit={form.handleSubmit}
        />
      </dialog>
    </div>
  );
};
