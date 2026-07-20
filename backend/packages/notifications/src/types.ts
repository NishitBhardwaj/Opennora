export type NotificationChannel = "email" | "sms" | "push" | "whatsapp";

export type NotificationTemplate =
  | "ORDER_CONFIRMATION"
  | "PASSWORD_RESET"
  | "EMAIL_VERIFICATION"
  | "STOCK_ALERT"
  | "SELLER_APPROVED";

export interface NotificationPayload {
  to: string;
  template: NotificationTemplate;
  data?: Record<string, string>;
}

// Local log-based notifier. Replace with email/SMS providers (SendGrid,
// Twilio, etc.) when wiring cloud services. Keeps the contract stable.
export interface Notifier {
  send(payload: NotificationPayload): Promise<void>;
}
