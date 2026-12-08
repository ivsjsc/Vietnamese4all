import { notFound } from 'next/navigation';
import { getLessonBySlug, PILOT_LESSONS } from '@/lib/pilot-curriculum';
import { LessonPlayer } from '@/components/LessonPlayer';

export function generateStaticParams() {
  return PILOT_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson) {
    notFound();
  }

  return <LessonPlayer lesson={lesson} />;
}
