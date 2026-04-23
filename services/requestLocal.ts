import dbRaw from '../server/db.json?raw';

type ContentType = 'PAGE' | 'NEWS' | 'RESIDENT' | 'TICKET' | 'BANNER' | 'CONFIG';
type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

interface LocalContent {
  id: string;
  type: ContentType;
  slug: string;
  titleCn: string;
  titleEn?: string;
  titleJp?: string;
  contentCn?: string;
  contentEn?: string;
  contentJp?: string;
  metadata?: string;
  image?: string;
  images?: string;
  sortOrder: number;
  status: ContentStatus;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

interface LocalDb {
  contents: LocalContent[];
}

const localDb: LocalDb = JSON.parse(dbRaw);

function sortContents(items: LocalContent[]): LocalContent[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.sortOrder || 0) - (b.sortOrder || 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export async function requestLocal<T>(endpoint: string): Promise<T> {
  const [path, queryString = ''] = endpoint.split('?');
  const query = new URLSearchParams(queryString);

  if (path === '/public/config') {
    return { success: true, data: {} } as T;
  }

  if (path === '/public/contents') {
    const type = query.get('type');
    const limitRaw = query.get('limit');
    const limit = limitRaw ? Number(limitRaw) : undefined;

    let items = localDb.contents.filter((item) => item.status === 'PUBLISHED');
    if (type) {
      items = items.filter((item) => item.type === type);
    }

    const sorted = sortContents(items);
    const limited = Number.isFinite(limit) ? sorted.slice(0, Math.max(0, Number(limit))) : sorted;
    return { success: true, data: limited } as T;
  }

  const slugMatch = path.match(/^\/public\/contents\/(.+)$/);
  if (slugMatch) {
    const slug = decodeURIComponent(slugMatch[1]);
    const item = localDb.contents.find(
      (content) => content.slug === slug && content.status === 'PUBLISHED'
    );

    if (!item) {
      throw new Error('内容不存在');
    }

    return { success: true, data: item } as T;
  }

  throw new Error(`未支持的本地接口: ${endpoint}`);
}
