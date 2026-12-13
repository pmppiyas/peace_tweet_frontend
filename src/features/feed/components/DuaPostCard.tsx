'use client';

import React from 'react';
import Link from 'next/link';
import { FeedItem } from '../types/feed.types';
import { DuaContent } from '@/features/dua/components/DuaContent';
import { PostContent } from './PostContent';
import { PostMediaGallery } from './PostMediaGallery';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';

interface DuaPostCardProps {
  post: FeedItem;
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}

export function DuaPostCard({
  post,
  onOpenPhoto,
  isEmbedded = false,
}: DuaPostCardProps) {
  const { dua, content } = post;
  const images = post.mediaUrls || [];
  const hasMedia = images.length > 0;
  const sidePadding = !isEmbedded ? 'px-3 sm:px-4' : '';

  return (
    <div className="space-y-3 sm:space-y-3.5">
      {/* Optional Editorial/Author note above Dua */}
      {content && (
        <PostContent
          content={content}
          hasMedia={hasMedia}
          className={sidePadding}
        />
      )}

      {/* Dua Content */}
      {dua && !(dua as any).isUnavailable && (
        <div className={cn('space-y-3 sm:space-y-3.5', sidePadding)}>
          {dua.title && (!content || content.trim() !== dua.title.trim()) && (
            <Link
              href={ROUTES.DUA_DETAIL(dua.id)}
              className="group block pb-0.5"
            >
              <h2 className="text-[16px] sm:text-[17px] font-bold text-[#050505] group-hover:text-primary-600 dark:text-[#e4e6eb] dark:group-hover:text-primary-400 transition-colors">
                🌙 {dua.title}
              </h2>
            </Link>
          )}

          {/* Composed Reusable Dua Content */}
          <DuaContent dua={dua} showArabicCollapsible={true} />
        </div>
      )}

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
