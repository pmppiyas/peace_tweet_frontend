'use client';

import { useEffect } from 'react';
import { FeedItem } from '../types/feed.types';
import { useUiStore, ComposerMode } from '@/stores/uiStore';

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: FeedItem;
}

export function EditPostModal({ isOpen, onClose, post }: EditPostModalProps) {
  const openComposer = useUiStore((s) => s.openComposer);

  useEffect(() => {
    if (isOpen && post) {
      const mode: ComposerMode =
        post.type === 'BLOOD_REQUEST' ||
        Boolean(post.bloodRequest) ||
        Boolean(post.bloodRequestId)
          ? 'BLOOD_REQUEST'
          : post.type === 'DUA' ||
              Boolean(post.dua) ||
              Boolean(post.duaId)
            ? 'DUA'
            : 'TEXT';

      onClose();
      openComposer({
        mode,
        editingPost: post,
      });
    }
  }, [isOpen, post, onClose, openComposer]);

  return null;
}
