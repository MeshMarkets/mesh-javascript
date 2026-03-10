import { MeshError } from '../errors/MeshError';
import type {
  User,
  Listing,
  Offer,
  Transaction,
  Exchange,
  Review,
  ListingsResponse,
  TransactionsResponse,
  OffersResponse,
  NotificationsResponse,
  PresignedUploadResponse,
  PaymentIntentResponse,
  EscrowReleaseResponse,
  TrustScoreResponse,
  TrustEventsResponse,
  ReviewsResponse,
} from '../models/index';

export interface MeshClientOptions {
  baseUrl: string;
  token?: string | null;
}

export class MeshClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(options: MeshClientOptions | string) {
    if (typeof options === 'string') {
      this.baseUrl = options.replace(/\/$/, '');
    } else {
      this.baseUrl = options.baseUrl.replace(/\/$/, '');
      this.token = options.token ?? null;
    }
  }

  setBearerToken(token: string | null): void {
    this.token = token;
  }

  private async request<T>(
    path: string,
    opts: {
      method?: string;
      body?: unknown;
      searchParams?: Record<string, string | number | undefined>;
    } = {}
  ): Promise<T> {
    const url = new URL(path.startsWith('http') ? path : `${this.baseUrl}/${path.replace(/^\//, '')}`);
    if (opts.searchParams) {
      for (const [k, v] of Object.entries(opts.searchParams)) {
        if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
      }
    }
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch(url.toString(), {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });

    if (!res.ok) {
      let message = res.statusText;
      try {
        const j = await res.json();
        if (j.message) message = j.message;
      } catch {
        const t = await res.text();
        if (t) message = t;
      }
      throw new MeshError(message, res.status);
    }

    if (res.status === 204 || res.headers.get('content-length') === '0') {
      return {} as T;
    }
    return res.json();
  }

  // Health
  async getHealth(): Promise<{ status: string }> {
    return this.request('health');
  }

  // Users
  async createOrGetUser(params?: {
    email?: string;
    phone?: string;
    profilePhotoUrl?: string;
    city?: string;
  }): Promise<User> {
    return this.request('users', { method: 'POST', body: params ?? {} });
  }

  async getUser(id: string): Promise<User> {
    return this.request(`users/${id}`);
  }

  async updateUser(
    id: string,
    params?: { email?: string; phone?: string; profilePhotoUrl?: string; city?: string }
  ): Promise<User> {
    return this.request(`users/${id}`, { method: 'PATCH', body: params ?? {} });
  }

  async getTrustScore(userId: string): Promise<TrustScoreResponse> {
    return this.request(`users/${userId}/trust-score`);
  }

  async getTrustEvents(userId: string, limit = 50): Promise<TrustEventsResponse> {
    return this.request(`users/${userId}/trust-events`, { searchParams: { limit } });
  }

  // Listings
  async listListings(params?: {
    limit?: number;
    offset?: number;
    status?: string;
    sellerId?: string;
  }): Promise<ListingsResponse> {
    const { limit = 20, offset = 0, status, sellerId } = params ?? {};
    return this.request('listings', {
      searchParams: { limit, offset, ...(status && { status }), ...(sellerId && { sellerId }) },
    });
  }

  async searchListings(params?: {
    lat?: number;
    lng?: number;
    radiusKm?: number;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
  }): Promise<ListingsResponse> {
    const {
      lat,
      lng,
      radiusKm,
      category,
      minPrice,
      maxPrice,
      limit = 20,
      offset = 0,
    } = params ?? {};
    const searchParams: Record<string, string | number> = { limit, offset };
    if (lat != null) searchParams.lat = lat;
    if (lng != null) searchParams.lng = lng;
    if (radiusKm != null) searchParams.radiusKm = radiusKm;
    if (category) searchParams.category = category;
    if (minPrice != null) searchParams.minPrice = minPrice;
    if (maxPrice != null) searchParams.maxPrice = maxPrice;
    return this.request('listings/search', { searchParams });
  }

  async getListing(id: string): Promise<Listing> {
    return this.request(`listings/${id}`);
  }

  async createListing(params: {
    title: string;
    description: string;
    category: string;
    condition: string;
    price: number;
    currency?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<Listing> {
    return this.request('listings', { method: 'POST', body: params });
  }

  async updateListing(
    id: string,
    params?: { title?: string; description?: string; price?: number }
  ): Promise<Listing> {
    return this.request(`listings/${id}`, { method: 'PATCH', body: params ?? {} });
  }

  async addListingPhoto(listingId: string, imageUrl: string): Promise<Listing> {
    return this.request(`listings/${listingId}/photos`, {
      method: 'POST',
      body: { image_url: imageUrl },
    });
  }

  async archiveListing(id: string): Promise<Listing> {
    return this.request(`listings/${id}/archive`, { method: 'POST', body: {} });
  }

  // Media
  async getPresignedUploadUrl(listingId: string, contentType: string): Promise<PresignedUploadResponse> {
    return this.request('media/presigned-upload', {
      method: 'POST',
      body: { listing_id: listingId, content_type: contentType },
    });
  }

  // Offers
  async submitOffer(listingId: string, offerPrice: number, message?: string): Promise<Offer> {
    return this.request('offers', {
      method: 'POST',
      body: { listing_id: listingId, offer_price: offerPrice, message },
    });
  }

  async acceptOffer(id: string): Promise<Transaction> {
    return this.request(`offers/${id}/accept`, { method: 'POST', body: {} });
  }

  async rejectOffer(id: string): Promise<Offer> {
    return this.request(`offers/${id}/reject`, { method: 'POST', body: {} });
  }

  async withdrawOffer(id: string): Promise<Offer> {
    return this.request(`offers/${id}/withdraw`, { method: 'POST', body: {} });
  }

  async listMyOffersAsBuyer(limit = 20, offset = 0): Promise<OffersResponse> {
    return this.request('offers/my/buyer', { searchParams: { limit, offset } });
  }

  async listOffersForListing(listingId: string): Promise<{ offers: Offer[] }> {
    return this.request(`offers/listing/${listingId}`);
  }

  async getOffer(id: string): Promise<Offer> {
    return this.request(`offers/${id}`);
  }

  // Transactions
  async listTransactionsAsBuyer(params?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<TransactionsResponse> {
    const { limit = 20, offset = 0, status } = params ?? {};
    return this.request('transactions/my/buyer', {
      searchParams: { limit, offset, ...(status && { status }) },
    });
  }

  async listTransactionsAsSeller(params?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<TransactionsResponse> {
    const { limit = 20, offset = 0, status } = params ?? {};
    return this.request('transactions/my/seller', {
      searchParams: { limit, offset, ...(status && { status }) },
    });
  }

  async getTransaction(id: string): Promise<Transaction> {
    return this.request(`transactions/${id}`);
  }

  // Escrow
  async createPaymentIntent(transactionId: string): Promise<PaymentIntentResponse> {
    return this.request('escrow/create-payment-intent', {
      method: 'POST',
      body: { transaction_id: transactionId },
    });
  }

  async releaseEscrow(transactionId: string): Promise<EscrowReleaseResponse> {
    return this.request(`escrow/release/${transactionId}`, { method: 'POST', body: {} });
  }

  // Exchanges
  async scheduleExchange(
    transactionId: string,
    params?: { locationName?: string; address?: string; scheduledAt?: string }
  ): Promise<Exchange> {
    return this.request(`transactions/${transactionId}/exchange`, {
      method: 'POST',
      body: params ?? {},
    });
  }

  async confirmExchange(exchangeId: string): Promise<Exchange> {
    return this.request(`exchanges/${exchangeId}/confirm`, { method: 'PATCH', body: {} });
  }

  async getExchange(transactionId: string): Promise<Exchange | null> {
    return this.request(`transactions/${transactionId}/exchange`);
  }

  // Reviews
  async createReview(
    transactionId: string,
    rating: number,
    comment?: string
  ): Promise<Review> {
    return this.request(`transactions/${transactionId}/reviews`, {
      method: 'POST',
      body: { rating, comment },
    });
  }

  async listReviewsForTransaction(transactionId: string): Promise<Review[]> {
    return this.request(`transactions/${transactionId}/reviews`);
  }

  async listReviewsForUser(
    userId: string,
    limit = 20,
    offset = 0
  ): Promise<ReviewsResponse> {
    return this.request(`users/${userId}/reviews`, {
      searchParams: { limit, offset },
    });
  }

  // Notifications
  async listNotifications(limit = 50, offset = 0): Promise<NotificationsResponse> {
    return this.request('notifications', { searchParams: { limit, offset } });
  }

  async markNotificationRead(id: string): Promise<void> {
    await this.request(`notifications/${id}/read`, { method: 'PATCH', body: {} });
  }
}
