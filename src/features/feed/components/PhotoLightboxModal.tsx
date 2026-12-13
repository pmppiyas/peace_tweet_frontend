/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface PhotoLightboxModalProps {
  isOpen: boolean;
  images: string[];
  initialIndex?: number;
  authorName?: string;
  caption?: string | null;
  onClose: () => void;
}

export function PhotoLightboxModal({
  isOpen,
  images,
  initialIndex = 0,
  authorName,
  caption,
  onClose,
}: PhotoLightboxModalProps) {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(
        Math.max(0, Math.min(initialIndex, Math.max(0, images.length - 1)))
      );
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen, initialIndex, images.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length, onClose]);

  if (!mounted || !isOpen || images.length === 0) return null;

  const currentUrl = images[currentIndex] || images[0];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Photo Viewer"
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/70 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {authorName && (
            <p className="text-sm font-bold text-white truncate">{authorName}</p>
          )}
          {images.length > 1 && (
            <p className="text-xs text-white/75">
              {currentIndex + 1} / {images.length}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          aria-label="Close photo viewer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Center Image Stage */}
      <div
        className="relative flex-1 flex items-center justify-center p-4 min-h-0 select-none"
        onClick={onClose}
      >
        <img
          src={currentUrl}
          alt={`Photo ${currentIndex + 1}`}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(
                  (prev) => (prev - 1 + images.length) % images.length
                );
              }}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm transition-colors cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm transition-colors cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption Footer */}
      {caption && caption.trim() && (
        <div
          className="max-h-32 overflow-y-auto px-4 py-3 bg-gradient-to-t from-black/80 to-transparent text-sm text-white/90 whitespace-pre-line"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="max-w-2xl mx-auto text-center line-clamp-4">{caption}</p>
        </div>
      )}
    </div>,
    document.body
  );
}
