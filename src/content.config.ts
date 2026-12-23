import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { normalizeIjewelEmbed } from './lib/ijewel';
import { categoryKeys, legacyCategoryValues, normalizeCategoryKey } from './lib/categories';

// Accepts an HTTPS URL or a standard iJewel <iframe> snippet; stores a clean URL.
const embedSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    if (!value) return;
    try {
      normalizeIjewelEmbed(value);
    } catch (error) {
      ctx.addIssue({
        code: 'custom',
        message: error instanceof Error ? error.message : 'Invalid iJewel embed value.',
      });
    }
  })
  .transform((value) => (value ? normalizeIjewelEmbed(value) : value));

// Stable keys for future i18n; legacy Russian values are accepted and normalized.
const categorySchema = z
  .enum([...categoryKeys, ...legacyCategoryValues])
  .transform((value) => normalizeCategoryKey(value) ?? 'other');

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1, 'Work title is required'),
      cover: image(),
      embed: embedSchema.optional(),
      date: z.coerce.date(),
      category: categorySchema.optional(),
      materials: z.string().optional(),
      gallery: z.array(image()).default([]),
      draft: z.boolean().default(false),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1, 'Post title is required'),
      date: z.coerce.date(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string().min(1, 'Page title is required'),
    description: z.string().optional(),
  }),
});

export const collections = { works, blog, pages };
