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
export interface BusinessHour {
  id?: string; business_id: string; day_of_week: number; // 0 = domingo, 6 = sábado
  open_time: string | null; close_time: string | null; is_closed: boolean;
}
export interface BusinessPhoto { id: string; business_id: string; url: string; caption: string | null; sort_order: number; }
export interface ProductService {
  id?: string; business_id: string; name: string; description: string | null;
  price: number | null; currency: string; is_available: boolean;
}
export interface Review {
  id: string; business_id: string; user_id: string; rating: number; comment: string | null;
  photo_url?: string | null; is_visible: boolean; created_at: string;
  author_name?: string | null; replies?: ReviewReply[];
}
export interface ReviewReply {
  id: string; review_id: string; owner_id: string; reply: string; created_at: string;
}
export interface Offer {
  id: string; business_id: string; title: string; description: string | null;
  discount_percent: number | null; photo_url?: string | null;
  starts_at: string; ends_at: string; is_active: boolean;
}
export interface Favorite { id: string; user_id: string; business_id: string; list_name: string; created_at: string; business?: Business; }
export interface Profile {
  id: string; email: string; full_name: string | null; avatar_url: string | null;
  phone: string | null; role: 'user' | 'owner' | 'admin'; plan: 'free' | 'premium' | 'business';
}
export interface OwnerStats {
  business_id: string; review_count: number; average_rating: number;
  favorites_count: number; active_offers_count: number; products_count: number;
}
export interface BusinessFormInput {
  name: string; category_id: string; description?: string; address?: string;
  city?: string; municipality?: string; sector?: string;
  latitude?: number | null; longitude?: number | null;
  phone?: string; whatsapp?: string; email?: string; website?: string;
}
export interface OfferInput {
  title: string; description?: string; discount_percent?: number | null;
  starts_at: string; ends_at: string;
}
export type SearchFilter = 'closest' | 'top_rated' | 'open_now' | 'popular' | 'offers';
export interface SearchParams { query?: string; categorySlug?: string; city?: string; municipality?: string; sector?: string; filter?: SearchFilter; lat?: number; lng?: number; radiusKm?: number; }
export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
