import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import { Container } from '@/components/layout/Container';
import { BookX, Home } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'পৃষ্ঠাটি পাওয়া যায়নি (৪০৪) | PeaceTweet',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-brand-600 dark:bg-primary-900/60 dark:text-primary-400 shadow-md">
        <BookX className="h-10 w-10" />
      </div>
      <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
        পৃষ্ঠাটি পাওয়া যায়নি (৪০৪)
      </h2>
      <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
        আপনি যে পৃষ্ঠাটি খুঁজছেন তা মুছে ফেলা হয়েছে অথবা ঠিকানাটি ভুল।
      </p>
      <div className="mt-8">
        <Link
          href={ROUTES.HOME}
          className={buttonVariants({ className: 'gap-2 rounded-xl' })}
        >
          <Home className="h-4 w-4" />
          <span>হোমে ফিরে যান</span>
        </Link>
      </div>
    </Container>
  );
}
