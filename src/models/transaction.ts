import type { Exchange } from './exchange';

export interface Transaction {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  agreed_price: number;
  currency: string;
  status: string;
  listing?: { id: string; title?: string; currency?: string; photos?: { image_url: string }[] };
  buyer?: { id: string; city?: string; trust_score?: number };
  seller?: { id: string; city?: string; trust_score?: number };
  escrow?: {
    id?: string;
    transaction_id?: string;
    stripe_payment_intent_id?: string;
    amount?: number;
    escrow_status?: string;
  };
  exchange?: Exchange;
  created_at?: string;
  updated_at?: string;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
}
