import { create } from 'zustand';
import { FeedItem, PostType } from '@/features/feed/types/feed.types';

export type ComposerMode = 'TEXT' | 'DUA' | 'BLOOD_REQUEST';
export type ComposerAction = 'photo' | 'feeling' | null;

export interface ComposerGroupContext {
  id: string;
  name: string;
  slug?: string;
}

export interface OpenComposerOptions {
  mode?: ComposerMode;
  action?: ComposerAction;
  group?: ComposerGroupContext | null;
  editingPost?: FeedItem | null;
}

interface UiState {
  isSidebarOpen: boolean;
  isSearchModalOpen: boolean;
  fontSize: 'normal' | 'large' | 'extra-large';
  isUploadingPost: boolean;
  uploadingMessage?: string;
  isPostUploadSuccess: boolean;
  postSuccessMessage?: string;
  isMobileComposerOpen: boolean;
  composerInitialMode: ComposerMode;
  composerInitialAction: ComposerAction;
  composerGroupContext: ComposerGroupContext | null;
  composerEditingPost: FeedItem | null;
  isMenuDrawerOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  setSearchModalOpen: (isOpen: boolean) => void;
  setMenuDrawerOpen: (isOpen: boolean) => void;
  setFontSize: (size: 'normal' | 'large' | 'extra-large') => void;
  setIsUploadingPost: (isUploadingPost: boolean, message?: string) => void;
  triggerPostSuccess: (message?: string) => void;
  setMobileComposerOpen: (isOpen: boolean) => void;
  openComposer: (options?: OpenComposerOptions) => void;
  closeComposer: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSidebarOpen: true,
  isSearchModalOpen: false,
  fontSize: 'normal',
  isUploadingPost: false,
  uploadingMessage: undefined,
  isPostUploadSuccess: false,
  postSuccessMessage: undefined,
  isMobileComposerOpen: false,
  composerInitialMode: 'TEXT',
  composerInitialAction: null,
  composerGroupContext: null,
  composerEditingPost: null,
  isMenuDrawerOpen: false,

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
  setSearchModalOpen: (isSearchModalOpen) => set({ isSearchModalOpen }),
  setMenuDrawerOpen: (isMenuDrawerOpen) => set({ isMenuDrawerOpen }),
  setFontSize: (fontSize) => set({ fontSize }),
  setIsUploadingPost: (isUploadingPost, message) =>
    set({ isUploadingPost, uploadingMessage: message }),
  triggerPostSuccess: (message = 'Posted successfully!') => {
    set({ isPostUploadSuccess: true, postSuccessMessage: message });
    setTimeout(() => {
      set({ isPostUploadSuccess: false, postSuccessMessage: undefined });
    }, 4000);
  },
  setMobileComposerOpen: (isMobileComposerOpen) =>
    set(() => ({
      isMobileComposerOpen,
      ...(isMobileComposerOpen
        ? {}
        : {
            composerInitialMode: 'TEXT',
            composerInitialAction: null,
            composerGroupContext: null,
            composerEditingPost: null,
          }),
    })),
  openComposer: (options) =>
    set({
      isMobileComposerOpen: true,
      composerInitialMode: options?.mode || 'TEXT',
      composerInitialAction: options?.action || null,
      composerGroupContext: options?.group || null,
      composerEditingPost: options?.editingPost || null,
    }),
  closeComposer: () =>
    set({
      isMobileComposerOpen: false,
      composerInitialMode: 'TEXT',
      composerInitialAction: null,
      composerGroupContext: null,
      composerEditingPost: null,
    }),
}));

export type { PostType };
