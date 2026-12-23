"use client";

/**
 * CrmScreen 选中客户底部摘要条。
 */
import { Calendar, Mail, User } from "lucide-react";
import { formatCrmAmount } from "./crm-screen.a-model.js";
import type { CrmCompanyRecord, CrmPipelineStage, CrmScreenLabels } from "./crm-screen.types.js";
import { crmStageBadgeVariants } from "./crm-screen.variants.js";

export const CrmDetailStrip = (props: {
  company?: CrmCompanyRecord;
  stage?: CrmPipelineStage;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const { company, stage, labels, formatValue } = props;
  if (!company) return null;

  return (
    <footer
      data-slot="crm-detail-strip"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="font-medium text-foreground">
          {labels.detailHeading}：{company.name}
        </span>
        {stage && (
          <span className={crmStageBadgeVariants({ tone: stage.tone })}>{stage.label}</span>
        )}
        <span className="font-mono font-medium text-foreground tabular-nums">
          {formatCrmAmount(company.amount, formatValue)}
        </span>
        {company.contactName && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <User className="size-3" aria-hidden="true" />
            {company.contactName}
          </span>
        )}
        {company.contactEmail && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Mail className="size-3" aria-hidden="true" />
            {company.contactEmail}
          </span>
        )}
        {company.nextFollowUp && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Calendar className="size-3" aria-hidden="true" />
            {company.nextFollowUp}
          </span>
        )}
      </div>
      <p className="m-0 truncate text-muted-foreground">{company.notes ?? labels.noNotesHint}</p>
    </footer>
  );
};
