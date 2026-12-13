'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FeedItem as FeedItemType } from '../types/feed.types';
import { DuaPostCard } from './DuaPostCard';
import { TextPostCard } from './TextPostCard';
import { BloodPostCard } from './BloodPostCard';
import { QuestionPostCard } from './QuestionPostCard';
import { AnnouncementCard } from './AnnouncementCard';
import { PostUnavailableCard } from './PostUnavailableCard';
import { PostContent } from './PostContent';
import { ShareModal, SharePreviewData } from './ShareModal';
import { PhotoLightboxModal } from './PhotoLightboxModal';
import { EditPostModal } from './EditPostModal';
import { ReportPostModal } from './ReportPostModal';
import { usePostActions } from '../hooks/usePostActions';
import { useComments } from '../hooks/useComments';
import { formatDate } from '@/lib/utils/date';
import { useLanguage } from '@/providers/LanguageProvider';
import { useAuth } from '@/hooks/useAuth';
import { useChatStore } from '@/stores/useChatStore';
import { getFeelingById } from '../constants/feelings';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  CheckCircle2,
  Globe,
  Send,
  Loader2,
  MoreHorizontal,
  Trash2,
  Pencil,
  Link2,
  Flag,
  Check,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { ROUTES } from '@/constants/routes';
import { TimeSlotPicker, useUpdateTimeSlotMutation, bookmarkApi } from '@/features/bookmark';
import { TimeSlot } from '@/types/saved.types';
import { soundEffects } from '@/lib/sound/soundEffects';

interface FeedItemProps {
  post: FeedItemType;
}

