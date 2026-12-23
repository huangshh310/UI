"use client";

import { Plus, Users } from "lucide-react";
import { useId, useState } from "react";
import { formatSettingsTeamsNumber } from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsCreateTeamPayload,
  SettingsTeamsGroupItem,
  SettingsTeamsScreenLabels,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsBadgeVariants,
  settingsTeamsCardClass,
  settingsTeamsGroupCardVariants,
  settingsTeamsInputClass,
  settingsTeamsPrimaryBtnClass,
  settingsTeamsSecondaryBtnClass,
} from "./settings-teams-screen.variants.js";

const TeamsCreateFormFields = ({
  name,
  description,
  labels,
  onNameChange,
  onDescriptionChange,
}: {
  name: string;
  description: string;
  labels: SettingsTeamsScreenLabels;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}) => {
  const nameId = useId();
  const descId = useId();

  return (
    <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {labels.teamNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          value={name}
          placeholder={labels.teamNamePlaceholder}
          onChange={(event) => onNameChange(event.target.value)}
          className={settingsTeamsInputClass}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={descId} className="text-xs font-medium text-foreground">
          {labels.teamDescriptionLabel}
        </label>
        <input
          id={descId}
          type="text"
          value={description}
          placeholder={labels.teamDescriptionPlaceholder}
          onChange={(event) => onDescriptionChange(event.target.value)}
          className={settingsTeamsInputClass}
        />
      </div>
    </div>
  );
};

const TeamsCreateForm = ({
  labels,
  onCancel,
  onSubmit,
}: {
  labels: SettingsTeamsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsTeamsCreateTeamPayload) => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit({ name: trimmed, description: description.trim() || undefined });
    setName("");
    setDescription("");
  };

  return (
    <fieldset
      data-slot="settings-teams-create-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <TeamsCreateFormFields
        name={name}
        description={description}
        labels={labels}
        onNameChange={setName}
        onDescriptionChange={setDescription}
      />
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className={settingsTeamsSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button
          type="button"
          disabled={!name.trim()}
          data-slot="settings-teams-create-submit"
          onClick={handleSubmit}
          className={settingsTeamsPrimaryBtnClass}
        >
          {labels.submitCreateTeamAction}
        </button>
      </div>
    </fieldset>
  );
};

const TeamsGroupCard = ({
  team,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  team: SettingsTeamsGroupItem;
  selected: boolean;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="settings-teams-group-card"
    data-team-id={team.id}
    aria-pressed={selected}
    onClick={onSelect}
    className={settingsTeamsGroupCardVariants({ selected })}
  >
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-xs font-medium text-foreground">{team.name}</span>
        {team.tag && (
          <span className={settingsTeamsBadgeVariants({ tone: "muted" })}>{team.tag}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-mono font-medium text-foreground tabular-nums">
          <Users className="size-3 text-muted-foreground" aria-hidden="true" />
          {labels.teamMemberCount(formatSettingsTeamsNumber(team.memberCount, formatValue))}
        </span>
        {team.leadName && <span>{labels.teamLeadPrefix(team.leadName)}</span>}
        {team.monthlyQuotaLabel && (
          <span className="font-mono tabular-nums">{team.monthlyQuotaLabel}</span>
        )}
      </div>
    </div>
    {team.description && (
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{team.description}</p>
    )}
  </button>
);

const TeamsGroupsHeader = ({
  headingId,
  labels,
  onToggleCreate,
}: {
  headingId: string;
  labels: SettingsTeamsScreenLabels;
  onToggleCreate: () => void;
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
        {labels.teamsSectionTitle}
      </h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.teamsSectionDescription}</p>
    </div>
    <button
      type="button"
      data-slot="settings-teams-create-trigger"
      onClick={onToggleCreate}
      className={`${settingsTeamsSecondaryBtnClass} h-7 px-2.5`}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.createTeamAction}
    </button>
  </div>
);

export interface SettingsTeamsGroupsSectionProps {
  teams: readonly SettingsTeamsGroupItem[];
  selectedTeamId: string;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTeam: (teamId: string) => void;
  onCreateTeam: (payload: SettingsTeamsCreateTeamPayload) => void;
}

export const SettingsTeamsGroupsSection = (props: SettingsTeamsGroupsSectionProps) => {
  const headingId = useId();
  const [creating, setCreating] = useState(false);

  const handleCreate = (payload: SettingsTeamsCreateTeamPayload) => {
    props.onCreateTeam(payload);
    setCreating(false);
  };

  return (
    <section
      aria-labelledby={headingId}
      data-slot="settings-teams-groups-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <TeamsGroupsHeader
        headingId={headingId}
        labels={props.labels}
        onToggleCreate={() => setCreating((prev) => !prev)}
      />
      <div className={settingsTeamsCardClass}>
        {creating && (
          <TeamsCreateForm
            labels={props.labels}
            onCancel={() => setCreating(false)}
            onSubmit={handleCreate}
          />
        )}
        {props.teams.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
              {props.labels.teamsEmpty}
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/50">
            {props.teams.map((team) => (
              <TeamsGroupCard
                key={team.id}
                team={team}
                selected={team.id === props.selectedTeamId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelect={() => props.onSelectTeam(team.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
