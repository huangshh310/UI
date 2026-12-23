"use client";

import { ExternalLink } from "lucide-react";
import {
  formatSettingsNotificationsNumber,
  getNotificationChannelLabel,
  isSafeSettingsNotificationsHref,
  SETTINGS_NOTIFICATION_CHANNELS,
} from "./settings-notifications-screen.a-model.js";
import type {
  SettingsNotificationCategoryItem,
  SettingsNotificationChannel,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";
import {
  settingsNotificationsCardClass,
  settingsNotificationsChannelBtnVariants,
} from "./settings-notifications-screen.variants.js";

export interface SettingsNotificationsMatrixRowItem extends SettingsNotificationCategoryItem {
  resolvedChannel: SettingsNotificationChannel;
}

export interface SettingsNotificationsMatrixCardProps {
  items: readonly SettingsNotificationsMatrixRowItem[];
  labels: SettingsNotificationsScreenLabels;
  formatValue?: (value: number) => string;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}

const MatrixCategoryInfo = ({
  item,
  labels,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
}) => {
  const safeHref = isSafeSettingsNotificationsHref(item.helpHref) ? item.helpHref : undefined;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] font-medium text-foreground">{item.title}</span>
        {item.critical && (
          <span className="inline-flex shrink-0 items-center rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-warning">
            {labels.criticalBadge}
          </span>
        )}
      </div>
      {item.description && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
      )}
      {safeHref && (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex w-fit items-center gap-1 text-[11px] text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{labels.learnMoreLabel}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
};

const NotificationMatrixRow = ({
  item,
  labels,
  onChangeChannel,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}) => (
  <li
    data-slot="settings-notifications-matrix-row"
    data-category-id={item.id}
    className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
  >
    <MatrixCategoryInfo item={item} labels={labels} />
    <div className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5">
      {SETTINGS_NOTIFICATION_CHANNELS.map((channel) => {
        const selected = item.resolvedChannel === channel;
        const channelText = getNotificationChannelLabel(channel, labels);
        return (
          <button
            key={channel}
            type="button"
            aria-pressed={selected}
            aria-label={labels.channelCellAriaLabel(item.title, channelText)}
            onClick={() => onChangeChannel(item.id, channel)}
            className={settingsNotificationsChannelBtnVariants({ selected })}
          >
            {channelText}
          </button>
        );
      })}
    </div>
  </li>
);

export const SettingsNotificationsMatrixCard = ({
  items,
  labels,
  formatValue,
  onChangeChannel,
}: SettingsNotificationsMatrixCardProps) => {
  if (items.length === 0) return null;

  return (
    <section data-slot="settings-notifications-matrix" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.matrixSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.matrixSectionDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
          {labels.matrixCountSummary(formatSettingsNotificationsNumber(items.length, formatValue))}
        </span>
      </div>
      <div className={settingsNotificationsCardClass}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {items.map((item) => (
            <NotificationMatrixRow
              key={item.id}
              item={item}
              labels={labels}
              onChangeChannel={onChangeChannel}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};
