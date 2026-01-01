import { publicApi } from './api';
import { safeParseJsonObject } from '../utils/safeJson';







export async function fetchPageConfig<T extends Record<string, any>>(
  slug: string
): Promise<T | null> {
  try {
    const res = await publicApi.getPageConfig(slug);
    if (!res.success || !res.data?.metadata) return null;
    const obj = safeParseJsonObject(res.data.metadata);
    return Object.keys(obj).length ? (obj as T) : null;
  } catch {
    return null;
  }
}


