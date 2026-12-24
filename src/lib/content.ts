import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { getUi, type Locale } from '../i18n';
import { getSettings } from './settings';
import { slugify } from './slug';

export type Work = CollectionEntry<'works'>;
export type Post = CollectionEntry<'blog'>;
export type AboutEntry = CollectionEntry<'pages'>;

export async function getPublishedWorks(): Promise<Work[]> {
  const works = await getCollection('works', ({ data }) => !data.draft);
  return works.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedPosts(): Promise<Post[]> {
  if (!getSettings().blogEnabled) return [];
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function workStaticPaths() {
  const works = await getPublishedWorks();
  return works.map((work) => ({ params: { slug: slugify(work.id) }, props: { work } }));
}

export async function postStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ params: { slug: slugify(post.id) }, props: { post } }));
}

export function localizedWork(work: Work, locale: Locale) {
  const en = locale === 'en';
  return {
    title: (en ? work.data.title_en || work.data.title : work.data.title),
    materials: (en ? work.data.materials_en || work.data.materials : work.data.materials),
    body: en ? work.data.body_en || '' : '',
  };
}

export function workDescription(work: Work, locale: Locale): string {
  const ui = getUi(locale);
  if (locale === 'en' && work.data.description_en) return work.data.description_en;
  const { title, materials } = localizedWork(work, locale);
  if (materials) return title + '. ' + materials + '. ' + ui.work.seoWithMaterials + '.';
  return title + ' — ' + ui.work.seoDefault + '. ' + getSettings(locale).siteName + '.';
}

export function localizedPost(post: Post, locale: Locale) {
  const en = locale === 'en';
  return {
    title: en ? post.data.title_en || post.data.title : post.data.title,
    body: en ? post.data.body_en || '' : '',
    coverAlt: en ? post.data.coverAlt_en || post.data.coverAlt : post.data.coverAlt,
  };
}

export function postDescription(post: Post, locale: Locale): string {
  return localizedPost(post, locale).title + ' — ' + getUi(locale).blog.description + '.';
}

export function localizedAbout(page: AboutEntry, locale: Locale) {
  const en = locale === 'en';
  return {
    title: (en ? page.data.title_en || page.data.title : page.data.title),
    description: en ? page.data.description_en || page.data.description : page.data.description,
    body: en ? page.data.body_en || '' : '',
  };
}

export function containsPlaceholder(...values: (string | undefined)[]): boolean {
  return values.some((value) => !!value && /ЗАМЕНИТЕ|REPLACE\s+(?:THIS|ME)/i.test(value));
}

export function aboutHasPlaceholder(page: AboutEntry): boolean {
  const ru = localizedAbout(page, 'ru');
  const en = localizedAbout(page, 'en');
  return containsPlaceholder(ru.title, ru.description, page.body, en.title, en.description, en.body);
}
