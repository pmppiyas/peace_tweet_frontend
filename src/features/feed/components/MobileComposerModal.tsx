/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertCircle,
  Globe,
  Users,
  ChevronDown,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { usePostActions } from '../hooks/usePostActions';
import { uploadsApi } from '@/features/uploads/api/uploads.api';
import { groupsApi } from '@/features/groups/api/groups.api';
import { groupsKeys } from '@/features/groups/hooks/query-keys';
import { useLanguage } from '@/providers/LanguageProvider';
import { useToast } from '@/providers/ToastProvider';
import { useUiStore, ComposerMode } from '@/stores/uiStore';
import { getFeelingById } from '../constants/feelings';
import {
  PostBackgroundOption,
  POST_BACKGROUND_PREFIX,
  getPostBackgroundById,
} from '../constants/postBackgrounds';
import { soundEffects } from '@/lib/sound/soundEffects';
import { cn } from '@/lib/utils/cn';
import {
  MobileTextComposer,
  MobileDuaComposer,
  MobileBloodComposer,
  ComposerHeader,
  ComposerBottomBar,
  ComposerFeelingsModal,
  ComposerBackgroundSheetModal,
  useBloodComposerForm,
} from './composer';

export interface MobileComposerModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function MobileComposerModal({
  isOpen: propIsOpen,
  onClose: propOnClose,
}: MobileComposerModalProps = {}) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { createPost, updatePost } = usePostActions();
  const { showToast } = useToast();
  const {
    isMobileComposerOpen,
    composerInitialMode,
    composerInitialAction,
    composerGroupContext,
    composerEditingPost,
    closeComposer,
    setIsUploadingPost,
    triggerPostSuccess,
  } = useUiStore();
  const { locale } = useLanguage();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isMobileComposerOpen;
  const isEditing = Boolean(composerEditingPost);

  const [mounted, setMounted] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Mode & Text State
  const [postType, setPostType] = useState<ComposerMode>('TEXT');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Photos & Styled Background State
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaLayout, setMediaLayout] = useState<'COLLAGE' | 'SWIPE'>('COLLAGE');
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [selectedBackground, setSelectedBackground] =
    useState<PostBackgroundOption | null>(null);
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [showBackgroundSheet, setShowBackgroundSheet] = useState(false);

  // Feelings
  const [feeling, setFeeling] = useState<string | null>(null);
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);

  // Dua Fields
  const [duaTitle, setDuaTitle] = useState('');
  const [duaArabicText, setDuaArabicText] = useState('');
  const [duaTransliteration, setDuaTransliteration] = useState('');
  const [duaMeaning, setDuaMeaning] = useState('');
  const [duaFadilah, setDuaFadilah] = useState('');

  // Shared Blood Request State
  const bloodForm = useBloodComposerForm(user);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canvasScrollRef = useRef<HTMLDivElement>(null);

  const selectedFeeling = getFeelingById(feeling);
  const isShortText = content.length < 85 && mediaUrls.length === 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const focusContentInput = () => {
    textareaRef.current?.focus();
  };

  // Sync initial mode/action or edit post hydration on modal open & animate
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setErrorMessage(null);

      if (composerEditingPost) {
        const isBlood =
          composerEditingPost.type === 'BLOOD_REQUEST' ||
          Boolean(composerEditingPost.bloodRequest) ||
          Boolean(composerEditingPost.bloodRequestId);

        const isDua =
          composerEditingPost.type === 'DUA' ||
          Boolean(composerEditingPost.dua) ||
          Boolean(composerEditingPost.duaId);

        if (isBlood) {
          setPostType('BLOOD_REQUEST');
          bloodForm.hydrate(composerEditingPost.bloodRequest);
          setContent(composerEditingPost.content || '');
        } else if (isDua) {
          setPostType('DUA');
          const duaObj = composerEditingPost.dua;
          const extractedTitle =
            duaObj?.title ||
            composerEditingPost.content?.replace(/^🌙\s*/, '') ||
            '';
          setDuaTitle(extractedTitle);
          setDuaMeaning(duaObj?.meaningBangla || duaObj?.meaning || '');
          setDuaTransliteration(duaObj?.transliteration || '');
          setDuaArabicText(duaObj?.arabicText || '');
          setDuaFadilah(duaObj?.fadilah || '');
        } else {
          setPostType('TEXT');
          setContent(composerEditingPost.content || '');
          setMediaUrls(composerEditingPost.mediaUrls || []);
          setMediaLayout(
            composerEditingPost.mediaLayout === 'SWIPE' ? 'SWIPE' : 'COLLAGE'
          );
          const existingBg = getPostBackgroundById(
            composerEditingPost.mediaLayout
          );
          if (existingBg) {
            setSelectedBackground(existingBg);
            setShowBackgroundPicker(true);
          } else {
            setSelectedBackground(null);
            setShowBackgroundPicker(false);
          }
        }
        setFeeling(composerEditingPost.feeling || null);
      } else {
        const targetMode = composerInitialMode || 'TEXT';
        setPostType(targetMode);

        if (composerInitialAction === 'photo') {
          setTimeout(() => {
            fileInputRef.current?.click();
          }, 250);
        } else if (composerInitialAction === 'feeling') {
          setTimeout(() => {
            setShowFeelingPicker(true);
          }, 180);
        } else if (targetMode === 'TEXT') {
          setTimeout(() => {
            textareaRef.current?.focus();
          }, 220);
        }
      }

      const frame = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      document.body.style.overflow = 'hidden';

      return () => {
        cancelAnimationFrame(frame);
      };
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 280);
      document.body.style.overflow = '';
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isOpen,
    composerEditingPost,
    composerInitialMode,
    composerInitialAction,
  ]);

  // Auto-focus input when a background style is picked
  useEffect(() => {
    if (isOpen && selectedBackground && selectedBackground.type !== 'none') {
      const t = setTimeout(() => {
        focusContentInput();
      }, 60);
      return () => clearTimeout(t);
    }
  }, [isOpen, selectedBackground]);

  const resetForm = () => {
    setContent('');
    setMediaUrls([]);
    setMediaLayout('COLLAGE');
    setSelectedBackground(null);
    setShowBackgroundPicker(false);
    setShowBackgroundSheet(false);
    setFeeling(null);
    setShowFeelingPicker(false);
    setDuaTitle('');
    setDuaArabicText('');
    setDuaTransliteration('');
    setDuaMeaning('');
    setDuaFadilah('');
    bloodForm.reset();
    setErrorMessage(null);
    setPostType('TEXT');
  };

  const handleClose = () => {
    resetForm();
    if (propOnClose) {
      propOnClose();
    } else {
      closeComposer();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (showBackgroundSheet) {
          setShowBackgroundSheet(false);
        } else if (showFeelingPicker) {
          setShowFeelingPicker(false);
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, showBackgroundSheet, showFeelingPicker]);

  const handlePickImages = () => {
    setSelectedBackground(null);
    setShowBackgroundPicker(false);
    setShowBackgroundSheet(false);
    fileInputRef.current?.click();
  };

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (mediaUrls.length + files.length > 10) {
      setErrorMessage(
        locale === 'bn'
          ? 'সর্বোচ্চ ১০টি ছবি যুক্ত করা যাবে।'
          : 'You can attach a maximum of 10 photos.'
      );
      return;
    }

    setIsUploadingMedia(true);
    setErrorMessage(null);

    try {
      const fileList = Array.from(files);
      const newUrls = await uploadsApi.uploadMultipleImages(fileList);
      if (newUrls.length > 0) {
        setMediaUrls((prev) => [...prev, ...newUrls]);
        soundEffects.playTab();
      } else {
        setErrorMessage(
          locale === 'bn'
            ? 'ছবি আপলোড করা সম্ভব হয়নি।'
            : 'Failed to upload images.'
        );
      }
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.message ||
          (locale === 'bn'
            ? 'ছবি আপলোড করতে ব্যর্থ হয়েছে।'
            : 'Failed to upload photos.')
      );
    } finally {
      setIsUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeMediaUrl = (index: number) => {
    setMediaUrls((prev) => prev.filter((_, i) => i !== index));
    soundEffects.playTab();
  };

  // Validation
  const isPostValid =
    postType === 'TEXT'
      ? content.trim().length > 0 || mediaUrls.length > 0
      : postType === 'DUA'
        ? duaMeaning.trim().length > 0
        : bloodForm.isValid;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isPostValid || isSubmitting || isUploadingMedia) return;

    // Capture snapshot before closing immediately
    const pIsEditing = isEditing;
    const pEditingPost = composerEditingPost;
    const pGroupContext = composerGroupContext;
    const pType = postType;
    const pContent = content.trim();
    const pMediaUrls = [...mediaUrls];
    const pMediaLayout = mediaLayout;
    const pSelectedBackground = selectedBackground;
    const pFeeling = feeling;
    const pDuaTitle = duaTitle.trim();
    const pDuaMeaning = duaMeaning.trim();
    const pDuaTransliteration = duaTransliteration.trim();
    const pDuaFadilah = duaFadilah.trim();
    const pDuaArabicText = duaArabicText.trim();
    const pForMyself = bloodForm.forMyself;
    const pPatientName = bloodForm.effectivePatientName;
    const pBloodGroup = bloodForm.bloodGroup;
    const pUnits = bloodForm.units;
    const pHospitalName = bloodForm.hospitalName.trim();
    const pLocationValue = { ...bloodForm.locationValue };
    const pContactNumber = bloodForm.contactNumber.trim();
    const pAlternateContact = bloodForm.alternateContact.trim();
    const pNeededDate = bloodForm.neededDate;
    const pProblem = bloodForm.problem.trim();
    const pBloodNote = bloodForm.bloodNote.trim();

    setIsSubmitting(true);
    setIsUploadingPost(
      true,
      pIsEditing
        ? locale === 'bn'
          ? 'পোস্ট আপডেট হচ্ছে...'
          : 'Updating post...'
        : locale === 'bn'
          ? 'পোস্ট তৈরি হচ্ছে...'
          : 'Publishing post...'
    );
    handleClose();

    try {
      if (pIsEditing && pEditingPost) {
        if (pType === 'DUA') {
          await updatePost({
            postId: pEditingPost.id,
            input: {
              content: pDuaTitle ? `🌙 ${pDuaTitle}` : undefined,
              feeling: pFeeling || undefined,
              duaData: {
                title: pDuaTitle || undefined,
                meaning: pDuaMeaning,
                transliteration: pDuaTransliteration || undefined,
                fadilah: pDuaFadilah || undefined,
                arabicText: pDuaArabicText || undefined,
              },
            },
          });
        } else if (pType === 'BLOOD_REQUEST') {
          const fullProblem = [
            pProblem,
            pBloodNote ? `Note: ${pBloodNote}` : '',
          ]
            .filter(Boolean)
            .join(' - ');

          await updatePost({
            postId: pEditingPost.id,
            input: {
              content:
                pContent || (fullProblem ? `🩸 ${fullProblem}` : undefined),
              feeling: pFeeling || undefined,
              bloodRequestData: {
                patientName: pPatientName,
                forMyself: pForMyself,
                bloodGroup: pBloodGroup,
                units: Math.max(1, parseInt(pUnits, 10) || 1),
                hospitalName: pHospitalName,
                country: pLocationValue.country || 'Bangladesh',
                countryCode: pLocationValue.countryCode || 'BD',
                state: pLocationValue.state,
                city: pLocationValue.city,
                location: pLocationValue.location.trim() || pHospitalName,
                contactNumber: pContactNumber,
                alternateContact: pAlternateContact || undefined,
                neededDate: pNeededDate
                  ? new Date(pNeededDate).toISOString()
                  : new Date().toISOString(),
                problem: pProblem || undefined,
                note: pBloodNote || undefined,
              },
            },
          });
        } else {
          await updatePost({
            postId: pEditingPost.id,
            input: {
              content: pContent || undefined,
              feeling: pFeeling || undefined,
              mediaUrls: pMediaUrls,
              mediaLayout:
                pMediaUrls.length > 1
                  ? pMediaLayout
                  : pSelectedBackground && pSelectedBackground.type !== 'none'
                    ? `${POST_BACKGROUND_PREFIX}${pSelectedBackground.id}`
                    : 'COLLAGE',
            },
          });
        }

        soundEffects.playPost();
        triggerPostSuccess(
          locale === 'bn'
            ? 'পোস্টটি সফলভাবে আপডেট করা হয়েছে!'
            : 'Post updated successfully!'
        );
        showToast({
          message:
            locale === 'bn'
              ? 'পোস্টটি সফলভাবে আপডেট করা হয়েছে!'
              : 'Post updated successfully!',
          type: 'success',
        });
      } else {
        let payload: any;
        if (pType === 'TEXT') {
          payload = {
            type: 'TEXT',
            content: pContent || undefined,
            mediaUrls: pMediaUrls.length > 0 ? pMediaUrls : undefined,
            mediaLayout:
              pMediaUrls.length > 1
                ? pMediaLayout
                : pSelectedBackground && pSelectedBackground.type !== 'none'
                  ? `${POST_BACKGROUND_PREFIX}${pSelectedBackground.id}`
                  : 'COLLAGE',
            feeling: pFeeling || undefined,
            visibility: pGroupContext ? 'GROUP' : 'PUBLIC',
            status: 'PUBLISHED',
          };
        } else if (pType === 'DUA') {
          payload = {
            type: 'DUA',
            content: pDuaTitle ? `🌙 ${pDuaTitle}` : undefined,
            feeling: pFeeling || undefined,
            visibility: pGroupContext ? 'GROUP' : 'PUBLIC',
            status: 'PUBLISHED',
            duaData: {
              title: pDuaTitle || undefined,
              meaning: pDuaMeaning,
              transliteration: pDuaTransliteration || undefined,
              fadilah: pDuaFadilah || undefined,
              arabicText: pDuaArabicText || undefined,
            },
          };
        } else {
          const fullProblem = [
            pProblem,
            pBloodNote ? `Note: ${pBloodNote}` : '',
          ]
            .filter(Boolean)
            .join(' - ');

          payload = {
            type: 'BLOOD_REQUEST',
            content: pContent || (fullProblem ? `🩸 ${fullProblem}` : undefined),
            feeling: pFeeling || undefined,
            visibility: pGroupContext ? 'GROUP' : 'PUBLIC',
            status: 'PUBLISHED',
            bloodRequestData: {
              patientName: pPatientName,
              forMyself: pForMyself,
              bloodGroup: pBloodGroup,
              units: Math.max(1, parseInt(pUnits, 10) || 1),
              hospitalName: pHospitalName,
              country: pLocationValue.country || 'Bangladesh',
              countryCode: pLocationValue.countryCode || 'BD',
              state: pLocationValue.state,
              city: pLocationValue.city,
              location: pLocationValue.location.trim() || pHospitalName,
              contactNumber: pContactNumber,
              alternateContact: pAlternateContact || undefined,
              neededDate: pNeededDate
                ? new Date(pNeededDate).toISOString()
                : new Date().toISOString(),
              problem: pProblem || undefined,
              note: pBloodNote || undefined,
            },
          };
        }

        if (pGroupContext?.id) {
          await groupsApi.createGroupPost(pGroupContext.id, payload);
          queryClient.invalidateQueries({
            queryKey: groupsKeys.posts(pGroupContext.id),
          });
          if (pGroupContext.slug) {
            queryClient.invalidateQueries({
              queryKey: groupsKeys.detail(pGroupContext.slug),
            });
          }
        } else {
          await createPost(payload);
        }
        soundEffects.playPost();
        triggerPostSuccess(
          locale === 'bn'
            ? 'সফলভাবে প্রকাশিত হয়েছে!'
            : 'Published successfully!'
        );
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        (locale === 'bn'
          ? pIsEditing
            ? 'পোস্টটি আপডেট করা সম্ভব হয়নি।'
            : 'পোস্টটি প্রকাশ করা সম্ভব হয়নি।'
          : pIsEditing
            ? 'Failed to update post. Please try again.'
            : 'Failed to create post. Please try again.');
      console.error('Post submission error:', msg);
      showToast({
        message: msg,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
      setIsUploadingPost(false);
    }
  };

  if (!mounted || !isRendered || typeof document === 'undefined') {
    return null;
  }

  const pageContent = (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[100] flex items-stretch md:items-center justify-center md:bg-black/60 md:backdrop-blur-xs md:p-4 transition-opacity duration-200',
          isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={handleClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'w-full h-full md:h-auto md:min-h-[460px] md:max-h-[90vh] md:max-w-[600px] bg-white dark:bg-[#18191a] md:rounded-3xl md:border md:border-[#e4e6eb] md:dark:border-[#393a3b] md:shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-out',
            isVisible
              ? 'translate-y-0 md:scale-100'
              : '-translate-y-full md:translate-y-4 md:scale-95'
          )}
        >
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          onChange={handleImageFiles}
          className="hidden"
        />

        {/* 1. TOP HEADER & MODE SELECTOR */}
        <ComposerHeader
          isEditing={isEditing}
          postType={postType}
          onChangePostType={(type) => {
            setPostType(type);
            setErrorMessage(null);
            if (canvasScrollRef.current) {
              canvasScrollRef.current.scrollTop = 0;
            }
          }}
          isPostValid={isPostValid}
          isSubmitting={isSubmitting}
          isUploadingMedia={isUploadingMedia}
          onClose={handleClose}
          onSubmit={() => handleSubmit()}
          locale={locale}
        />

        {/* 2. SCROLLABLE WRITING CANVAS */}
        <div
          ref={canvasScrollRef}
          className="flex-1 overflow-y-auto overscroll-contain px-4 pt-3.5 pb-4 flex flex-col"
        >
          {/* Validation Error Alert */}
          {errorMessage && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900/50 px-3.5 py-2.5 flex items-center gap-2 shrink-0">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex-1">
                {errorMessage}
              </span>
            </div>
          )}

          {/* User Identity, Audience, Feeling Badge & Inline Style Trigger */}
          <div className="flex items-center justify-between gap-2 mb-4 shrink-0">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div
                className={cn(
                  'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-sm shadow-xs overflow-hidden',
                  !user?.avatarUrl
                    ? 'bg-[#0866FF] text-white'
                    : 'bg-[#f0f2f5] dark:bg-[#3a3b3c]'
                )}
              >
                {user?.avatarUrl ? (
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

              <div className="flex-1 min-w-0">
                <p className="text-[15.5px] font-bold text-[#050505] dark:text-[#e4e6eb] truncate leading-tight">
                  {user?.name || 'PeaceTweet User'}
                </p>

                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  {composerGroupContext && !isEditing ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60 max-w-[200px]">
                      <Users className="h-3 w-3 text-emerald-600 shrink-0" />
                      <span className="text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                        {composerGroupContext.name}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-primary-50 dark:bg-primary-950/60 px-2 py-0.5 rounded-full border border-primary-200/50 dark:border-primary-900/50">
                      <Globe className="h-3 w-3 text-[#1054be] dark:text-primary-300" />
                      <span className="text-[11.5px] font-semibold text-primary-700 dark:text-primary-300">
                        Public
                      </span>
                    </span>
                  )}

                  {selectedFeeling && (
                    <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200/60 dark:border-amber-900/60">
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {selectedFeeling.emoji}{' '}
                        {locale === 'bn'
                          ? selectedFeeling.labelBn
                          : selectedFeeling.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFeeling(null)}
                        className="ml-0.5 p-0.5 rounded-full text-amber-700 dark:text-amber-300 hover:opacity-70 cursor-pointer"
                        aria-label="Remove feeling"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {postType === 'TEXT' &&
              mediaUrls.length === 0 &&
              !(selectedBackground && selectedBackground.type !== 'none') && (
                <button
                  type="button"
                  onClick={() => setShowBackgroundSheet(true)}
                  aria-label="Choose background style"
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800 hover:bg-purple-100/80 active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <span className="h-3.5 w-3.5 rounded-full bg-[#8b5cf6] flex items-center justify-center text-[9px] font-black text-white leading-none">
                    Aa
                  </span>
                  <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300">
                    {locale === 'bn' ? 'স্টাইল' : 'Style'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#7c3aed] dark:text-purple-300" />
                </button>
              )}
          </div>

          {/* MODE 1: REFLECTION / TEXT */}
          {postType === 'TEXT' && (
            <MobileTextComposer
              content={content}
              onChangeContent={setContent}
              textareaRef={textareaRef}
              onFocusInput={focusContentInput}
              isShortText={isShortText}
              locale={locale}
              selectedBackground={selectedBackground}
              onOpenBackgroundSheet={() => setShowBackgroundSheet(true)}
              mediaUrls={mediaUrls}
              mediaLayout={mediaLayout}
              onChangeMediaLayout={setMediaLayout}
              onRemoveMediaUrl={removeMediaUrl}
            />
          )}

          {/* MODE 2: DUA */}
          {postType === 'DUA' && (
            <MobileDuaComposer
              duaTitle={duaTitle}
              onChangeDuaTitle={setDuaTitle}
              duaMeaning={duaMeaning}
              onChangeDuaMeaning={setDuaMeaning}
              duaTransliteration={duaTransliteration}
              onChangeDuaTransliteration={setDuaTransliteration}
              duaArabicText={duaArabicText}
              onChangeDuaArabicText={setDuaArabicText}
              duaFadilah={duaFadilah}
              onChangeDuaFadilah={setDuaFadilah}
              locale={locale}
            />
          )}

          {/* MODE 3: BLOOD REQUEST */}
          {postType === 'BLOOD_REQUEST' && (
            <MobileBloodComposer
              {...bloodForm.composerProps}
              user={user}
              locale={locale}
            />
          )}
        </div>

        {/* 3. BOTTOM DOCK (INLINE STYLE PICKER + TOOLBAR + PROGRESS RING) */}
        <ComposerBottomBar
          postType={postType}
          mediaUrls={mediaUrls}
          selectedBackground={selectedBackground}
          onSelectBackground={(bg) => {
            setSelectedBackground(bg);
            if (!bg) {
              setShowBackgroundPicker(false);
            }
          }}
          showBackgroundPicker={showBackgroundPicker}
          onToggleBackgroundPicker={() =>
            setShowBackgroundPicker((prev) => !prev)
          }
          onOpenBackgroundSheet={() => setShowBackgroundSheet(true)}
          onPickImages={handlePickImages}
          isUploadingMedia={isUploadingMedia}
          selectedFeeling={selectedFeeling}
          onOpenFeelingPicker={() => setShowFeelingPicker(true)}
          contentLength={content.length}
          locale={locale}
          onFocusInput={focusContentInput}
        />
        </div>
      </div>

      {/* 4. FEELINGS MODAL (Rendered outside overflow-hidden/transformed container) */}
      <ComposerFeelingsModal
        visible={showFeelingPicker}
        onClose={() => setShowFeelingPicker(false)}
        selectedFeelingId={feeling}
        onSelectFeeling={setFeeling}
        locale={locale}
      />

      {/* 5. BACKGROUND STYLE SHEET (Rendered outside overflow-hidden/transformed container) */}
      <ComposerBackgroundSheetModal
        visible={showBackgroundSheet}
        onClose={() => setShowBackgroundSheet(false)}
        selectedBackground={selectedBackground}
        onSelectBackground={(bg) => {
          setSelectedBackground(bg);
          setShowBackgroundPicker(Boolean(bg && bg.type !== 'none'));
        }}
        locale={locale}
      />
    </>
  );

  return createPortal(pageContent, document.body);
}
