'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';
import { FeedItem } from '../types/feed.types';
import {
  POST_BACKGROUNDS,
  POST_BACKGROUND_PREFIX,
  getPostBackgroundById,
} from '../constants/postBackgrounds';
import { useLanguage } from '@/providers/LanguageProvider';
import { usePostActions } from '../hooks/usePostActions';
import { cn } from '@/lib/utils/cn';

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: FeedItem;
}

export function EditPostModal({ isOpen, onClose, post }: EditPostModalProps) {
  const { locale } = useLanguage();
  const { updatePost, isUpdatingPost } = usePostActions();
  const [mounted, setMounted] = useState(false);
  const [content, setContent] = useState(post.content || '');
  const [selectedBgId, setSelectedBgId] = useState<string>(() => {
    const bg = getPostBackgroundById(post.mediaLayout);
    return bg ? bg.id : 'none';
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasMedia = Boolean(post.mediaUrls && post.mediaUrls.length > 0);
  const canUseBackground = post.type === 'TEXT' && !hasMedia;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setContent(post.content || '');
      const bg = getPostBackgroundById(post.mediaLayout);
      setSelectedBgId(bg ? bg.id : 'none');
      setErrorMsg(null);
    }
  }, [isOpen, post]);

  if (!mounted || !isOpen) return null;

  const activeBg = canUseBackground
    ? getPostBackgroundById(selectedBgId)
    : null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !hasMedia) return;
    setErrorMsg(null);

    try {
      const nextMediaLayout = canUseBackground
        ? selectedBgId !== 'none'
          ? `${POST_BACKGROUND_PREFIX}${selectedBgId}`
          : 'COLLAGE'
        : post.mediaLayout || 'COLLAGE';

      await updatePost({
        postId: post.id,
        input: {
          content: content.trim(),
          mediaLayout: nextMediaLayout,
        },
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          (locale === 'bn'
            ? 'পোস্ট আপডেট করতে সমস্যা হয়েছে।'
            : 'Failed to update post. Please try again.')
      );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#e4e6eb] bg-white shadow-2xl dark:border-[#393a3b] dark:bg-[#242526] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e4e6eb] px-4 py-3 dark:border-[#393a3b]">
          <h3 className="text-base font-bold text-[#050505] dark:text-[#e4e6eb]">
            {locale === 'bn' ? 'পোস্ট এডিট করুন' : 'Edit Post'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#65676b] hover:bg-[#f0f2f5] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 space-y-4">
          {activeBg ? (
            <div
              className="relative flex min-h-[200px] w-full items-center justify-center overflow-hidden rounded-xl px-6 py-6"
              style={
                activeBg.type === 'gradient' && activeBg.gradientColors
                  ? {
                      backgroundImage: `linear-gradient(135deg, ${activeBg.gradientColors[0]}, ${activeBg.gradientColors[1]})`,
                    }
                  : { backgroundColor: activeBg.thumbBg }
              }
            >
              {activeBg.type === 'image' && activeBg.imageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeBg.imageUrl}
                  alt={activeBg.nameEn}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                style={{ color: activeBg.textColor }}
                placeholder={
                  locale === 'bn' ? 'কিছু লিখুন...' : 'Write something...'
                }
                className="relative z-10 w-full resize-none border-none bg-transparent text-center text-xl font-bold leading-snug outline-none placeholder:opacity-65"
              />
            </div>
          ) : (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
              placeholder={
                locale === 'bn' ? 'পোস্টের লেখা লিখুন...' : 'Edit your post...'
              }
              className="w-full resize-none rounded-xl border border-[#e4e6eb] bg-[#f8f9fa] p-3 text-sm text-[#050505] placeholder:text-[#8e8e93] focus:border-primary-500 focus:outline-none dark:border-[#393a3b] dark:bg-[#18191a] dark:text-[#e4e6eb]"
            />
          )}

          {canUseBackground && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#65676b] dark:text-[#b0b3b8]">
                {locale === 'bn' ? 'ব্যাকগ্রাউন্ড স্টাইল' : 'Background Style'}
              </p>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {POST_BACKGROUNDS.map((bg) => {
                  const isSelected = selectedBgId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setSelectedBgId(bg.id)}
                      title={locale === 'bn' ? bg.nameBn : bg.nameEn}
                      className={cn(
                        'relative h-8 w-8 shrink-0 rounded-lg border overflow-hidden transition-transform cursor-pointer',
                        isSelected
                          ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-[#242526] scale-105'
                          : 'border-[#d0d5dd] dark:border-[#393a3b] hover:scale-105'
                      )}
                      style={
                        bg.type === 'gradient' && bg.gradientColors
                          ? {
                              backgroundImage: `linear-gradient(135deg, ${bg.gradientColors[0]}, ${bg.gradientColors[1]})`,
                            }
                          : { backgroundColor: bg.thumbBg }
                      }
                    >
                      {bg.thumbImageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={bg.thumbImageUrl}
                          alt={bg.nameEn}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isUpdatingPost}
              onClick={onClose}
              className="rounded-xl border border-[#e4e6eb] px-4 py-2 text-xs font-semibold text-[#65676b] hover:bg-[#f0f2f5] dark:border-[#393a3b] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] cursor-pointer"
            >
              {locale === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isUpdatingPost || (!content.trim() && !hasMedia)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-50 cursor-pointer"
            >
              {isUpdatingPost ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{locale === 'bn' ? 'সেভ হচ্ছে...' : 'Saving...'}</span>
                </>
              ) : (
                <span>{locale === 'bn' ? 'আপডেট করুন' : 'Save Changes'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
