'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { useLanguage } from '@/providers/LanguageProvider';

interface PostContentProps {
  content: string;
  className?: string;
  maxChars?: number;
  hasMedia?: boolean;
}

// Helper to format text with clickable hashtags, mentions, and URLs
function formatTextSegment(text: string): React.ReactNode[] {
  // Regex matches URLs, hashtags (#tag), and mentions (@username)
  const regex = /((?:https?:\/\/[^\s]+)|(?:#[a-zA-Z0-9_\u0980-\u09FF]+)|(?:@[a-zA-Z0-9_]+))/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // URL link
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-600 dark:text-primary-400 hover:underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }

    // Hashtag
    if (part.startsWith('#')) {
      return (
        <Link
          key={index}
          href={`/search?q=${encodeURIComponent(part)}`}
          className="text-primary-600 dark:text-primary-400 font-medium hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Link>
      );
    }

    // Mention
    if (part.startsWith('@')) {
      const username = part.slice(1);
      return (
        <Link
          key={index}
          href={`/${username}`}
          className="text-primary-600 dark:text-primary-400 font-semibold hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Link>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function PostContent({
  content,
  className,
  maxChars,
  hasMedia = false,
}: PostContentProps) {
  const { locale } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  const trimmed = content?.trim() || '';
  const rawLines = useMemo(
    () => (trimmed ? trimmed.split(/\r?\n/) : []),
    [trimmed]
  );
  const lineLimit = hasMedia ? 3 : 10;
  const effectiveMaxChars = maxChars ?? (hasMedia ? 180 : 480);
  const isLong =
    trimmed.length > effectiveMaxChars || rawLines.length > lineLimit;

  // Decide display text based on expansion state
  const displayText = useMemo(() => {
    if (!isLong || isExpanded) return trimmed;
    if (rawLines.length > lineLimit && trimmed.length <= effectiveMaxChars) {
      return rawLines.slice(0, lineLimit).join('\n').trim();
    }
    return trimmed.slice(0, effectiveMaxChars).trim();
  }, [trimmed, rawLines, lineLimit, isLong, isExpanded, effectiveMaxChars]);

  const seeMoreLabel = locale === 'bn' ? 'আরও দেখুন' : 'See more';
  const seeLessLabel = locale === 'bn' ? 'কম দেখুন' : 'See less';

  // Split into paragraphs on 2 or more newlines (collapses excessive blanks to Facebook standard gap)
  const paragraphs = useMemo(() => {
    return displayText.split(/\n{2,}/);
  }, [displayText]);

  if (!content) return null;

  return (
    <div
      className={cn(
        'text-[15px] sm:text-[15px] font-normal text-[#050505] dark:text-[#e4e6eb] leading-[1.52] sm:leading-[1.55] break-words space-y-3 sm:space-y-3.5',
        className
      )}
    >
      {paragraphs.map((paragraph, pIdx) => {
        const isLastParagraph = pIdx === paragraphs.length - 1;

        return (
          <p key={pIdx} className="whitespace-pre-line">
            {formatTextSegment(paragraph)}
            {/* Show inline "... See more" on last paragraph when truncated */}
            {isLong && !isExpanded && isLastParagraph && (
              <>
                <span className="text-[#65676b] dark:text-[#b0b3b8]">... </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(true);
                  }}
                  className="font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer inline"
                >
                  {seeMoreLabel}
                </button>
              </>
            )}
          </p>
        );
      })}

      {/* Show "See less" button when expanded */}
      {isLong && isExpanded && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(false);
          }}
          className="font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer text-xs block pt-0.5"
        >
          {seeLessLabel}
        </button>
      )}
    </div>
  );
}
