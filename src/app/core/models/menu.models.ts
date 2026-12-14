export type MenuCategory =
  | 'Starters & Small Plates'
  | 'Main Courses'
  | 'Vegetarian Specialties'
  | 'Desserts'
  | 'Coffee & Artisanal Cocktails'
  | 'Wine & Beer';

export type DietaryTag = 'Vegetarian' | "Chef's Special" | 'Spicy' | 'Gluten-Free';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory | string;
  imageUrl: string;
  tags: DietaryTag[];
  isAvailable: boolean;
}

export interface PlaceReview {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  avatarUrl?: string;
}
