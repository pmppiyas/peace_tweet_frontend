/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type MediaLayout = 'COLLAGE' | 'SWIPE';

interface PostMediaGalleryProps {
  mediaUrls: string[];
  /** Layout chosen by the author when posting. Defaults to COLLAGE. */
  layout?: MediaLayout | string | null;
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}

export function PostMediaGallery({
  mediaUrls,
  layout,
  onOpenPhoto,
  isEmbedded = false,
}: PostMediaGalleryProps) {
  const images = mediaUrls.filter((url) => Boolean(url && url.trim()));
  const total = images.length;

  if (total === 0) return null;

  return layout === 'SWIPE' && total > 1 ? (
    <SwipeView images={images} onOpenPhoto={onOpenPhoto} isEmbedded={isEmbedded} />
  ) : (
    <CollageView images={images} onOpenPhoto={onOpenPhoto} isEmbedded={isEmbedded} />
  );
}

/* ──────────────────────────── SINGLE PHOTO ──────────────────────────── */

function SinglePhotoView({
  src,
  onOpen,
  isEmbedded = false,
}: {
  src: string;
  onOpen?: () => void;
  isEmbedded?: boolean;
}) {
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  useEffect(() => {
    if (!src) return;
    const img = new window.Image();
    img.src = src;
    if (img.complete && img.naturalWidth && img.naturalHeight) {
      setAspectRatio(img.naturalWidth / img.naturalHeight);
    } else {
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          setAspectRatio(img.naturalWidth / img.naturalHeight);
        }
      };
    }
  }, [src]);

  return (
    <div
      style={aspectRatio ? { aspectRatio } : undefined}
      onClick={onOpen}
      className={cn(
        'relative w-full overflow-hidden bg-[#f0f2f5] dark:bg-[#18191a]',
        isEmbedded
          ? 'rounded-xl border border-[#e4e6eb] dark:border-[#393a3b]'
          : 'border-y border-[#e4e6eb]/60 dark:border-[#393a3b]/60',
        onOpen && 'cursor-pointer'
      )}
    >
      <img
        src={src}
        alt="Post photo"
        className="w-full h-auto block object-contain object-center transition-opacity hover:opacity-95"
        loading="lazy"
      />
    </div>
  );
}

/* ──────────────────────────── COLLAGE ──────────────────────────── */

function Tile({
  src,
  alt,
  className,
  overlay,
  onClick,
}: {
  src: string;
  alt: string;
  className?: string;
  overlay?: number;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative h-full w-full overflow-hidden',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover object-center transition-opacity hover:opacity-95"
        loading="lazy"
      />
      {overlay !== undefined && overlay > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white">
          <span className="text-2xl sm:text-3xl font-black">+{overlay}</span>
        </div>
      )}
    </div>
  );
}

function CollageView({
  images,
  onOpenPhoto,
  isEmbedded = false,
}: {
  images: string[];
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}) {
  const total = images.length;

  if (total === 1) {
    return (
      <SinglePhotoView
        src={images[0]}
        onOpen={onOpenPhoto ? () => onOpenPhoto(images[0], 0) : undefined}
        isEmbedded={isEmbedded}
      />
    );
  }

  return (
    <div
      className={cn(
        'grid gap-0.5 overflow-hidden bg-[#f0f2f5] dark:bg-[#18191a]',
        isEmbedded
          ? 'rounded-xl border border-[#e4e6eb] dark:border-[#393a3b]'
          : 'border-y border-[#e4e6eb]/60 dark:border-[#393a3b]/60',
        total === 2 && 'grid-cols-2 h-[260px] sm:h-[340px]',
        total >= 3 && 'grid-cols-2 grid-rows-2 h-[280px] sm:h-[380px]'
      )}
    >
      {total === 2 && (
        <>
          <Tile
            src={images[0]}
            alt="Photo 1"
            onClick={onOpenPhoto ? () => onOpenPhoto(images[0], 0) : undefined}
          />
          <Tile
            src={images[1]}
            alt="Photo 2"
            onClick={onOpenPhoto ? () => onOpenPhoto(images[1], 1) : undefined}
          />
        </>
      )}

      {total === 3 && (
        <>
          <Tile
            src={images[0]}
            alt="Photo 1"
            className="row-span-2"
            onClick={onOpenPhoto ? () => onOpenPhoto(images[0], 0) : undefined}
          />
          <Tile
            src={images[1]}
            alt="Photo 2"
            onClick={onOpenPhoto ? () => onOpenPhoto(images[1], 1) : undefined}
          />
          <Tile
            src={images[2]}
            alt="Photo 3"
            onClick={onOpenPhoto ? () => onOpenPhoto(images[2], 2) : undefined}
          />
        </>
      )}

      {total >= 4 &&
        [0, 1, 2, 3].map((idx) => (
          <Tile
            key={idx}
            src={images[idx]}
            alt={`Photo ${idx + 1}`}
            overlay={idx === 3 ? total - 4 : undefined}
            onClick={
              onOpenPhoto ? () => onOpenPhoto(images[idx], idx) : undefined
            }
          />
        ))}
    </div>
  );
}

