'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { SinglePostView } from '@/features/feed/components/SinglePostView';

export default function SingleDuaPage() {
  const params = useParams();
  const id = params.id as string;

  return <SinglePostView id={id} mode="dua" />;
}
