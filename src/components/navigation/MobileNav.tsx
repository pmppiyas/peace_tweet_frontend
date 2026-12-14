'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Home,
  Plus,
  Bookmark,
  Bell,
  MessageCircle,
  Check,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/providers/LanguageProvider';
import { useUnreadNotificationsCount } from '@/features/notifications/hooks/useNotifications';
import { useTotalUnreadCount } from '@/features/chat';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils/cn';
import { ROUTES } from '@/constants/routes';

export function MobileNav() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, user } = useAuth();
  const { t, locale } = useLanguage();

  const isMessages =
    pathname === '/messages' || pathname.startsWith('/messages/');
  const isInsideActiveChat =
    isMessages &&
    Boolean(
      searchParams?.get('conversationId') ||
        searchParams?.get('userId') ||
        searchParams?.get('user') ||
        searchParams?.get('username')
    );

  const {
    openComposer,
    isUploadingPost,
    isPostUploadSuccess,
    isMenuDrawerOpen,
    isSearchModalOpen,
  } = useUiStore();
  const { data: unreadNotificationsCount = 0 } =
    useUnreadNotificationsCount(isAuthenticated);
  const unreadMessagesCount = useTotalUnreadCount();

  const handleComposerClick = () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    openComposer({ mode: 'TEXT' });
  };

  const navItems = [
    {
      id: 'nav-home',
      label: locale === 'bn' ? 'হোম' : t('nav.home') || 'Home',
      href: ROUTES.HOME,
      icon: Home,
    },
    {
      id: 'nav-bookmarks',
      label: locale === 'bn' ? 'সংরক্ষিত' : t('nav.bookmarks') || 'Saved',
      href: isAuthenticated ? ROUTES.SAVED : ROUTES.LOGIN,
      icon: Bookmark,
    },
    {
      id: 'nav-composer',
      label: locale === 'bn' ? 'পোস্ট' : 'Post',
      icon: Plus,
      isComposer: true,
    },
    {
      id: 'nav-messages',
      label: locale === 'bn' ? 'মেসেজ' : t('nav.messages') || 'Messages',
      href: isAuthenticated ? ROUTES.MESSAGES : ROUTES.LOGIN,
      icon: MessageCircle,
      badge: unreadMessagesCount,
    },
    {
      id: 'nav-notifications',
      label: locale === 'bn' ? 'বিজ্ঞপ্তি' : t('nav.notifications') || 'Alerts',
      href: isAuthenticated ? ROUTES.NOTIFICATIONS : ROUTES.LOGIN,
      icon: Bell,
      badge: unreadNotificationsCount,
    },
  ];

  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <div
      className={cn(
        'md:hidden fixed bottom-0 left-0 z-50 w-full border-t border-[#e4e6eb] bg-white dark:border-[#393a3b] dark:bg-[#242526] pb-safe',
        (isInsideActiveChat ||
          isAuthPage ||
          isMenuDrawerOpen ||
          isSearchModalOpen) &&
          'hidden'
      )}
    >
      <nav className="grid grid-cols-5 h-14 items-center">
        {navItems.map((item) => {
          if (item.isComposer) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={handleComposerClick}
                disabled={isUploadingPost}
                className={cn(
                  'relative flex flex-col items-center justify-center -top-3.5 z-20 h-full w-full px-0.5 text-center transition-transform active:scale-95 select-none cursor-pointer group',
                  isUploadingPost && 'cursor-wait'
                )}
                title={item.label}
                aria-label={item.label}
              >
                <div className="relative flex items-center justify-center">
                  {/* Outer animated rotating progress ring during upload */}
                  {isUploadingPost && (
                    <span className="absolute -inset-1 rounded-full border-2 border-primary-500/40 border-t-primary-500 animate-spin" />
                  )}
                  <div
                    className={cn(
                      'relative flex h-[52px] w-[52px] items-center justify-center rounded-full text-white shadow-lg border-2 border-white dark:border-[#242526] transition-all group-hover:scale-105',
                      isPostUploadSuccess
                        ? 'bg-emerald-600 shadow-emerald-500/30 ring-emerald-200 dark:ring-emerald-900/50'
                        : 'bg-[#0866FF] hover:bg-[#0756db] shadow-[#0866FF]/30'
                    )}
                  >
                    {isUploadingPost ? (
                      <div className="relative flex items-center justify-center">
                        <svg className="h-6 w-6 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="3.5"
                          />
                          <path
                            className="opacity-100"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                          />
                        </svg>
                      </div>
                    ) : isPostUploadSuccess ? (
                      <Check className="h-7 w-7 stroke-[3] text-white animate-in zoom-in duration-200" />
                    ) : (
                      <Plus className="h-8 w-8 stroke-[3]" />
                    )}
                  </div>
                </div>
              </button>
            );
          }

          const Icon = item.icon;
          const href = item.href || '/';
          const isActive =
            item.id === 'nav-bookmarks'
              ? pathname.startsWith(ROUTES.SAVED)
              : item.id === 'nav-messages'
                ? pathname.startsWith(ROUTES.MESSAGES)
                : item.id === 'nav-notifications'
                  ? pathname.startsWith(ROUTES.NOTIFICATIONS)
                  : href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(href) &&
                      href !== ROUTES.LOGIN;

          return (
            <Link
              key={item.id}
              href={href}
              className={cn(
                'flex items-center justify-center h-full w-full px-0.5 text-center transition-colors select-none overflow-hidden',
                isActive
                  ? 'text-[#0866FF] dark:text-[#36a4fa]'
                  : 'text-[#1e2329] hover:text-[#0866FF] dark:text-[#e4e6eb] dark:hover:text-[#36a4fa]'
              )}
              title={item.label}
              aria-label={item.label}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className="h-[27px] w-[27px] shrink-0"
                  strokeWidth={isActive ? 2.75 : 2.45}
                />

                {typeof item.badge === 'number' && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 border-2 border-white dark:border-[#242526] text-[9.5px] font-black text-white shadow-xs leading-none">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
