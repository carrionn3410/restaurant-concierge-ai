// Store JSON sur disque — simple et suffisant pour un MVP.
// (À remplacer par Postgres/Prisma en production.)

import fs from "fs";
import path from "path";
import { Db, Conversation, Reservation, Review, ReviewState, SmsMessage } from "./types";

// Le dev server peut être lancé depuis le dossier parent : on ancre
// toujours le dossier data/ dans le projet.
const PROJECT_ROOT = fs.existsSync(path.join(process.cwd(), "restaurant-concierge-ai"))
  ? path.join(process.cwd(), "restaurant-concierge-ai")
  : process.cwd();
const DATA_DIR = path.join(PROJECT_ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const EMPTY_DB: Db = { conversations: {}, reservations: [], messages: [], reviews: [] };

function load(): Db {
  try {
    const db = JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as Db;
    db.reviews ??= []; // migration des db.json créés avant la fonctionnalité avis
    return db;
  } catch {
    return structuredClone(EMPTY_DB);
  }
}

function save(db: Db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function getDb(): Db {
  return load();
}

export function resetDb() {
  save(structuredClone(EMPTY_DB));
}

export function getConversation(phone: string): Conversation | undefined {
  return load().conversations[phone];
}

export function upsertConversation(conv: Conversation) {
  const db = load();
  db.conversations[conv.phone] = { ...conv, updatedAt: new Date().toISOString() };
  save(db);
}

export function addReservation(r: Omit<Reservation, "id" | "createdAt" | "status">): Reservation {
  const db = load();
  const reservation: Reservation = {
    ...r,
    id: `R${(db.reservations.length + 1).toString().padStart(3, "0")}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.reservations.push(reservation);
  save(db);
  return reservation;
}

export function updateReservationStatus(id: string, status: Reservation["status"]): Reservation | undefined {
  const db = load();
  const r = db.reservations.find((x) => x.id === id);
  if (!r) return undefined;
  r.status = status;
  save(db);
  return r;
}

export function latestPendingReservation(): Reservation | undefined {
  const db = load();
  return [...db.reservations].reverse().find((r) => r.status === "pending");
}

export function findReservation(id: string): Reservation | undefined {
  return load().reservations.find((r) => r.id.toLowerCase() === id.toLowerCase());
}

export function markReviewRequested(reservationId: string) {
  const db = load();
  const r = db.reservations.find((x) => x.id === reservationId);
  if (!r) return;
  r.reviewRequested = true;
  save(db);
}

export function confirmedReservationsAwaitingReview(): Reservation[] {
  return load().reservations.filter((r) => r.status === "confirmed" && !r.reviewRequested);
}

export function addReview(r: Omit<Review, "id" | "createdAt" | "state">): Review {
  const db = load();
  const review: Review = {
    ...r,
    id: `A${(db.reviews.length + 1).toString().padStart(3, "0")}`,
    state: "awaiting_rating",
    createdAt: new Date().toISOString(),
  };
  db.reviews.push(review);
  save(db);
  return review;
}

export function updateReview(
  id: string,
  patch: Partial<Pick<Review, "rating" | "feedback">> & { state: ReviewState }
): Review | undefined {
  const db = load();
  const r = db.reviews.find((x) => x.id === id);
  if (!r) return undefined;
  Object.assign(r, patch);
  save(db);
  return r;
}

export function reviewByPhone(phone: string): Review | undefined {
  // Le dernier avis en cours pour ce numéro
  return [...load().reviews]
    .reverse()
    .find((r) => r.phone === phone && (r.state === "awaiting_rating" || r.state === "awaiting_feedback"));
}

export function logMessage(msg: Omit<SmsMessage, "id" | "at">): SmsMessage {
  const db = load();
  const message: SmsMessage = {
    ...msg,
    id: `M${db.messages.length + 1}`,
    at: new Date().toISOString(),
  };
  db.messages.push(message);
  save(db);
  return message;
}
