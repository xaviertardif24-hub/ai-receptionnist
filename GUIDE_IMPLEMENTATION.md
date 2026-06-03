# 📘 Guide d'Implémentation Complet

> Temps estimé : **6-8 heures** | Niveau : Intermédiaire

---

## Vue d'ensemble

Ce guide vous accompagne pas à pas dans la configuration et le déploiement en production du système de réceptionniste IA.

---

## Étape 1 : Configuration Google Calendar (1-2h)

### 1.1 Créer un projet Google Cloud

1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Cliquez **Nouveau projet** → Nommez-le `receptionniste-ia`
3. Sélectionnez le projet

### 1.2 Activer l'API Google Calendar

1. Menu → **API et services** → **Bibliothèque**
2. Cherchez `Google Calendar API`
3. Cliquez **Activer**

### 1.3 Créer les identifiants OAuth2

1. **API et services** → **Identifiants**
2. **Créer des identifiants** → **ID client OAuth**
3. Type : **Application de bureau**
4. Nom : `Receptionniste IA`
5. Notez le **Client ID** et **Client Secret**

### 1.4 Configurer l'écran de consentement

1. **API et services** → **Écran de consentement OAuth**
2. Type : **Externe** (ou Interne si Google Workspace)
3. Remplissez les champs obligatoires
4. Ajoutez le scope : `https://www.googleapis.com/auth/calendar`
5. Ajoutez votre email en utilisateur test

### 1.5 Obtenir le Refresh Token

```bash
cd code
cp .env.example .env
# Remplissez GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET dans .env

node get-google-token.js
```

Suivez les instructions, puis copiez le `GOOGLE_REFRESH_TOKEN` dans `.env`.

### 1.6 Identifier votre Calendar ID

1. Ouvrez [Google Calendar](https://calendar.google.com)
2. **Paramètres** → Votre calendrier → **Intégrer le calendrier**
3. Copiez l'**ID de l'agenda** dans `GOOGLE_CALENDAR_ID`

---

## Étape 2 : Configuration Twilio (1h)

### 2.1 Créer un compte

1. Inscrivez-vous sur [Twilio](https://www.twilio.com/try-twilio)
2. Vérifiez votre numéro de téléphone

### 2.2 Obtenir un numéro

1. **Console** → **Phone Numbers** → **Buy a Number**
2. Choisissez un numéro canadien (+1)
3. Assurez-vous qu'il supporte **Voice** et **SMS**

### 2.3 Récupérer les identifiants

Depuis la [console Twilio](https://console.twilio.com) :

| Variable | Emplacement |
|---|---|
| `TWILIO_ACCOUNT_SID` | Dashboard → Account SID |
| `TWILIO_AUTH_TOKEN` | Dashboard → Auth Token |
| `TWILIO_PHONE_NUMBER` | Phone Numbers → votre numéro |

### 2.4 Tester

```bash
npm run dev
# Dans un autre terminal :
curl -X POST http://localhost:3000/test-sms \
  -H "Content-Type: application/json" \
  -d '{"to": "+15551234567", "message": "Test Twilio !"}'
```

---

## Étape 3 : Configuration Bland AI (1-2h)

### 3.1 Créer un compte

1. Inscrivez-vous sur [Bland AI](https://www.bland.ai)
2. Ajoutez des crédits (essai gratuit disponible)

### 3.2 Configurer l'agent

1. **Dashboard** → **Agents** → **Create Agent**
2. Copiez le contenu du prompt depuis `bland-ai-config.js`
3. Configurez :
   - **Language** : French
   - **Voice** : French Canadian
   - **Model** : Enhanced
   - **Max Duration** : 300 secondes

### 3.3 Configurer le webhook

1. **Agent Settings** → **Webhook URL**
2. Entrez : `https://votre-serveur.com/webhook/bland-ai`
3. Méthode : POST
4. Format : JSON

### 3.4 Configurer le numéro

1. **Phone Numbers** → **Import Number** (Twilio)
2. Ou achetez un numéro directement via Bland AI
3. Associez le numéro à votre agent

### 3.5 Récupérer la clé API

- **Settings** → **API Keys** → Copiez dans `BLAND_AI_API_KEY`

---

## Étape 4 : Configuration Airtable (30 min)

### 4.1 Créer la base

Suivez le guide détaillé : [AIRTABLE_SETUP.md](./AIRTABLE_SETUP.md)

### 4.2 Récupérer les identifiants

| Variable | Emplacement |
|---|---|
| `AIRTABLE_API_KEY` | [Account](https://airtable.com/account) → API → Personal access token |
| `AIRTABLE_BASE_ID` | URL de votre base : `https://airtable.com/appXXXXXX/...` |

---

## Étape 5 : Déploiement en Production (1-2h)

### Option A : Railway (Recommandé)

1. Créez un compte sur [Railway](https://railway.app)
2. **New Project** → **Deploy from GitHub**
3. Connectez votre repository
4. Ajoutez les variables d'environnement dans **Settings**
5. Déploiement automatique !

```
URL produit : https://your-app.railway.app
```

### Option B : Render

1. Créez un compte sur [Render](https://render.com)
2. **New** → **Web Service**
3. Connectez votre repo GitHub
4. Configuration :
   - **Build Command** : `cd code && npm install`
   - **Start Command** : `cd code && npm start`
   - **Plan** : Free ou Starter
5. Ajoutez les variables dans **Environment**

### Configuration post-déploiement

1. Mettez à jour `BLAND_AI_WEBHOOK_URL` avec votre URL de prod
2. Mettez à jour `ALLOWED_ORIGINS` pour le CORS
3. Mettez `NODE_ENV=production`

---

## Étape 6 : Tests de Production (1h)

### 6.1 Vérifier la santé

```bash
curl https://votre-serveur.com/health
```

### 6.2 Test d'appel complet

1. Appelez votre numéro Twilio/Bland AI
2. Simulez un client demandant un rendez-vous
3. Vérifiez :
   - [ ] L'IA répond en français québécois
   - [ ] Les questions sont posées correctement
   - [ ] Le rendez-vous apparaît dans Google Calendar
   - [ ] Le SMS de confirmation est reçu
   - [ ] L'enregistrement est créé dans Airtable

### 6.3 Test d'urgence

1. Appelez et mentionnez une « fuite d'eau »
2. Vérifiez :
   - [ ] L'IA priorise l'urgence
   - [ ] Le propriétaire reçoit la notification SMS
   - [ ] Le prochain créneau est proposé

### 6.4 Tests automatisés

```bash
cd code
npm test
```

---

## Checklist Finale

- [ ] Toutes les variables `.env` renseignées
- [ ] Google Calendar fonctionne (token valide)
- [ ] Twilio envoie des SMS
- [ ] Bland AI répond aux appels
- [ ] Airtable enregistre les prospects
- [ ] Serveur déployé et accessible
- [ ] Webhook Bland AI pointe vers le serveur
- [ ] Tests automatisés passent
- [ ] Test d'appel réel réussi

---

## Dépannage

| Problème | Solution |
|---|---|
| `Token Google expiré` | Relancez `node get-google-token.js` |
| `SMS non reçu` | Vérifiez le numéro Twilio et les crédits |
| `Webhook non reçu` | Vérifiez l'URL et les logs du serveur |
| `Airtable erreur 422` | Vérifiez les noms des champs dans la base |
| `CORS bloqué` | Ajoutez le domaine dans `ALLOWED_ORIGINS` |

---

*Guide mis à jour le 10 février 2026 — v1.0.0*
