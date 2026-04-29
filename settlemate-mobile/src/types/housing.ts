export interface House {
  id: string;
  title: string;
  description?: string;
  rent: number;
  deposit: number;
  city: string;
  furnishing?: 'Fully Furnished' | 'Semi Furnished' | 'Unfurnished';
  amenities?: string[];
  images?: string[];
}
