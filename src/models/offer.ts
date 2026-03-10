export interface Offer {
  id: string;
  listing_id: string;
  buyer_id: string;
  offer_price: number;
  message?: string;
  status: string;
  listing?: { id: string; title?: string; currency?: string; photos?: { image_url: string }[] };
  buyer?: { id: string; city?: string; trust_score?: number };
}

export interface OffersResponse {
  offers: Offer[];
  total?: number;
}
