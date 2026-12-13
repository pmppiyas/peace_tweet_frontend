/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { X, Check, Ban } from 'lucide-react';
import {
  POST_BACKGROUNDS,
  PostBackgroundOption,
} from '../../constants/postBackgrounds';
import { cn } from '@/lib/utils/cn';

export interface ComposerBackgroundSheetModalProps {
  visible: boolean;
  onClose: () => void;
  selectedBackground: PostBackgroundOption | null;
  onSelectBackground: (bg: PostBackgroundOption | null) => void;
  locale?: string;
}

export function ComposerBackgroundSheetModal({
  visible,
  onClose,
  selectedBackground,
  onSelectBackground,
  locale = 'bn',
}: ComposerBackgroundSheetModalProps) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/50 sm:p-4 animate-in fade-in duration-150 select-none"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[600px] bg-white dark:bg-[#242526] rounded-t-[28px] sm:rounded-3xl overflow-hidden border-t sm:border border-[#e4e6eb] dark:border-[#393a3b] shadow-2xl pb-5 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Drag Handle */}
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 cursor-pointer sm:hidden"
        >
          <div className="w-11 h-1.5 rounded-full bg-[#bcc0c4] dark:bg-[#5a5b5c]" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-4 pb-3 pt-2 border-b border-[#e4e6eb] dark:border-[#393a3b]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full flex items-center justify-center bg-purple-100 dark:bg-purple-950/60">
              <span className="h-4 w-4 rounded-full flex items-center justify-center bg-[#8b5cf6] text-[10px] font-black text-white leading-none">
                Aa
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#050505] dark:text-[#e4e6eb] leading-tight">
                {locale === 'bn'
                  ? 'পোস্ট ব্যাকগ্রাউন্ড স্টাইল'
                  : 'Post Background Style'}
              </h3>
              <p className="text-[11px] text-[#65676b] dark:text-[#b0b3b8]">
                {locale === 'bn'
                  ? 'পছন্দের স্টাইলটি নির্বাচন করুন'
                  : 'Choose a background style for your post'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 flex items-center justify-center rounded-full bg-[#f0f2f5] dark:bg-[#3a3b3c] text-[#050505] dark:text-[#e4e6eb] hover:bg-[#e4e6eb] dark:hover:bg-[#4e4f50] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Column Grid */}
        <div className="max-h-[380px] overflow-y-auto p-3.5">
          <div className="grid grid-cols-4 gap-2.5">
            {POST_BACKGROUNDS.map((bg) => {
              const isSelected =
                (!selectedBackground && bg.id === 'none') ||
                selectedBackground?.id === bg.id;

              const thumbStyle: React.CSSProperties =
                bg.type === 'gradient' && bg.gradientColors
                  ? {
                      backgroundImage: `linear-gradient(135deg, ${bg.gradientColors[0]}, ${bg.gradientColors[1]})`,
                    }
                  : { backgroundColor: bg.thumbBg };

              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    if (bg.type === 'none') {
                      onSelectBackground(null);
                    } else {
                      onSelectBackground(bg);
                    }
                    onClose();
                  }}
                  className="flex flex-col items-center cursor-pointer group focus:outline-none"
                >
                  <div
                    style={thumbStyle}
                    className={cn(
                      'relative w-full aspect-square rounded-2xl overflow-hidden flex items-center justify-center transition-transform',
                      isSelected
                        ? 'ring-[3px] ring-[#0866FF] scale-[1.03]'
                        : bg.type === 'none'
                          ? 'border-[1.5px] border-[#d0d5dd] dark:border-[#3e4146]'
                          : 'group-hover:scale-[1.03]'
                    )}
                  >
                    {bg.type === 'none' ? (
                      <Ban className="h-5 w-5 text-[#65676b] dark:text-[#8e8e93]" />
                    ) : bg.type === 'image' && bg.thumbImageUrl ? (
                      <img
                        src={bg.thumbImageUrl}
                        alt={bg.nameEn}
                        className="h-full w-full object-cover"
                      />
                    ) : null}

                    {isSelected && (
                      <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-[#0866FF] flex items-center justify-center shadow-xs">
                        <Check className="h-3 w-3 text-white stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <span
                    className={cn(
                      'text-[11px] mt-1.5 text-center truncate w-full',
                      isSelected
                        ? 'font-bold text-[#0866FF] dark:text-[#36a4fa]'
                        : 'font-semibold text-[#050505] dark:text-[#e4e6eb]'
                    )}
                  >
                    {locale === 'bn' ? bg.nameBn : bg.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Done Button */}
        <div className="px-4 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-[#0866FF] hover:bg-[#0756d8] text-white text-sm font-bold shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer"
          >
            {locale === 'bn' ? 'ঠিক আছে' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
