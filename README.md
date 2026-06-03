# 🤖 Système de Réceptionniste IA

> Réceptionniste téléphonique intelligente avec réservation automatique de rendez-vous, conçue pour les entrepreneurs généraux québécois.

---

## 🎯 Vue d'ensemble

Ce système automatise **100 % de votre réception téléphonique** :

| Fonctionnalité | Description |
|---|---|
| **Réponse 24/7** | Voix naturelle en français québécois |
| **Qualification** | Nouvelle soumission, urgence, suivi de projet |
| **Collecte d'infos** | Nom, téléphone, email, adresse, type de travaux |
| **Réservation** | Vérification en temps réel + confirmation vocale |
| **Confirmations** | SMS + email + rappel 24h avant |
| **Urgences** | Priorisation automatique + notification équipe |

---

## 📂 Structure du Projet

```
ai-receptionist-system/
├── README.md                    # Ce fichier
├── QUICKSTART.md                # Démarrage rapide (15 min)
├── .env.example                 # Template variables d'environnement
│
├── code/                        # Code source
│   ├── server.js                # Serveur Node.js principal
│   ├── bland-ai-config.js       # Configuration IA conversationnelle
│   ├── get-google-token.js      # Script token Google OAuth2
│   ├── package.json             # Dépendances npm
│   ├── test-appointment.json    # Exemple de rendez-vous
│   ├── .env.example             # Variables d'environnement
│   └── __tests__/
│       └── server.test.js       # Tests automatisés
│
├── docs/                        # Documentation
│   ├── GUIDE_IMPLEMENTATION.md  # Guide pas à pas (6-8h)
│   ├── ESTIMATION_COUTS.md      # Analyse coûts détaillée
│   └── AIRTABLE_SETUP.md        # Configuration base de données
│
└── diagrams/
    └── architecture.mermaid     # Diagramme système complet
```

---

## 🛠️ Technologies Utilisées

| Composante | Service | Rôle |
|---|---|---|
| **IA Vocale** | Bland AI | Conversations téléphoniques |
| **Téléphonie** | Twilio | Numéro + SMS |
| **Calendrier** | Google Calendar | Gestion rendez-vous |
| **Base de données** | Airtable | CRM léger |
| **Backend** | Node.js + Express | Logique serveur |
| **Sécurité** | Helmet + CORS | Protection HTTP |
| **Hébergement** | Railway / Render | Déploiement cloud |

---

## 🚀 Démarrage Rapide

```bash
# 1. Cloner le projet
cd code

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Remplir les variables dans .env

# 4. Lancer le serveur
npm run dev
```

📖 **Guide complet :** [QUICKSTART.md](./QUICKSTART.md)

---

## 💰 Coûts Mensuels

| Forfait | Appels/mois | Coût |
|---|---|---|
| **Starter** | 0-50 | 150-200 $ CAD |
| **Professionnel** ⭐ | 50-200 | 300-400 $ CAD |
| **Enterprise** | 200+ | 800-1 200 $ CAD |

📄 **Détails :** [docs/ESTIMATION_COUTS.md](./docs/ESTIMATION_COUTS.md)

---

## 📊 Résultats Attendus

- ⏱️ **8-10 h/semaine** d'admin éliminées
- 📞 **0 appels manqués** (vs 20-30/mois)
- 💰 **+30-40 %** de projets captés
- ⚡ **ROI en 2-3 jours**

---

## 🔒 Sécurité

- 🔐 HTTPS + Helmet.js
- 🔑 OAuth2 pour Google
- 🛡️ Validation des inputs sur chaque route
- 💾 Middleware d'erreur global
- ✅ RGPD compatible

---

## 📞 FAQ

**Q : Temps d'installation ?**
R : 15 min pour test, 6-8h pour production.

**Q : Ça fonctionne en français québécois ?**
R : Oui, voix et compréhension optimisées.

**Q : Si l'IA ne comprend pas ?**
R : Transfert automatique vers votre numéro.

**Q : Contrat long terme ?**
R : Non, mensuel, annulation libre.

---

## 📧 Ressources

- 📘 [Bland AI Docs](https://docs.bland.ai)
- 📘 [Twilio Docs](https://www.twilio.com/docs)
- 📘 [Google Calendar API](https://developers.google.com/calendar)
- 📘 [Airtable API](https://airtable.com/api)

---

**Version :** 1.0.0 | **Licence :** MIT

*Fait avec ❤️ pour les entrepreneurs québécois 🍁*
