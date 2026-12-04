export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  category: string;
  budget: number | null;
  duration: string | null;
  rating: number | null;
  image: string | null;
  description: string;
  bestFor: string | null;
  highlights: string[];
  attractions: string[];
  activities: string[];
}