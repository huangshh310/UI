"use client";

import { ArrowLeft, ArrowRight, Mail, Send, Trash2, Users } from "lucide-react";
import { useId } from "react";
import { formatOnboardingNumber } from "./onboarding-screen.a-model.js";
import type { OnboardingInvitedMember, OnboardingScreenLabels } from "./onboarding-screen.types.js";
import {
  onboardingGhostBtnClass,
  onboardingInputClass,
  onboardingPrimaryBtnClass,
  onboardingSecondaryBtnClass,
} from "./onboarding-screen.variants.js";

export interface OnboardingMembersStepProps {
  members: readonly OnboardingInvitedMember[];
  roles: readonly string[];
  emailInput: string;
  selectedRole: string;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onInvite: () => void;
  onRemoveMember: (memberId: string) => void;
}

const OnboardingMemberItemRow = ({
  member,
  labels,
  onRemoveMember,
}: {
  member: OnboardingInvitedMember;
  labels: OnboardingScreenLabels;
  onRemoveMember: (memberId: string) => void;
}) => (
  <li className="box-border flex items-center justify-between gap-3 rounded-xl bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary/70 text-foreground">
        <Mail className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-medium text-foreground">{member.email}</p>
        <p className="m-0 text-[11px] text-muted-foreground">{member.role}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span
        className={
          member.status === "sent"
            ? "rounded-[5px] bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success"
            : "rounded-[5px] bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning"
        }
      >
        {member.status === "sent" ? labels.memberSentBadge : labels.memberPendingBadge}
      </span>
      <button
        type="button"
        aria-label={labels.removeMemberLabel(member.email)}
        onClick={() => onRemoveMember(member.id)}
        className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </li>
);

const OnboardingMembersList = ({
  members,
  labels,
  onRemoveMember,
}: {
  members: readonly OnboardingInvitedMember[];
  labels: OnboardingScreenLabels;
  onRemoveMember: (memberId: string) => void;
}) => {
  if (members.length === 0) {
    return (
      <p className="m-0 rounded-xl bg-secondary/30 px-4 py-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.membersEmptyHint}
      </p>
    );
  }
  return (
    <ul data-slot="onboarding-members-list" className="m-0 flex list-none flex-col gap-2 p-0">
      {members.map((member) => (
        <OnboardingMemberItemRow
          key={member.id}
          member={member}
          labels={labels}
          onRemoveMember={onRemoveMember}
        />
      ))}
    </ul>
  );
};

interface OnboardingInviteFormFieldsProps {
  roles: readonly string[];
  emailInput: string;
  selectedRole: string;
  errorMessage: string;
  labels: OnboardingScreenLabels;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

const OnboardingInviteFields = (p: OnboardingInviteFormFieldsProps) => {
  const emailId = useId();
  const roleId = useId();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={emailId} className="text-xs font-medium text-foreground">
          {p.labels.memberEmailLabel}
        </label>
        <input
          id={emailId}
          type="email"
          value={p.emailInput}
          onChange={(event) => p.onEmailChange(event.target.value)}
          placeholder={p.labels.memberEmailPlaceholder}
          aria-invalid={p.errorMessage ? true : undefined}
          className={onboardingInputClass}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={roleId} className="text-xs font-medium text-foreground">
          {p.labels.memberRoleLabel}
        </label>
        <select
          id={roleId}
          value={p.selectedRole}
          onChange={(event) => p.onRoleChange(event.target.value)}
          className={onboardingInputClass}
        >
          {p.roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>
    </>
  );
};

const OnboardingInviteForm = (p: OnboardingInviteFormFieldsProps & { onInvite: () => void }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      p.onInvite();
    }}
    className="flex flex-col gap-3 rounded-xl bg-secondary/25 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="grid grid-cols-1 gap-3 @[560px]:grid-cols-[minmax(0,1fr)_140px_auto] @[560px]:items-end">
      <OnboardingInviteFields
        roles={p.roles}
        emailInput={p.emailInput}
        selectedRole={p.selectedRole}
        errorMessage={p.errorMessage}
        labels={p.labels}
        onEmailChange={p.onEmailChange}
        onRoleChange={p.onRoleChange}
      />
      <button type="submit" className={`${onboardingPrimaryBtnClass} h-9`}>
        <Send className="size-3.5" aria-hidden="true" />
        <span>{p.labels.inviteMemberAction}</span>
      </button>
    </div>
    {p.errorMessage && (
      <p
        role="alert"
        className="m-0 rounded-lg bg-destructive/12 px-3 py-2 text-xs text-destructive"
      >
        {p.errorMessage}
      </p>
    )}
  </form>
);

export const OnboardingMembersStep = (p: OnboardingMembersStepProps) => (
  <section data-slot="onboarding-step-members" className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
          <Users className="size-3.5" aria-hidden="true" />
        </span>
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {p.labels.membersHeading}
        </h2>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{p.labels.membersDescription}</p>
    </div>
    <OnboardingInviteForm
      roles={p.roles}
      emailInput={p.emailInput}
      selectedRole={p.selectedRole}
      errorMessage={p.errorMessage}
      labels={p.labels}
      onEmailChange={p.onEmailChange}
      onRoleChange={p.onRoleChange}
      onInvite={p.onInvite}
    />
    <OnboardingMembersList
      members={p.members}
      labels={p.labels}
      onRemoveMember={p.onRemoveMember}
    />
  </section>
);

export interface OnboardingFooterBarProps {
  stepIndex: number;
  totalSteps: number;
  labels: OnboardingScreenLabels;
  formatValue?: (value: number) => string;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export const OnboardingFooterBar = (p: OnboardingFooterBarProps) => {
  const isFirst = p.stepIndex <= 0;
  const isLast = p.stepIndex >= p.totalSteps - 1;
  const stepText = p.labels.stepCounter(
    formatOnboardingNumber(p.stepIndex + 1, p.formatValue),
    formatOnboardingNumber(p.totalSteps, p.formatValue),
  );

  return (
    <footer
      data-slot="onboarding-footer"
      className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4"
    >
      <div>
        {!isLast ? (
          <button type="button" onClick={p.onNext} className={onboardingGhostBtnClass}>
            {p.labels.skipStepAction ?? "跳过此步"}
          </button>
        ) : (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">{stepText}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {!isFirst && (
          <button type="button" onClick={p.onPrev} className={onboardingSecondaryBtnClass}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{p.labels.prevStepAction}</span>
          </button>
        )}
        <button
          type="button"
          onClick={isLast ? p.onFinish : p.onNext}
          className={onboardingPrimaryBtnClass}
        >
          <span>{isLast ? p.labels.finishOnboardingAction : p.labels.nextStepAction}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
};
