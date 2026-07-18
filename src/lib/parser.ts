// Extraction des détails de réservation depuis un SMS en français.
// Exemples acceptés :
//   "Dupont Jean, 4 couverts, 20h30"
//   "Une table pour 2 ce soir à 19h, Marie Martin"
//   "Jean Dupont 4 personnes 20:30"

export interface ParsedDetails {
  name?: string;
  covers?: number;
  time?: string;
}

const STOPWORDS = new Set([
  "bonjour", "bonsoir", "salut", "merci", "svp", "stp", "une", "un", "table",
  "pour", "ce", "soir", "midi", "demain", "aujourd'hui", "personnes", "personne",
  "couverts", "couvert", "pers", "réservation", "reservation", "réserver",
  "reserver", "je", "voudrais", "souhaite", "nous", "on", "à", "a", "vers",
  "h", "heures", "heure", "de", "la", "le", "et", "au", "nom",
]);

export function parseReservationSms(body: string): ParsedDetails {
  const text = body.trim();
  const result: ParsedDetails = {};

  // Heure : "20h30", "20h", "20:30", "à 20 h 30"
  const timeMatch = text.match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i);
  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10);
    if (hours >= 0 && hours <= 23) {
      const minutes = timeMatch[2] ?? "00";
      result.time = `${hours}h${minutes}`;
    }
  }

  // Couverts : "4 couverts", "4 personnes", "pour 4", "x4"
  const coversMatch =
    text.match(/(\d{1,2})\s*(?:couverts?|personnes?|pers\b|p\b)/i) ??
    text.match(/pour\s+(\d{1,2})\b/i);
  if (coversMatch) {
    const covers = parseInt(coversMatch[1], 10);
    if (covers >= 1 && covers <= 30) result.covers = covers;
  }

  // Nom : on retire heure/couverts/ponctuation, puis on garde les mots
  // alphabétiques qui ne sont pas des mots-outils.
  let cleaned = text;
  if (timeMatch) cleaned = cleaned.replace(timeMatch[0], " ");
  if (coversMatch) cleaned = cleaned.replace(coversMatch[0], " ");
  const words = cleaned
    .split(/[\s,.;:!?()]+/)
    .filter((w) => /^[a-zA-ZÀ-ÿ'-]{2,}$/.test(w))
    .filter((w) => !STOPWORDS.has(w.toLowerCase()));

  if (words.length > 0) {
    result.name = words
      .slice(0, 3) // prénom + nom (+ particule éventuelle)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  return result;
}

export function missingFields(d: ParsedDetails): string[] {
  const missing: string[] = [];
  if (!d.name) missing.push("votre nom et prénom");
  if (!d.covers) missing.push("le nombre de couverts");
  if (!d.time) missing.push("l'heure souhaitée");
  return missing;
}
