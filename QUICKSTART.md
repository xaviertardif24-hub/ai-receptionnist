# ⚡ Guide de Démarrage Rapide — 15 minutes

Ce guide vous permet de tester le système en local rapidement.

---

## 📋 Prérequis

- [Node.js 18+](https://nodejs.org/) installé
- Un terminal (PowerShell, Terminal, etc.)
- Comptes gratuits créés sur :
  - [Bland AI](https://www.bland.ai) — IA vocale
  - [Twilio](https://www.twilio.com) — téléphonie & SMS
  - [Airtable](https://airtable.com) — base de données
  - [Google Cloud Console](https://console.cloud.google.com) — calendrier

---

## 🚀 Étapes

### 1. Installer les dépendances

```bash
cd code
npm install
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
```

Ouvrez `.env` et remplissez au minimum :

| Variable | Où la trouver |
|---|---|
| `BLAND_AI_API_KEY` | [Dashboard Bland AI](https://app.bland.ai) → Settings → API |
| `TWILIO_ACCOUNT_SID` | [Console Twilio](https://console.twilio.com) → Dashboard |
| `TWILIO_AUTH_TOKEN` | Console Twilio → Dashboard |
| `TWILIO_PHONE_NUMBER` | Console Twilio → numéro acheté |
| `GOOGLE_CLIENT_ID` | Google Cloud Console → Credentials |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console → Credentials |
| `GOOGLE_CALENDAR_ID` | Google Calendar → Paramètres du calendrier |

### 3. Obtenir le token Google

```bash
node get-google-token.js
```

Suivez les instructions à l'écran, puis copiez le `refresh_token` dans votre `.env`.

### 4. Lancer le serveur

```bash
npm run dev
```

Vous devriez voir :

```
🚀 Serveur démarré sur le port 3000
✅ Santé : http://localhost:3000/health
```

### 5. Tester la santé du serveur

```bash
curl http://localhost:3000/health
```

Réponse attendue :

```json
{
  "status": "ok",
  "timestamp": "2026-02-10T...",
  "services": { "server": "running" }
}
```

### 6. Tester l'envoi de SMS

```bash
curl -X POST http://localhost:3000/test-sms \
  -H "Content-Type: application/json" \
  -d '{"to": "+15551234567", "message": "Test du système IA!"}'
```

> ⚠️ Remplacez `+15551234567` par votre vrai numéro de téléphone.

### 7. Tester un webhook simulé

```bash
curl -X POST http://localhost:3000/webhook/bland-ai \
  -H "Content-Type: application/json" \
  -d @test-appointment.json
```

---

## ✅ Vérifications

| Test | Résultat attendu |
|---|---|
| `GET /health` | `{ "status": "ok" }` |
| `POST /test-sms` | SMS reçu sur votre téléphone |
| `POST /webhook/bland-ai` | Log de traitement dans le terminal |

---

## ⏭️ Prochaine Étape

Votre système fonctionne ! Passez au guide complet pour la mise en production :

👉 [docs/GUIDE_IMPLEMENTATION.md](./docs/GUIDE_IMPLEMENTATION.md)
