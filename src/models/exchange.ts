export interface Exchange {
  id: string;
  transaction_id?: string;
  location_name?: string;
  address?: string;
  scheduled_at?: string;
  status?: string;
  buyer_confirmed?: boolean;
  seller_confirmed?: boolean;
}
