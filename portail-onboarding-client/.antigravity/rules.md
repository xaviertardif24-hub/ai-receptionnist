# Règles et Directives Locales - Portail Onboarding Client

## 🛠️ Stack & Technologies
- **Framework** : Next.js (App Router, TypeScript)
- **Base de données / Auth** : Supabase
- **UI / Composants** : Tailwind CSS + shadcn/ui
- **Automatisations** : n8n (interfacé via webhooks)

## 🎨 Design & Expérience Utilisateur
- **Style** : Moderne, premium, minimaliste.
- **Palette** : Couleurs harmonieuses (éviter le rouge/vert/bleu pur), thème sombre élégant ou design épuré type "glassmorphism".
- **Interactions** : Micro-animations fluides, transitions douces au survol.

## 🪙 Économie de Crédits & Jetons (Crucial)
- **Pas de Browser Agent** : Ne jamais exécuter de tests visuels automatiques via navigateur. L'utilisateur se charge de tester le rendu de manière interactive.
- **Contexte chirurgical** : Modifier un seul fichier ou composant à la fois. Éviter d'étendre inutilement les recherches de fichiers volumineux.
- **Demande de validation** : En cas de doute architectural ou d'erreur persistante, demander l'avis de l'utilisateur plutôt que de boucler indéfiniment.
