# 🍽️ Assistant appels manqués — Restaurant

Assistant virtuel qui récupère les appels téléphoniques manqués d'un restaurant
et les transforme en réservations par SMS.

## Le flux

1. **Un client appelle** pendant le service → personne ne décroche
2. **SMS automatique** au client : _« Désolé, nous sommes en plein service 🙏
   Que désirez-vous ? Une table ? Répondez avec : nom, prénom, nombre de
   couverts et heure souhaitée. »_
3. **Le client répond** (ex. `Jean Dupont, 4 couverts, 20h30`) — l'assistant
   extrait automatiquement nom, couverts et heure, et redemande ce qui manque
4. **Le restaurateur reçoit un SMS** avec les détails et répond `OUI` ou `NON`
   (optionnellement `OUI R001` pour cibler une demande précise)
5. **Le client reçoit la confirmation** (ou le refus, avec invitation à
   proposer un autre créneau)

## 🌟 Bot sauveteur d'avis Google

Après le repas (réservation confirmée), le bot envoie : _« Comment s'est passé
votre repas ? Répondez avec une note de 1 à 5. »_

- **Note 4-5** → SMS avec le lien direct vers l'avis Google (`GOOGLE_REVIEW_LINK`)
- **Note 1-3** → **intercepté en privé** : le bot demande ce qui n'a pas été,
  puis alerte le restaurateur par SMS (nom, note, problème, téléphone) pour
  qu'il rattrape le client _avant_ un avis public négatif

Déclenchement : `POST /api/reviews/trigger` — envoie pour les réservations
confirmées dont l'heure + 2h est passée. En production, brancher un cron
(ex. Vercel Cron toutes les 30 min). Dans le simulateur : bouton
« 🍰 Fin du repas ». Avec `{"force": true}`, envoie sans attendre.

## Démarrage rapide (mode simulation, sans Twilio)

```bash
npm install
npm run dev
```

- **Dashboard** : http://localhost:3000 — réservations en temps réel + journal SMS
- **Simulateur** : http://localhost:3000/simulator — deux téléphones (client +
  restaurateur) pour tester tout le flux sans envoyer de vrais SMS

## Passage en production (Twilio)

1. Créer un compte sur [twilio.com](https://www.twilio.com) et acheter un numéro
2. Copier `.env.example` vers `.env.local` et remplir :
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
   - `OWNER_PHONE` : le portable du restaurateur
3. Déployer l'app (Vercel, etc.) puis configurer le numéro Twilio :
   - **A call comes in** → `https://votre-domaine.com/api/webhooks/missed-call`
   - **A message comes in** → `https://votre-domaine.com/api/webhooks/sms`

Dès que les identifiants Twilio sont présents, les SMS partent réellement.

## Architecture

```
src/
├── app/
│   ├── page.tsx                        # Dashboard restaurateur
│   ├── simulator/page.tsx              # Simulateur 2 téléphones
│   └── api/
│       ├── webhooks/missed-call/       # Webhook voix Twilio (appel entrant)
│       ├── webhooks/sms/               # Webhook SMS entrant (client + resto)
│       └── state/                      # État du store (GET) / reset (DELETE)
└── lib/
    ├── parser.ts                       # Extraction nom/couverts/heure (FR)
    ├── sms.ts                          # Envoi SMS (Twilio ou simulation)
    ├── store.ts                        # Persistance JSON (data/db.json)
    ├── config.ts                       # Variables d'environnement
    └── types.ts                        # Types partagés
```

## Limites du MVP / pistes d'amélioration

- Store JSON sur disque → passer à Postgres/Prisma en production
- Pas de gestion de la date (aujourd'hui implicite) → ajouter « demain », dates
- Validation de signature Twilio à ajouter sur les webhooks en production
- Un seul restaurateur → multi-établissements possible
