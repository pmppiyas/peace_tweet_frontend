/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { FeedItem } from '../types/feed.types';
import {
  getPostBackgroundById,
  getBackgroundPostTypography,
  PostBackgroundOption,
} from '../constants/postBackgrounds';
import { cn } from '@/lib/utils/cn';

interface StyledBackgroundPostCardProps {
  post: FeedItem;
  background?: PostBackgroundOption;
  isEmbedded?: boolean;
}

export function StyledBackgroundPostCard({
  post,
  background: propBg,
  isEmbedded = false,
}: StyledBackgroundPostCardProps) {
  const bg = propBg || getPostBackgroundById(post.mediaLayout);
  const content = post.content || '';

  if (!bg) return null;

  const { fontSize, lineHeight, fontWeight } =
    getBackgroundPostTypography(content);

  const backgroundStyle: React.CSSProperties =
    bg.type === 'gradient' && bg.gradientColors
      ? {
          backgroundImage: `linear-gradient(135deg, ${bg.gradientColors[0]}, ${bg.gradientColors[1]})`,
        }
      : {
          backgroundColor: bg.thumbBg,
        };

  return (
    <div
      style={backgroundStyle}
      className={cn(
        'relative w-full min-h-[270px] sm:min-h-[300px] overflow-hidden flex items-center justify-center px-6 py-8 select-text',
        isEmbedded ? 'rounded-xl' : 'mt-1'
      )}
    >
      {bg.type === 'image' && bg.imageUrl && (
        <img
          src={bg.imageUrl}
          alt={bg.nameEn}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
        />
      )}

      <div
        className="relative z-10 w-full text-center whitespace-pre-line break-words tracking-[-0.015em]"
        style={{
          fontSize: `${fontSize}px`,
          lineHeight: `${lineHeight}px`,
          fontWeight,
          color: bg.textColor,
          textShadow: bg.textShadow
            ? '0 1.5px 4px rgba(0, 0, 0, 0.45)'
            : undefined,
        }}
      >
        {content}
      </div>
    </div>
  );
}
