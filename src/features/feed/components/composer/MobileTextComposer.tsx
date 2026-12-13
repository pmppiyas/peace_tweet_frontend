/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Layers,
  MoreHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  PostBackgroundOption,
  getBackgroundPostTypography,
} from '../../constants/postBackgrounds';
import { cn } from '@/lib/utils/cn';

export const COMPOSER_MAX_VISIBLE_LINES = 7;

export function getComposerTextBoxBounds(
  isShortText: boolean,
  hasMedia: boolean
) {
  const minHeight = hasMedia ? 44 : 80;
  const lineHeight = isShortText ? 30 : 22;
  const maxHeight = COMPOSER_MAX_VISIBLE_LINES * lineHeight;
  return { minHeight, maxHeight };
}

export interface MobileTextComposerProps {
  content: string;
  onChangeContent: (value: string) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
  onFocusInput?: () => void;
  isShortText: boolean;
  locale?: string;
  selectedBackground: PostBackgroundOption | null;
  onOpenBackgroundSheet?: () => void;
  mediaUrls: string[];
  mediaLayout: 'COLLAGE' | 'SWIPE';
  onChangeMediaLayout: (layout: 'COLLAGE' | 'SWIPE') => void;
  onRemoveMediaUrl: (index: number) => void;
}

export function MobileTextComposer({
  content,
  onChangeContent,
  textareaRef,
  onFocusInput,
  isShortText,
  locale = 'bn',
  selectedBackground,
  onOpenBackgroundSheet,
  mediaUrls,
  mediaLayout,
  onChangeMediaLayout,
  onRemoveMediaUrl,
}: MobileTextComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const activeTextareaRef = textareaRef || internalRef;
  const swipeScrollRef = useRef<HTMLDivElement>(null);
  const [swipeActiveIdx, setSwipeActiveIdx] = useState(0);

  const isStyledBg = Boolean(
    selectedBackground &&
      selectedBackground.type !== 'none' &&
      mediaUrls.length === 0
  );

  // Sync textarea auto-height cleanly (7-line limit on normal mode, unrestricted center wrap on styled card)
  useEffect(() => {
    const el = activeTextareaRef.current;
    if (!el) return;

    el.style.height = 'auto';
    if (isStyledBg) {
      const measured = Math.max(44, el.scrollHeight);
      el.style.height = `${measured}px`;
      el.style.overflowY = 'hidden';
    } else {
      const { minHeight, maxHeight } = getComposerTextBoxBounds(
        isShortText,
        mediaUrls.length > 0
      );
      const measured = Math.max(minHeight, el.scrollHeight);
      const clamped = Math.min(maxHeight, measured);
      el.style.height = `${clamped}px`;
      el.style.overflowY = measured > maxHeight ? 'auto' : 'hidden';
    }
  }, [content, mediaUrls.length, isShortText, isStyledBg, activeTextareaRef]);

  useEffect(() => {
    if (swipeActiveIdx >= mediaUrls.length && mediaUrls.length > 0) {
      setSwipeActiveIdx(mediaUrls.length - 1);
    }
  }, [mediaUrls.length, swipeActiveIdx]);

  const triggerFocus = () => {
    if (onFocusInput) {
      onFocusInput();
    } else {
      activeTextareaRef.current?.focus();
    }
  };

  const scrollToSlide = (idx: number) => {
    const container = swipeScrollRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(mediaUrls.length - 1, idx));
    container.scrollTo({
      left: clamped * container.clientWidth,
      behavior: 'smooth',
    });
    setSwipeActiveIdx(clamped);
  };

  const bgTypography = getBackgroundPostTypography(content);

  return (
    <div className="flex flex-col gap-2.5 flex-1">
      {isStyledBg && selectedBackground ? (
        /* Styled Background Post Card Input (WYSIWYG) */
        <div
          onClick={triggerFocus}
          style={
            selectedBackground.type === 'gradient' &&
            selectedBackground.gradientColors
              ? {
                  backgroundImage: `linear-gradient(135deg, ${selectedBackground.gradientColors[0]}, ${selectedBackground.gradientColors[1]})`,
                }
              : { backgroundColor: selectedBackground.thumbBg }
          }
          className="relative w-full min-h-[280px] overflow-hidden flex items-center justify-center my-1 px-5 py-6 cursor-text select-none"
        >
          {selectedBackground.type === 'image' && selectedBackground.imageUrl && (
            <img
              src={selectedBackground.imageUrl}
              alt={selectedBackground.nameEn}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
          )}

          {/* Top-Right Style Selector Pill */}
          {onOpenBackgroundSheet && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenBackgroundSheet();
              }}
              aria-label="Change background style"
              className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-[14px] bg-black/45 hover:bg-black/60 text-white cursor-pointer transition-colors"
            >
              <span className="h-3.5 w-3.5 rounded-full bg-[#8b5cf6] flex items-center justify-center text-[9px] font-black text-white leading-none">
                Aa
              </span>
              <span className="text-[11px] font-bold">
                {locale === 'bn'
                  ? selectedBackground.nameBn
                  : selectedBackground.nameEn}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-white" />
            </button>
          )}

          {/* Centered Large Bold Input */}
          <div className="relative z-10 w-full flex items-center justify-center">
            <textarea
              ref={activeTextareaRef}
              value={content}
              onChange={(e) => onChangeContent(e.target.value)}
              rows={1}
              placeholder={
                locale === 'bn'
                  ? 'আপনার ভাবনা বা সুন্দর কোনো কথা লিখুন...'
                  : "What's on your mind?..."
              }
              style={{
                color: selectedBackground.textColor,
                fontSize: `${bgTypography.fontSize}px`,
                lineHeight: `${bgTypography.lineHeight}px`,
                fontWeight: bgTypography.fontWeight,
                textShadow: selectedBackground.textShadow
                  ? '0 1.5px 4px rgba(0, 0, 0, 0.45)'
                  : undefined,
              }}
              className="w-full min-h-[44px] resize-none border-none bg-transparent px-4 py-1.5 text-center outline-none focus:outline-hidden focus:ring-0 placeholder:text-current placeholder:opacity-70"
            />
          </div>
        </div>
      ) : (
        /* Normal Text Input + Full-Canvas Tap-to-Focus */
        <div className="w-full flex flex-col flex-1">
          <textarea
            ref={activeTextareaRef}
            value={content}
            onChange={(e) => onChangeContent(e.target.value)}
            rows={mediaUrls.length > 0 ? 2 : 3}
            placeholder={
              locale === 'bn'
                ? 'আপনার ভাবনা, কুরআন-হাদিসের সুন্দর নসিহত বা দোয়া শেয়ার করুন...'
                : "What's on your mind? Share a reflection, reminder, or story..."
            }
            style={{
              fontSize: isShortText ? '22px' : '16px',
              lineHeight: isShortText ? '30px' : '22px',
            }}
            className="w-full resize-none border-none outline-none focus:outline-hidden focus:ring-0 bg-transparent text-[#050505] placeholder:text-[#8e8e93] dark:text-[#e4e6eb] dark:placeholder:text-[#6e6e73] p-0 m-0"
          />

          {mediaUrls.length === 0 && (
            <div
              onClick={triggerFocus}
              className="flex-1 min-h-[40px] cursor-text"
            />
          )}
        </div>
      )}

      {/* Attached Photos Live Feed Preview */}
      {mediaUrls.length > 0 && (
        <div className="w-full space-y-2 mt-1">
          {/* Gallery Controls (Only when 2+ photos attached) */}
          {mediaUrls.length > 1 && (
            <div className="flex items-center justify-between px-0.5 pb-0.5">
              <div className="flex items-center gap-1 rounded-full bg-[#e6e9ef] dark:bg-[#2a2b2d] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeMediaLayout('COLLAGE')}
                  className={cn(
                    'flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all cursor-pointer',
                    mediaLayout === 'COLLAGE'
                      ? 'bg-white dark:bg-[#18191a] text-[#0866FF] dark:text-[#36a4fa] shadow-2xs'
                      : 'text-[#65676b] dark:text-[#b0b3b8]'
                  )}
                >
                  <Layers className="h-3 w-3" />
                  <span>{locale === 'bn' ? 'কোলাজ' : 'Collage'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMediaLayout('SWIPE')}
                  className={cn(
                    'flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all cursor-pointer',
                    mediaLayout === 'SWIPE'
                      ? 'bg-white dark:bg-[#18191a] text-[#0866FF] dark:text-[#36a4fa] shadow-2xs'
                      : 'text-[#65676b] dark:text-[#b0b3b8]'
                  )}
                >
                  <MoreHorizontal className="h-3 w-3" />
                  <span>{locale === 'bn' ? 'স্লাইড' : 'Swipe'}</span>
                </button>
              </div>

              <span className="text-[11px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
                {mediaUrls.length}/10
              </span>
            </div>
          )}

          {/* LIVE FEED MEDIA PREVIEW */}
          {mediaLayout === 'SWIPE' && mediaUrls.length > 1 ? (
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#e4e6eb] dark:bg-[#2d2e2f] group">
              <div
                ref={swipeScrollRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    const idx = Math.min(
                      mediaUrls.length - 1,
                      Math.max(0, Math.round(el.scrollLeft / el.clientWidth))
                    );
                    setSwipeActiveIdx(idx);
                  }
                }}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scrollbar-none"
              >
                {mediaUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative w-full shrink-0 snap-center aspect-[4/3] bg-[#e4e6eb] dark:bg-[#2d2e2f]"
                  >
                    <img
                      src={url}
                      alt={`Photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveMediaUrl(idx)}
                      aria-label="Remove photo"
                      className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="absolute top-2.5 left-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white pointer-events-none z-10">
                {swipeActiveIdx + 1} / {mediaUrls.length}
              </div>

              {swipeActiveIdx > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToSlide(swipeActiveIdx - 1)}
                  aria-label="Previous photo"
                  className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
              {swipeActiveIdx < mediaUrls.length - 1 && (
                <button
                  type="button"
                  onClick={() => scrollToSlide(swipeActiveIdx + 1)}
                  aria-label="Next photo"
                  className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : mediaUrls.length === 1 ? (
            /* Case 2: Exactly 1 Image */
            <div className="relative w-full max-h-[520px] rounded-2xl overflow-hidden bg-[#e4e6eb] dark:bg-[#2d2e2f] flex items-center justify-center">
              <img
                src={mediaUrls[0]}
                alt="Attachment"
                className="w-full max-h-[520px] object-cover block"
              />
              <button
                type="button"
                onClick={() => onRemoveMediaUrl(0)}
                aria-label="Remove photo"
                className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : mediaUrls.length === 2 ? (
            /* Case 3: Exactly 2 Images */
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl overflow-hidden">
              {mediaUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative aspect-square rounded-xl overflow-hidden bg-[#e4e6eb] dark:bg-[#2d2e2f]"
                >
                  <img
                    src={url}
                    alt={`Attachment ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveMediaUrl(idx)}
                    aria-label="Remove photo"
                    className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 cursor-pointer"
                  >
                    <X className="h-3 w-3 stroke-[2.5]" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Case 4: 3+ Images Collage (Hero 16:9 + row of 3 thumbnails) */
            <div className="space-y-1.5 rounded-2xl overflow-hidden">
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#e4e6eb] dark:bg-[#2d2e2f]">
                <img
                  src={mediaUrls[0]}
                  alt="Attachment 1"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveMediaUrl(0)}
                  aria-label="Remove photo"
                  className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 cursor-pointer"
                >
                  <X className="h-3 w-3 stroke-[2.5]" />
                </button>
              </div>

              <div
                className={cn(
                  'grid gap-1.5',
                  mediaUrls.length === 3 ? 'grid-cols-2' : 'grid-cols-3'
                )}
              >
                {mediaUrls.slice(1, 4).map((url, sliceIdx) => {
                  const realIdx = sliceIdx + 1;
                  const isLast = sliceIdx === 2;
                  const extraCount = mediaUrls.length - 4;

                  return (
                    <div
                      key={`${url}-${realIdx}`}
                      className="relative aspect-square rounded-xl overflow-hidden bg-[#e4e6eb] dark:bg-[#2d2e2f]"
                    >
                      <img
                        src={url}
                        alt={`Attachment ${realIdx + 1}`}
                        className="h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => onRemoveMediaUrl(realIdx)}
                        aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 cursor-pointer"
                      >
                        <X className="h-3 w-3 stroke-[2.5]" />
                      </button>

                      {isLast && extraCount > 0 && (
                        <div className="absolute inset-0 bg-black/55 flex items-center justify-center pointer-events-none">
                          <span className="text-lg font-black text-white">
                            +{extraCount}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Thumbnail management strip for > 4 photos */}
          {mediaUrls.length > 4 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-medium text-[#65676b] dark:text-[#b0b3b8]">
                {locale === 'bn'
                  ? `সবগুলো ছবি (${mediaUrls.length}টি) — মুছে ফেলতে ✕ চাপুন:`
                  : `All attached photos (${mediaUrls.length}) — tap ✕ to remove:`}
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar scrollbar-none">
                {mediaUrls.map((url, idx) => (
                  <div
                    key={`strip-${url}-${idx}`}
                    className="relative h-14 w-14 shrink-0 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"
                  >
                    <img
                      src={url}
                      alt={`Thumb ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveMediaUrl(idx)}
                      aria-label="Remove photo"
                      className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="h-2.5 w-2.5 stroke-[2.5]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
