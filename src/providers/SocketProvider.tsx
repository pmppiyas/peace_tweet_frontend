'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Socket } from 'socket.io-client';
import { InfiniteData, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { initSocket, disconnectSocket } from '@/lib/socket/socketClient';
import { useChatStore } from '@/stores/useChatStore';
import {
  ChatMessage,
  ConversationItem,
  MessagesResponse,
} from '@/features/chat/types/chat.types';
import { CONVERSATIONS_QUERY_KEY } from '@/features/chat/hooks/useConversations';
import { MESSAGES_QUERY_KEY } from '@/features/chat/hooks/useChatMessages';
import { playMessageSound } from '@/features/chat/utils/sound';
import { notificationKeys } from '@/features/notifications/hooks/useNotifications';
import { FeedItem, FeedResponse, PostComment } from '@/features/feed/types/feed.types';

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
});

export const useSocketContext = () => useContext(SocketContext);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        disconnectSocket();
        socketRef.current = null;
        setIsConnected(false);
      }
      return;
    }

    const socket = initSocket();
    socketRef.current = socket;
    if (!socket) return;

    if (socket.connected) {
      setIsConnected(true);
    }

    // Listeners
    const handleConnect = () => {
      setIsConnected(true);
      socket.emit('users:get_online');
    };

    if (socket.connected) {
      socket.emit('users:get_online');
    }

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleOnlineList = (userIds: string[]) => {
      useChatStore.getState().setOnlineUserIds(userIds);
    };

    const handleUserStatus = (payload: {
      userId: string;
      status: 'online' | 'offline';
    }) => {
      useChatStore
        .getState()
        .setUserOnlineStatus(payload.userId, payload.status === 'online');
    };

    const handleMessageReceived = (message: ChatMessage) => {
      // 1. Play incoming chime
      playMessageSound();

      const convId = message.conversationId;
      const chatState = useChatStore.getState();
      const currentActiveConvId = chatState.currentActiveConversationId;
      const activeChats = chatState.activeChats;
      const isOpenAndActive =
        currentActiveConvId === convId ||
        activeChats.some((c) => c.conversationId === convId && !c.isMinimized);

      // Acknowledge message delivery back to sender
      socket.emit('message:delivered', {
        conversationId: convId,
        messageId: message.id,
        senderId: message.senderId,
      });

      // If chat is open and active, mark it as read immediately
      if (isOpenAndActive) {
        socket.emit('message:read', {
          conversationId: convId,
          receiverId: message.senderId,
        });
      }

      // 2. Append message to messages cache
      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(convId),
        (old) => {
          const list = old?.messages || old?.items || [];
          if (list.some((m) => m.id === message.id)) return old!;
          const nextList = [...list, message];
          return {
            ...old,
            messages: nextList,
            items: nextList,
            nextCursor: old?.nextCursor ?? null,
          };
        }
      );

      // 3. Update conversations list cache (bump to top & update snippet)
      queryClient.setQueryData<ConversationItem[]>(
        CONVERSATIONS_QUERY_KEY,
        (old = []) => {
          const index = old.findIndex((c) => c.id === convId);
          if (index !== -1) {
            const current = old[index];
            const updated: ConversationItem = {
              ...current,
              lastMessageText: message.text,
              lastMessageAt: message.createdAt,
              unreadCount: isOpenAndActive ? 0 : (current.unreadCount || 0) + 1,
            };
            const nextList = [...old];
            nextList.splice(index, 1);
            return [updated, ...nextList];
          }

          // If conversation wasn't found in current cache, invalidate to fetch fresh
          queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
          return old;
        }
      );
    };

    const handleMessageSent = (message: ChatMessage) => {
      const convId = message.conversationId;

      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(convId),
        (old) => {
          const list = old?.messages || old?.items || [];
          if (list.some((m) => m.id === message.id)) return old!;
          const tempIndex = list.findIndex(
            (m) =>
              m.id.startsWith('temp_') &&
              m.senderId === message.senderId &&
              m.text === message.text
          );
          let nextList: ChatMessage[];
          if (tempIndex !== -1) {
            nextList = [...list];
            nextList[tempIndex] = message;
          } else {
            nextList = [...list, message];
          }
          return {
            ...old,
            messages: nextList,
            items: nextList,
            nextCursor: old?.nextCursor ?? null,
          };
        }
      );
    };

    const handleMessageSeen = (payload: {
      conversationId: string;
      seenBy: string;
      seenAt: string;
    }) => {
      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(payload.conversationId),
        (old) => {
          if (!old) return old!;
          const list = old.messages || old.items || [];
          const updated = list.map((m) =>
            m.senderId === user.id
              ? { ...m, isRead: true, readAt: payload.seenAt }
              : m
          );
          return {
            ...old,
            messages: updated,
            items: updated,
          };
        }
      );
    };

    const handleMessageDelivered = (payload: {
      conversationId: string;
      messageId?: string;
    }) => {
      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(payload.conversationId),
        (old) => {
          if (!old) return old!;
          const list = old.messages || old.items || [];
          const updated = list.map((m) =>
            m.senderId === user.id && !m.isRead
              ? { ...m, isDelivered: true }
              : m
          );
          return {
            ...old,
            messages: updated,
            items: updated,
          };
        }
      );
    };

    const handleMessageTyping = (payload: {
      senderId: string;
      senderName?: string;
      conversationId: string;
      isTyping: boolean;
    }) => {
      if (payload.senderId !== user.id) {
        useChatStore.getState().setTyping(payload.conversationId, {
          senderId: payload.senderId,
          senderName: payload.senderName,
          isTyping: payload.isTyping,
        });
      }
    };

    const handleMessageUpdated = (message: ChatMessage) => {
      const convId = message.conversationId;
      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(convId),
        (old) => {
          if (!old) return old!;
          const list = old.messages || old.items || [];
          const updated = list.map((m) =>
            m.id === message.id ? { ...m, ...message } : m
          );
          return {
            ...old,
            messages: updated,
            items: updated,
          };
        }
      );
    };

    const handleMessageDeleted = (message: ChatMessage) => {
      const convId = message.conversationId;
      queryClient.setQueryData<MessagesResponse>(
        MESSAGES_QUERY_KEY(convId),
        (old) => {
          if (!old) return old!;
          const list = old.messages || old.items || [];
          const updated = list.map((m) =>
            m.id === message.id ? { ...m, ...message, isDeleted: true } : m
          );
          return {
            ...old,
            messages: updated,
            items: updated,
          };
        }
      );
    };

    const handleConversationUpdated = (payload: {
      conversationId: string;
      lastMessageText: string;
      lastMessageAt: string;
      senderId: string;
      unreadDelta?: number;
    }) => {
      queryClient.setQueryData<ConversationItem[]>(
        CONVERSATIONS_QUERY_KEY,
        (old = []) => {
          const index = old.findIndex((c) => c.id === payload.conversationId);
          if (index !== -1) {
            const current = old[index];
            const updated: ConversationItem = {
              ...current,
              lastMessageText: payload.lastMessageText,
              lastMessageAt: payload.lastMessageAt,
            };
            const nextList = [...old];
            nextList.splice(index, 1);
            return [updated, ...nextList];
          }
          queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
          return old;
        }
      );
    };

    // Real-time Notification handlers (deduplicated because backend emits both notification:received and notification:new)
    const handleNotificationReceived = (notification: any) => {
      const notifId = notification?.id;
      if (notifId) {
        if (seenNotificationIdsRef.current.has(notifId)) return;
        seenNotificationIdsRef.current.add(notifId);
        if (seenNotificationIdsRef.current.size > 100) {
          const first = seenNotificationIdsRef.current.values().next().value;
          if (first) seenNotificationIdsRef.current.delete(first);
        }
      }

      // 1. Play incoming notification sound
      playMessageSound();

      // 2. Increment unread count in cache immediately
      queryClient.setQueryData<number>(
        notificationKeys.unreadCount(),
        (old = 0) => old + 1
      );

      // 3. Update notification listing cache immediately (even before dropdown opens)
      queryClient.setQueryData<any>(
        notificationKeys.list(undefined),
        (old: any) => {
          if (!old || !Array.isArray(old?.data)) {
            return {
              success: true,
              data: [notification],
              meta: {
                page: 1,
                limit: 40,
                total: 1,
                totalPages: 1,
                unreadCount: 1,
              },
            };
          }
          if (old.data.some((n: any) => n.id === notification?.id)) return old;
          return {
            ...old,
            data: [notification, ...old.data],
            meta: {
              ...old.meta,
              total: (old.meta?.total || 0) + 1,
              unreadCount: (old.meta?.unreadCount || 0) + 1,
            },
          };
        }
      );

      queryClient.setQueriesData<any>(
        { queryKey: notificationKeys.all },
        (old: any) => {
          if (!old) return old;
          if (Array.isArray(old?.data)) {
            if (old.data.some((n: any) => n.id === notification?.id)) return old;
            return {
              ...old,
              data: [notification, ...old.data],
              meta: {
                ...old.meta,
                total: (old.meta?.total || 0) + 1,
                unreadCount: (old.meta?.unreadCount || 0) + 1,
              },
            };
          }
          return old;
        }
      );

      // 4. Only refetch if the incoming payload is incomplete; otherwise keep instant socket state
      if (!notification?.id || !notification?.actor) {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.unreadCount(),
          refetchType: 'active',
        });
        queryClient.invalidateQueries({
          queryKey: notificationKeys.all,
          refetchType: 'active',
        });
      }
    };

    const updatePostStatsInCaches = (
      postId: string,
      updater: (post: FeedItem) => FeedItem
    ) => {
      const updateInfinite = (oldData?: InfiniteData<FeedResponse>) => {
        if (!oldData?.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: (page.items || []).map((post) =>
              post.id === postId ? updater(post) : post
            ),
          })),
        };
      };

      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['feed'] },
        updateInfinite
      );
      queryClient.setQueriesData<InfiniteData<FeedResponse>>(
        { queryKey: ['groups'] },
        updateInfinite
      );
      queryClient.setQueryData<any>(['post', postId], (old: any) => {
        if (!old) return old;
        if (old?.data?.id === postId) {
          return { ...old, data: updater(old.data) };
        }
        if (old?.id === postId) {
          return updater(old);
        }
        return old;
      });
    };

    const handlePostReactionUpdated = (payload: {
      postId: string;
      reactionCount: number;
      actorId?: string;
      hasReacted?: boolean;
    }) => {
      if (!payload?.postId || typeof payload.reactionCount !== 'number') return;
      updatePostStatsInCaches(payload.postId, (post) => ({
        ...post,
        stats: {
          ...post.stats,
          reactionCount: payload.reactionCount,
        },
        ...(payload.actorId === user.id && typeof payload.hasReacted === 'boolean'
          ? {
              viewer: {
                ...post.viewer,
                hasReacted: payload.hasReacted,
              },
            }
          : {}),
      }));
    };

    const handlePostCommentCreated = (payload: {
      postId: string;
      commentCount: number;
      comment?: PostComment;
    }) => {
      if (!payload?.postId) return;
      if (typeof payload.commentCount === 'number') {
        updatePostStatsInCaches(payload.postId, (post) => ({
          ...post,
          stats: {
            ...post.stats,
            commentCount: payload.commentCount,
          },
        }));
      }
      if (payload.comment?.id && !(payload.comment as any)?.parentId) {
        queryClient.setQueryData<PostComment[]>(
          ['comments', payload.postId],
          (old) => {
            if (!Array.isArray(old)) return old;
            if (old.some((c) => c.id === payload.comment!.id)) return old;
            return [payload.comment!, ...old];
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: ['comments', payload.postId] });
    };

    const handlePostCommentDeleted = (payload: {
      postId: string;
      commentCount: number;
      commentId: string;
      deletedIds?: string[];
    }) => {
      if (!payload?.postId) return;
      if (typeof payload.commentCount === 'number') {
        updatePostStatsInCaches(payload.postId, (post) => ({
          ...post,
          stats: {
            ...post.stats,
            commentCount: payload.commentCount,
          },
        }));
      }
      const deletedSet = new Set(
        payload.deletedIds && payload.deletedIds.length > 0
          ? payload.deletedIds
          : payload.commentId
            ? [payload.commentId]
            : []
      );
      if (deletedSet.size > 0) {
        queryClient.setQueryData<PostComment[]>(
          ['comments', payload.postId],
          (old) => {
            if (!Array.isArray(old)) return old;
            return old.filter((c) => !deletedSet.has(c.id));
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: ['comments', payload.postId] });
    };

    const handleNotificationUnreadCount = (payload: { unreadCount: number }) => {
      if (typeof payload?.unreadCount === 'number') {
        queryClient.setQueryData<number>(
          notificationKeys.unreadCount(),
          payload.unreadCount
        );
      }
    };

    const handlePointsEarned = (payload: any) => {
      if (!payload || typeof payload.pointsDelta !== 'number') return;
      const current = useAuthStore.getState().user;
      if (current) {
        useAuthStore.getState().setUser({
          ...current,
          points:
            typeof payload.totalPoints === 'number'
              ? payload.totalPoints
              : (current.points ?? 0) + payload.pointsDelta,
          lifetimePoints:
            typeof payload.lifetimePoints === 'number'
              ? payload.lifetimePoints
              : (current.lifetimePoints ?? 0) + payload.pointsDelta,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['points'] });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('users:online_list', handleOnlineList);
    socket.on('user:status', handleUserStatus);
    socket.on('message:received', handleMessageReceived);
    socket.on('message:sent', handleMessageSent);
    socket.on('message:delivered', handleMessageDelivered);
    socket.on('message:seen', handleMessageSeen);
    socket.on('message:typing', handleMessageTyping);
    socket.on('message:updated', handleMessageUpdated);
    socket.on('message:deleted', handleMessageDeleted);
    socket.on('conversation:updated', handleConversationUpdated);
    socket.on('notification:received', handleNotificationReceived);
    socket.on('notification:new', handleNotificationReceived);
    socket.on('notification:unread_count', handleNotificationUnreadCount);
    socket.on('points:earned', handlePointsEarned);
    socket.on('post:reaction_updated', handlePostReactionUpdated);
    socket.on('post:comment_created', handlePostCommentCreated);
    socket.on('post:comment_deleted', handlePostCommentDeleted);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('users:online_list', handleOnlineList);
      socket.off('user:status', handleUserStatus);
      socket.off('message:received', handleMessageReceived);
      socket.off('message:sent', handleMessageSent);
      socket.off('message:delivered', handleMessageDelivered);
      socket.off('message:seen', handleMessageSeen);
      socket.off('message:typing', handleMessageTyping);
      socket.off('message:updated', handleMessageUpdated);
      socket.off('message:deleted', handleMessageDeleted);
      socket.off('conversation:updated', handleConversationUpdated);
      socket.off('notification:received', handleNotificationReceived);
      socket.off('notification:new', handleNotificationReceived);
      socket.off('notification:unread_count', handleNotificationUnreadCount);
      socket.off('points:earned', handlePointsEarned);
      socket.off('post:reaction_updated', handlePostReactionUpdated);
      socket.off('post:comment_created', handlePostCommentCreated);
      socket.off('post:comment_deleted', handlePostCommentDeleted);
    };
  }, [isAuthenticated, user, queryClient]);

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
