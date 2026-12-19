'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Download,
  Heart,
} from 'lucide-react';
import { useLanguage } from '@/providers/LanguageProvider';
import { ROUTES } from '@/constants/routes';
import { useFeed } from '@/features/feed/hooks/useFeed';
import { FeedItem } from '@/features/feed/types/feed.types';

function getTrendingDuaTitle(post: FeedItem, fallback: string): string {
  return (
    post.dua?.title?.trim() ||
    post.content?.trim() ||
    post.dua?.meaningBangla?.trim() ||
    post.dua?.meaning?.trim() ||
    post.dua?.transliteration?.trim() ||
    post.dua?.arabicText?.trim() ||
    fallback
  );
}

export function RightSidebar() {
  const { t, locale, formatNumber } = useLanguage();
  const [tasbihCount, setTasbihCount] = useState(0);
  const [activeZikrIndex, setActiveZikrIndex] = useState(0);

  const { data: duaFeedData, isLoading: isTrendingLoading } = useFeed({
    type: 'DUA',
    limit: 50,
  });

  const zikrs = [
    { arabic: 'سُبْحَانَ اللَّهِ', text: t('tasbih.subhanallah') },
    { arabic: 'الْحَمْدُ لِلَّهِ', text: t('tasbih.alhamdulillah') },
    { arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', text: t('tasbih.lailahaillallah') },
    { arabic: 'اللَّهُ أَكْبَرُ', text: t('tasbih.allahuakbar') },
    { arabic: 'أَسْتَغْفِرُ اللَّهَ', text: t('tasbih.astaghfirullah') },
  ];

  const currentZikr = zikrs[activeZikrIndex];

  const handleTasbihClick = () => {
    if (tasbihCount + 1 >= 33) {
      setTasbihCount(0);
      setActiveZikrIndex((prev) => (prev + 1) % zikrs.length);
    } else {
      setTasbihCount((prev) => prev + 1);
    }
  };

  const trendingDuas = useMemo(() => {
    const items = duaFeedData?.pages?.flatMap((page) => page?.items || []) || [];
    const seenIds = new Set<string>();

    return items
      .filter((post) => {
        if (!post?.id || post.type !== 'DUA' || seenIds.has(post.id)) {
          return false;
        }
        seenIds.add(post.id);
        return true;
      })
      .sort((a, b) => {
        const likesDiff =
          (b.stats?.reactionCount || 0) - (a.stats?.reactionCount || 0);
        if (likesDiff !== 0) return likesDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .slice(0, 5);
  }, [duaFeedData]);

  return (
    <aside className="hidden xl:block w-72 shrink-0 space-y-3.5 h-full overflow-y-auto overscroll-contain no-scrollbar scrollbar-none py-4 pl-2 pr-2 select-none">
      {/* 1. Interactive Digital Tasbih Widget */}
      <div className="rounded-xl border border-[#e4e6eb] bg-white p-3.5 shadow-2xs dark:border-[#393a3b] dark:bg-[#242526]">
        <div className="flex items-center justify-between pb-2 border-b border-[#e4e6eb] dark:border-[#393a3b]">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#050505] dark:text-[#e4e6eb]">
            <Sparkles className="h-4 w-4 text-primary-500" />
            <span>{t('tasbih.title')}</span>
          </div>
          <button
            onClick={() => setTasbihCount(0)}
            className="text-[#65676b] hover:text-[#050505] hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] p-1 rounded-full transition-colors"
            title={t('tasbih.reset')}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 text-center space-y-2">
          <p className="font-arabic text-2xl font-bold text-[#050505] dark:text-primary-300">
            {currentZikr.arabic}
          </p>
          <p className="text-xs text-[#65676b] dark:text-[#b0b3b8]">
            {currentZikr.text}
          </p>

          <button
            onClick={handleTasbihClick}
            className="w-full mt-2 rounded-xl bg-primary-500 py-2.5 text-white font-bold hover:bg-primary-600 active:scale-98 transition-all shadow-xs"
          >
            <span className="text-xl font-bold">{formatNumber(tasbihCount)}</span>
            <span className="text-[11px] opacity-90 block font-normal">{t('tasbih.countLabel')}</span>
          </button>
        </div>
      </div>

      {/* 2. Trending Duas (Most Liked) */}
      <div className="rounded-xl border border-[#e4e6eb] bg-white p-3.5 shadow-2xs dark:border-[#393a3b] dark:bg-[#242526] space-y-2">
        <div className="flex items-center gap-1.5 pb-2 border-b border-[#e4e6eb] dark:border-[#393a3b] text-xs font-bold text-[#050505] dark:text-[#e4e6eb]">
          <TrendingUp className="h-4 w-4 text-primary-500" />
          <span>{t('trending.title')}</span>
        </div>

        <div className="space-y-1">
          {isTrendingLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 p-2 rounded-lg animate-pulse"
              >
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-4/5 rounded bg-[#e4e6eb] dark:bg-[#3a3b3c]" />
                  <div className="h-2.5 w-1/2 rounded bg-[#f0f2f5] dark:bg-[#303132]" />
                </div>
                <div className="h-3 w-8 rounded bg-[#e4e6eb] dark:bg-[#3a3b3c]" />
              </div>
            ))
          ) : trendingDuas.length === 0 ? (
            <p className="py-3 text-center text-xs text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn'
                ? 'এখনো কোনো জনপ্রিয় দোয়া পাওয়া যায়নি'
                : 'No trending duas yet'}
            </p>
          ) : (
            trendingDuas.map((post) => {
              const title = getTrendingDuaTitle(
                post,
                locale === 'bn' ? 'দোয়া' : 'Dua',
              );
              const targetDuaId = post.dua?.id || post.duaId;
              const href = targetDuaId
                ? ROUTES.DUA_DETAIL(targetDuaId)
                : `${ROUTES.SEARCH}?q=${encodeURIComponent(title)}`;
              const likesCount = post.stats?.reactionCount || 0;

              return (
                <Link
                  key={post.id}
                  href={href}
                  className="flex items-center justify-between gap-2.5 p-2 rounded-lg hover:bg-[#f0f2f5] dark:hover:bg-[#3a3b3c] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] line-clamp-1">
                      {title}
                    </p>
                    <p className="text-[11px] text-[#65676b] dark:text-[#b0b3b8] truncate">
                      {post.author?.name || `@${post.author?.username || 'dua'}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 shrink-0 text-[11px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
                    <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
                    <span>{formatNumber(likesCount)}</span>
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Direct Android APK Download Card */}
      <div className="rounded-xl border border-[#e4e6eb] bg-white p-3.5 shadow-2xs dark:border-[#393a3b] dark:bg-[#242526] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Smartphone className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#050505] dark:text-[#e4e6eb] truncate">
              {locale === 'bn'
                ? 'PeaceTweet মোবাইল অ্যাপ'
                : 'PeaceTweet Android App'}
            </p>
            <p className="text-[11px] text-[#65676b] dark:text-[#b0b3b8]">
              PeaceTweet.apk • 20.9 MB
            </p>
          </div>
        </div>
        <a
          href="/PeaceTweet.apk"
          download="PeaceTweet.apk"
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2 px-3 text-xs font-bold text-white shadow-2xs transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>
            {locale === 'bn' ? 'APK ডাউনলোড করুন' : 'Download APK'}
          </span>
        </a>
      </div>

      {/* 4. Footer / Community Tag */}
      <div className="px-2 text-[11px] text-[#65676b] dark:text-[#b0b3b8] space-y-1">
        <p className="flex items-center gap-1 font-semibold text-[#050505] dark:text-[#e4e6eb]">
          <ShieldCheck className="h-3.5 w-3.5 text-primary-500" />
          <span>{t('trending.footerSlogan')}</span>
        </p>
        <p>© 2026 PeaceTweet</p>
      </div>
    </aside>
  );
}
