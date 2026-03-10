export interface PresignedUploadResponse {
  upload_url: string;
  photo_url?: string;
}

export interface PaymentIntentResponse {
  client_secret: string;
  payment_intent_id: string;
}

export interface EscrowReleaseResponse {
  released?: boolean;
  transaction_id?: string;
}

export interface TrustScoreResponse {
  user_id: string;
  trust_score?: number;
}

export interface TrustEvent {
  id: string;
  event_type: string;
  payload?: Record<string, unknown>;
  created_at?: string;
}

export interface TrustEventsResponse {
  user_id: string;
  events: TrustEvent[];
}
