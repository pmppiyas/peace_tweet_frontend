'use client';

import React from 'react';
import {
  X,
  Send,
  PenTool,
  BookOpen,
  Droplet,
  Sparkles,
  Check,
  Loader2,
  Pencil,
} from 'lucide-react';
import { ComposerMode } from '@/stores/uiStore';
import { cn } from '@/lib/utils/cn';
import { soundEffects } from '@/lib/sound/soundEffects';

export interface ComposerHeaderProps {
  isEditing?: boolean;
  postType: ComposerMode;
  onChangePostType: (type: ComposerMode) => void;
  isPostValid: boolean;
  isSubmitting: boolean;
  isUploadingMedia: boolean;
  onClose: () => void;
  onSubmit: () => void;
  locale?: string;
}

export function ComposerHeader({
  isEditing = false,
  postType,
  onChangePostType,
  isPostValid,
  isSubmitting,
  isUploadingMedia,
  onClose,
  onSubmit,
  locale = 'bn',
}: ComposerHeaderProps) {
  return (
    <div className="bg-white dark:bg-[#18191a] shrink-0 select-none">
      {/* 1. TOP HEADER BAR */}
      <div className="flex items-center justify-between px-3.5 h-14 border-b border-[#d9dde4] dark:border-[#2d2e2f] bg-white dark:bg-[#18191a]">
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6e9ef] dark:bg-[#2d2e2f] text-[#1e2329] dark:text-[#e4e6eb] hover:bg-[#dce0e8] dark:hover:bg-[#3a3b3c] transition-transform active:scale-95 cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5 stroke-[2.2]" />
        </button>

        <div className="flex items-center gap-1.5">
          {isEditing ? (
            <Pencil
              className={cn(
                'h-4 w-4',
                postType === 'BLOOD_REQUEST'
                  ? 'text-rose-600'
                  : postType === 'DUA'
                    ? 'text-emerald-600'
                    : 'text-[#0866FF]'
              )}
            />
          ) : (
            <Sparkles className="h-4 w-4 text-[#0866FF]" />
          )}
          <span className="font-bold text-[15.5px] text-[#1e2329] dark:text-[#e4e6eb]">
            {isEditing
              ? postType === 'BLOOD_REQUEST'
                ? locale === 'bn'
                  ? 'রক্তের অনুরোধ সম্পাদনা'
                  : 'Edit Blood Request'
                : postType === 'DUA'
                  ? locale === 'bn'
                    ? 'পবিত্র দু’আ সম্পাদনা'
                    : 'Edit Dua Post'
                  : locale === 'bn'
                    ? 'পোস্ট সম্পাদনা'
                    : 'Edit Post'
              : locale === 'bn'
                ? 'নতুন পোস্ট'
                : 'Create Post'}
          </span>
        </div>

        <button
          type="button"
          disabled={!isPostValid || isSubmitting || isUploadingMedia}
          onClick={onSubmit}
          className={cn(
            'flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-all active:scale-95',
            isPostValid && !isSubmitting && !isUploadingMedia
              ? postType === 'BLOOD_REQUEST'
                ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs'
                : postType === 'DUA'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs'
                  : 'bg-[#0866FF] hover:bg-[#0756d8] text-white cursor-pointer shadow-xs'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 opacity-60 cursor-not-allowed'
          )}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin text-white" />
          ) : (
            <>
              {isEditing ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>
                {isEditing
                  ? locale === 'bn'
                    ? 'আপডেট'
                    : 'Update'
                  : locale === 'bn'
                    ? 'পোস্ট'
                    : 'Post'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* 2. POST TYPE SEGMENTED ROW (Only when creating new post) */}
      {!isEditing && (
        <div className="px-3.5 py-1.5 border-b border-[#d9dde4]/60 dark:border-[#2d2e2f] bg-[#eef0f5] dark:bg-[#1f2022]">
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#e6e9ef] dark:bg-[#2a2b2d]">
            <button
              type="button"
              onClick={() => {
                if (postType !== 'TEXT') soundEffects.playTab();
                onChangePostType('TEXT');
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer',
                postType === 'TEXT'
                  ? 'bg-white dark:bg-[#18191a] text-[#0866FF] dark:text-[#36a4fa] shadow-xs'
                  : 'text-[#65676b] dark:text-[#b0b3b8] hover:text-[#050505] dark:hover:text-[#e4e6eb]'
              )}
            >
              <PenTool className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {locale === 'bn' ? 'ভাবনা / সাধারণ' : 'Reflection'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (postType !== 'DUA') soundEffects.playTab();
                onChangePostType('DUA');
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer',
                postType === 'DUA'
                  ? 'bg-white dark:bg-[#18191a] text-emerald-600 dark:text-emerald-300 shadow-xs'
                  : 'text-[#65676b] dark:text-[#b0b3b8] hover:text-[#050505] dark:hover:text-[#e4e6eb]'
              )}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {locale === 'bn' ? 'পবিত্র দু’আ' : 'Dua'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (postType !== 'BLOOD_REQUEST') soundEffects.playTab();
                onChangePostType('BLOOD_REQUEST');
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[13px] font-bold transition-all cursor-pointer',
                postType === 'BLOOD_REQUEST'
                  ? 'bg-white dark:bg-[#18191a] text-rose-600 dark:text-rose-300 shadow-xs'
                  : 'text-[#65676b] dark:text-[#b0b3b8] hover:text-[#050505] dark:hover:text-[#e4e6eb]'
              )}
            >
              <Droplet className="h-3.5 w-3.5 shrink-0 fill-current" />
              <span className="truncate">
                {locale === 'bn' ? 'রক্তদান' : 'Blood'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
