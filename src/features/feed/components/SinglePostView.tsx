'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { InfiniteData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Sidebar } from '@/components/layout/Sidebar';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { ROUTES } from '@/constants/routes';
import { useLanguage } from '@/providers/LanguageProvider';
import { duaApi } from '@/features/dua/api/dua.api';
import { feedApi } from '@/features/feed/api/feed.api';
import { useFeed } from '@/features/feed/hooks/useFeed';
import {
  FeedItem as FeedItemType,
  FeedResponse,
} from '@/features/feed/types/feed.types';
import { FeedList } from './FeedList';
import { FeedSkeleton } from './FeedSkeleton';
import { Dua } from '@/types/dua.types';

function mapDuaToFeedItem(dua: Dua & { createdBy?: any }): FeedItemType {
  return {
    id: dua.id,
    type: 'DUA',
    content: null,
    createdAt: dua.createdAt,
    author: {
      id: dua.createdBy?.id || dua.createdById || 'peacetweet',
      name: dua.createdBy?.name || 'PeaceTweet',
      username: dua.createdBy?.username || 'peacetweet',
      avatar: dua.createdBy?.avatarUrl || null,
      userStatus: dua.createdBy?.userStatus,
    },
    duaId: dua.id,
    dua: {
      id: dua.id,
      title: dua.title,
      fadilah: dua.fadilah,
      transliteration: dua.transliteration,
      meaning: dua.meaning,
      meaningBangla: dua.meaningBangla,
      arabicText: dua.arabicText,
      references: dua.references || [],
      audios: dua.audios || [],
    },
    stats: {
      reactionCount: 0,
      commentCount: 0,
      saveCount: 0,
      shareCount: 0,
    },
    viewer: {
      hasReacted: false,
      hasSaved: Boolean(dua.isSaved),
    },
  };
}

interface SinglePostViewProps {
  id: string;
  mode: 'post' | 'dua';
}

