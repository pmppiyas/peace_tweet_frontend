'use client';

import { InfiniteData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { feedApi } from '../api/feed.api';
import { FeedItem, FeedResponse, PostComment } from '../types/feed.types';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { soundEffects } from '@/lib/sound/soundEffects';

export function useComments(postId: string, isEnabled = false) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const updatePostCommentCountInCache = (
    updater: (currentCount: number) => number,
  ) => {
    const updateInfinite = (oldData?: InfiniteData<FeedResponse>) => {
      if (!oldData?.pages) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: (page.items || []).map((post: FeedItem) =>
            post.id === postId
              ? {
                  ...post,
                  stats: {
                    ...post.stats,
                    commentCount: updater(post.stats?.commentCount || 0),
                  },
                }
              : post,
          ),
        })),
      };
    };

    queryClient.setQueriesData<InfiniteData<FeedResponse>>(
      { queryKey: ['feed'] },
      updateInfinite,
    );
    queryClient.setQueriesData<InfiniteData<FeedResponse>>(
      { queryKey: ['groups'] },
      updateInfinite,
    );
    queryClient.setQueryData<any>(['post', postId], (old: any) => {
      if (!old) return old;
      if (old?.data?.id === postId) {
        return {
          ...old,
          data: {
            ...old.data,
            stats: {
              ...old.data.stats,
              commentCount: updater(old.data.stats?.commentCount || 0),
            },
          },
        };
      }
      if (old?.id === postId) {
        return {
          ...old,
          stats: {
            ...old.stats,
            commentCount: updater(old.stats?.commentCount || 0),
          },
        };
      }
      return old;
    });
  };

  const commentsQuery = useQuery({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const res = await feedApi.getComments(postId);
      return res.data;
    },
    enabled: isEnabled,
    staleTime: 1000 * 60,
  });

  const createCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        throw new Error('Please sign in to comment.');
      }
      return feedApi.createComment(postId, content);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['feed'] });
      await queryClient.cancelQueries({ queryKey: ['groups'] });
      const previousFeed = queryClient.getQueriesData({ queryKey: ['feed'] });
      const previousGroups = queryClient.getQueriesData({ queryKey: ['groups'] });
      const previousPost = queryClient.getQueryData(['post', postId]);

      updatePostCommentCountInCache((count) => count + 1);
      return { previousFeed, previousGroups, previousPost };
    },
    onError: (_err, _content, context) => {
      context?.previousFeed?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      context?.previousGroups?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      if (context?.previousPost !== undefined) {
        queryClient.setQueryData(['post', postId], context.previousPost);
      }
    },
    onSuccess: (res) => {
      soundEffects.playPost();
      const createdComment = res?.data?.comment;
      const serverCount = res?.data?.commentCount;

      if (createdComment?.id) {
        queryClient.setQueryData<PostComment[]>(['comments', postId], (old = []) => {
          if (old.some((c) => c.id === createdComment.id)) return old;
          return [createdComment, ...old];
        });
      }

      if (typeof serverCount === 'number') {
        updatePostCommentCountInCache(() => serverCount);
      }

      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
    },
  });

  return {
    comments: commentsQuery.data || [],
    isLoading: commentsQuery.isLoading,
    isError: commentsQuery.isError,
    addComment: createCommentMutation.mutateAsync,
    isAddingComment: createCommentMutation.isPending,
  };
}
