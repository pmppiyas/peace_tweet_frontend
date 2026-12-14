/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/providers/LanguageProvider';
import { buttonVariants } from '@/components/ui/Button';
import {
  BookOpen,
  Image as ImageIcon,
  Loader2,
  Smile,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { ROUTES } from '@/constants/routes';
import { useUiStore } from '@/stores/uiStore';
import { soundEffects } from '@/lib/sound/soundEffects';

export interface PostComposerProps {
  className?: string;
}

export function PostComposer({ className }: PostComposerProps = {}) {
  const { user, isAuthenticated } = useAuth();
  const { locale } = useLanguage();
  const {
    isUploadingPost,
    uploadingMessage,
    isPostUploadSuccess,
    postSuccessMessage,
    openComposer,
  } = useUiStore();

  const isSuccessActive = isPostUploadSuccess;
  const successText =
    postSuccessMessage ||
    (locale === 'bn' ? 'সফলভাবে প্রকাশিত হয়েছে!' : 'Posted successfully!');
  const activeLoadingText =
    uploadingMessage ||
    (locale === 'bn' ? 'পোস্ট তৈরি হচ্ছে...' : 'Posting your reflection...');

  if (!isAuthenticated) {
    return (
      <div className="w-full bg-white px-2 py-3 sm:px-3 dark:bg-[#242526] flex items-center justify-between gap-3 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="relative h-9 w-9 shrink-0">
            <Image
              src="/p-logo.svg"
              alt="PeaceTweet"
              width={36}
              height={36}
              className="rounded-xl shadow-xs"
            />
          </div>
          <p className="text-xs sm:text-sm text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn'
              ? 'ভাবনা, দু’আ বা রক্তদানের আবেদন শেয়ার করতে লগইন করুন।'
              : 'Sign in to share reflections, Duas, or blood donation requests.'}
          </p>
        </div>
        <Link
          href={ROUTES.LOGIN}
          className={buttonVariants({
            size: 'sm',
            className:
              'rounded-lg bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold shrink-0',
          })}
        >
          {locale === 'bn' ? 'লগইন' : 'Log In'}
        </Link>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'w-full bg-white pt-2.5 pb-1 px-3 sm:pt-3 sm:pb-1.5 sm:px-4 dark:bg-[#242526] transition-colors',
        className
      )}
    >
      <div className="w-full">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full">
          <Link
            href={user?.username ? ROUTES.USER_PROFILE(user.username) : ROUTES.PROFILE}
            title={user?.name || (locale === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile')}
            aria-label={user?.name || (locale === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile')}
            className="relative flex items-center justify-center shrink-0 rounded-full cursor-pointer transition-transform active:scale-95"
          >
            {isUploadingPost && (
              <>
                <div className="absolute -inset-1.5 rounded-full border-[2.5px] border-transparent border-t-primary-500 border-r-primary-500 animate-spin" />
                <div className="absolute -inset-2.5 rounded-full border border-primary-400/40 animate-pulse" />
              </>
            )}
            <div
              className={cn(
                'relative flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full font-bold text-sm sm:text-base select-none overflow-hidden shadow-xs ring-2 ring-primary-500/20 dark:ring-primary-400/20 transition-all hover:ring-primary-500/40',
                !user?.avatarUrl
                  ? 'bg-primary-500 text-white'
                  : 'bg-[#f0f2f5] dark:bg-[#3a3b3c]',
                isUploadingPost &&
                  'ring-2 ring-primary-500 ring-offset-2 ring-offset-white dark:ring-offset-[#242526]',
                isSuccessActive &&
                  'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-[#242526]'
              )}
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User'}
                  className="h-full w-full object-cover rounded-full"
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <span>
                  {user?.name ? user.name.charAt(0).toUpperCase() : '🕊️'}
                </span>
              )}
            </div>
          </Link>

          {isSuccessActive ? (
            <div className="h-9 sm:h-10 flex-1 min-w-0 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 px-4 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between animate-in fade-in zoom-in-95 duration-200 select-none overflow-hidden">
              <div className="flex items-center gap-2 min-w-0 truncate">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shrink-0 shadow-xs">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span className="truncate">{successText}</span>
              </div>
              <span className="text-[11px] font-normal text-emerald-600 dark:text-emerald-400 hidden sm:inline shrink-0">
                {locale === 'bn' ? 'ফিডে প্রকাশিত' : 'Visible in feed'}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEffects.playTab();
                openComposer({ mode: 'TEXT' });
              }}
              className="h-9 sm:h-10 flex-1 min-w-0 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-[#3a3b3c] dark:hover:bg-[#4e4f50] px-3.5 sm:px-4 text-left text-xs sm:text-[14px] text-[#65676b] hover:text-[#050505] dark:text-[#b0b3b8] dark:hover:text-[#e4e6eb] transition-all flex items-center justify-between gap-2 overflow-hidden cursor-pointer shadow-2xs"
            >
              <span className="truncate min-w-0 font-bold text-[#4b4f56] dark:text-[#d0d2d6]">
                {isUploadingPost
                  ? activeLoadingText
                  : user?.name
                    ? locale === 'bn'
                      ? `${user.name.split(' ')[0]}, আপনার মনের কথা লিখুন...`
                      : `${user.name.split(' ')[0]}, what's on your mind?`
                    : locale === 'bn'
                      ? 'আপনার মনের কথা লিখুন...'
                      : "What's on your mind?"}
              </span>
              {isUploadingPost && (
                <span className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 font-semibold shrink-0">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="hidden xs:inline">
                    {locale === 'bn' ? 'প্রকাশ হচ্ছে...' : 'Processing...'}
                  </span>
                </span>
              )}
            </button>
          )}
        </div>

        {/* Facebook-style Compact Bottom Action Buttons */}
        <div className="grid grid-cols-3 gap-1 pt-1 mt-2 border-t border-[#e4e6eb] dark:border-[#393a3b]">
          {/* Photo / Media */}
          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'TEXT', action: 'photo' });
            }}
            className="flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 px-1 sm:px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] active:scale-[0.98] transition-colors cursor-pointer group"
          >
            <ImageIcon className="h-5 w-5 text-emerald-500 shrink-0 group-hover:scale-105 transition-transform" />
            <span className="text-xs sm:text-[13px] font-bold text-[#050505] dark:text-[#e4e6eb] truncate transition-colors">
              {locale === 'bn' ? 'ছবি / মিডিয়া' : 'Photo/video'}
            </span>
          </button>

          {/* Dua */}
          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'DUA' });
            }}
            className="flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 px-1 sm:px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] active:scale-[0.98] transition-colors cursor-pointer group"
          >
            <BookOpen className="h-5 w-5 text-indigo-500 shrink-0 group-hover:scale-105 transition-transform" />
            <span className="text-xs sm:text-[13px] font-bold text-[#050505] dark:text-[#e4e6eb] truncate transition-colors">
              {locale === 'bn' ? 'দোয়া' : 'Dua'}
            </span>
          </button>

          {/* Feeling */}
          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'TEXT', action: 'feeling' });
            }}
            className="flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 px-1 sm:px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] active:scale-[0.98] transition-colors cursor-pointer group"
          >
            <Smile className="h-5 w-5 text-amber-500 shrink-0 group-hover:scale-105 transition-transform" />
            <span className="text-xs sm:text-[13px] font-bold text-[#050505] dark:text-[#e4e6eb] truncate transition-colors">
              {locale === 'bn' ? 'অনুভূতি' : 'Feeling'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
