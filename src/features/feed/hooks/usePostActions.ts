'use client';

import { useMutation, useQueryClient, InfiniteData } from '@tanstack/react-query';
import { feedApi } from '../api/feed.api';
import { CreatePostInput, FeedItem, FeedResponse, UpdatePostInput } from '../types/feed.types';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { soundEffects } from '@/lib/sound/soundEffects';

export function usePostActions() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Helper to optimistically update a post across all cached infinite feed and group pages
  const updateFeedCache = (
    postId: string,
    updater: (post: FeedItem) => FeedItem,
  ) => {
    const updateInfiniteData = (oldData?: InfiniteData<FeedResponse>) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          items: page.items.map((post) =>
            post.id === postId ? updater(post) : post,
          ),
        })),
      };
    };

    queryClient.setQueriesData<InfiniteData<FeedResponse>>(
      { queryKey: ['feed'] },
      updateInfiniteData,
    );
    queryClient.setQueriesData<InfiniteData<FeedResponse>>(
      { queryKey: ['groups'] },
      updateInfiniteData,
    );
  };

  // Optimistic Reaction Mutation (LIKE)
  const reactMutation = useMutation({
    mutationFn: async ({
      postId,
      hasReacted,
    }: {
      postId: string;
      hasReacted: boolean;
    }) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        throw new Error('Please login to react to posts');
      }
      if (hasReacted) {
        return feedApi.unreactToPost(postId);
      } else {
        return feedApi.reactToPost(postId);
      }
    },
    onMutate: async ({ postId, hasReacted }) => {
      if (!hasReacted) {
        soundEffects.playReaction();
      }
      await queryClient.cancelQueries({ queryKey: ['feed'] });
      await queryClient.cancelQueries({ queryKey: ['groups'] });

      const previousFeed = queryClient.getQueriesData({ queryKey: ['feed'] });
      const previousGroups = queryClient.getQueriesData({ queryKey: ['groups'] });
      const previousPost = queryClient.getQueryData(['post', postId]);

      updateFeedCache(postId, (post) => ({
        ...post,
        stats: {
          ...post.stats,
          reactionCount: Math.max(
            0,
            (post.stats?.reactionCount || 0) + (hasReacted ? -1 : 1),
          ),
        },
        viewer: {
          ...post.viewer,
          hasReacted: !hasReacted,
        },
      }));

      queryClient.setQueryData<any>(['post', postId], (old: any) => {
        if (!old) return old;
        const apply = (p: FeedItem): FeedItem => ({
          ...p,
          stats: {
            ...p.stats,
            reactionCount: Math.max(
              0,
              (p.stats?.reactionCount || 0) + (hasReacted ? -1 : 1),
            ),
          },
          viewer: {
            ...p.viewer,
            hasReacted: !hasReacted,
          },
        });
        if (old?.data?.id === postId) return { ...old, data: apply(old.data) };
        if (old?.id === postId) return apply(old);
        return old;
      });

      return { previousFeed, previousGroups, previousPost };
    },
    onSuccess: (response, { postId }) => {
      const serverData = response?.data;
      if (serverData && typeof serverData.reactionCount === 'number') {
        updateFeedCache(postId, (post) => ({
          ...post,
          stats: {
            ...post.stats,
            reactionCount: serverData.reactionCount,
          },
          viewer: {
            ...post.viewer,
            hasReacted: Boolean(serverData.hasReacted),
          },
        }));
      }
    },
    onError: (_err, { postId }, context) => {
      if (context?.previousFeed) {
        context.previousFeed.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousGroups) {
        context.previousGroups.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousPost !== undefined) {
        queryClient.setQueryData(['post', postId], context.previousPost);
      }
    },
    onSettled: (_data, _err, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['dua-post'] });
    },
  });

  // Optimistic Save/Bookmark Mutation
  const saveMutation = useMutation({
    mutationFn: async ({
      postId,
      hasSaved,
    }: {
      postId: string;
      hasSaved: boolean;
    }) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        throw new Error('Please login to save posts');
      }
      if (hasSaved) {
        return feedApi.unsavePost(postId);
      } else {
        return feedApi.savePost(postId);
      }
    },
    onMutate: async ({ postId, hasSaved }) => {
      if (!hasSaved) {
        soundEffects.playSave();
      }
      await queryClient.cancelQueries({ queryKey: ['feed'] });

      const previousFeed = queryClient.getQueriesData({ queryKey: ['feed'] });

      // Optimistically update
      updateFeedCache(postId, (post) => ({
        ...post,
        stats: {
          ...post.stats,
          saveCount: Math.max(0, (post.stats.saveCount || 0) + (hasSaved ? -1 : 1)),
        },
        viewer: {
          ...post.viewer,
          hasSaved: !hasSaved,
        },
      }));

      queryClient.setQueryData<any>(['post', postId], (old: any) => {
        if (!old) return old;
        const apply = (p: FeedItem): FeedItem => ({
          ...p,
          stats: {
            ...p.stats,
            saveCount: Math.max(0, (p.stats?.saveCount || 0) + (hasSaved ? -1 : 1)),
          },
          viewer: {
            ...p.viewer,
            hasSaved: !hasSaved,
          },
        });
        if (old?.data?.id === postId) return { ...old, data: apply(old.data) };
        if (old?.id === postId) return apply(old);
        return old;
      });

      return { previousFeed };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousFeed) {
        context.previousFeed.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSettled: (_data, _err, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['saved-items'] });
      queryClient.invalidateQueries({ queryKey: ['saved-duas'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['dua-post'] });
    },
  });

  // Create Post Mutation
  const createPostMutation = useMutation({
    mutationFn: async (input: CreatePostInput) => {
      return feedApi.createPost(input);
    },
    onSuccess: (response) => {
      soundEffects.playPost();
      const newPost = response?.data;
      if (newPost) {
        queryClient.setQueriesData<InfiniteData<FeedResponse>>(
          { queryKey: ['feed'] },
          (oldData) => {
            if (!oldData || !oldData.pages || oldData.pages.length === 0) {
              return oldData;
            }
            return {
              ...oldData,
              pages: oldData.pages.map((page, idx) => {
                if (idx === 0) {
                  const existingItems = page.items || [];
                  const filtered = existingItems.filter((p) => p.id !== newPost.id);
                  return {
                    ...page,
                    items: [newPost, ...filtered],
                  };
                }
                return page;
              }),
            };
          },
        );
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  // Helper to remove a post and update share references across cached infinite data
  const removePostFromInfiniteData = (
    oldData: InfiniteData<FeedResponse> | undefined,
    postId: string,
  ): InfiniteData<FeedResponse> | undefined => {
    if (!oldData?.pages) return oldData;
    let originalPostId: string | null = null;
    for (const page of oldData.pages) {
      const found = (page.items || []).find((p) => p.id === postId);
      if (found?.originalPostId) {
        originalPostId = found.originalPostId;
        break;
      }
    }

    return {
      ...oldData,
      pages: oldData.pages.map((page) => ({
        ...page,
        items: (page.items || [])
          .filter((p) => p.id !== postId)
          .map((p) => {
            if (
              originalPostId &&
              (p.id === originalPostId || p.originalPostId === originalPostId)
            ) {
              return {
                ...p,
                stats: {
                  ...p.stats,
                  shareCount: Math.max(0, (p.stats.shareCount || 0) - 1),
                },
              };
            }
            if (p.originalPostId === postId) {
              return {
                ...p,
                originalPost: {
                  ...(p.originalPost || ({} as any)),
                  isUnavailable: true,
                },
              };
            }
            return p;
          }),
      })),
    };
  };

  // Delete Post Mutation (optimistic: hide immediately, roll back on failure)
  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return feedApi.deletePost(postId);
    },
    onMutate: async (postId: string) => {
      soundEffects.playDelete();
      await queryClient.cancelQueries({ queryKey: ['feed'] });
      await queryClient.cancelQueries({ queryKey: ['groups'] });

      const previousFeed = queryClient.getQueriesData({ queryKey: ['feed'] });
      const previousGroups = queryClient.getQueriesData({ queryKey: ['groups'] });

      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['feed'] },
        (old) => removePostFromInfiniteData(old, postId),
      );
      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['groups'] },
        (old) => removePostFromInfiniteData(old, postId),
      );

      return { previousFeed, previousGroups };
    },
    onSuccess: (_data, postId) => {
      // Re-enforce removal across feed and groups
      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['feed'] },
        (old) => removePostFromInfiniteData(old, postId),
      );
      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['groups'] },
        (old) => removePostFromInfiniteData(old, postId),
      );
    },
    onError: (err: any, postId, context) => {
      // If 404, post was already deleted on server! Do NOT restore or alert.
      if (err?.response?.status === 404) {
        queryClient.setQueriesData<InfiniteData<FeedResponse>>(
          { queryKey: ['feed'] },
          (old) => removePostFromInfiniteData(old, postId),
        );
        return;
      }

      // Restore previous feed if deletion truly failed (e.g. 403 Forbidden or network issue)
      context?.previousFeed?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      context?.previousGroups?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      const message = err?.response
        ? err.response.data?.message || 'Failed to delete the post. Please try again.'
        : 'Cannot reach the server. Please check your connection and try again.';
      if (typeof window !== 'undefined') {
        window.alert(message);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['saved-items'] });
      queryClient.invalidateQueries({ queryKey: ['saved-duas'] });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({
      postId,
      input,
    }: {
      postId: string;
      input: UpdatePostInput;
    }) => {
      return feedApi.updatePost(postId, input);
    },
    onSuccess: (response, { postId, input }) => {
      const updated = response?.data;
      updateFeedCache(postId, (existing) => {
        const hasValidBlood =
          updated?.bloodRequest && !(updated.bloodRequest as any).isUnavailable;

        return {
          ...existing,
          ...(updated || {}),
          content:
            updated?.content !== undefined
              ? updated.content
              : input.content ?? existing.content,
          mediaUrls:
            updated?.mediaUrls !== undefined
              ? updated.mediaUrls
              : input.mediaUrls ?? existing.mediaUrls,
          mediaLayout:
            updated?.mediaLayout ?? input.mediaLayout ?? existing.mediaLayout,
          feeling:
            updated?.feeling !== undefined
              ? updated.feeling
              : input.feeling ?? existing.feeling,
          bloodRequest: hasValidBlood
            ? updated?.bloodRequest
            : existing.bloodRequest,
          dua: updated?.dua ?? existing.dua,
          author: updated?.author ?? existing.author,
        };
      });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
    },
  });

  return {
    toggleReaction: (postId: string, currentStatus: boolean) =>
      reactMutation.mutate({ postId, hasReacted: currentStatus }),
    toggleSave: (postId: string, currentStatus: boolean) =>
      saveMutation.mutate({ postId, hasSaved: currentStatus }),
    createPost: createPostMutation.mutateAsync,
    updatePost: updatePostMutation.mutateAsync,
    // Uses mutate (not mutateAsync) so failures are handled in onError and never become unhandled rejections
    deletePost: (postId: string) => deletePostMutation.mutate(postId),
    isCreatingPost: createPostMutation.isPending,
    isUpdatingPost: updatePostMutation.isPending,
    isDeletingPost: deletePostMutation.isPending,
  };
}
