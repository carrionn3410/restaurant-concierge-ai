// Données de démonstration du SaaS "bots pour restaurants".

export const kpis = [
  { label: "MRR", value: "4 870 €", delta: "+12,4 %", up: true },
  { label: "Restaurants actifs", value: "38", delta: "+5", up: true },
  { label: "Réservations récupérées", value: "1 284", delta: "+18,2 %", up: true },
  { label: "Avis négatifs interceptés", value: "97", delta: "-3,1 %", up: false },
];

// 8 mois d'activité (déc. 2025 → juil. 2026)
export const activity = [
  { month: "Déc.", reservations: 312, avis: 58 },
  { month: "Janv.", reservations: 380, avis: 74 },
  { month: "Févr.", reservations: 441, avis: 89 },
  { month: "Mars", reservations: 528, avis: 102 },
  { month: "Avr.", reservations: 615, avis: 131 },
  { month: "Mai", reservations: 742, avis: 158 },
  { month: "Juin", reservations: 981, avis: 197 },
  { month: "Juil.", reservations: 1284, avis: 246 },
];

export const mrr = [
  { month: "Déc.", value: 1490 },
  { month: "Janv.", value: 1870 },
  { month: "Févr.", value: 2230 },
  { month: "Mars", value: 2680 },
  { month: "Avr.", value: 3120 },
  { month: "Mai", value: 3640 },
  { month: "Juin", value: 4210 },
  { month: "Juil.", value: 4870 },
];

export type ClientStatus = "actif" | "essai" | "à risque";

export interface Client {
  name: string;
  city: string;
  plan: "Starter" | "Pro" | "Premium";
  status: ClientStatus;
  mrr: number;
  reservations: number;
  rating: number;
}

export const clients: Client[] = [
  { name: "Chez Kevin", city: "Paris 11e", plan: "Premium", status: "actif", mrr: 249, reservations: 142, rating: 4.8 },
  { name: "La Table Ronde", city: "Lyon 2e", plan: "Pro", status: "actif", mrr: 149, reservations: 98, rating: 4.6 },
  { name: "Osteria Nonna", city: "Marseille 6e", plan: "Pro", status: "actif", mrr: 149, reservations: 87, rating: 4.7 },
  { name: "Le Petit Zinc", city: "Bordeaux", plan: "Starter", status: "essai", mrr: 0, reservations: 21, rating: 4.2 },
  { name: "Bistrot Moderne", city: "Nantes", plan: "Pro", status: "à risque", mrr: 149, reservations: 12, rating: 3.9 },
  { name: "Sakura Izakaya", city: "Paris 9e", plan: "Premium", status: "actif", mrr: 249, reservations: 176, rating: 4.9 },
  { name: "El Rincón", city: "Toulouse", plan: "Starter", status: "actif", mrr: 79, reservations: 54, rating: 4.4 },
  { name: "Brasserie du Port", city: "Nice", plan: "Pro", status: "essai", mrr: 0, reservations: 33, rating: 4.5 },
];

export interface Notification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export const notifications: Notification[] = [
  { id: "n1", title: "Avis négatif intercepté", detail: "Bistrot Moderne — note 2/5, client rappelé", time: "il y a 8 min", unread: true },
  { id: "n2", title: "Nouveau restaurant inscrit", detail: "Brasserie du Port — essai 14 jours", time: "il y a 1 h", unread: true },
  { id: "n3", title: "Palier atteint 🎉", detail: "1 000 réservations récupérées ce mois", time: "il y a 3 h", unread: true },
  { id: "n4", title: "Paiement reçu", detail: "Sakura Izakaya — 249 € (Premium)", time: "hier", unread: false },
  { id: "n5", title: "Churn évité", detail: "La Table Ronde a réactivé son abonnement", time: "il y a 2 j", unread: false },
];
