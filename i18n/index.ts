import { Language } from '../types';
import { Translations } from './types';
import { cn } from './locales/cn';
import { en } from './locales/en';
import { jp } from './locales/jp';

export const translations: Record<Language, Translations> = {
  cn,
  en,
  jp
};

export type { Translations };
export * from './types';

