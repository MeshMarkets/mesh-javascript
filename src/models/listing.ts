export interface Listing {
  id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  price: number;
  currency: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  seller_id: string;
  seller?: { id: string; city?: string; trust_score?: number };
  photos?: { id?: string; image_url: string; image_order?: number }[];
  distance_meters?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ListingsResponse {
  listings: Listing[];
  total: number;
}
