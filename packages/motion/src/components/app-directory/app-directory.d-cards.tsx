import { ChevronRight, Link2 } from "lucide-react";
import { motion } from "motion/react";
import { useId } from "react";
import { extractAppInitials } from "./app-directory.a-model.js";
import { AppGlyphIcon } from "./app-directory.b-glyphs.js";
import {
  ConnectSpinner,
  renderCategoryGlyph,
  VerifiedScallopBadge,
} from "./app-directory.b-icons.js";
import type {
  AppDirectoryCategory,
  AppDirectoryItem,
  AppDirectoryLabels,
  AppDirectorySurface,
} from "./app-directory.types.js";
import {
  appTileClass,
  connectButtonClass,
  directoryAppCardClass,
  directoryNavItemClass,
} from "./app-directory.variants.js";

export function DirectoryCategoryNav({
  categories,
  counts,
  activeCategory,
  surface,
  labels,
  onSelectCategory,
}: {
  categories: readonly AppDirectoryCategory[];
  counts: ReadonlyMap<string, number>;
  activeCategory: string;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onSelectCategory: (categoryId: string) => void;
}) {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.categoriesNavLabel} ${navId}`}
      className="flex flex-row gap-1 overflow-x-auto pb-1 [scrollbar-width:none] @min-[820px]/adc:flex-col @min-[820px]/adc:gap-0.5 @min-[820px]/adc:overflow-visible @min-[820px]/adc:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        const count = counts.get(cat.id) ?? 0;
        return (
          <button
            key={cat.id}
            type="button"
            aria-current={active ? "true" : undefined}
            onClick={() => onSelectCategory(cat.id)}
            className={directoryNavItemClass(surface, active)}
          >
            <span className="inline-flex size-4 shrink-0 items-center justify-center">
              {renderCategoryGlyph(cat.icon)}
            </span>
            <span className="min-w-0 truncate @min-[820px]/adc:flex-1">{cat.label}</span>
            <span className="hidden shrink-0 text-xs leading-4 text-muted-foreground tabular-nums @min-[820px]/adc:inline">
              {count}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function AppIconTile({
  app,
  surface,
  mini = false,
}: {
  app: AppDirectoryItem;
  surface: AppDirectorySurface;
  mini?: boolean;
}) {
  const tone = app.tileTone ?? "surface";
  const iconSize = mini ? 13 : surface === "classic" ? 20 : 17;
  return (
    <span aria-hidden="true" className={appTileClass(tone, surface, mini)}>
      {app.icon ??
        (app.glyph ? (
          <AppGlyphIcon glyph={app.glyph} size={iconSize} />
        ) : (
          <span className="text-[11px] font-semibold">{extractAppInitials(app.name)}</span>
        ))}
    </span>
  );
}

function AppConnectButton({
  app,
  connected,
  busy,
  surface,
  labels,
  onToggle,
}: {
  app: AppDirectoryItem;
  connected: boolean;
  busy: boolean;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onToggle: () => void;
}) {
  const state = busy ? "busy" : connected ? "on" : "off";
  const ariaLabel = connected ? labels.disconnectAria(app.name) : labels.connectAria(app.name);

  return (
    <button
      type="button"
      disabled={busy}
      data-state={state}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`mt-auto self-start ${connectButtonClass(state, surface)}`}
    >
      {state === "busy" ? (
        <>
          <ConnectSpinner />
          <span>{labels.connectingLabel}</span>
        </>
      ) : null}
      {state === "off" ? <span>{labels.connectLabel}</span> : null}
      {state === "on" ? (
        <>
          <Link2 size={14} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />
          <span className="group-hover/conn:hidden group-focus-visible/conn:hidden">
            {labels.connectedLabel}
          </span>
          <span className="hidden group-hover/conn:inline group-focus-visible/conn:inline">
            {labels.disconnectLabel}
          </span>
        </>
      ) : null}
    </button>
  );
}

export interface DirectoryAppCardProps {
  app: AppDirectoryItem;
  index: number;
  connected: boolean;
  busy: boolean;
  surface: AppDirectorySurface;
  reducedMotion: boolean;
  labels: AppDirectoryLabels;
  onToggleConnect: () => void;
}

export function DirectoryAppCard({
  app,
  index,
  connected,
  busy,
  surface,
  reducedMotion,
  labels,
  onToggleConnect,
}: DirectoryAppCardProps) {
  const delay = Math.min(index * 0.025, 0.28);

  return (
    <motion.li
      data-app-id={app.id}
      data-connected={connected ? "true" : undefined}
      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.24, delay, ease: "easeOut" }}
      className={directoryAppCardClass(surface)}
    >
      <div className="flex items-center gap-2.5">
        <AppIconTile app={app} surface={surface} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="truncate text-[13px] leading-5 font-medium text-foreground">
              {app.name}
            </span>
            {app.verified ? <VerifiedScallopBadge label={labels.verifiedLabel} /> : null}
          </div>
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">
            {labels.vendorPrefix(app.vendor)}
          </p>
        </div>
      </div>
      <p className="mt-3 mb-4 line-clamp-2 min-h-[40px] text-[13px] leading-5 text-muted-foreground">
        {app.description}
      </p>
      <AppConnectButton
        app={app}
        connected={connected}
        busy={busy}
        surface={surface}
        labels={labels}
        onToggle={onToggleConnect}
      />
    </motion.li>
  );
}

export function DiscoverMoreCard({
  extraApps,
  surface,
  labels,
  onViewAll,
}: {
  extraApps: readonly AppDirectoryItem[];
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onViewAll: () => void;
}) {
  const stackApps = extraApps.slice(0, 3);
  return (
    <li data-discover-card="" className={`justify-between ${directoryAppCardClass(surface, true)}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-0 text-[13px] leading-5 font-medium text-foreground">
            {labels.discoverMoreTitle}
          </p>
          <p className="m-0 mt-0.5 text-xs leading-4 text-muted-foreground tabular-nums">
            {labels.discoverMoreCount(extraApps.length)}
          </p>
        </div>
        <div className="flex items-center">
          {stackApps.map((app, idx) => (
            <span key={app.id} className={idx > 0 ? "-ml-1.5" : undefined}>
              <AppIconTile app={app} surface={surface} mini />
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onViewAll}
        className={`mt-4 self-start ${connectButtonClass("off", surface)}`}
      >
        <span>{labels.viewAllLabel}</span>
        <ChevronRight size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </li>
  );
}

export function DirectoryEmptyMatch({
  surface,
  labels,
  onClear,
}: {
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onClear: () => void;
}) {
  const boxClass =
    surface === "classic"
      ? "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-4 py-12 text-center"
      : "flex flex-col items-center justify-center gap-3 rounded-xl bg-secondary/45 px-4 py-12 text-center";

  return (
    <div data-empty-match="" className={boxClass}>
      <p className="m-0 text-[13px] leading-5 text-muted-foreground">{labels.emptyMatchText}</p>
      <button type="button" onClick={onClear} className={connectButtonClass("off", surface)}>
        {labels.clearFilterLabel}
      </button>
    </div>
  );
}
