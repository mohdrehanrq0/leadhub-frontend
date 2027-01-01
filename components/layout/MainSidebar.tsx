'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  IconPuzzle,
  IconBrandLinkedin,
  IconBook2,
  IconArticle,
  IconBrandX,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  // IconCode, // API tab parked
  IconCoin,
  // IconHistory, // Runs tab parked
  IconFileText,
  IconListDetails,
  IconLogout,
  IconNote,
  IconInbox,
  IconSend,
  IconSettings,
  // IconTool, // Tools tab parked
  IconX,
} from '@tabler/icons-react';
import { CAMPAIGNS_UI, CONTENT_RESEARCH_UI, CONTENT_UI, LISTS_UI } from '@/lib/features';
import { SETTINGS_DEFAULT_HREF } from '@/lib/settings-nav';

type User = {
  firstName?: string;
  lastName?: string;
  email?: string;
};

type MainSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onLogout: () => void;
};

const SIDEBAR_COLLAPSED_KEY = 'sidebar-collapsed';
const HOVER_COLLAPSE_MS = 220;

type NavChild = {
  name: string;
  href: string;
  icon: typeof IconFileText;
};

type NavItem = {
  name: string;
  href: string;
  icon: typeof IconFileText;
  children?: NavChild[];
};

const WORKSPACE_NAV: NavItem[] = [
  // Recipes / Runs / API / Tools tabs parked — restore when those surfaces ship again.
  // { name: 'Recipes', href: '/research', icon: IconBook2 },
  // { name: 'Tools', href: '/tools', icon: IconTool },
  // { name: 'Runs', href: '/research/history', icon: IconHistory },
  ...(LISTS_UI ? [{ name: 'Prospect Lists', href: '/dashboard/prospect-lists', icon: IconListDetails }] : []),
  ...(CAMPAIGNS_UI ? [{ name: 'Campaigns', href: '/dashboard/campaigns', icon: IconSend }, { name: 'Inbox', href: '/dashboard/inbox', icon: IconInbox }] : []),
  ...(CONTENT_UI ? [{ name: 'Engagement Inbox', href: '/dashboard/engagement', icon: IconInbox }] : []),
  ...(CONTENT_RESEARCH_UI
    ? [{ name: 'Research Studio', href: '/dashboard/content/research', icon: IconBook2 }]
    : []),
  ...(CONTENT_UI
    ? [
        {
          name: 'LinkedIn',
          href: '/dashboard/content',
          icon: IconBrandLinkedin,
          children: [
            { name: 'LinkedIn posts', href: '/dashboard/content', icon: IconNote },
            { name: 'LinkedIn articles', href: '/dashboard/content/articles', icon: IconArticle },
          ],
        },
        {
          name: 'X',
          href: '/dashboard/x-content',
          icon: IconBrandX,
          children: [
            { name: 'X Posts & Threads', href: '/dashboard/x-content', icon: IconNote },
            { name: 'X Articles', href: '/dashboard/x-content/articles', icon: IconArticle },
          ],
        },
      ]
    : []),
  { name: 'Extension', href: '/dashboard/settings/extension', icon: IconPuzzle },
  { name: 'Billing', href: '/dashboard/billing', icon: IconCoin },
];

