export interface Notification {
  id: string;
  user_id: string;
  type: string;
  read_at?: string;
  created_at?: string;
}

export interface NotificationsResponse {
  items: Notification[];
  total: number;
}
