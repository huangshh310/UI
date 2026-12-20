"use client";

/**
 * SettingsBlock 内部设置分节：区域选择、协作成员、通知开关与底部保存栏。
 */
import { cn } from "@matt-ui/utils";
import { BellRing, Check, Globe, RotateCcw, ShieldCheck } from "lucide-react";
import { AvatarStack } from "../avatar-stack/index.js";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { CardFooter } from "../card/index.js";
import { DrawCheckbox } from "../draw-checkbox/index.js";
import { SpringSelect } from "../spring-select/index.js";
import type {
  SettingsBlockLabels,
  SettingsBlockMember,
  SettingsBlockRegion,
  SettingsBlockVariant,
} from "./settings-block.types.js";
import { settingsSectionVariants } from "./settings-block.variants.js";

export const RegionSection = ({
  region,
  regions,
  variant,
  compact,
  labels,
  onChange,
}: {
  region: string;
  regions: SettingsBlockRegion[];
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
  onChange: (next: string) => void;
}) => (
  <div
    data-slot="settings-block-region"
    className={cn(
      "grid grid-cols-1 items-center gap-3 sm:grid-cols-3",
      settingsSectionVariants({ variant, compact }),
    )}
  >
    <div>
      <p className="m-0 text-sm font-medium tracking-[-0.01em] text-foreground">
        {labels.regionTitle}
      </p>
      <p className="m-0 mt-0.5 text-xs text-muted-foreground">{labels.regionDescription}</p>
    </div>
    <div className="sm:col-span-2">
      <SpringSelect
        label={labels.regionField}
        size={compact ? "sm" : "md"}
        prefix={<Globe aria-hidden="true" className="size-4" />}
        options={regions}
        value={region || null}
        onValueChange={(next) => next && onChange(next)}
      />
    </div>
  </div>
);

export const CollaboratorsSection = ({
  members,
  variant,
  compact,
  labels,
}: {
  members: SettingsBlockMember[];
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
}) => {
  const onlineCount = members.filter((m) => m.status === "online").length;
  return (
    <div
      data-slot="settings-block-members"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        settingsSectionVariants({ variant, compact }),
      )}
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="m-0 text-sm font-medium tracking-[-0.01em] text-foreground">
            {labels.membersTitle}
          </p>
          {onlineCount > 0 && (
            <Badge variant="success" size="sm" dot>
              {labels.membersOnline(onlineCount)}
            </Badge>
          )}
        </div>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">
          {labels.membersSummary(members.length)}
        </p>
      </div>
      <AvatarStack
        items={members.map((m) => ({
          ...m,
          initials: m.initials ?? Array.from(m.name.trim())[0]?.toUpperCase(),
        }))}
        max={4}
        size="sm"
      />
    </div>
  );
};

interface NotificationRowsProps {
  releaseAlert: boolean;
  auditAlert: boolean;
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
  onReleaseChange: (next: boolean) => void;
  onAuditChange: (next: boolean) => void;
}

export const NotificationRows = ({
  releaseAlert,
  auditAlert,
  variant,
  compact,
  labels,
  onReleaseChange,
  onAuditChange,
}: NotificationRowsProps) => {
  const shared = {
    variant: variant === "sectioned" ? "card" : "tile",
    controlPosition: "right",
    size: compact ? "sm" : "md",
  } as const;
  return (
    <div
      data-slot="settings-block-notifications"
      className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2.5")}
    >
      <div className="px-1">
        <p className="m-0 text-xs font-medium tracking-[-0.01em] text-muted-foreground">
          {labels.notificationsTitle}
        </p>
      </div>
      <DrawCheckbox
        {...shared}
        icon={<BellRing aria-hidden="true" className="size-4" />}
        label={labels.releaseAlert}
        description={labels.releaseAlertDescription}
        checked={releaseAlert}
        onCheckedChange={onReleaseChange}
      />
      <DrawCheckbox
        {...shared}
        icon={<ShieldCheck aria-hidden="true" className="size-4" />}
        label={labels.auditAlert}
        description={labels.auditAlertDescription}
        checked={auditAlert}
        onCheckedChange={onAuditChange}
      />
    </div>
  );
};

const FooterStatus = ({
  dirty,
  saved,
  labels,
}: {
  dirty: boolean;
  saved: boolean;
  labels: SettingsBlockLabels;
}) => {
  if (dirty) {
    return (
      <>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        <span>{labels.dirty}</span>
      </>
    );
  }
  if (saved) {
    return (
      <>
        <Check aria-hidden="true" className="size-3.5 text-success" />
        <span>{labels.saved}</span>
      </>
    );
  }
  return <span>{labels.idle}</span>;
};

export const SettingsFooter = ({
  dirty,
  saved,
  labels,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saved: boolean;
  labels: SettingsBlockLabels;
  onReset: () => void;
  onSave: () => void;
}) => (
  <CardFooter
    data-slot="settings-block-footer"
    muted
    className="flex-wrap gap-3 border-border/80 dark:border-white/10"
  >
    <output className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <FooterStatus dirty={dirty} saved={saved} labels={labels} />
    </output>
    <div className="flex items-center gap-2">
      {dirty && (
        <Button size="sm" variant="ghost" radius="pill" onClick={onReset}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>{labels.reset}</span>
        </Button>
      )}
      <Button size="sm" variant="primary" radius="pill" disabled={!dirty} onClick={onSave}>
        {labels.save}
      </Button>
    </div>
  </CardFooter>
);