export function MainSidebar({ isOpen, onClose, user, onLogout }: MainSidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHoverExpanded, setIsHoverExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => ({
    '/dashboard/content':
      pathname.startsWith('/dashboard/content') &&
      !pathname.startsWith('/dashboard/content/research') &&
      !pathname.startsWith('/dashboard/content/projects'),
    '/dashboard/x-content': pathname.startsWith('/dashboard/x-content'),
  }));
  const hoverCollapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydratedCollapse = useRef(false);

  useEffect(() => {
    if (
      pathname.startsWith('/dashboard/content') &&
      !pathname.startsWith('/dashboard/content/research') &&
      !pathname.startsWith('/dashboard/content/projects')
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExpandedGroups((prev) => ({ ...prev, '/dashboard/content': true }));
    }
    if (pathname.startsWith('/dashboard/x-content')) {
      setExpandedGroups((prev) => ({ ...prev, '/dashboard/x-content': true }));
    }
  }, [pathname]);

  useEffect(() => {
    if (hydratedCollapse.current) return;
    hydratedCollapse.current = true;
    const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (saved !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsCollapsed(saved === 'true');
    }
  }, []);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
    if (!next) setIsHoverExpanded(false);
  };

  const clearHoverCollapseTimer = () => {
    if (hoverCollapseTimer.current) {
      clearTimeout(hoverCollapseTimer.current);
      hoverCollapseTimer.current = null;
    }
  };

  useEffect(() => () => clearHoverCollapseTimer(), []);

  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const sync = () => setMobile(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const showExpandedChrome = mobile || !isCollapsed || isHoverExpanded;
  const navItems = WORKSPACE_NAV;
  const isActive = (href: string) => {
    if (href === '/research') {
      return (
        pathname === '/research' ||
        (pathname.startsWith('/research/') &&
          !pathname.startsWith('/research/history') &&
          !pathname.startsWith('/research/jobs'))
      );
    }
    if (href === '/research/history') {
      return (
        pathname === '/research/history' ||
        pathname.startsWith('/research/history/') ||
        pathname.startsWith('/research/jobs')
      );
    }
    if (href === '/dashboard/content') {
      return (
        pathname === '/dashboard/content' ||
        (pathname.startsWith('/dashboard/content/') &&
          !pathname.startsWith('/dashboard/content/articles') &&
          !pathname.startsWith('/dashboard/content/research') &&
          !pathname.startsWith('/dashboard/content/projects'))
      );
    }
    if (href === '/dashboard/content/articles') {
      return (
        pathname === '/dashboard/content/articles' || pathname.startsWith('/dashboard/content/articles/')
      );
    }
    if (href === '/dashboard/content/research') {
      return (
        pathname === '/dashboard/content/research' ||
        pathname.startsWith('/dashboard/content/research/') ||
        pathname === '/dashboard/content/projects' ||
        pathname.startsWith('/dashboard/content/projects/')
      );
    }
    if (href === '/dashboard/x-content') {
      return (
        pathname === '/dashboard/x-content' ||
        (pathname.startsWith('/dashboard/x-content/') &&
          !pathname.startsWith('/dashboard/x-content/articles'))
      );
    }
    if (href === '/dashboard/x-content/articles') {
      return (
        pathname === '/dashboard/x-content/articles' || pathname.startsWith('/dashboard/x-content/articles/')
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNav = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      if (item.children?.length) {
        const groupActive =
          item.href === '/dashboard/content'
            ? pathname.startsWith('/dashboard/content') &&
              !pathname.startsWith('/dashboard/content/research') &&
              !pathname.startsWith('/dashboard/content/projects')
            : pathname.startsWith(item.href);
        const isGroupExpanded = Boolean(expandedGroups[item.href]);
        return (
          <div key={item.name} className="space-y-1">
            <button
              type="button"
              data-tour={item.href}
              aria-expanded={isGroupExpanded}
              title={!showExpandedChrome ? item.name : undefined}
              onClick={() => {
                if (!showExpandedChrome) {
                  setIsCollapsed(false);
                  localStorage.setItem(SIDEBAR_COLLAPSED_KEY, 'false');
                  setExpandedGroups((prev) => ({ ...prev, [item.href]: true }));
                  return;
                }
                setExpandedGroups((prev) => ({ ...prev, [item.href]: !prev[item.href] }));
              }}
              className={cn(
                'group relative flex w-full items-center py-2.5 text-sm font-medium transition-all duration-200',
                showExpandedChrome ? 'rounded-lg px-3' : 'justify-center rounded-lg px-0',
                groupActive && !showExpandedChrome
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md'
                  : groupActive
                    ? 'bg-sidebar-hover/80 text-sidebar-text'
                    : 'text-sidebar-text hover:bg-sidebar-hover',
              )}
            >
              <span className={cn('flex-shrink-0', showExpandedChrome && 'mr-3')}>
                <Icon className="h-5 w-5" />
              </span>
              {showExpandedChrome ? (
                <>
                  <span className="flex-1 overflow-hidden text-left whitespace-nowrap">{item.name}</span>
                  <IconChevronDown
                    className={cn(
                      'h-4 w-4 text-sidebar-muted transition-transform duration-200',
                      isGroupExpanded ? 'rotate-0' : '-rotate-90',
                    )}
                  />
                </>
              ) : null}
            </button>
            {showExpandedChrome && isGroupExpanded ? (
              <div className="ml-4 space-y-1 border-l border-sidebar-border pl-2.5">
                {item.children.map((child) => {
                  const ChildIcon = child.icon;
                  const childActive = isActive(child.href);
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      aria-current={isActive(child.href) ? 'page' : undefined}
                      onClick={() => {
                        if (window.innerWidth < 768) onClose();
                      }}
                      className={cn(
                        'flex items-center rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200',
                        childActive
                          ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-sm'
                          : 'text-sidebar-text/80 hover:bg-sidebar-hover hover:text-sidebar-text',
                      )}
                    >
                      <ChildIcon className="mr-2.5 h-4 w-4 flex-shrink-0" />
                      <span className="overflow-hidden whitespace-nowrap">{child.name}</span>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      }

      const active = isActive(item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          data-tour={item.href}
          aria-current={active ? 'page' : undefined}
          title={!showExpandedChrome ? item.name : undefined}
          onClick={() => {
            if (window.innerWidth < 768) onClose();
          }}
          className={cn(
            'group relative flex items-center py-2.5 text-sm font-medium transition-all duration-200',
            showExpandedChrome ? 'rounded-lg px-3' : 'justify-center rounded-lg px-0',
            active
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md'
              : 'text-sidebar-text hover:bg-sidebar-hover',
          )}
        >
          <span className={cn('flex-shrink-0', showExpandedChrome && 'mr-3')}>
            <Icon className="h-5 w-5" />
          </span>
          {showExpandedChrome ? (
            <span className="flex-1 overflow-hidden whitespace-nowrap">{item.name}</span>
          ) : null}
        </Link>
      );
    });

  return (
    <>
      {isOpen ? (
        <motion.div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" onClick={onClose} />
      ) : null}

      <div
        className={cn(
          'relative h-dvh w-0 shrink-0 overflow-visible transition-[width] duration-300 ease-in-out motion-reduce:transition-none',
          isCollapsed ? 'md:w-[72px]' : 'md:w-64',
        )}
      >
        <motion.div
          inert={mobile && !isOpen}
          onPointerEnter={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 768) return;
            clearHoverCollapseTimer();
            if (isCollapsed) setIsHoverExpanded(true);
          }}
          onPointerLeave={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 768) return;
            if (!isCollapsed) return;
            clearHoverCollapseTimer();
            hoverCollapseTimer.current = setTimeout(() => {
              setIsHoverExpanded(false);
              hoverCollapseTimer.current = null;
            }, HOVER_COLLAPSE_MS);
          }}
          className={cn(
            'fixed top-0 left-0 z-[45] h-dvh w-64 overflow-x-hidden bg-gradient-to-b from-[#132445] via-[#101c36] to-[#0b1427] shadow-lg transition-[width,transform] duration-300 ease-in-out md:absolute md:top-0 md:left-0 md:z-[45] motion-reduce:transition-none',
            isCollapsed && !isHoverExpanded ? 'md:w-[72px]' : 'md:w-64',
            isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          )}
        >
          <div className="flex h-full flex-col">
            <div className={cn('border-b border-sidebar-border py-5', showExpandedChrome ? 'px-4' : 'px-3')}>
              <div className="flex items-center justify-between">
                <Link
                  href="/dashboard"
                  onClick={() => {
                    if (mobile) onClose();
                  }}
                  className={cn(
                    'flex items-center',
                    showExpandedChrome ? 'space-x-3' : 'w-full justify-center',
                  )}
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center">
                    <Image src="/brand/growseeker-logo.svg" width={36} height={36} alt="" />
                  </div>
                  {showExpandedChrome ? (
                    <div className="overflow-hidden">
                      <span className="text-lg font-semibold tracking-tight text-white">GrowSeeker</span>
                      <p className="text-xs whitespace-nowrap text-sidebar-muted">Workspace</p>
                    </div>
                  ) : null}
                </Link>

                {showExpandedChrome ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleCollapse();
                    }}
                    aria-label="Collapse sidebar"
                    className="ml-2 hidden h-8 w-8 items-center justify-center rounded-md text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-text md:flex"
                  >
                    <IconChevronLeft className="h-5 w-5" />
                  </button>
                ) : null}
              </div>

              {!showExpandedChrome ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleCollapse();
                  }}
                  aria-label="Expand sidebar"
                  className="mt-3 hidden w-full items-center justify-center rounded-md py-2 text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-text md:flex"
                >
                  <IconChevronRight className="h-5 w-5" />
                </button>
              ) : null}

              <button
                type="button"
                aria-label="Close menu"
                onClick={onClose}
                className="absolute top-4 right-4 rounded-lg p-2 text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-text md:hidden"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>

            <nav
              className={cn(
                'sidebar-scrollbar no-scrollbar flex-1 overflow-y-auto py-4',
                showExpandedChrome ? 'px-3' : 'px-2',
              )}
            >
              {(
                [
                  [
                    'Outreach',
                    navItems.filter((item) =>
                      ['/dashboard/prospect-lists', '/dashboard/campaigns', '/dashboard/inbox'].includes(item.href),
                    ),
                  ],
                  [
                    'Publishing',
                    navItems.filter(
                      (item) =>
                        item.href === '/dashboard/engagement' || item.href.startsWith('/dashboard/content') ||
                        item.href.startsWith('/dashboard/x-content'),
                    ),
                  ],
                  [
                    'Account',
                    navItems.filter(
                      (item) =>
                        item.href.startsWith('/dashboard/settings') || item.href === '/dashboard/billing',
                    ),
                  ],
                ] as [string, NavItem[]][]
              ).map(
                ([label, items]) =>
                  items.length > 0 && (
                    <div key={label} className="mb-5 space-y-1">
                      {showExpandedChrome && (
                        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[.15em] text-slate-400">
                          {label}
                        </p>
                      )}
                      {renderNav(items)}
                    </div>
                  ),
              )}
              <button type="button" title="Help · Replay tour" aria-label="Help · Replay tour"
                onClick={() => {
                  if (window.innerWidth < 768) onClose();
                  window.dispatchEvent(new Event('gs-replay-tour'));
                }}
                className="flex w-full items-center justify-center gap-3 rounded-lg py-2 text-sm font-medium text-sidebar-text hover:bg-sidebar-hover">
                <span aria-hidden className="grid size-5 place-items-center rounded-full border border-current text-xs">?</span>
                {showExpandedChrome && <span className="w-full max-w-[80%] text-left">Help · Replay tour</span>}
              </button>
            </nav>

            {/* Credits meter hidden while Pro billing is primary. Re-enable when credit packs return. */}

            <div className="shrink-0 border-t border-sidebar-border bg-sidebar-bg/90 p-3">
              <div
                className={cn(
                  'flex w-full items-center rounded-xl border border-transparent px-3 py-2.5',
                  showExpandedChrome ? '' : 'flex-col gap-2 px-0',
                )}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-main/25 ring-2 ring-brand-main/30">
                  <span className="text-sm font-semibold text-blue-200">
                    {user.firstName?.slice(0, 1) ?? '?'}
                  </span>
                </div>
                {showExpandedChrome ? (
                  <div className="ml-3 min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-sidebar-text">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="truncate text-[10px] text-sidebar-muted">{user.email}</p>
                  </div>
                ) : null}
                <Link
                  href={SETTINGS_DEFAULT_HREF}
                  onClick={() => {
                    if (mobile) onClose();
                  }}
                  className="ml-1 rounded-lg p-1.5 text-sidebar-muted transition-all hover:bg-sidebar-hover hover:text-sidebar-text"
                  title="Settings"
                >
                  <IconSettings size={16} />
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="ml-1 rounded-lg p-1.5 text-sidebar-muted transition-all hover:bg-sidebar-hover hover:text-red-400"
                  title="Log out"
                >
                  <IconLogout size={16} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
