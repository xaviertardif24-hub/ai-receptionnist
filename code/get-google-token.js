/**
 * Script d'autorisation Google OAuth2 pour obtenir le Refresh Token
 * Utilisation : node get-google-token.js
 */

require('dotenv').config();
const { google } = require('googleapis');
const readline = require('readline');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const PORT = 3000;
const REDIRECT_URI = `urn:ietf:wg:oauth:2.0:oob`; // Out of band flow for CLI

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("❌ ERREUR : GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET doivent être configurés dans le fichier .env");
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

// Définir les scopes requis (accès complet à Google Calendar)
const SCOPES = ['https://www.googleapis.com/auth/calendar'];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent' // Force le consentement pour obtenir le refresh_token
});

console.log("\n========================================================");
console.log("🔑 AUTHORISATION GOOGLE CALENDAR POUR NEXUS / RECEPTIONNISTE");
console.log("========================================================\n");
console.log("1. Ouvrez cette URL dans votre navigateur :");
console.log(`\n🔗 ${authUrl}\n`);
console.log("2. Connectez-vous avec votre compte Google et acceptez les permissions.");
console.log("3. Copiez le code d'autorisation fourni par Google.");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('\n👉 Entrez le code d\'autorisation ici : ', async (code) => {
  rl.close();
  try {
    const { tokens } = await oauth2Client.getToken(code);
    console.log("\n✅ Authentification réussie !");
    console.log("\nCopiez cette valeur dans votre fichier .env :");
    console.log("--------------------------------------------------------");
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log("--------------------------------------------------------\n");
  } catch (error) {
    console.error("❌ Erreur lors de l'obtention du token :", error.message);
  }
});
