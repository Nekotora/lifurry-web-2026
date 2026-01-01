export interface Benefit {
  text: string;
  type: 'basic' | 'premium'; 
}

export interface TicketTier {
  id: string;
  name: string;
  price: string;
  originalPrice?: string;
  priceLabel?: string;
  desc: string;
  benefits: Benefit[];
  image?: string;
  sortOrder: number;
}

export interface EventInfo {
  season: string;
  title: string;
  quote: string;
  date: string;
  duration: string;
  location: string;
  address: string;
  image?: string;
}


