import { getCollection, type CollectionEntry } from 'astro:content';
import type { StudySubjectSlug } from '@/i18n/locale';

export type BlogEntry = CollectionEntry<'blog'>;

export interface BlogGroup {
  slug: string;
  archive: 'study' | 'insight';
  subject?: StudySubjectSlug;
  topic?: string;
  date: Date;
  draft: boolean;
  en?: BlogEntry;
  ko?: BlogEntry;
}

export async function getAllBlogGroups(): Promise<BlogGroup[]> {
  const entries = await getCollection('blog');
  const map = new Map<string, BlogGroup>();

  for (const entry of entries) {
    const key = entry.data.translationKey;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        slug: key,
        archive: entry.data.archive,
        subject: entry.data.subject,
        topic: entry.data.topic,
        date: entry.data.date,
        draft: entry.data.draft,
        en: entry.data.lang === 'en' ? entry : undefined,
        ko: entry.data.lang === 'ko' ? entry : undefined,
      });
    } else {
      if (entry.data.lang === 'en') existing.en = entry;
      if (entry.data.lang === 'ko') existing.ko = entry;
      if (entry.data.date > existing.date) existing.date = entry.data.date;
      if (entry.data.subject && !existing.subject) existing.subject = entry.data.subject;
      if (entry.data.topic && !existing.topic) existing.topic = entry.data.topic;
    }
  }

  return [...map.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export async function getInsightGroups(): Promise<BlogGroup[]> {
  const all = await getAllBlogGroups();
  return all.filter((g) => g.archive === 'insight');
}

export async function getStudyGroups(subject?: StudySubjectSlug): Promise<BlogGroup[]> {
  const all = await getAllBlogGroups();
  return all.filter((g) => g.archive === 'study' && (!subject || g.subject === subject));
}

export function availabilityLabel(group: BlogGroup): { en: string; ko: string } {
  if (group.en && group.ko) return { en: 'EN / KR', ko: '영문 / 국문' };
  if (group.en) return { en: 'EN only', ko: '영문' };
  return { en: 'KR only', ko: '국문' };
}
