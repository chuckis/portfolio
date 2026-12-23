export const siteConfig = {
  // Replace with your real domain (must match astro.config.mjs and public/CNAME).
  siteUrl: 'https://example.com',

  // Web3Forms access key for receiving form submissions by email.
  // This is a public static-form key; it is visible in the page HTML by design.
  web3formsAccessKey: 'e5da2856-5e03-40f2-908f-88075f6b3c7e',

  // Form submission endpoint (Web3Forms). For Formspree, replace the URL and remove the key.
  formEndpoint: 'https://api.web3forms.com/submit',
} as const;

export type SiteConfig = typeof siteConfig;
