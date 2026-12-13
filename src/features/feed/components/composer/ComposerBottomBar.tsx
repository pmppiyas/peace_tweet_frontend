/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { Image as ImageIcon, Smile, Loader2, Ban } from 'lucide-react';
import { ComposerMode } from '@/stores/uiStore';
import { FeelingItem } from '../../constants/feelings';
import {
  POST_BACKGROUNDS,
  PostBackgroundOption,
} from '../../constants/postBackgrounds';
import { cn } from '@/lib/utils/cn';

export interface ComposerBottomBarProps {
  postType: ComposerMode;
  mediaUrls: string[];
  selectedBackground: PostBackgroundOption | null;
  onSelectBackground: (bg: PostBackgroundOption | null) => void;
  showBackgroundPicker: boolean;
  onToggleBackgroundPicker: () => void;
  onOpenBackgroundSheet?: () => void;
  onPickImages: () => void;
  isUploadingMedia: boolean;
  selectedFeeling?: FeelingItem;
  onOpenFeelingPicker: () => void;
  contentLength: number;
  charLimit?: number;
  locale?: string;
  onFocusInput?: () => void;
}

export function ComposerBottomBar({
  postType,
  mediaUrls,
  selectedBackground,
  onSelectBackground,
  showBackgroundPicker,
  onToggleBackgroundPicker,
  onOpenBackgroundSheet,
  onPickImages,
  isUploadingMedia,
  selectedFeeling,
  onOpenFeelingPicker,
  contentLength,
  charLimit = 5000,
  locale = 'bn',
  onFocusInput,
}: ComposerBottomBarProps) {
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(contentLength / charLimit, 1);
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="bg-white dark:bg-[#18191a] shrink-0 select-none">
      {/* 1. FACEBOOK-STYLE INLINE BACKGROUND SELECTOR BAR */}
      {postType === 'TEXT' &&
        mediaUrls.length === 0 &&
        (showBackgroundPicker || selectedBackground) && (
          <div className="py-2.5 px-3 border-t border-[#f0f2f5] dark:border-[#2d2e2f] bg-white dark:bg-[#18191a]">
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scrollbar-none px-0.5 py-0.5">
              {POST_BACKGROUNDS.map((bg) => {
                const isSelected =
                  (!selectedBackground && bg.id === 'none') ||
                  selectedBackground?.id === bg.id;

                const bgStyle: React.CSSProperties =
                  bg.type === 'gradient' && bg.gradientColors
                    ? {
                        backgroundImage: `linear-gradient(135deg, ${bg.gradientColors[0]}, ${bg.gradientColors[1]})`,
                      }
                    : { backgroundColor: bg.thumbBg };

                return (
                  <button
                    key={bg.id}
                    type="button"
                    title={locale === 'bn' ? bg.nameBn : bg.nameEn}
                    onClick={() => {
                      if (bg.type === 'none') {
                        onSelectBackground(null);
                      } else {
                        onSelectBackground(bg);
                      }
                      setTimeout(() => {
                        onFocusInput?.();
                      }, 50);
                    }}
                    style={bgStyle}
                    className={cn(
                      'relative h-9 w-9 shrink-0 rounded-[10px] overflow-hidden flex items-center justify-center transition-transform cursor-pointer',
                      isSelected
                        ? 'ring-[2.5px] ring-[#0866FF] scale-105'
                        : bg.type === 'none'
                          ? 'border border-[#d0d5dd] dark:border-[#3e4146]'
                          : 'hover:scale-105'
                    )}
                  >
                    {bg.type === 'none' ? (
                      <Ban className="h-4 w-4 text-[#65676b] dark:text-[#8e8e93]" />
                    ) : bg.type === 'image' && bg.thumbImageUrl ? (
                      <img
                        src={bg.thumbImageUrl}
                        alt={bg.nameEn}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {/* 2. FIXED BOTTOM ACCESSORY TOOLBAR */}
      <div className="h-14 border-t border-[#e4e6eb] dark:border-[#2d2e2f] bg-white dark:bg-[#18191a] px-3.5 sm:px-4 flex items-center justify-between gap-2 pb-safe">
        {/* Left: Quick Action Buttons */}
        <div className="flex items-center gap-2 min-w-0">
          {/* Style / Background Button */}
          {postType === 'TEXT' && mediaUrls.length === 0 && (
            <button
              type="button"
              onClick={() => {
                if (onOpenBackgroundSheet) {
                  onOpenBackgroundSheet();
                } else {
                  onToggleBackgroundPicker();
                }
              }}
              aria-label="Post style"
              className={cn(
                'h-8 px-2.5 rounded-full border flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0',
                selectedBackground && selectedBackground.type !== 'none'
                  ? 'bg-purple-100 dark:bg-purple-950/80 border-purple-300 dark:border-purple-800'
                  : showBackgroundPicker
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800'
                    : 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-200/60 dark:border-purple-900/50 hover:bg-purple-100/80'
              )}
            >
              <span className="inline-flex h-[18px] w-5 rounded-full items-center justify-center bg-[#8b5cf6] text-[10.5px] font-black text-white leading-none">
                Aa
              </span>
            </button>
          )}

          {/* Photo Button */}
          {postType === 'TEXT' && (
            <button
              type="button"
              onClick={onPickImages}
              disabled={isUploadingMedia || mediaUrls.length >= 10}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0',
                mediaUrls.length > 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800'
                  : 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-900/50 hover:bg-emerald-100/70',
                (isUploadingMedia || mediaUrls.length >= 10) && 'opacity-60 cursor-not-allowed'
              )}
            >
              {isUploadingMedia ? (
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
              ) : (
                <ImageIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              )}
              <span className="text-emerald-700 dark:text-emerald-300">
                {isUploadingMedia
                  ? locale === 'bn'
                    ? 'আপলোড হচ্ছে...'
                    : 'Uploading...'
                  : locale === 'bn'
                    ? 'ছবি যুক্ত'
                    : 'Photo'}
              </span>
              {mediaUrls.length > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  {mediaUrls.length}
                </span>
              )}
            </button>
          )}

          {/* Feeling Button */}
          <button
            type="button"
            onClick={onOpenFeelingPicker}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer min-w-0',
              selectedFeeling
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800'
                : 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/50 hover:bg-amber-100/70'
            )}
          >
            <Smile className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-amber-700 dark:text-amber-300 truncate">
              {selectedFeeling
                ? locale === 'bn'
                  ? `${selectedFeeling.emoji} ${selectedFeeling.labelBn}`
                  : `${selectedFeeling.emoji} ${selectedFeeling.label}`
                : locale === 'bn'
                  ? 'অনুভূতি'
                  : 'Feeling'}
            </span>
          </button>
        </div>

        {/* Right: Counter Ring / Mode Label */}
        <div className="flex items-center gap-2 shrink-0">
          {postType === 'TEXT' && (
            <div className="flex items-center gap-1.5">
              <svg className="w-5 h-5 -rotate-90 transform" viewBox="0 0 24 24">
                <circle
                  cx={12}
                  cy={12}
                  r={radius}
                  className="stroke-[#e4e6eb] dark:stroke-[#3a3b3c]"
                  strokeWidth={2.5}
                  fill="transparent"
                />
                <circle
                  cx={12}
                  cy={12}
                  r={radius}
                  stroke={
                    progress > 0.9
                      ? '#ef4444'
                      : progress > 0.7
                        ? '#f59e0b'
                        : '#0866FF'
                  }
                  strokeWidth={2.5}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="text-[11px] font-bold text-[#8e8e93] dark:text-[#a0a0a5] tabular-nums">
                {contentLength > 4500
                  ? charLimit - contentLength
                  : `${contentLength}/${charLimit}`}
              </span>
            </div>
          )}

          {postType === 'DUA' && (
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {locale === 'bn' ? '🌙 পবিত্র দু’আ' : '🌙 Authentic Dua'}
            </span>
          )}

          {postType === 'BLOOD_REQUEST' && (
            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
              {locale === 'bn' ? '🩸 রক্তদানের আবেদন' : '🩸 Blood Request'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