/* ──────────────────────────── SWIPE ──────────────────────────── */

function SwipeView({
  images,
  onOpenPhoto,
  isEmbedded = false,
}: {
  images: string[];
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}) {
  const total = images.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartSlideRef = useRef<number>(0);
  const touchStartScrollLeftRef = useRef<number>(0);
  const [current, setCurrent] = useState(0);
  const [ratios, setRatios] = useState<Record<string, number>>({});

  useEffect(() => {
    const activeUrl = images[current] || images[0];
    if (!activeUrl) return;
    const img = new window.Image();
    img.src = activeUrl;
    if (img.complete && img.naturalWidth && img.naturalHeight) {
      const r = img.naturalWidth / img.naturalHeight;
      setRatios((prev) => (prev[activeUrl] === r ? prev : { ...prev, [activeUrl]: r }));
    } else {
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          const r = img.naturalWidth / img.naturalHeight;
          setRatios((prev) => (prev[activeUrl] === r ? prev : { ...prev, [activeUrl]: r }));
        }
      };
    }
  }, [images, current]);

  // Keep the index valid if images are removed (e.g. in the composer preview)
  useEffect(() => {
    if (current > total - 1) setCurrent(Math.max(total - 1, 0));
  }, [current, total]);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== current) setCurrent(Math.min(Math.max(idx, 0), total - 1));
  };

  const goTo = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = Math.min(Math.max(idx, 0), total - 1);
    el.scrollTo({ left: target * el.clientWidth, behavior: 'smooth' });
  };

  const handleTouchStart = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    touchStartSlideRef.current = Math.round(el.scrollLeft / el.clientWidth);
    touchStartScrollLeftRef.current = el.scrollLeft;
  };

  const handleTouchEnd = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const deltaX = el.scrollLeft - touchStartScrollLeftRef.current;
    const threshold = el.clientWidth * 0.3;
    if (deltaX >= threshold) {
      goTo(touchStartSlideRef.current + 1);
    } else if (deltaX <= -threshold) {
      goTo(touchStartSlideRef.current - 1);
    }
  };

  const activeRatio = ratios[images[current]] || ratios[images[0]];

  return (
    <div
      style={activeRatio ? { aspectRatio: activeRatio } : undefined}
      className={cn(
        'relative w-full overflow-hidden bg-[#f0f2f5] dark:bg-[#18191a] min-h-[260px] select-none',
        isEmbedded
          ? 'rounded-xl border border-[#e4e6eb] dark:border-[#393a3b]'
          : 'border-y border-[#e4e6eb]/60 dark:border-[#393a3b]/60'
      )}
    >
      {/* Swipe track (native scroll-snap: works with touch, trackpad and mouse wheel) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="relative h-full w-full shrink-0 snap-center flex items-center justify-center overflow-hidden"
          >
            {/* Ambient blurred backdrop for soft visual depth */}
            <img
              src={url}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover blur-2xl opacity-30 scale-110 pointer-events-none"
            />
            <img
              src={url}
              alt={`Photo ${idx + 1}`}
              draggable={false}
              className="relative z-10 h-full w-full object-contain object-center"
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>

      {/* Counter */}
      <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white z-20 backdrop-blur-xs">
        {current + 1} / {total}
      </div>

      {/* Arrows (desktop) */}
      {current > 0 && (
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md hover:bg-white transition-all z-20 cursor-pointer"
          aria-label="Previous photo"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {current < total - 1 && (
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md hover:bg-white transition-all z-20 cursor-pointer"
          aria-label="Next photo"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Dots */}
      <div className="absolute bottom-2.5 inset-x-0 flex justify-center gap-1.5 z-20">
        {images.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => goTo(idx)}
            className={cn(
              'h-1.5 rounded-full transition-all cursor-pointer',
              idx === current ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
            )}
            aria-label={`Go to photo ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
