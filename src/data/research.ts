import type { BiText, TopicSlug } from '@/i18n/locale';

export interface ResearchProject {
  id: string;
  topic: TopicSlug;
  period: BiText;
  status: BiText;
  title: BiText;
  summary: BiText;
  tags: string[];
  link?: string;
}

/**
 * Add completed or ongoing research projects here.
 * Keep empty until you are ready to publish real project records.
 */
export const RESEARCH_PROJECTS: ResearchProject[] = [];
