"use client";

/**
 * CrmScreen 新建客户对话框与表单。
 */
import { X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import type {
  CrmCreateCompanyInput,
  CrmPipelineStage,
  CrmScreenLabels,
} from "./crm-screen.types.js";
import {
  crmIconButtonClass,
  crmInputClass,
  crmPrimaryButtonClass,
  crmSecondaryButtonClass,
  crmSelectClass,
} from "./crm-screen.variants.js";

export interface CrmCreateCompanyDialogProps {
  open: boolean;
  stages: readonly CrmPipelineStage[];
  defaultStageId: string;
  labels: CrmScreenLabels;
  onClose: () => void;
  onSubmit: (input: CrmCreateCompanyInput) => void;
}

interface CrmCreateDraft {
  name: string;
  industry: string;
  stageId: string;
  owner: string;
  amountText: string;
}

const CrmCreateFieldsPrimary = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: CrmCreateDraft;
  labels: CrmScreenLabels;
  onPatch: (patch: Partial<CrmCreateDraft>) => void;
}) => (
  <>
    <label htmlFor={`${uid}-name`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldCompanyName}</span>
      <input
        id={`${uid}-name`}
        type="text"
        required
        value={draft.name}
        onChange={(event) => onPatch({ name: event.target.value })}
        className={crmInputClass}
      />
    </label>
    <label htmlFor={`${uid}-industry`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldIndustry}</span>
      <input
        id={`${uid}-industry`}
        type="text"
        value={draft.industry}
        onChange={(event) => onPatch({ industry: event.target.value })}
        className={crmInputClass}
      />
    </label>
  </>
);

const CrmCreateStageField = ({
  uid,
  stageId,
  stages,
  labels,
  onChange,
}: {
  uid: string;
  stageId: string;
  stages: readonly CrmPipelineStage[];
  labels: CrmScreenLabels;
  onChange: (stageId: string) => void;
}) => (
  <label htmlFor={`${uid}-stage`} className="flex flex-col gap-1 text-xs text-foreground">
    <span>{labels.fieldStage}</span>
    <select
      id={`${uid}-stage`}
      value={stageId}
      onChange={(event) => onChange(event.target.value)}
      className={crmSelectClass}
    >
      {stages.map((stage) => (
        <option key={stage.id} value={stage.id}>
          {stage.label}
        </option>
      ))}
    </select>
  </label>
);

const CrmCreateFieldsSecondary = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: CrmCreateDraft;
  labels: CrmScreenLabels;
  onPatch: (patch: Partial<CrmCreateDraft>) => void;
}) => (
  <>
    <label htmlFor={`${uid}-owner`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldOwner}</span>
      <input
        id={`${uid}-owner`}
        type="text"
        value={draft.owner}
        onChange={(event) => onPatch({ owner: event.target.value })}
        className={crmInputClass}
      />
    </label>
    <label htmlFor={`${uid}-amount`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldAmount}</span>
      <input
        id={`${uid}-amount`}
        type="number"
        min={0}
        step={1000}
        value={draft.amountText}
        onChange={(event) => onPatch({ amountText: event.target.value })}
        className={crmInputClass}
      />
    </label>
  </>
);

const buildCrmCreateInput = (
  draft: CrmCreateDraft,
  stages: readonly CrmPipelineStage[],
  labels: CrmScreenLabels,
): CrmCreateCompanyInput | null => {
  const name = draft.name.trim();
  if (!name) return null;
  const parsedAmount = Number(draft.amountText);
  return {
    name,
    industry: draft.industry.trim() || undefined,
    stageId: draft.stageId || stages[0]?.id || "",
    owner: draft.owner.trim() || labels.allOwnersOption,
    amount: Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0,
  };
};

const CrmCreateCompanyForm = (props: Omit<CrmCreateCompanyDialogProps, "open">) => {
  const uid = useId();
  const [draft, setDraft] = useState<CrmCreateDraft>({
    name: "",
    industry: "",
    stageId: props.defaultStageId || props.stages[0]?.id || "",
    owner: "",
    amountText: "120000",
  });
  const patchDraft = (patch: Partial<CrmCreateDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = buildCrmCreateInput(draft, props.stages, props.labels);
    if (input) props.onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2">
        <CrmCreateFieldsPrimary
          uid={uid}
          draft={draft}
          labels={props.labels}
          onPatch={patchDraft}
        />
        <CrmCreateStageField
          uid={uid}
          stageId={draft.stageId}
          stages={props.stages}
          labels={props.labels}
          onChange={(stageId) => patchDraft({ stageId })}
        />
        <CrmCreateFieldsSecondary
          uid={uid}
          draft={draft}
          labels={props.labels}
          onPatch={patchDraft}
        />
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        <button type="button" onClick={props.onClose} className={crmSecondaryButtonClass}>
          {props.labels.cancelAction}
        </button>
        <button type="submit" className={crmPrimaryButtonClass}>
          {props.labels.confirmCreate}
        </button>
      </div>
    </form>
  );
};

export const CrmCreateCompanyDialog = ({
  open,
  stages,
  defaultStageId,
  labels,
  onClose,
  onSubmit,
}: CrmCreateCompanyDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="crm-create-dialog"
        className="static m-0 box-border w-full max-w-md rounded-2xl border border-border bg-card p-4 text-foreground shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.createDialogTitle}
          </h2>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={crmIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <CrmCreateCompanyForm
          stages={stages}
          defaultStageId={defaultStageId}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
