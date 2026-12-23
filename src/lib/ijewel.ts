const ALLOWED_HOSTS = new Set(['ijewel.design', 'www.ijewel.design', 'ijewel3d.com', 'www.ijewel3d.com']);

function looksLikeHtml(value: string): boolean {
  const v = value.trim();
  return v.startsWith('<') || /<\s*iframe\b/i.test(v) || (v.includes('<') && v.includes('>'));
}

function extractIframeSrc(html: string): string {
  if (/<\s*(script|object|embed|link|style|form)\b/i.test(html)) {
    throw new Error(
      'В поле embed допустим только стандартный код <iframe> от iJewel, без скриптов и других тегов.',
    );
  }

  const iframeTags = html.match(/<\s*iframe\b[^>]*>/gi);
  if (!iframeTags || iframeTags.length !== 1) {
    throw new Error(
      'В поле embed найдено несколько iframe или некорректный HTML. Вставьте один стандартный код <iframe> от iJewel или только HTTPS-ссылку.',
    );
  }

  const srcMatch = iframeTags[0].match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const src = srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3];
  if (!src) {
    throw new Error(
      'В коде <iframe> не найден атрибут src. Вставьте стандартный код iJewel целиком или только HTTPS-ссылку.',
    );
  }
  return src.trim();
}

/**
 * Принимает либо HTTPS-ссылку iJewel, либо стандартный код <iframe> от iJewel.
 * Возвращает проверенный URL, который подставляется в ленивый вьюер только по клику.
 */
export function normalizeIjewelEmbed(raw: string): string {
  const value = raw.trim();

  if (!value) {
    throw new Error('Пустая ссылка на iJewel. Удалите поле embed или укажите URL.');
  }

  const candidate = looksLikeHtml(value) ? extractIframeSrc(value) : value;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error(
      `Некорректный URL в поле embed: "${candidate}". Вставьте стандартный код iJewel или полный HTTPS-адрес.`,
    );
  }

  if (url.protocol !== 'https:') {
    throw new Error(
      `Недопустимый протокол в embed: "${url.protocol}". Разрешены только HTTPS-ссылки.`,
    );
  }

  const host = url.hostname.toLowerCase();
  if (!isAllowedIjewelHost(host)) {
    throw new Error(
      `Недопустимый домен в embed: "${host}". Разрешены только ссылки на ijewel.design и ijewel3d.com.`,
    );
  }

  return url.toString();
}

export function isAllowedIjewelHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return ALLOWED_HOSTS.has(host) || host.endsWith('.ijewel.design') || host.endsWith('.ijewel3d.com');
}
