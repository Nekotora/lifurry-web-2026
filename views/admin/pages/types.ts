export interface HeroConfig {
  backgroundImage: string;
}

export interface StoryIntroConfig {
  titleCn?: string;
  contentCn: string;
}

export interface FooterConfig {
  authorCn: string;
  authorEn: string;
  authorJp: string;
  thanksList: string[];
}


export type StoryBlockType = 'text';


export interface StoryBlock {
  id: string;
  type: StoryBlockType;
  
  titleCn?: string;
  contentCn?: string;
  
  sortOrder: number;
}


export interface StoryConfig {
  blocks: StoryBlock[];
}


