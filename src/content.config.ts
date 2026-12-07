import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    lang: z.enum(['en', 'ko']),
    translationKey: z.string(),
    archive: z.enum(['study', 'insight']),
    subject: z
      .enum(['electromagnetism', 'antenna-theory', 'microwave-theory', 'quantum-optics', 'ai'])
      .optional(),
    topic: z
      .enum([
        'antenna-in-package',
        'radar-system',
        'ai-co-design',
        'rf-packaging',
        'beamforming',
        'surrogate-models',
        'general',
      ])
      .optional(),
    tag: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
