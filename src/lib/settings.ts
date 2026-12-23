import raw from '../content/settings/site.json';

export type SiteSettings = {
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

export const settings: SiteSettings = raw as SiteSettings;
