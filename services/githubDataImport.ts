



import { contentApi } from './api';
import { Resident } from '../types';

interface GitHubGuestData {
  id?: string;
  name: {
    cn: string;
    en?: string;
    jp?: string;
  };
  role?: {
    cn?: string;
    en?: string;
    jp?: string;
  };
  category?: {
    cn?: string;
    en?: string;
    jp?: string;
  };
  description?: {
    cn?: string;
    en?: string;
    jp?: string;
  };
  image?: string;
  bilibili?: string;
  weibo?: string;
  twitter?: string;
}





export async function importGuestsFromGitHub(
  url: string
): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`获取数据失败: ${response.status} ${response.statusText}`);
    }

    const data: GitHubGuestData[] = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('数据格式错误：期望数组格式');
    }

    let count = 0;
    let updated = 0;
    let created = 0;

    for (let i = 0; i < data.length; i++) {
      const guest = data[i];
      
      
      if (!guest.name?.cn) {
        console.warn(`跳过无效嘉宾数据（缺少中文名称）:`, guest);
        continue;
      }

      const slug = `guest-${guest.id || guest.name.cn.toLowerCase().replace(/\s+/g, '-')}`;

      
      const existing = await contentApi.getContents({
        type: 'RESIDENT',
        search: slug,
        limit: 1,
      });

      const guestData = {
        type: 'RESIDENT' as const,
        slug,
        titleCn: guest.name.cn,
        titleEn: guest.name.en || guest.name.cn,
        titleJp: guest.name.jp || guest.name.cn,
        contentCn: guest.description?.cn || '',
        contentEn: guest.description?.en || '',
        contentJp: guest.description?.jp || '',
        image: guest.image || '',
        sortOrder: i,
        status: 'PUBLISHED' as const,
        metadata: JSON.stringify({
          role: guest.role || { cn: '', en: '', jp: '' },
          category: guest.category || { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
          bilibili: guest.bilibili,
          weibo: guest.weibo,
          twitter: guest.twitter,
        }),
      };

      if (existing.success && existing.data.items.length > 0) {
        
        await contentApi.updateContent(existing.data.items[0].id, guestData);
        updated++;
      } else {
        
        await contentApi.createContent(guestData);
        created++;
      }
      count++;
    }

    return {
      success: true,
      count,
      error: count > 0 ? undefined : '没有有效数据导入',
    };
  } catch (error) {
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : '导入失败',
    };
  }
}






export async function importGuestsFromGist(
  gistId: string,
  filename: string = 'guests.json'
): Promise<{ success: boolean; count: number; error?: string }> {
  const url = `https://gist.githubusercontent.com/${gistId}/raw/${filename}`;
  return importGuestsFromGitHub(url);
}








export async function importGuestsFromRepo(
  owner: string,
  repo: string,
  path: string,
  branch: string = 'main'
): Promise<{ success: boolean; count: number; error?: string }> {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;
  return importGuestsFromGitHub(url);
}

