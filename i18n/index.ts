import { Language } from '../types';
import { Translations } from './types';
import { cn } from './locales/cn';

export const translations: Record<Language, Translations> = {
  cn
};

export type { Translations };
export * from './types';

