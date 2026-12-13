'use client';

import React from 'react';
import { BookOpen, Sparkles, ShieldCheck } from 'lucide-react';

export interface MobileDuaComposerProps {
  duaTitle: string;
  onChangeDuaTitle: (value: string) => void;
  duaMeaning: string;
  onChangeDuaMeaning: (value: string) => void;
  duaTransliteration: string;
  onChangeDuaTransliteration: (value: string) => void;
  duaArabicText: string;
  onChangeDuaArabicText: (value: string) => void;
  duaFadilah: string;
  onChangeDuaFadilah: (value: string) => void;
  locale?: string;
}

export function MobileDuaComposer({
  duaTitle,
  onChangeDuaTitle,
  duaMeaning,
  onChangeDuaMeaning,
  duaTransliteration,
  onChangeDuaTransliteration,
  duaArabicText,
  onChangeDuaArabicText,
  duaFadilah,
  onChangeDuaFadilah,
  locale = 'bn',
}: MobileDuaComposerProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* 1. DUA TITLE / THEME */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-[18px] w-[18px] text-emerald-600" />
            <label className="text-[14px] font-bold text-[#1c1e21] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'দু’আর নাম বা বিষয়' : 'Dua Title / Theme'}
            </label>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[10.5px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            {locale === 'bn' ? 'পবিত্র দু’আ' : 'Authentic'}
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={duaTitle}
            onChange={(e) => onChangeDuaTitle(e.target.value)}
            placeholder={
              locale === 'bn'
                ? 'যেমন: অন্তরের প্রশান্তির দু’আ'
                : 'e.g. Supplication for Inner Peace'
            }
            className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 pr-11 text-[15.5px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-emerald-500 focus:outline-hidden transition-colors"
          />
          <Sparkles className="absolute right-3.5 h-[18px] w-[18px] text-emerald-600 pointer-events-none" />
        </div>
      </div>

      {/* 2. BANGLA MEANING / TRANSLATION (REQUIRED) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn'
              ? 'বাংলা অর্থ / অনুবাদ *'
              : 'Bangla Meaning (Required) *'}
          </label>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Required
          </span>
        </div>

        <textarea
          value={duaMeaning}
          onChange={(e) => onChangeDuaMeaning(e.target.value)}
          rows={3}
          required
          placeholder={
            locale === 'bn'
              ? 'দু’আটির অর্থ সুন্দরভাবে বাংলায় লিখুন...'
              : 'Write the translation / meaning...'
          }
          className="w-full min-h-[100px] resize-y rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 py-3 text-[15.5px] leading-[23px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-emerald-500 focus:outline-hidden transition-colors"
        />
      </div>

      {/* 3. PRONUNCIATION / TRANSLITERATION */}
      <div className="space-y-1.5">
        <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
          {locale === 'bn'
            ? 'বাংলা উচ্চারণ (ঐচ্ছিক)'
            : 'Pronunciation / Transliteration (Optional)'}
        </label>
        <textarea
          value={duaTransliteration}
          onChange={(e) => onChangeDuaTransliteration(e.target.value)}
          rows={2}
          placeholder={
            locale === 'bn'
              ? 'যেমন: আল্লাহুম্মা ইন্নি আসআলুকাল আফওয়া...'
              : 'Transliteration in Bengali or English'
          }
          className="w-full min-h-[68px] resize-y rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 py-3 text-[15.5px] leading-[23px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-emerald-500 focus:outline-hidden transition-colors"
        />
      </div>

      {/* 4. ARABIC TEXT */}
      <div className="space-y-1.5">
        <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
          {locale === 'bn'
            ? 'আরবি টেক্সট (ঐচ্ছিক)'
            : 'Arabic Text (Optional)'}
        </label>
        <textarea
          dir="rtl"
          value={duaArabicText}
          onChange={(e) => onChangeDuaArabicText(e.target.value)}
          rows={2}
          placeholder="اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ"
          className="w-full min-h-[74px] resize-y rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 py-3 text-right font-arabic text-[20px] leading-[32px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-emerald-500 focus:outline-hidden transition-colors"
        />
      </div>

      {/* 5. VIRTUE & HADITH REFERENCE (FADILAH) */}
      <div className="space-y-1.5">
        <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
          {locale === 'bn'
            ? 'ফজিলত ও হাদিস রেফারেন্স (ঐচ্ছিক)'
            : 'Virtue & Hadith Reference (Optional)'}
        </label>
        <div className="relative flex items-center">
          <input
            type="text"
            value={duaFadilah}
            onChange={(e) => onChangeDuaFadilah(e.target.value)}
            placeholder={
              locale === 'bn'
                ? 'যেমন: তিরমিযী, হাদিস নং ৩৪৫৬'
                : 'e.g. Tirmidhi Hadith #3456'
            }
            className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 pr-11 text-[15.5px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-emerald-500 focus:outline-hidden transition-colors"
          />
          <ShieldCheck className="absolute right-3.5 h-[18px] w-[18px] text-emerald-600 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
