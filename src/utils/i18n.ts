import type { LocalizedText } from '../data/profile';

export type Lang = 'en' | 'es';

export const DEFAULT_LANG: Lang = 'en';

export function t(text: LocalizedText, lang: Lang): string {
  return text[lang];
}

export function getAlternateLang(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

export function getLocalizedPath(page: 'home' | 'gamedev', lang: Lang): string {
  if (page === 'gamedev') {
    return lang === 'es' ? '/es/gamedev' : '/gamedev';
  }
  return lang === 'es' ? '/es/' : '/';
}
