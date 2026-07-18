// Configuration via variables d'environnement (.env.local)
// Sans identifiants Twilio, l'app tourne en mode SIMULATION :
// les SMS sont journalisés dans le store au lieu d'être réellement envoyés.

export const config = {
  restaurantName: process.env.RESTAURANT_NAME ?? "Chez Kevin",
  // Numéro du restaurateur qui reçoit les demandes et répond OUI/NON
  ownerPhone: process.env.OWNER_PHONE ?? "+33600000001",
  // Numéro Twilio du restaurant (expéditeur des SMS)
  twilioPhone: process.env.TWILIO_PHONE_NUMBER ?? "+33900000000",
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID ?? "",
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN ?? "",
  // Lien "laisser un avis" Google (Google Business Profile → demander des avis)
  googleReviewLink: process.env.GOOGLE_REVIEW_LINK ?? "https://g.page/r/votre-resto/review",
};

export const isSimulation = !config.twilioAccountSid || !config.twilioAuthToken;
