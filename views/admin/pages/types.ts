export interface HeroConfig {
  locationCn: string;
  locationEn: string;
  locationJp: string;
  dateCn: string;
  dateEn: string;
  dateJp: string;
  titleCn: string;
  titleEn: string;
  titleJp: string;
  subtitleCn: string;
  subtitleEn: string;
  subtitleJp: string;
  backgroundImage: string;
}

export interface StoryIntroConfig {
  titleCn: string;
  titleEn: string;
  titleJp: string;
  contentCn: string;
  contentEn: string;
  contentJp: string;
  image: string;
}

export interface FooterConfig {
  authorCn: string;
  authorEn: string;
  authorJp: string;
  thanksList: string[];
}


export type StoryBlockType = 'text' | 'poster';


export interface StoryBlock {
  id: string;
  type: StoryBlockType;
  
  titleCn?: string;
  titleEn?: string;
  titleJp?: string;
  contentCn?: string;
  contentEn?: string;
  contentJp?: string;
  
  image?: string;
  
  sortOrder: number;
}


export interface StoryConfig {
  blocks: StoryBlock[];
}


