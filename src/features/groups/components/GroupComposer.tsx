/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { GroupDetail } from '../types/groups.types';
import { Card } from '@/components/ui/Card';
import { BookOpen, Image as ImageIcon, Smile } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { ROUTES } from '@/constants/routes';
import { useLanguage } from '@/providers/LanguageProvider';
import { useUiStore } from '@/stores/uiStore';
import { soundEffects } from '@/lib/sound/soundEffects';

export interface GroupComposerProps {
  group: GroupDetail;
}

export function GroupComposer({ group }: GroupComposerProps) {
  const { user, isAuthenticated } = useAuth();
  const { locale } = useLanguage();
  const { openComposer } = useUiStore();

  if (!isAuthenticated) return null;

  const groupContext = {
    id: group.id,
    name: group.name,
    slug: group.slug,
  };

  return (
    <Card className="border border-[#e4e6eb] bg-white p-3 sm:p-4 shadow-2xs dark:border-[#393a3b] dark:bg-[#242526] rounded-2xl overflow-hidden w-full">
      <div className="w-full">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full">
          <Link
            href={user?.username ? ROUTES.USER_PROFILE(user.username) : ROUTES.PROFILE}
            title={user?.name || (locale === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile')}
            aria-label={user?.name || (locale === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile')}
            className={cn(
              'relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full font-bold text-xs sm:text-sm select-none overflow-hidden shadow-xs cursor-pointer transition-transform active:scale-95',
              !user?.avatarUrl
                ? 'bg-primary-500 text-white'
                : 'bg-[#f0f2f5] dark:bg-[#3a3b3c]'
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
          </Link>

          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'TEXT', group: groupContext });
            }}
            className="h-9 sm:h-10 flex-1 min-w-0 rounded-full bg-[#f0f2f5] px-3.5 sm:px-4 text-left text-xs sm:text-sm text-[#65676b] hover:bg-[#e4e6eb] transition-colors dark:bg-[#3a3b3c] dark:text-[#b0b3b8] dark:hover:bg-[#4e4f50] overflow-hidden cursor-pointer"
          >
            <span className="truncate min-w-0 block font-semibold">
              {locale === 'bn' ? (
                <>
                  <span className="sm:hidden">
                    {user?.name ? `${user.name.split(' ')[0]}, ` : ''}কিছু লিখুন...
                  </span>
                  <span className="hidden sm:inline">
                    {user?.name ? `${user.name.split(' ')[0]}, ` : ''}&quot;{group.name}&quot; গ্রুপে শেয়ার করুন...
                  </span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">
                    {user?.name ? `${user.name.split(' ')[0]}, ` : ''}Write something...
                  </span>
                  <span className="hidden sm:inline">
                    {user?.name ? `${user.name.split(' ')[0]}, ` : ''}Share in &quot;{group.name}&quot;...
                  </span>
                </>
              )}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 pt-1.5 mt-2 border-t border-[#e4e6eb] dark:border-[#393a3b]">
          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'TEXT', action: 'photo', group: groupContext });
            }}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
          >
            <ImageIcon className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
            <span className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate">
              {locale === 'bn' ? 'ছবি / মিডিয়া' : 'Photo'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'DUA', group: groupContext });
            }}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
          >
            <BookOpen className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
            <span className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate">
              {locale === 'bn' ? 'দোয়া' : 'Dua'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEffects.playTab();
              openComposer({ mode: 'TEXT', action: 'feeling', group: groupContext });
            }}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
          >
            <Smile className="h-4.5 w-4.5 text-amber-500 shrink-0" />
            <span className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate">
              {locale === 'bn' ? 'অনুভূতি' : 'Feeling'}
            </span>
          </button>
        </div>
      </div>
    </Card>
  );
}
