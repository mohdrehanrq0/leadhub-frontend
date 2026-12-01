'use client';

import { useParams } from 'next/navigation';
import { XArticleEditor } from '@/components/x-content/XArticleEditor';

export default function EditXArticlePage() {
  const params = useParams<{ id: string }>();
  return <XArticleEditor articleId={params?.id} />;
}
