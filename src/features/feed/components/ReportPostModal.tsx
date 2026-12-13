'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Flag, Loader2, X } from 'lucide-react';
import { FeedItem } from '../types/feed.types';
import { feedApi } from '../api/feed.api';
import { useLanguage } from '@/providers/LanguageProvider';
import { cn } from '@/lib/utils/cn';

const REPORT_REASONS = [
  { id: 'SPAM', labelEn: 'Spam or Scam', labelBn: 'স্প্যাম বা প্রতারণা' },
  {
    id: 'INAPPROPRIATE',
    labelEn: 'Inappropriate or Offensive',
    labelBn: 'অনুপযুক্ত বা আপত্তিকর কনটেন্ট',
  },
  {
    id: 'FALSE_INFO',
    labelEn: 'False Information',
    labelBn: 'ভুল বা বিভ্রান্তিকর তথ্য',
  },
  {
    id: 'HATE_SPEECH',
    labelEn: 'Harassment or Hate Speech',
    labelBn: 'হয়রানি বা বিদ্বেষমূলক বক্তব্য',
  },
  { id: 'OTHER', labelEn: 'Other', labelBn: 'অন্যান্য' },
];

interface ReportPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: FeedItem;
}

export function ReportPostModal({
  isOpen,
  onClose,
  post,
}: ReportPostModalProps) {
  const { locale } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [selectedReason, setSelectedReason] = useState('SPAM');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSelectedReason('SPAM');
      setDetails('');
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await feedApi.reportPost(post.id, selectedReason, details.trim());
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#e4e6eb] bg-white shadow-2xl dark:border-[#393a3b] dark:bg-[#242526] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e4e6eb] px-4 py-3 dark:border-[#393a3b]">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-rose-500" />
            <h3 className="text-base font-bold text-[#050505] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'পোস্ট রিপোর্ট করুন' : 'Report Post'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#65676b] hover:bg-[#f0f2f5] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-base font-bold text-[#050505] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'রিপোর্ট জমা হয়েছে' : 'Report Submitted'}
            </h4>
            <p className="text-xs text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn'
                ? 'আপনার মতামতের জন্য ধন্যবাদ। আমরা পোস্টটি পর্যালোচনা করব।'
                : 'Thank you for letting us know. We will review this post shortly.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-xl bg-primary-600 px-5 py-2 text-xs font-semibold text-white hover:bg-primary-700 cursor-pointer"
            >
              {locale === 'bn' ? 'ঠিক আছে' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
            <p className="text-xs text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn'
                ? 'কেন আপনি এই পোস্টটি রিপোর্ট করতে চান?'
                : 'Why are you reporting this post?'}
            </p>
            <div className="space-y-1.5">
              {REPORT_REASONS.map((reason) => {
                const active = selectedReason === reason.id;
                return (
                  <button
                    key={reason.id}
                    type="button"
                    onClick={() => setSelectedReason(reason.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'border-primary-500 bg-primary-50/70 text-primary-700 dark:border-primary-500 dark:bg-primary-950/30 dark:text-primary-300'
                        : 'border-[#e4e6eb] text-[#050505] hover:bg-[#f8f9fa] dark:border-[#393a3b] dark:text-[#e4e6eb] dark:hover:bg-[#3a3b3c]/40'
                    )}
                  >
                    <span>
                      {locale === 'bn' ? reason.labelBn : reason.labelEn}
                    </span>
                    <span
                      className={cn(
                        'h-3.5 w-3.5 rounded-full border-2',
                        active
                          ? 'border-primary-600 bg-primary-600'
                          : 'border-[#8e8e93]'
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              placeholder={
                locale === 'bn'
                  ? 'অতিরিক্ত তথ্য (ঐচ্ছিক)...'
                  : 'Additional details (optional)...'
              }
              className="w-full resize-none rounded-xl border border-[#e4e6eb] bg-[#f8f9fa] p-2.5 text-xs text-[#050505] placeholder:text-[#8e8e93] focus:border-primary-500 focus:outline-none dark:border-[#393a3b] dark:bg-[#18191a] dark:text-[#e4e6eb]"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#e4e6eb] px-4 py-2 text-xs font-semibold text-[#65676b] hover:bg-[#f0f2f5] dark:border-[#393a3b] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] cursor-pointer"
              >
                {locale === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      {locale === 'bn' ? 'জমা হচ্ছে...' : 'Submitting...'}
                    </span>
                  </>
                ) : (
                  <span>
                    {locale === 'bn' ? 'রিপোর্ট জমা দিন' : 'Submit Report'}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
