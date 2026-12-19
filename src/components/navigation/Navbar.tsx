'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Home,
  Bookmark,
  Search,
  Droplet,
  MessageCircle,
  Bell,
  User as UserIcon,
  SquarePlus,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/providers/LanguageProvider';
import {
  useNotifications,
  useUnreadNotificationsCount,
} from '@/features/notifications/hooks/useNotifications';
import { NotificationDropdown } from '@/features/notifications/components/NotificationDropdown';
import { MessengerDropdown, useTotalUnreadCount } from '@/features/chat';
import { useChatStore } from '@/stores/useChatStore';
import { useUiStore } from '@/stores/uiStore';
import { Container } from '@/components/layout/Container';
import { cn } from '@/lib/utils/cn';
import { ROUTES } from '@/constants/routes';
import { MenuDrawer } from './MenuDrawer';
import { SearchDrawer } from '@/features/search/components/SearchDrawer';

function FacebookMenuIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn('h-5 w-5 fill-current', className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="5" cy="5" r="2.45" />
      <circle cx="12" cy="5" r="2.45" />
      <circle cx="19" cy="5" r="2.45" />
      <circle cx="5" cy="12" r="2.45" />
      <circle cx="12" cy="12" r="2.45" />
      <circle cx="19" cy="12" r="2.45" />
      <circle cx="5" cy="19" r="2.45" />
      <circle cx="12" cy="19" r="2.45" />
      <circle cx="19" cy="19" r="2.45" />
    </svg>
  );
}

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const { t, locale } = useLanguage();
  const openComposer = useUiStore((state) => state.openComposer);
  const isDrawerOpen = useUiStore((state) => state.isMenuDrawerOpen);
  const setIsDrawerOpen = useUiStore((state) => state.setMenuDrawerOpen);
  const isSearchOpen = useUiStore((state) => state.isSearchModalOpen);
  const setIsSearchOpen = useUiStore((state) => state.setSearchModalOpen);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const isMessengerOpen = useChatStore(
    (state) => state.isMessengerDropdownOpen
  );
  const setIsMessengerOpen = useChatStore(
    (state) => state.setIsMessengerDropdownOpen
  );
  const searchParams = useSearchParams();
  const isMessagesActive =
    pathname === '/messages' || pathname.startsWith('/messages/');
  const currentActiveConversationId = useChatStore(
    (state) => state.currentActiveConversationId
  );
  const hasChatParam =
    isMessagesActive &&
    Boolean(
      searchParams?.get('conversationId') ||
        searchParams?.get('userId') ||
        searchParams?.get('user') ||
        searchParams?.get('username')
    );
  const isInsideActiveChat =
    isMessagesActive &&
    (Boolean(currentActiveConversationId) || hasChatParam);

  const chatSearchQuery = useChatStore((state) => state.chatSearchQuery);
  const setChatSearchQuery = useChatStore((state) => state.setChatSearchQuery);
  const notificationsTriggerRef = useRef<HTMLButtonElement>(null);
  const messengerTriggerRef = useRef<HTMLButtonElement>(null);

  const { data: unreadNotificationsCount = 0 } =
    useUnreadNotificationsCount(isAuthenticated);
  // Pre-warm notifications list so dropdown opens instantaneously on new socket events
  useNotifications(undefined, isAuthenticated);
  const unreadMessagesCount = useTotalUnreadCount();
  const isAuthPage =
    pathname === ROUTES.LOGIN ||
    pathname === '/login' ||
    pathname === ROUTES.REGISTER ||
    pathname === '/register';

  if (isAuthPage) {
    return null;
  }

  const RESERVED_FIRST_SEGMENTS = new Set([
    '',
    'categories',
    'duas',
    'posts',
    'friends',
    'groups',
    'search',
    'users',
    'profile',
    'saved',
    'settings',
    'messages',
    'message',
    'login',
    'register',
    'admin',
    'auth',
    'api',
    'terms',
    'blood',
    'zakat',
    'purpose',
    'feedback',
    'notifications',
    'privacy',
    'points',
    'redeem',
  ]);

  const firstPathSegment = pathname.slice(1).split('/')[0]?.toLowerCase() || '';
  const isProfilePage =
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    (!isAuthPage &&
      !isMessagesActive &&
      Boolean(firstPathSegment) &&
      !RESERVED_FIRST_SEGMENTS.has(firstPathSegment));

  const isLoginPage = false;

  const navCenterLinks = [
    { id: 'nav-home', label: t('nav.home'), href: ROUTES.HOME, icon: Home },
    {
      id: 'nav-bookmarks',
      label: t('nav.bookmarks'),
      href: isAuthenticated ? ROUTES.SAVED : ROUTES.LOGIN,
      icon: Bookmark,
    },
    {
      id: 'nav-blood',
      label: locale === 'bn' ? 'রক্তদান' : 'Blood Donation',
      href: ROUTES.BLOOD.HOME,
      icon: Droplet,
    },
  ];

  const rightActionButtons = isLoginPage ? (
    <div className="relative flex items-center gap-2.5 sm:gap-3 lg:gap-3.5 shrink-0">
      {/* 1. Search circular button */}
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#050505] dark:text-[#e4e6eb] transition-colors cursor-pointer"
        title={locale === 'bn' ? 'অনুসন্ধান' : 'Search'}
        aria-label="Search"
      >
        <Search className="h-[19px] w-[19px] stroke-[2.2]" strokeWidth={2.2} />
      </button>

      {/* 2. User / Login button */}
      {isAuthenticated ? (
        <Link
          href={ROUTES.PROFILE}
          className="relative hidden md:flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95"
          title={user?.name || 'Profile'}
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-white font-bold text-xs shadow-2xs overflow-hidden">
            {user?.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.name || 'User'}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <span>{user?.name?.charAt(0) || 'P'}</span>
            )}
          </div>
        </Link>
      ) : (
        <Link
          href={ROUTES.LOGIN}
          className={cn(
            'hidden md:flex h-10 w-10 items-center justify-center rounded-full transition-colors',
            pathname === ROUTES.LOGIN
              ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 font-semibold ring-2 ring-primary-500/20'
              : 'bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#050505] dark:text-[#e4e6eb]'
          )}
          title={t('nav.login')}
          aria-label="Login"
        >
          <UserIcon
            className="h-[19px] w-[19px] stroke-[2.2]"
            strokeWidth={2.2}
          />
        </Link>
      )}

      {/* 3. Facebook 9-dots Menu Drawer button */}
      <button
        type="button"
        onClick={() => setIsDrawerOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#050505] dark:text-[#e4e6eb] transition-colors cursor-pointer"
        title={locale === 'bn' ? 'মেনু' : 'Menu'}
        aria-label="Open menu drawer"
      >
        <FacebookMenuIcon className="h-5 w-5" />
      </button>
    </div>
  ) : (
    <div className="relative flex items-center gap-2 sm:gap-2.5 lg:gap-3 shrink-0">
      {/* 0. Mobile Create Post circular button (Matches Mobile App Header) */}
      {!isMessagesActive && (
        <button
          type="button"
          onClick={() => {
            if (!isAuthenticated) {
              router.push(ROUTES.LOGIN);
              return;
            }
            openComposer({ mode: 'TEXT' });
          }}
          className="flex md:hidden h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors cursor-pointer"
          title={locale === 'bn' ? 'পোস্ট তৈরি করুন' : 'Create post'}
          aria-label="Create post"
        >
          <SquarePlus className="h-[22px] w-[22px]" strokeWidth={2.5} />
        </button>
      )}

      {/* 1. Mobile Search circular button (Shown on mobile right side) */}
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className={cn(
          'h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors cursor-pointer',
          isMessagesActive ? 'hidden' : 'flex md:hidden'
        )}
        title={locale === 'bn' ? 'অনুসন্ধান' : 'Search'}
        aria-label="Search"
      >
        <Search className="h-[22px] w-[22px]" strokeWidth={2.5} />
      </button>

      {/* 2. Messenger / Messages (Desktop only) */}
      {isAuthenticated ? (
        <button
          ref={messengerTriggerRef}
          data-messenger-trigger="true"
          type="button"
          onClick={() => {
            if (isMessagesActive) {
              setIsMessengerOpen(false);
            } else {
              setIsMessengerOpen((prev) => !prev);
              setIsNotificationsOpen(false);
            }
          }}
          className={cn(
            'relative hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full transition-colors cursor-pointer',
            isMessagesActive || isMessengerOpen
              ? 'bg-primary-50 text-[#0866FF] dark:bg-primary-950/60 dark:text-[#36a4fa] font-semibold ring-2 ring-primary-500/20'
              : 'bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb]'
          )}
          title={t('nav.messages')}
          aria-label="Chats"
          aria-expanded={isMessengerOpen}
        >
          <MessageCircle
            className="h-[21px] w-[21px]"
            strokeWidth={2.5}
          />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-black text-white shadow-xs">
              {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
            </span>
          )}
        </button>
      ) : (
        <Link
          href={ROUTES.LOGIN}
          className="hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors"
          title={t('nav.messages') || 'Messages'}
        >
          <MessageCircle
            className="h-[21px] w-[21px]"
            strokeWidth={2.5}
          />
        </Link>
      )}

      {/* 3. Notifications Bell Button */}
      {isAuthenticated ? (
        <button
          ref={notificationsTriggerRef}
          type="button"
          onClick={() => {
            setIsNotificationsOpen((prev) => !prev);
            setIsMessengerOpen(false);
          }}
          className={cn(
            'relative hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full transition-colors cursor-pointer',
            isNotificationsOpen
              ? 'bg-primary-50 text-[#0866FF] dark:bg-primary-950/60 dark:text-[#36a4fa]'
              : 'bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb]'
          )}
          title="Notifications"
          aria-label="Notifications"
          aria-expanded={isNotificationsOpen}
        >
          <Bell className="h-[21px] w-[21px]" strokeWidth={2.5} />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-black text-white shadow-xs">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </button>
      ) : (
        <Link
          href={ROUTES.LOGIN}
          className="relative hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors"
          title="Notifications"
        >
          <Bell className="h-[21px] w-[21px]" strokeWidth={2.5} />
        </Link>
      )}

      {/* 4. User Avatar with ChevronDown / Login */}
      {isAuthenticated ? (
        <Link
          href={ROUTES.PROFILE}
          className="relative hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full transition-transform active:scale-95"
          title={user?.name || 'Profile'}
        >
          <div className="relative flex h-[42px] w-[42px] items-center justify-center rounded-full bg-primary-500 text-white font-bold text-xs shadow-2xs overflow-hidden">
            {user?.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.name || 'User'}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <span>{user?.name?.charAt(0) || 'P'}</span>
            )}
          </div>
        </Link>
      ) : (
        <Link
          href={ROUTES.LOGIN}
          className={cn(
            'hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full transition-colors',
            pathname === ROUTES.LOGIN
              ? 'bg-primary-50 text-[#0866FF] dark:bg-primary-950/60 dark:text-[#36a4fa] font-semibold ring-2 ring-primary-500/20'
              : 'bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb]'
          )}
          title={t('nav.login')}
        >
          <UserIcon
            className="h-[21px] w-[21px]"
            strokeWidth={2.5}
          />
        </Link>
      )}

      {/* 5. Menu Drawer Button */}
      <button
        type="button"
        onClick={() => setIsDrawerOpen(true)}
        className={cn(
          'h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors cursor-pointer',
          isMessagesActive ? 'hidden md:flex' : 'flex'
        )}
        title="Menu"
        aria-label="Open menu drawer"
      >
        <Menu className="h-[23px] w-[23px] md:hidden" strokeWidth={2.7} />
        <FacebookMenuIcon className="hidden md:block h-5 w-5" />
      </button>

      {/* Mobile-only Messages Search Container */}
      {isMessagesActive && (
        <div className="md:hidden relative flex items-center justify-end h-10 select-none">
          <div className="relative w-[180px] sm:w-[210px] flex items-center">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#65676b] dark:text-[#b0b3b8] pointer-events-none shrink-0" />
            <input
              type="text"
              value={chatSearchQuery}
              onChange={(e) => setChatSearchQuery(e.target.value)}
              placeholder={
                locale === 'bn' ? 'ফ্রেন্ড খুঁজুন...' : 'Search friends...'
              }
              className="w-full h-9 rounded-full bg-[#f0f2f5] dark:bg-[#3a3b3c] pl-9 pr-3 text-xs sm:text-sm font-semibold text-[#050505] dark:text-[#e4e6eb] placeholder-[#65676b] dark:placeholder-[#b0b3b8] border-0 outline-none focus:outline-none ring-1 ring-primary-500/20 focus:ring-2 focus:ring-primary-500/50 transition-all shadow-2xs"
            />
          </div>
        </div>
      )}

      {/* Messenger Popover Dropdown placed at right: 0 */}
      {isAuthenticated && (
        <MessengerDropdown
          isOpen={isMessengerOpen}
          onClose={() => setIsMessengerOpen(false)}
          triggerRef={messengerTriggerRef}
        />
      )}

      {/* Notifications Popover Dropdown placed at right: 0 */}
      {isAuthenticated && (
        <NotificationDropdown
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
          triggerRef={notificationsTriggerRef}
        />
      )}
    </div>
  );

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full h-14 box-border border-b border-[#e4e6eb] bg-white dark:border-[#393a3b] dark:bg-[#242526] shadow-2xs select-none px-3 sm:px-0',
        ((isInsideActiveChat && isMessagesActive) || isProfilePage) &&
          'hidden md:block'
      )}
    >
      <Container
        size="lg"
        className="h-full px-0 sm:px-0 md:px-0 lg:px-6"
      >
        {/* Header container matching layout of the page */}
        <div className="flex items-center justify-between h-full gap-4 lg:gap-6 w-full">
          {/* Left Column: Brand Logo + Search Button (Matches Sidebar: lg:w-60) */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 lg:w-60 z-10">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="h-10 flex items-center text-[28px] sm:text-[30px] font-black tracking-[-0.8px] text-[#0866FF] dark:text-[#36a4fa] select-none leading-none shrink-0">
                PeaceTweet
              </span>
            </Link>

            {/* Search circular button (Same style as messenger and notification) */}
            {!isLoginPage && (
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="hidden md:flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] text-[#1e2329] dark:text-[#e4e6eb] transition-colors cursor-pointer"
                title={locale === 'bn' ? 'অনুসন্ধান' : 'Search'}
                aria-label="Search"
              >
                <Search
                  className="h-[21px] w-[21px]"
                  strokeWidth={2.5}
                />
              </button>
            )}
          </div>

          {/* Center Column: Navigation Tabs (Matches Feed width with justify-between) */}
          {!isLoginPage && (
            <div className="hidden lg:flex flex-1 min-w-0 h-full justify-center">
              <nav className="flex items-center justify-between w-full max-w-[720px] h-full gap-1 sm:gap-2">
                {navCenterLinks.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.id === 'nav-bookmarks'
                      ? pathname.startsWith(ROUTES.SAVED)
                      : item.href === '/'
                        ? pathname === '/'
                        : pathname.startsWith(item.href) &&
                          item.href !== ROUTES.LOGIN;

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cn(
                        'relative flex h-full flex-1 items-center justify-center transition-colors px-2 sm:px-4 rounded-xl',
                        isActive
                          ? 'text-[#0866FF] dark:text-[#36a4fa]'
                          : 'text-[#1e2329] hover:bg-[#f0f2f5] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c]'
                      )}
                      title={item.label}
                    >
                      <div className="relative">
                        <Icon
                          strokeWidth={isActive ? 2.75 : 2.35}
                          className={cn(
                            'h-[25px] w-[25px]',
                            isActive
                              ? 'text-[#0866FF] dark:text-[#36a4fa]'
                              : ''
                          )}
                        />
                      </div>
                      {isActive && (
                        <span className="absolute -bottom-1 w-24 sm:w-28 md:w-36 max-w-[80%] h-[3.5px] bg-[#0866FF] dark:bg-[#36a4fa] rounded-t-md mx-auto inset-x-0" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Right Column: Circular Action Buttons (Matches RightSidebar: lg:w-auto xl:w-72) */}
          <div className="flex items-center justify-end shrink-0 lg:w-auto xl:w-72 z-10">
            {rightActionButtons}
          </div>
        </div>
      </Container>

      {/* Slide-over Menu Drawer */}
      <MenuDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Global Search Drawer */}
      <SearchDrawer
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </header>
  );
}
