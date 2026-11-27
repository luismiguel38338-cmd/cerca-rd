export interface Category { id: string; name: string; slug: string; icon: string; }
export interface Business {
  id: string; owner_id: string | null; category_id: string; name: string; slug: string;
  description: string | null; address: string | null; city: string | null; municipality: string | null;
  sector: string | null; latitude: number | null; longitude: number | null;
  phone: string | null; whatsapp: string | null; email: string | null; website: string | null;
  logo_url: string | null; is_verified: boolean; is_active: boolean; is_featured: boolean;
  average_rating: number; review_count: number; created_at: string;
  distance_km?: number | null;
}
export interface Review { id: string; business_id: string; user_id: string; rating: number; comment: string | null; created_at: string; }
export interface Offer { id: string; business_id: string; title: string; description: string | null; discount_percent: number | null; starts_at: string; ends_at: string; is_active: boolean; }
export type SearchFilter = 'closest' | 'top_rated' | 'open_now' | 'popular' | 'offers';
export interface SearchParams { query?: string; categorySlug?: string; city?: string; municipality?: string; sector?: string; filter?: SearchFilter; lat?: number; lng?: number; radiusKm?: number; }
