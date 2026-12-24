import raw from '../content/settings/site.json';
import { defaultLocale, type Locale } from '../i18n';

export type ResolvedSettings = {
  siteName: string;
  siteDescription: string;
  authorName: string;
  authorRole?: string;
  contactHint?: string;
  heroTitle: string;
  heroText: string;
  aboutLead?: string;
  footerNote?: string;
  blogEnabled: boolean;
};

type RawSettings = ResolvedSettings & {
  siteName_en?: string;
  siteDescription_en?: string;
  authorName_en?: string;
  authorRole_en?: string;
  contactHint_en?: string;
  heroTitle_en?: string;
  heroText_en?: string;
  aboutLead_en?: string;
  footerNote_en?: string;
};

const data = raw as RawSettings;

/** Возвращает тексты выбранной локали; незаполненные *_en-поля откатываются на русские. */
export function getSettings(locale: Locale = defaultLocale): ResolvedSettings {
  if (locale === 'ru') {
    return {
      siteName: data.siteName,
      siteDescription: data.siteDescription,
      authorName: data.authorName,
      authorRole: data.authorRole,
      contactHint: data.contactHint,
      heroTitle: data.heroTitle,
      heroText: data.heroText,
      aboutLead: data.aboutLead,
      footerNote: data.footerNote,
      blogEnabled: data.blogEnabled,
    };
  }

  return {
    siteName: data.siteName_en || data.siteName,
    siteDescription: data.siteDescription_en || data.siteDescription,
    authorName: data.authorName_en || data.authorName,
    authorRole: data.authorRole_en || data.authorRole,
    contactHint: data.contactHint_en || data.contactHint,
    heroTitle: data.heroTitle_en || data.heroTitle,
    heroText: data.heroText_en || data.heroText,
    aboutLead: data.aboutLead_en || data.aboutLead,
    footerNote: data.footerNote_en || data.footerNote,
    blogEnabled: data.blogEnabled,
  };
}

export const settings: ResolvedSettings = getSettings('ru');
