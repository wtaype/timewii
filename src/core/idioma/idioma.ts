// src/core/idioma/idioma.ts
// 🌐 Motor Central i18n — TimeWii (Español Principal '/' · Inglés Secundario '/en/...')

export const IDIOMAS = {
  es: { code: 'es', label: 'ES', nombre: 'Español (ES)' },
  en: { code: 'en', label: 'EN', nombre: 'English (EN)' }
} as const;

export type Idioma = keyof typeof IDIOMAS;
export const langPrincipal: Idioma = 'es';
export const LISTA_IDIOMAS = Object.values(IDIOMAS);

const LANG_CODES = Object.keys(IDIOMAS).filter((k) => k !== langPrincipal);
const PREFIX_RE = LANG_CODES.length
  ? new RegExp(`^\\/(${LANG_CODES.join('|')})(?=\\/|$)`, 'i')
  : null;

export function getIdioma(pathname = '/'): Idioma {
  if (!PREFIX_RE) return langPrincipal;
  const match = String(pathname || '/').match(PREFIX_RE);
  const code = match?.[1]?.toLowerCase() as Idioma | undefined;
  return code && code in IDIOMAS ? code : langPrincipal;
}

export function limpiarPrefijoIdioma(pathname = '/'): string {
  const clean = String(pathname || '/').startsWith('/') ? String(pathname || '/') : `/${pathname}`;
  const stripped = PREFIX_RE ? clean.replace(PREFIX_RE, '') : clean;
  const normalized = stripped.replace(/\/+$/, '');
  return normalized || '/';
}

export function buildRuta(ruta = '/', lang: string = langPrincipal): string {
  const clean = limpiarPrefijoIdioma(ruta);
  if (!lang || lang === langPrincipal || !(lang in IDIOMAS)) return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

export function resolverRutaIdioma(pathname = '/', targetLang: string = langPrincipal): string {
  return buildRuta(limpiarPrefijoIdioma(pathname), targetLang);
}

export function getNextIdioma(lang: string = langPrincipal): Idioma {
  const keys = Object.keys(IDIOMAS) as Idioma[];
  const idx = keys.indexOf(lang as Idioma);
  return keys[(idx + 1) % keys.length];
}

const coreLocales = import.meta.glob<Record<string, any>>('./*.json', {
  eager: true,
  import: 'default'
});

export function getCoreLang(lang: string = langPrincipal): Record<string, any> {
  const l = lang in IDIOMAS ? lang : langPrincipal;
  return coreLocales[`./${l}.json`] || coreLocales[`./${langPrincipal}.json`] || {};
}

export function getFeatureLang<T = Record<string, any>>(
  locales: Record<string, T>,
  lang: string = langPrincipal
): T {
  const l = lang in IDIOMAS ? lang : langPrincipal;
  const match = Object.keys(locales).find((k) => k.endsWith(`/${l}.json`));
  const fallback = Object.keys(locales).find((k) => k.endsWith(`/${langPrincipal}.json`));
  return (match ? locales[match] : fallback ? locales[fallback] : {}) as T;
}
