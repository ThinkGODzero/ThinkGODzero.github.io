import type { BiText } from '@/i18n/locale';

export interface PublicationItem {
  id: string;
  year: number;
  category: 'journal' | 'conference' | 'patent' | 'preprint';
  title: BiText;
  authors: string;
  venue: BiText;
  doi?: string;
  pdfUrl?: string;
  codeUrl?: string;
}

/**
 * Add published papers, conference proceedings, or patents here.
 */
export const PUBLICATIONS: PublicationItem[] = [];
