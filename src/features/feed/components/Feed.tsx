'use client';

import React, { useEffect, useState } from 'react';
import { useFeed } from '../hooks/useFeed';
import { FeedList } from './FeedList';
import { FeedSkeleton } from './FeedSkeleton';
import { PostComposer } from './PostComposer';
import { AlertCircle, Download, RefreshCw, Smartphone, X } from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';

const APK_BANNER_DISMISS_KEY = 'peacetweet_apk_banner_dismissed';

export function Feed() {
  const { locale } = useLanguage();
  const [showApkBanner, setShowApkBanner] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(APK_BANNER_DISMISS_KEY) !== '1') {
        setShowApkBanner(true);
      }
    } catch {
      setShowApkBanner(true);
    }
  }, []);

  const dismissApkBanner = () => {
    setShowApkBanner(false);
    try {
      localStorage.setItem(APK_BANNER_DISMISS_KEY, '1');
    } catch {}
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useFeed();

  const allPosts = React.useMemo(() => {
    const raw = data?.pages.flatMap((page) => page?.items || []) || [];
    const seen = new Set<string>();
    return raw.filter((post) => {
      if (!post?.id || seen.has(post.id)) return false;
      seen.add(post.id);
      return true;
    });
  }, [data]);

  return (
    <div className="w-full space-y-2.5 sm:space-y-4">
      {/* Direct Android APK Download Banner (Mobile/Tablet) */}
      {showApkBanner && (
        <div className="lg:hidden mx-2 sm:mx-0 mt-2 sm:mt-0 flex items-center justify-between gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-3 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/35">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-2xs">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate">
                {locale === 'bn'
                  ? 'PeaceTweet অ্যান্ড্রয়েড অ্যাপ'
                  : 'PeaceTweet Android App'}
              </p>
              <p className="text-[11px] text-[#65676b] dark:text-[#b0b3b8] truncate">
                {locale === 'bn'
                  ? 'সরাসরি PeaceTweet.apk (20.6 MB) ডাউনলোড করুন'
                  : 'Direct download PeaceTweet.apk (20.6 MB)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <a
              href="/PeaceTweet.apk"
              download="PeaceTweet.apk"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{locale === 'bn' ? 'ডাউনলোড' : 'APK'}</span>
            </a>
            <button
              type="button"
              onClick={dismissApkBanner}
              aria-label="Dismiss APK banner"
              className="p-1 rounded-full text-[#65676b] hover:bg-black/5 dark:text-[#b0b3b8] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 1. Post Composer Card */}
      <div className="mx-2 sm:mx-0 mt-2 sm:mt-0 bg-white dark:bg-[#242526] rounded-2xl border border-[#e4e6eb] dark:border-[#393a3b] shadow-2xs overflow-hidden transition-all">
        <PostComposer />
      </div>

      {/* 2. Feed Content States Card */}
      <div className="w-full bg-white dark:bg-[#242526] rounded-none sm:rounded-2xl border-y sm:border border-[#e4e6eb] dark:border-[#393a3b] shadow-none sm:shadow-2xs overflow-hidden transition-all">
        {isLoading ? (
          <FeedSkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-rose-50/70 dark:bg-rose-950/30">
            <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
            <h3 className="mt-2 text-sm font-bold text-rose-800 dark:text-rose-300">
              {locale === 'bn'
                ? 'ফিড লোড করা যাচ্ছে না'
                : 'Unable to load feed'}
            </h3>
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 max-w-sm">
              {locale === 'bn'
                ? 'সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন।'
                : 'Could not connect to the server. Please check your internet connection and try again.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition-colors shadow-2xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{locale === 'bn' ? 'আবার চেষ্টা করুন' : 'Try Again'}</span>
            </button>
          </div>
        ) : (
          <FeedList
            items={allPosts}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            fetchNextPage={fetchNextPage}
          />
        )}
      </div>
    </div>
  );
}
