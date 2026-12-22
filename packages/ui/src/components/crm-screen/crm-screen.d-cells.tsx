"use client";

/**
 * CrmScreen 行内编辑单元格与可排序表头组件。
 */
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import type {
  CrmCompanyRecord,
  CrmEditableField,
  CrmPipelineStage,
  CrmScreenLabels,
  CrmSortDirection,
  CrmSortField,
} from "./crm-screen.types.js";
import {
  crmCellButtonClass,
  crmInputClass,
  crmSelectClass,
  crmStageBadgeVariants,
  crmStageDotVariants,
} from "./crm-screen.variants.js";

export interface CrmEditingCell {
  companyId: string;
  field: CrmEditableField;
}

export const CrmSortHeaderCell = ({
  field,
  label,
  activeField,
  direction,
  onSort,
}: {
  field: CrmSortField;
  label: string;
  activeField: CrmSortField;
  direction: CrmSortDirection;
  onSort: (field: CrmSortField) => void;
}) => {
  const isActive = activeField === field;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  const Icon = isActive ? (direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {label}
        <Icon className="size-3 shrink-0" aria-hidden="true" />
      </button>
    </th>
  );
};

export interface CrmStageCellProps {
  company: CrmCompanyRecord;
  stage?: CrmPipelineStage;
  stages: readonly CrmPipelineStage[];
  isEditing: boolean;
  labels: CrmScreenLabels;
  onStartEdit: () => void;
  onCommit: (nextStageId: string) => void;
  onCancel: () => void;
}

export const CrmStageCell = (props: CrmStageCellProps) => {
  const ariaLabel = props.labels.editFieldLabel(props.company.name, props.labels.fieldStage);
  if (props.isEditing) {
    return (
      <select
        aria-label={ariaLabel}
        value={props.company.stageId}
        onChange={(event) => props.onCommit(event.target.value)}
        onBlur={props.onCancel}
        onKeyDown={(event) => {
          if (event.key === "Escape") props.onCancel();
        }}
        className={`${crmSelectClass} h-7`}
      >
        {props.stages.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    );
  }
  const tone = props.stage?.tone ?? "neutral";
  return (
    <button
      type="button"
      title={ariaLabel}
      onClick={props.onStartEdit}
      className={crmCellButtonClass}
    >
      <span className="sr-only">{ariaLabel}</span>
      <span className={crmStageBadgeVariants({ tone })}>
        <span className={crmStageDotVariants({ tone })} aria-hidden="true" />
        {props.stage?.label ?? props.company.stageId}
      </span>
    </button>
  );
};

export interface CrmInlineTextCellProps {
  companyName: string;
  fieldLabel: string;
  displayText: string;
  inputType: "text" | "number";
  initialValue: string;
  isEditing: boolean;
  labels: CrmScreenLabels;
  onStartEdit: () => void;
  onCommit: (rawValue: string) => void;
  onCancel: () => void;
}

export const CrmInlineTextCell = (props: CrmInlineTextCellProps) => {
  const [draft, setDraft] = useState(props.initialValue);
  const ariaLabel = props.labels.editFieldLabel(props.companyName, props.fieldLabel);

  if (!props.isEditing) {
    return (
      <button
        type="button"
        title={ariaLabel}
        onClick={() => {
          setDraft(props.initialValue);
          props.onStartEdit();
        }}
        className={crmCellButtonClass}
      >
        <span className="sr-only">{ariaLabel}</span>
        <span className={props.inputType === "number" ? "font-mono font-medium tabular-nums" : ""}>
          {props.displayText}
        </span>
        <Pencil
          className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/cell:opacity-100 group-focus-visible/cell:opacity-100"
          aria-hidden="true"
        />
      </button>
    );
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      props.onCommit(draft);
    } else if (event.key === "Escape") {
      event.preventDefault();
      props.onCancel();
    }
  };

  return (
    <input
      type={props.inputType}
      aria-label={ariaLabel}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => props.onCommit(draft)}
      onKeyDown={handleKeyDown}
      className={`${crmInputClass} h-7 w-28`}
    />
  );
};
