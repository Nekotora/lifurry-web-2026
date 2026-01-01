










import { safeParseJsonObject } from '../utils/safeJson';
import { fetchPageConfig } from './pageConfig';

export type PageModuleType = 'hero' | 'storyIntro' | 'footer' | 'storyBlocks';

export interface PageModuleRef {
  type: PageModuleType;
  enabled?: boolean;
  order: number;
  



  slug?: string;
  


  inline?: Record<string, any>;
}

export interface PageLayoutConfig {
  modules: PageModuleRef[];
}

export async function fetchPageLayout(slug: string): Promise<PageLayoutConfig | null> {
  const cfg = await fetchPageConfig<Record<string, any>>(slug);
  if (!cfg) return null;
  const modules = Array.isArray(cfg.modules) ? cfg.modules : [];
  return { modules } as PageLayoutConfig;
}




export async function resolveModuleData<T extends Record<string, any>>(
  mod: PageModuleRef
): Promise<T | null> {
  if (mod.inline && typeof mod.inline === 'object') {
    const obj = safeParseJsonObject(JSON.stringify(mod.inline));
    return Object.keys(obj).length ? (obj as T) : null;
  }
  if (mod.slug) {
    return await fetchPageConfig<T>(mod.slug);
  }
  return null;
}


