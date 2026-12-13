'use client';

import React from 'react';
import { FeedItem } from '../types/feed.types';
import { PostMediaGallery } from './PostMediaGallery';
import { PostContent } from './PostContent';
import { StyledBackgroundPostCard } from './StyledBackgroundPostCard';
import { getPostBackgroundById } from '../constants/postBackgrounds';
import { cn } from '@/lib/utils/cn';

interface TextPostCardProps {
  post: FeedItem;
  onOpenPhoto?: (url: string, index: number) => void;
  isEmbedded?: boolean;
}

export function TextPostCard({
  post,
  onOpenPhoto,
  isEmbedded = false,
}: TextPostCardProps) {
  const images = post.mediaUrls || [];
  const hasMedia = images.length > 0;
  const background = !hasMedia ? getPostBackgroundById(post.mediaLayout) : null;

  if (background) {
    return (
      <StyledBackgroundPostCard
        post={post}
        background={background}
        isEmbedded={isEmbedded}
      />
    );
  }

  return (
    <div className="space-y-3 sm:space-y-3.5">
      {post.content && (
        <PostContent
          content={post.content}
          hasMedia={hasMedia}
          className={cn(!isEmbedded && 'px-3 sm:px-4')}
        />
      )}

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