export function FeedItem({ post }: FeedItemProps) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const { user } = useAuth();
  const isUserOnline = useChatStore((state) => state.isUserOnline);
  const { toggleReaction, toggleSave, deletePost, isDeletingPost } =
    usePostActions();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    index: number;
    authorName?: string;
    caption?: string | null;
  } | null>(null);

  const updateTimeSlotMutation = useUpdateTimeSlotMutation();
  const currentTimeSlot =
    (post as any).timeSlot || post.viewer?.timeSlot || null;

  const isDuaContent =
    (post as any).savedType === 'DUA' ||
    ((post.type as any) === 'DUA' && (post as any).dua?.id === post.id);

  const handleToggleSave = () => {
    if (!user) {
      router.push(ROUTES.LOGIN);
      return;
    }
    if (post.viewer?.hasSaved) {
      setIsTimePickerOpen(true);
    } else {
      toggleSave(post.id, false);
      setIsTimePickerOpen(true);
    }
  };

  const handleSelectTimeSlot = (slot: TimeSlot | null) => {
    updateTimeSlotMutation.mutate({
      id: post.id,
      type: isDuaContent ? 'DUA' : 'POST',
      timeSlot: slot,
    });
  };

  const handleRemoveFromSaved = () => {
    if (isDuaContent) {
      bookmarkApi.unsaveDua(post.id);
    }
    toggleSave(post.id, true);
  };

  const feelingItem = post.feeling
    ? getFeelingById(post.feeling) || {
        id: post.feeling,
        label: post.feeling.toLowerCase(),
        emoji: '✨',
      }
    : undefined;

  const {
    comments,
    isLoading: isLoadingComments,
    addComment,
    isAddingComment,
  } = useComments(post.id, showComments);

  const isAuthor = user?.id === post.author?.id || user?.role === 'ADMIN';
  const authorUsername =
    post.author?.username || (isAuthor ? user?.username : '');
  const authorProfileHref = authorUsername
    ? ROUTES.USER_PROFILE(authorUsername)
    : isAuthor
      ? ROUTES.PROFILE
      : '#';

  // Target original post if this post is already a shared post and available
  const isOriginalUnavailable =
    Boolean(post.originalPost?.isUnavailable) ||
    Boolean(post.originalPostId && !post.originalPost) ||
    Boolean(post.originalPost && !post.originalPost.author);

  const rootPost = (!isOriginalUnavailable && post.originalPost) || post;
  const targetPostId = (!isOriginalUnavailable && post.originalPostId) || post.id;

  const sharePreviewData: SharePreviewData = {
    id: rootPost.id,
    title: rootPost.dua?.title || undefined,
    content: rootPost.content,
    authorName: rootPost.author?.name,
    authorUsername: rootPost.author?.username,
    authorAvatar: rootPost.author?.avatar,
    type: rootPost.type,
    mediaUrls: rootPost.mediaUrls,
    duaMeaning: rootPost.dua?.meaningBangla || rootPost.dua?.meaning,
    bloodGroup: rootPost.bloodRequest?.bloodGroup,
    hospitalName: rootPost.bloodRequest?.hospitalName,
  };

  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  const handleCopyLink = async () => {
    const shareUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? `${window.location.origin}/post/${post.id}`
        : `https://peacetweet.com/post/${post.id}`;
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {}
    setShowMenu(false);
  };

  const handleOpenPhotoFor =
    (target: FeedItemType) => (_url: string, index: number) => {
      const imgs = (target.mediaUrls || []).filter((u) =>
        Boolean(u && u.trim())
      );
      if (imgs.length === 0) return;
      setLightboxState({
        images: imgs,
        index,
        authorName: target.author?.name,
        caption: target.content,
      });
    };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addComment(commentText.trim());
      setCommentText('');
    } catch {}
  };

  return (
    <article className="w-full bg-white dark:bg-[#242526] transition-colors">
      {/* 1. Author & Post Meta Header */}
      <div className="px-3 pt-2.5 pb-1.5 sm:px-4 sm:pt-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href={authorProfileHref}
              className={cn(
                'relative flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-primary-500 text-white font-bold text-base shadow-xs select-none overflow-hidden hover:opacity-90 active:scale-95 transition-all',
                (post.author as any)?.activeAvatarFrame === 'EMERALD_AVATAR_FRAME' &&
                  isUserOnline(post.author?.id || (post as any).authorId) &&
                  'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-[#242526]'
              )}
              title={post.author.name || 'User Profile'}
            >
              {post.author.avatar || (isAuthor ? user?.avatarUrl : null) ? (
                <Image
                  src={post.author.avatar || user?.avatarUrl || ''}
                  alt={post.author.name || 'User'}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <span>
                  {post.author.name
                    ? post.author.name.charAt(0).toUpperCase()
                    : '🕊️'}
                </span>
              )}
            </Link>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  href={authorProfileHref}
                  className="font-bold text-[15px] text-[#050505] dark:text-[#e4e6eb] dark:hover:text-white transition-colors"
                >
                  {post.author.name || 'PeaceTweet Scholar'}
                </Link>
                {(post.author?.userStatus === 'VERIFIED' ||
                  post.author?.userStatus === 'PREMIUM') && (
                  <CheckCircle2
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      post.author?.userStatus === 'PREMIUM'
                        ? 'text-amber-500 fill-amber-100 dark:fill-amber-900'
                        : 'text-emerald-600 fill-emerald-100 dark:text-emerald-400 dark:fill-emerald-900'
                    )}
                  />
                )}
                {feelingItem && (
                  <span className="text-xs text-[#65676b] dark:text-[#b0b3b8] font-normal flex items-center gap-1">
                    <span>is feeling</span>
                    <span className="font-semibold text-[#050505] dark:text-[#e4e6eb]">
                      {feelingItem.label}
                    </span>
                    <span className="text-sm">{feelingItem.emoji}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#65676b] dark:text-[#b0b3b8]">
                <Link
                  href={authorProfileHref}
                  className="hover:underline hover:text-[#050505] dark:hover:text-[#e4e6eb] transition-colors"
                >
                  @{authorUsername || 'peacetweet'}
                </Link>
                <span>•</span>
                <span>
                  {post.createdAt
                    ? formatDate(post.createdAt, locale)
                    : locale === 'bn'
                      ? 'আজ'
                      : 'Today'}
                </span>
                <span>•</span>
                <Globe className="h-3 w-3" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMenu((prev) => !prev)}
                className="text-[#65676b] hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] p-1.5 rounded-full transition-colors cursor-pointer"
                title={locale === 'bn' ? 'পোস্ট অপশন' : 'Post Options'}
                aria-label="Post Options"
              >
                <MoreHorizontal className="h-4.5 w-4.5" />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-1 w-48 rounded-xl border border-[#e4e6eb] bg-white p-1.5 shadow-xl dark:border-[#393a3b] dark:bg-[#242526] z-20 animate-in fade-in duration-100 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        handleToggleSave();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#050505] hover:bg-[#f0f2f5] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
                    >
                      <Bookmark
                        className={cn(
                          'h-3.5 w-3.5',
                          post.viewer?.hasSaved &&
                            'fill-amber-500 text-amber-500'
                        )}
                      />
                      <span>
                        {post.viewer?.hasSaved
                          ? locale === 'bn'
                            ? 'সংরক্ষণ ও রুটিন'
                            : 'Saved & Routine'
                          : locale === 'bn'
                            ? 'পোস্ট সংরক্ষণ করুন'
                            : 'Save Post'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#050505] hover:bg-[#f0f2f5] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
                    >
                      {copiedLink ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedLink
                          ? locale === 'bn'
                            ? 'লিংক কপি হয়েছে'
                            : 'Link Copied'
                          : locale === 'bn'
                            ? 'লিংক কপি করুন'
                            : 'Copy Link'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        setIsShareModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#050505] hover:bg-[#f0f2f5] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>
                        {locale === 'bn' ? 'শেয়ার করুন' : 'Share Post'}
                      </span>
                    </button>

                    {isAuthor ? (
                      <>
                        <div className="my-1 border-t border-[#e4e6eb] dark:border-[#393a3b]" />
                        <button
                          type="button"
                          onClick={() => {
                            setShowMenu(false);
                            setShowEditModal(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#050505] hover:bg-[#f0f2f5] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>
                            {locale === 'bn' ? 'পোস্ট এডিট করুন' : 'Edit Post'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingPost}
                          onClick={() => {
                            setShowMenu(false);
                            setShowDeleteConfirm(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>
                            {locale === 'bn' ? 'পোস্ট মুছে ফেলুন' : 'Delete Post'}
                          </span>
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="my-1 border-t border-[#e4e6eb] dark:border-[#393a3b]" />
                        <button
                          type="button"
                          onClick={() => {
                            setShowMenu(false);
                            setShowReportModal(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          <span>
                            {locale === 'bn' ? 'রিপোর্ট করুন' : 'Report Post'}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Post Content Body (full-width so background & photo cards go edge-to-edge) */}
      <div className="pb-2">
        {post.originalPostId || post.originalPost ? (
          <div className="mt-1.5 space-y-3">
            {/* Sharer's custom commentary/caption */}
            {post.content && (
              <PostContent
                content={post.content}
                hasMedia={false}
                className="px-3 sm:px-4"
              />
            )}

            {isOriginalUnavailable ? (
              <div className="px-3 sm:px-4">
                <PostUnavailableCard />
              </div>
            ) : post.originalPost ? (
              /* Embedded Original Post Card */
              <div className="mx-3 sm:mx-4 rounded-xl border border-[#e4e6eb] bg-[#f8f9fa] px-2.5 py-2.5 sm:px-3 dark:border-[#393a3b] dark:bg-[#18191a]/70 space-y-2.5 transition-colors">
                {/* Original Author Header */}
                <div className="flex items-center justify-between gap-2.5">
                  <Link
                    href={
                      post.originalPost.author?.username
                        ? ROUTES.USER_PROFILE(post.originalPost.author.username)
                        : '#'
                    }
                    className="flex items-center gap-2.5 min-w-0 group"
                  >
                    <div className="relative h-8 w-8 rounded-full overflow-hidden bg-gray-200 shrink-0 flex items-center justify-center font-bold text-xs text-gray-700">
                      {post.originalPost.author?.avatar ? (
                        <Image
                          src={post.originalPost.author.avatar}
                          alt={post.originalPost.author.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <span>{post.originalPost.author?.name?.[0] || 'U'}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate group-hover:underline">
                        {post.originalPost.author?.name}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-[#65676b] dark:text-[#b0b3b8]">
                        {post.originalPost.author?.username && (
                          <span>@{post.originalPost.author.username}</span>
                        )}
                        <span>•</span>
                        <span>{formatDate(post.originalPost.createdAt, locale)}</span>
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Original Post Content */}
                <div>
                  {post.originalPost.type === 'DUA' && (
                    <DuaPostCard
                      post={post.originalPost}
                      isEmbedded
                      onOpenPhoto={handleOpenPhotoFor(post.originalPost)}
                    />
                  )}
                  {post.originalPost.type === 'BLOOD_REQUEST' && (
                    <BloodPostCard
                      post={post.originalPost}
                      isEmbedded
                      onOpenPhoto={handleOpenPhotoFor(post.originalPost)}
                    />
                  )}
                  {post.originalPost.type === 'QUESTION' && (
                    <QuestionPostCard post={post.originalPost} />
                  )}
                  {post.originalPost.type === 'ANNOUNCEMENT' && (
                    <AnnouncementCard post={post.originalPost} />
                  )}
                  {post.originalPost.type === 'TEXT' && (
                    <TextPostCard
                      post={post.originalPost}
                      isEmbedded
                      onOpenPhoto={handleOpenPhotoFor(post.originalPost)}
                    />
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-1.5">
            {post.type === 'DUA' && (
              <DuaPostCard
                post={post}
                onOpenPhoto={handleOpenPhotoFor(post)}
              />
            )}
            {post.type === 'BLOOD_REQUEST' && (
              <BloodPostCard
                post={post}
                onOpenPhoto={handleOpenPhotoFor(post)}
              />
            )}
            {post.type === 'QUESTION' && (
              <div className="px-3 sm:px-4">
                <QuestionPostCard post={post} />
              </div>
            )}
            {post.type === 'ANNOUNCEMENT' && (
              <div className="px-3 sm:px-4">
                <AnnouncementCard post={post} />
              </div>
            )}
            {post.type === 'TEXT' && (
              <TextPostCard
                post={post}
                onOpenPhoto={handleOpenPhotoFor(post)}
              />
            )}
          </div>
        )}
      </div>

      {/* Action Buttons Bar with icons & counts, aligned to start */}
      <div className="flex items-center justify-start gap-4 sm:gap-6 px-3 pt-0 pb-1 text-xs font-semibold border-t border-[#e4e6eb]/70 dark:border-[#393a3b]/70 select-none">
        {/* Reaction (LIKE / Ameen) */}
        <button
          type="button"
          onClick={() => toggleReaction(post.id, !!post.viewer?.hasReacted)}
          className={cn(
            'flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors select-none cursor-pointer',
            post.viewer?.hasReacted
              ? 'text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
              : 'text-[#65676b] hover:bg-[#f0f2f5] hover:text-[#050505] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] dark:hover:text-[#e4e6eb]'
          )}
          title={`${post.stats?.reactionCount || 0} reactions`}
        >
          <Heart
            className={cn(
              'h-4.5 w-4.5 shrink-0',
              post.viewer?.hasReacted &&
                'fill-current text-rose-600 dark:text-rose-400'
            )}
          />
          <span className="font-semibold">
            {post.stats?.reactionCount || 0}
          </span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          className={cn(
            'flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors select-none cursor-pointer',
            showComments
              ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/20'
              : 'text-[#65676b] hover:bg-[#f0f2f5] hover:text-[#050505] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] dark:hover:text-[#e4e6eb]'
          )}
          title={`${post.stats?.commentCount || 0} comments`}
        >
          <MessageCircle className="h-4.5 w-4.5 shrink-0" />
          <span className="font-semibold">
            {post.stats?.commentCount || 0}
          </span>
        </button>

        {/* Save */}
        <button
          type="button"
          onClick={handleToggleSave}
          className={cn(
            'flex items-center gap-1.5 py-1 px-2 rounded-lg transition-colors select-none cursor-pointer',
            post.viewer?.hasSaved
              ? 'text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20'
              : 'text-[#65676b] hover:bg-[#f0f2f5] hover:text-[#050505] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] dark:hover:text-[#e4e6eb]'
          )}
          title={`${post.stats?.saveCount || 0} saves`}
        >
          <Bookmark
            className={cn(
              'h-4.5 w-4.5 shrink-0',
              post.viewer?.hasSaved &&
                'fill-current text-amber-600 dark:text-amber-400'
            )}
          />
          <span className="font-semibold">
            {post.stats?.saveCount || 0}
          </span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 py-1 px-2 text-[#65676b] hover:bg-[#f0f2f5] hover:text-[#050505] rounded-lg transition-colors select-none cursor-pointer dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] dark:hover:text-[#e4e6eb]"
          title={`${post.stats?.shareCount || 0} shares`}
        >
          <Share2 className="h-4.5 w-4.5 shrink-0" />
          <span className="font-semibold">
            {post.stats?.shareCount || 0}
          </span>
        </button>
      </div>

      {/* 5. Inline Comments Section */}
      {showComments && (
        <div className="border-t border-[#e4e6eb] bg-[#f0f2f5]/40 px-3 py-2.5 sm:px-4 space-y-2.5 dark:border-[#393a3b] dark:bg-[#3a3b3c]/20 animate-in fade-in duration-150">
          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2">
            <div
              className={cn(
                'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold text-xs select-none overflow-hidden shadow-xs',
                !user?.avatarUrl
                  ? 'bg-primary-500 text-white'
                  : 'bg-[#f0f2f5] dark:bg-[#3a3b3c]'
              )}
            >
              {user?.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User'}
                  className="h-full w-full object-cover rounded-full"
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <span>
                  {user?.name ? user.name.charAt(0).toUpperCase() : '🕊️'}
                </span>
              )}
            </div>
            <div className="relative flex-1">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  locale === 'bn'
                    ? 'একটি অর্থপূর্ণ মন্তব্য লিখুন...'
                    : 'Write a comment...'
                }
                className="h-8 w-full rounded-full border border-[#e4e6eb] bg-white px-3.5 pr-8 text-xs text-[#050505] placeholder:text-[#65676b] focus:border-primary-500 focus:outline-hidden dark:border-[#393a3b] dark:bg-[#242526] dark:text-[#e4e6eb] dark:placeholder:text-[#b0b3b8]"
              />
              <button
                type="submit"
                disabled={isAddingComment || !commentText.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-primary-500 hover:text-primary-600 disabled:opacity-30 transition-colors p-1"
                title="Send Comment"
              >
                {isAddingComment ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </form>

          {/* Comments List */}
          {isLoadingComments ? (
            <div className="py-2 text-center text-xs text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn' ? 'মন্তব্য লোড হচ্ছে...' : 'Loading comments...'}
            </div>
          ) : comments.length === 0 ? (
            <div className="py-2 text-center text-xs text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn'
                ? 'এখনো কোনো মন্তব্য করা হয়নি। প্রথম মন্তব্যটি করুন!'
                : 'No comments yet. Be the first to comment!'}
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              {comments.map((comment) => {
                const commentAuthorHref = comment.author.username
                  ? ROUTES.USER_PROFILE(comment.author.username)
                  : '#';

                return (
                  <div
                    key={comment.id}
                    className="flex items-start gap-2 text-xs"
                  >
                    <Link
                      href={commentAuthorHref}
                      className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700 font-bold text-[10px] dark:bg-gray-700 dark:text-gray-200 overflow-hidden hover:opacity-90 active:scale-95 transition-all"
                      title={comment.author.name || 'User Profile'}
                    >
                      {comment.author.avatar ? (
                        <Image
                          src={comment.author.avatar}
                          alt={comment.author.name || 'User'}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <span>
                          {comment.author.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </Link>
                    <div className="flex-1 rounded-2xl bg-white px-2 py-1.5 border border-[#e4e6eb] dark:border-[#393a3b] dark:bg-[#242526]">
                      <div className="flex items-center justify-between">
                        <Link
                          href={commentAuthorHref}
                          className="font-bold text-[#050505] hover:underline dark:text-[#e4e6eb] dark:hover:text-white transition-colors"
                        >
                          {comment.author.name}
                        </Link>
                        <span className="text-[10px] text-[#65676b] dark:text-[#b0b3b8]">
                          {formatDate(comment.createdAt, locale)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#050505] dark:text-[#e4e6eb] leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Delete Post Confirmation Dialogue */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#e4e6eb] bg-white p-5 shadow-2xl dark:border-[#393a3b] dark:bg-[#242526] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#050505] dark:text-[#e4e6eb]">
                  {locale === 'bn' ? 'পোস্টটি মুছবেন?' : 'Delete Post?'}
                </h3>
                <p className="text-xs text-[#65676b] dark:text-[#b0b3b8]">
                  {locale === 'bn'
                    ? 'এই কাজটি বাতিল করা যাবে না।'
                    : 'This action cannot be undone.'}
                </p>
              </div>
            </div>

            <p className="mt-3.5 text-xs sm:text-sm text-[#65676b] dark:text-[#b0b3b8] leading-relaxed">
              {locale === 'bn'
                ? 'আপনি কি নিশ্চিত যে এই পোস্টটি স্থায়ীভাবে মুছে ফেলতে চান?'
                : 'Are you sure you want to permanently remove this post?'}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeletingPost}
                onClick={() => setShowDeleteConfirm(false)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-[#65676b] hover:bg-[#f0f2f5] dark:border-gray-700 dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
              >
                {locale === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isDeletingPost}
                onClick={() => {
                  setShowDeleteConfirm(false);
                  soundEffects.playDelete();
                  deletePost(post.id);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
              >
                {isDeletingPost ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{locale === 'bn' ? 'মুছা হচ্ছে...' : 'Deleting...'}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{locale === 'bn' ? 'হ্যাঁ, মুছে ফেলুন' : 'Delete'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal Dialog */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        contentType="POST"
        contentId={targetPostId}
        previewData={sharePreviewData}
      />

      {/* Routine Time Slot Picker Modal */}
      <TimeSlotPicker
        isOpen={isTimePickerOpen}
        onClose={() => setIsTimePickerOpen(false)}
        selectedSlot={currentTimeSlot}
        onSelectSlot={handleSelectTimeSlot}
        onRemove={post.viewer?.hasSaved ? handleRemoveFromSaved : undefined}
        itemTitle={post.dua?.title || post.content?.slice(0, 40) || undefined}
      />

      {/* Fullscreen Photo Lightbox Modal */}
      <PhotoLightboxModal
        isOpen={Boolean(lightboxState)}
        images={lightboxState?.images || []}
        initialIndex={lightboxState?.index || 0}
        authorName={lightboxState?.authorName}
        caption={lightboxState?.caption}
        onClose={() => setLightboxState(null)}
      />

      {/* Edit Post Modal */}
      <EditPostModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        post={post}
      />

      {/* Report Post Modal */}
      <ReportPostModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        post={post}
      />
    </article>
  );
}