export function SinglePostView({ id, mode }: SinglePostViewProps) {
  const { t, locale } = useLanguage();
  const queryClient = useQueryClient();

  const findInFeedCache = (): FeedItemType | undefined => {
    const cachedFeeds = queryClient.getQueriesData<InfiniteData<FeedResponse>>({
      queryKey: ['feed'],
    });
    for (const [, data] of cachedFeeds) {
      const items = data?.pages?.flatMap((page) => page?.items || []) || [];
      const found = items.find(
        (p) =>
          p?.id === id ||
          (mode === 'dua' && (p?.duaId === id || p?.dua?.id === id)),
      );
      if (found) return found;
    }
    return undefined;
  };

  const {
    data: post,
    isLoading,
    isError,
  } = useQuery<FeedItemType | null>({
    queryKey: [mode === 'post' ? 'post' : 'dua-post', id],
    enabled: Boolean(id),
    initialData: () => findInFeedCache(),
    queryFn: async () => {
      if (mode === 'post') {
        const res = await feedApi.getPost(id);
        return res.data || null;
      }

      const [feedResult, duaResult] = await Promise.allSettled([
        feedApi.getFeed({ type: 'DUA', limit: 50 }),
        duaApi.getDuaById(id),
      ]);

      if (feedResult.status === 'fulfilled') {
        const items = feedResult.value?.data?.items || [];
        const matched = items.find(
          (p) => p?.id === id || p?.duaId === id || p?.dua?.id === id,
        );
        if (matched) return matched;
      }

      if (duaResult.status === 'fulfilled' && duaResult.value?.data) {
        return mapDuaToFeedItem(duaResult.value.data as Dua & { createdBy?: any });
      }

      try {
        const postRes = await feedApi.getPost(id);
        return postRes.data || null;
      } catch {
        return null;
      }
    },
  });

  const { data: duaFeedData } = useFeed({ type: 'DUA', limit: 50 });
  const {
    data: generalFeedData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useFeed();

  const combinedPosts = useMemo(() => {
    if (!post) return [];

    const result: FeedItemType[] = [post];
    const seenIds = new Set<string>([post.id]);

    const addUnique = (item?: FeedItemType | null) => {
      if (!item?.id || seenIds.has(item.id)) return;
      seenIds.add(item.id);
      result.push(item);
    };

    // If viewing a Dua post, show the remaining most-liked Duas below it first
    if (mode === 'dua' || post.type === 'DUA') {
      const rawDuas =
        duaFeedData?.pages?.flatMap((page) => page?.items || []) || [];
      const sortedDuas = [...rawDuas]
        .filter((p) => p?.id && p.type === 'DUA')
        .sort((a, b) => {
          const likesDiff =
            (b.stats?.reactionCount || 0) - (a.stats?.reactionCount || 0);
          if (likesDiff !== 0) return likesDiff;
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });

      const clickedIdx = sortedDuas.findIndex(
        (p) =>
          p.id === post.id ||
          (post.duaId && p.duaId === post.duaId) ||
          (post.dua?.id && p.dua?.id === post.dua.id),
      );

      if (clickedIdx >= 0) {
        sortedDuas.slice(clickedIdx + 1).forEach(addUnique);
        sortedDuas.slice(0, clickedIdx).forEach(addUnique);
      } else {
        sortedDuas.forEach(addUnique);
      }
    }

    // Continue with remaining feed posts for seamless scrolling
    const generalItems =
      generalFeedData?.pages?.flatMap((page) => page?.items || []) || [];
    generalItems.forEach(addUnique);

    return result;
  }, [post, mode, duaFeedData, generalFeedData]);

  const breadcrumbTitle =
    post?.dua?.title ||
    post?.content ||
    post?.dua?.meaningBangla ||
    post?.dua?.meaning ||
    (locale === 'bn' ? 'পোস্ট' : 'Post');

  return (
    <div className="h-[calc(100vh-3.5rem)] overflow-hidden bg-[#f0f2f5] dark:bg-[#18191a]">
      <Container size="lg" className="h-full px-0 sm:px-0 md:px-0 lg:px-6">
        <div className="flex h-full justify-between gap-0 lg:gap-6">
          <Sidebar />

          <main className="flex-1 w-full min-w-0 h-full overflow-y-auto overscroll-contain no-scrollbar scrollbar-none pt-2 sm:pt-4 pb-[68px] sm:pb-8 px-0">
            <div className="w-full max-w-[720px] mx-auto space-y-3">
              <div className="px-3 sm:px-0">
                <Breadcrumbs
                  items={[
                    { label: t('nav.home'), href: ROUTES.HOME },
                    { label: breadcrumbTitle },
                  ]}
                />
              </div>

              {isLoading ? (
                <div className="w-full bg-white dark:bg-[#242526] rounded-none sm:rounded-2xl border-y sm:border border-[#e4e6eb] dark:border-[#393a3b] shadow-none sm:shadow-2xs overflow-hidden">
                  <FeedSkeleton />
                </div>
              ) : isError || !post ? (
                <div className="mx-2 sm:mx-0 rounded-2xl border border-[#e4e6eb] dark:border-[#393a3b] bg-white dark:bg-[#242526] p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#65676b] dark:text-[#b0b3b8]">
                    {locale === 'bn'
                      ? 'পোস্টটি খুঁজে পাওয়া যায়নি।'
                      : 'Post not found.'}
                  </p>
                  <Link
                    href={ROUTES.HOME}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>
                      {locale === 'bn' ? 'হোম ফিডে ফিরুন' : 'Back to Home'}
                    </span>
                  </Link>
                </div>
              ) : (
                <div className="w-full bg-white dark:bg-[#242526] rounded-none sm:rounded-2xl border-y sm:border border-[#e4e6eb] dark:border-[#393a3b] shadow-none sm:shadow-2xs overflow-hidden transition-all">
                  <FeedList
                    items={combinedPosts}
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    fetchNextPage={fetchNextPage}
                  />
                </div>
              )}
            </div>
          </main>

          <RightSidebar />
        </div>
      </Container>
    </div>
  );
}
