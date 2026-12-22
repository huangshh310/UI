/**
 * 站点页头：三枚独立悬浮毛玻璃胶囊（品牌、主导航、工具操作），
 * 靠表面明度与轻柔漫射微影同冷灰画布自然分离，无框线干扰。
 */
import { GithubLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { CommandPalette } from "@/command/command-palette";
import { BrandLogo } from "./brand-logo";
import { REPOSITORY_URL, SITE_NAME } from "./constants";
import { IntentLink } from "./intent-link";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

const PILL_SURFACE =
  "pointer-events-auto bg-(--site-surface)/92 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_2px_10px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),0_4px_16px_rgba(0,0,0,0.4)]";

export const SiteHeader = () => (
  <header className="pointer-events-none sticky top-0 z-(--ui-z-sticky) bg-linear-to-b from-(--site-canvas) from-45% via-(--site-canvas)/88 via-75% to-transparent pt-4 pb-3">
    <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-1.5 px-2.5 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-2 sm:px-4 md:px-9">
      <IntentLink
        href="/"
        className={`group inline-flex h-10 items-center gap-2 justify-self-start rounded-full px-1.5 outline-none transition-colors duration-(--ui-duration-fast) hover:bg-(--site-surface) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:px-2.5 sm:pr-4 ${PILL_SURFACE}`}
      >
        <BrandLogo className="size-7 transition-transform duration-(--ui-duration-fast) group-hover:scale-[1.04]" />
        <span className="font-mono text-[13px] font-semibold tracking-tight max-sm:sr-only">
          {SITE_NAME}
        </span>
      </IntentLink>
      <NavLinks />
      <div
        className={`flex h-10 items-center gap-0.5 justify-self-end rounded-full px-1 sm:h-11 sm:px-1.5 ${PILL_SURFACE}`}
      >
        <CommandPalette />
        <a
          href={REPOSITORY_URL}
          aria-label="GitHub 仓库"
          className="hidden size-8 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
        >
          <GithubLogoIcon weight="bold" className="size-4" aria-hidden="true" />
        </a>
        <ThemeToggle />
      </div>
    </div>
  </header>
);
