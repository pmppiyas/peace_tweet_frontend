'use client';

import React from 'react';
import { FeedItem } from '../types/feed.types';
import { BloodRequestCard } from '@/features/blood/components/BloodRequestCard';
import { PostContent } from './PostContent';
import { PostMediaGallery } from './PostMediaGallery';
import { useLanguage } from '@/providers/LanguageProvider';
import { cn } from '@/lib/utils/cn';

interface BloodPostCardProps {
  post: FeedItem;
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}

export function BloodPostCard({
  post,
  onOpenPhoto,
  isEmbedded = false,
}: BloodPostCardProps) {
  const { locale } = useLanguage();
  const { bloodRequest, content } = post;
  const images = post.mediaUrls || [];
  const hasMedia = images.length > 0;
  const sidePadding = !isEmbedded ? 'px-3 sm:px-4' : '';

  if (!bloodRequest || (bloodRequest as any).isUnavailable) {
    return (
      <div
        className={cn(
          'rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400',
          !isEmbedded && 'mx-3 sm:mx-4'
        )}
      >
        {locale === 'bn'
          ? 'রক্তের আবেদনের বিবরণ পাওয়া যায়নি।'
          : 'Blood request details are unavailable.'}
      </div>
    );
  }

  // Avoid duplicating caption if identical to bloodRequest.problem (matches mobile BloodPostCard)
  const isRedundantContent =
    !content ||
    Boolean(
      bloodRequest.problem &&
        content.trim().replace(/^🩸\s*/, '').toLowerCase() ===
          bloodRequest.problem.trim().toLowerCase()
    );

  return (
    <div className="space-y-3">
      {content && !isRedundantContent && (
        <PostContent
          content={content}
          hasMedia={hasMedia}
          className={sidePadding}
        />
      )}

      {/* Render Full Blood Request Card */}
      <div className={sidePadding}>
        <BloodRequestCard
          request={bloodRequest}
          className="border border-red-100 dark:border-red-950/40"
        />
      </div>

      {/* Attached Photos (if any) */}
      {hasMedia && (
        <PostMediaGallery
          mediaUrls={images}
          layout={post.mediaLayout}
          onOpenPhoto={onOpenPhoto}
          isEmbedded={isEmbedded}
        />
      )}
    </div>
  );
}
