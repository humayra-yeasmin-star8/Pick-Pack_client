"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRightIcon,
  BellIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  LogOutIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  StoreIcon,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { getInitials } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import {
  STORE_MANAGER_NAV_GROUPS,
  STORE_MANAGER_NAV_ITEMS,
  findStoreManagerNav,
} from "./store-manager-nav";

const COLLAPSED_STORAGE_KEY = "pickpack.store-manager.sidebar.collapsed";
const SIDEBAR_CHANGE_EVENT = "pickpack:store-manager-sidebar";

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeCollapsed(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, onChange);
  };
}

type SidebarContentProps = {
  collapsed: boolean;
  userName: string;
  userEmail: string;
  onLogout: () => Promise<void>;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
};

function BrandMark({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href="/store-manager/dashboard"
      title="Pick&Pack Store Manager"
      className={cn(
        "flex items-center rounded-xl transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
        collapsed ? "justify-center" : "gap-2.5",
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-green text-white shadow-sm">
        <StoreIcon className="size-4.5" aria-hidden="true" />
      </span>
      {!collapsed ? (
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-extrabold tracking-tight text-brand-ink">
            Pick<span className="text-brand-orange">&amp;</span>
            <span className="text-brand-green">Pack</span>
          </span>
          <span className="block text-[9px] font-bold tracking-[0.18em] text-console-muted uppercase">
            Store manager
          </span>
        </span>
      ) : null}
    </Link>
  );
}

function SidebarContent({
  collapsed,
  userName,
  userEmail,
  onLogout,
  onNavigate,
  onToggleCollapse,
}: SidebarContentProps) {
  const pathname = usePathname();
  const initials = getInitials(userName, userEmail || "SM");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-console-line",
          collapsed ? "justify-center px-3" : "justify-between px-4",
        )}
      >
        <BrandMark collapsed={collapsed} />
      </div>

      <nav
        aria-label="Store manager navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        {STORE_MANAGER_NAV_GROUPS.map((group, groupIndex) => {
          const items = STORE_MANAGER_NAV_ITEMS.filter(
            (item) => item.group === group,
          );
          return (
            <div
              key={group}
              className={cn(groupIndex > 0 && "mt-5")}
            >
              {!collapsed ? (
                <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-console-muted uppercase">
                  {group}
                </p>
              ) : (
                <div className="mx-auto mb-3 h-px w-6 bg-console-line" />
              )}
              <ul className="flex flex-col gap-1">
                {items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  const sharedClass = cn(
                    "group flex items-center rounded-xl text-sm font-semibold transition-all duration-150",
                    collapsed ? "justify-center size-10" : "gap-3 px-3 py-2.5",
                  );

                  if (item.soon) {
                    return (
                      <li key={item.href}>
                        <span
                          aria-label={`${item.label} (coming soon)`}
                          title={`${item.label} — coming soon`}
                          className={cn(
                            sharedClass,
                            "cursor-not-allowed text-[#9aa69c]",
                          )}
                        >
                          <item.icon
                            aria-hidden="true"
                            className="size-4.5 shrink-0"
                          />
                          {!collapsed ? (
                            <>
                              <span className="min-w-0 flex-1 truncate">
                                {item.label}
                              </span>
                              <span className="rounded-full bg-console-soft px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-console-muted uppercase">
                                Soon
                              </span>
                            </>
                          ) : null}
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          sharedClass,
                          isActive
                            ? "bg-brand-green-soft text-brand-green-dark shadow-[inset_3px_0_0_0_#15803d]"
                            : "text-[#4c5d52] hover:bg-console-soft hover:text-brand-ink",
                        )}
                      >
                        <item.icon
                          aria-hidden="true"
                          className={cn(
                            "size-4.5 shrink-0 transition-colors",
                            isActive
                              ? "text-brand-green"
                              : "text-[#87948a] group-hover:text-brand-green",
                          )}
                        />
                        {!collapsed ? (
                          <span className="min-w-0 truncate">
                            {item.label}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-console-line p-3">
        {onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "mb-2 flex w-full items-center rounded-xl text-xs font-semibold text-console-muted transition hover:bg-console-soft hover:text-brand-ink",
              collapsed ? "justify-center py-2.5" : "gap-2.5 px-3 py-2",
            )}
          >
            {collapsed ? (
              <PanelLeftOpenIcon aria-hidden="true" className="size-4.5" />
            ) : (
              <>
                <PanelLeftCloseIcon aria-hidden="true" className="size-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        ) : null}

        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "Back to storefront" : undefined}
          className={cn(
            "flex items-center rounded-xl text-xs font-semibold text-console-muted transition hover:bg-console-soft hover:text-brand-ink",
            collapsed ? "justify-center py-2.5" : "justify-between gap-2 px-3 py-2",
          )}
        >
          {!collapsed ? <span>Back to storefront</span> : null}
          <ArrowUpRightIcon aria-hidden="true" className="size-3.5 shrink-0" />
        </Link>

        <div
          className={cn(
            "mt-2 flex items-center rounded-xl border border-console-line bg-console-canvas/70",
            collapsed ? "justify-center p-2" : "gap-2.5 p-2.5",
          )}
          title={collapsed ? userName : undefined}
        >
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-green text-[11px] font-bold text-white"
          >
            {initials}
          </span>
          {!collapsed ? (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-brand-ink">
                {userName}
              </span>
              <span className="block truncate text-[10px] text-console-muted">
                Store Manager
              </span>
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          aria-label="Log out"
          title="Log out"
          className={cn(
            "mt-2 flex w-full items-center rounded-xl text-sm font-semibold text-brand-orange-ink transition hover:bg-brand-orange-soft",
            collapsed ? "justify-center py-2.5" : "gap-3 px-3 py-2.5",
          )}
        >
          <LogOutIcon aria-hidden="true" className="size-4.5 shrink-0" />
          {!collapsed ? <span>Log out</span> : null}
        </button>
      </div>
    </div>
  );
}

export function StoreManagerShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
  const collapsed = React.useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    () => false,
  );

  const toggleCollapsed = React.useCallback(() => {
    const next = !readCollapsed();
    try {
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage failures in private browsing modes.
    }
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
  }, []);

  const userName = user?.name ?? "Store Manager";
  const userEmail = user?.email ?? "";
  const initials = getInitials(userName, userEmail || "SM");
  const activeNav = findStoreManagerNav(pathname);
  const pageTitle = activeNav?.label ?? "Store Manager";
  const pageSubtitle =
    activeNav?.subtitle ?? "Manage your store on Pick&Pack.";

  return (
    <div
      data-store-manager="true"
      className="flex min-h-svh flex-1 bg-console-canvas text-brand-ink"
    >
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-console-line bg-white transition-[width] duration-200 ease-out lg:flex",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          userName={userName}
          userEmail={userEmail}
          onLogout={logout}
          onToggleCollapse={toggleCollapsed}
        />
      </aside>

      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[min(88vw,19rem)] border-r border-console-line bg-white p-0 text-brand-ink"
        >
          <SheetTitle className="sr-only">Store manager navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Links to your store management sections.
          </SheetDescription>
          <SidebarContent
            collapsed={false}
            userName={userName}
            userEmail={userEmail}
            onLogout={logout}
            onNavigate={() => setIsMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-console-line bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open store manager menu"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-console-line bg-white text-brand-ink transition hover:bg-console-soft lg:hidden"
            >
              <MenuIcon aria-hidden="true" className="size-4.5" />
            </button>

            <div className="min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="hidden items-center gap-1.5 text-[11px] font-semibold text-console-muted sm:flex"
              >
                <Link
                  href="/store-manager/dashboard"
                  className="transition hover:text-brand-green"
                >
                  Store Manager
                </Link>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-3 text-[#b0bcb2]"
                />
                <span className="truncate text-brand-green-dark">
                  {pageTitle}
                </span>
              </nav>
              <h1 className="truncate text-base font-extrabold tracking-tight text-brand-ink sm:text-lg">
                {pageTitle}
              </h1>
              <p className="hidden truncate text-xs text-console-muted md:block">
                {pageSubtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Notifications"
                title="Notifications"
                className="relative flex size-9 items-center justify-center rounded-full border border-console-line bg-white text-[#5c6b61] transition hover:bg-console-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                <BellIcon aria-hidden="true" className="size-4.5" />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand-green ring-2 ring-white"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 rounded-2xl border border-console-line bg-white p-2 shadow-lg"
              >
                <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-bold tracking-[0.12em] text-console-muted uppercase">
                  Notifications
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 bg-console-line" />
                <p className="px-2 py-3 text-xs text-console-muted">
                  You&apos;re all caught up.
                </p>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Open account menu for ${userName}`}
                className="group inline-flex h-9 items-center gap-2 rounded-full border border-console-line bg-white pr-2 pl-1 text-sm font-semibold text-brand-ink transition hover:border-brand-green/30 hover:bg-brand-green-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-[10px] font-bold text-white"
                >
                  {initials}
                </span>
                <span className="hidden max-w-28 truncate text-xs md:block">
                  {userName}
                </span>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="size-3.5 text-console-muted transition-transform duration-150 group-aria-expanded:rotate-180"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-60 rounded-2xl border border-console-line bg-white p-2 shadow-lg"
              >
                <div className="flex items-center gap-2.5 px-2 py-2">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-brand-ink">
                      {userName}
                    </p>
                    {userEmail ? (
                      <p className="truncate text-[11px] text-console-muted">
                        {userEmail}
                      </p>
                    ) : null}
                  </div>
                </div>
                <DropdownMenuSeparator className="my-1 bg-console-line" />
                {STORE_MANAGER_NAV_ITEMS.filter((item) => !item.soon).map(
                  (item) => (
                    <DropdownMenuItem
                      key={item.href}
                      render={<Link href={item.href} />}
                      className="min-h-9 cursor-pointer gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-[#4c5d52] focus:bg-brand-green-soft focus:text-brand-green-dark"
                    >
                      <item.icon aria-hidden="true" className="size-4" />
                      {item.label}
                    </DropdownMenuItem>
                  ),
                )}
                <DropdownMenuSeparator className="my-1 bg-console-line" />
                <DropdownMenuItem
                  render={<Link href="/" />}
                  className="min-h-9 cursor-pointer gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-[#4c5d52] focus:bg-console-soft focus:text-brand-ink"
                >
                  <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                  Back to storefront
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => void logout()}
                  className="min-h-9 cursor-pointer gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-brand-orange-ink focus:bg-brand-orange-soft focus:text-brand-orange-ink"
                >
                  <LogOutIcon aria-hidden="true" className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
