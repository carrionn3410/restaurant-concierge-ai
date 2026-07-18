// Types partagés de l'assistant

export type ConversationState =
  | "AWAITING_DETAILS" // SMS initial envoyé, on attend la réponse du client
  | "AWAITING_OWNER" // détails complets, on attend le OUI/NON du restaurateur
  | "AWAITING_RATING" // demande d'avis envoyée, on attend la note 1-5
  | "AWAITING_FEEDBACK" // note négative, on attend le détail du problème
  | "CLOSED";

export interface Conversation {
  phone: string;
  state: ConversationState;
  name?: string;
  covers?: number;
  time?: string;
  reservationId?: string;
  updatedAt: string;
}

export type ReservationStatus = "pending" | "confirmed" | "refused";

export interface Reservation {
  id: string;
  phone: string;
  name: string;
  covers: number;
  time: string;
  status: ReservationStatus;
  createdAt: string;
  reviewRequested?: boolean;
}

export type ReviewState =
  | "awaiting_rating" // SMS "notez-nous" envoyé
  | "google_sent" // note 4-5 : lien Google envoyé 🎉
  | "awaiting_feedback" // note 1-3 : on attend le détail
  | "intercepted"; // avis négatif capté en privé, restaurateur alerté

export interface Review {
  id: string;
  reservationId: string;
  phone: string;
  name: string;
  rating?: number;
  feedback?: string;
  state: ReviewState;
  createdAt: string;
}

export interface SmsMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  direction: "inbound" | "outbound";
  at: string;
}

export interface Db {
  conversations: Record<string, Conversation>;
  reservations: Reservation[];
  messages: SmsMessage[];
  reviews: Review[];
}
