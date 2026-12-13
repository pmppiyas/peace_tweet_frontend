'use client';

import React from 'react';
import { Smile, X } from 'lucide-react';
import { FEELINGS } from '../../constants/feelings';
import { cn } from '@/lib/utils/cn';
import { soundEffects } from '@/lib/sound/soundEffects';

export interface ComposerFeelingsModalProps {
  visible: boolean;
  onClose: () => void;
  selectedFeelingId: string | null;
  onSelectFeeling: (id: string | null) => void;
  locale?: string;
}

export function ComposerFeelingsModal({
  visible,
  onClose,
  selectedFeelingId,
  onSelectFeeling,
  locale = 'bn',
}: ComposerFeelingsModalProps) {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150 select-none"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl border border-[#e4e6eb] bg-white p-4 shadow-2xl dark:border-[#393a3b] dark:bg-[#242526] animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#e4e6eb] dark:border-[#393a3b]">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 flex items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60">
              <Smile className="h-[18px] w-[18px] text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-sm font-bold text-[#050505] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'কেমন অনুভব করছেন?' : 'How are you feeling?'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#65676b] hover:bg-[#e6e9ef] dark:text-[#b0b3b8] dark:hover:bg-[#3a3b3c] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 12 Feelings Grid */}
        <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto p-0.5">
          {FEELINGS.map((item) => {
            const isSelected = selectedFeelingId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectFeeling(item.id);
                  soundEffects.playTab();
                  onClose();
                }}
                className={cn(
                  'flex items-center gap-2 p-2.5 rounded-2xl border text-left transition-all active:scale-95 cursor-pointer',
                  isSelected
                    ? 'bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:border-amber-700'
                    : 'bg-[#f8f9fa] dark:bg-[#18191a] border-[#e4e6eb]/60 dark:border-[#393a3b]/60 hover:border-[#d0d5dd] dark:hover:border-[#4e4f50]'
                )}
              >
                <span className="text-lg shrink-0">{item.emoji}</span>
                <span
                  className={cn(
                    'text-xs font-semibold capitalize truncate',
                    isSelected
                      ? 'text-amber-900 dark:text-amber-200'
                      : 'text-[#050505] dark:text-[#e4e6eb]'
                  )}
                >
                  {locale === 'bn' ? item.labelBn : item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clear Feeling */}
        {selectedFeelingId && (
          <div className="mt-3 pt-3 border-t border-[#e4e6eb] dark:border-[#393a3b] flex justify-end">
            <button
              type="button"
              onClick={() => {
                onSelectFeeling(null);
                onClose();
              }}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              {locale === 'bn' ? 'অনুভূতি মুছুন' : 'Remove Feeling'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
