/**
 * ========================================================
 * 🤖 SERVEUR PRINCIPAL - RÉCEPTIONNISTE IA & NEXUS BRIDGE
 * ========================================================
 * Auteur : NEXUS OS
 * Technologies : Node.js, Express, Google Calendar, Airtable, Twilio, Bland AI
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const twilio = require('twilio');
const { google } = require('googleapis');
const Airtable = require('airtable');

// Charger les variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration des Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*'
}));
app.use(express.json());

// Logger personnalisé
function log(msg, type = 'INFO') {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${type}] ${msg}`);
}

// ==========================================
// 🔌 INITIALISATION DES SERVICES EXTERNES
// ==========================================

// 1. Twilio SMS
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_AUTH_TOKEN !== 'your_twilio_auth_token_here') {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    log('Twilio initialisé avec succès !');
  } catch (err) {
    log(`Erreur d'initialisation de Twilio : ${err.message}`, 'WARNING');
  }
} else {
  log('Twilio non configuré ou clés par défaut détectées. Mode simulation actif pour les SMS.', 'WARNING');
}

// Helper pour envoyer un SMS
async function sendSMS(to, body) {
  if (twilioClient) {
    try {
      const response = await twilioClient.messages.create({
        body: body,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: to
      });
      log(`SMS envoyé à ${to} avec succès. SID: ${response.sid}`);
      return true;
    } catch (err) {
      log(`Échec de l'envoi de SMS à ${to}: ${err.message}`, 'ERROR');
      return false;
    }
  } else {
    log(`[SIMULATION SMS] Vers: ${to} | Contenu: "${body}"`);
    return true;
  }
}

// 2. Airtable Database
let airtableBase = null;
if (process.env.AIRTABLE_API_KEY && process.env.AIRTABLE_BASE_ID && process.env.AIRTABLE_API_KEY !== 'your_airtable_api_key_here') {
  try {
    airtableBase = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(process.env.AIRTABLE_BASE_ID);
    log('Airtable initialisé avec succès !');
  } catch (err) {
    log(`Erreur d'initialisation d'Airtable : ${err.message}`, 'WARNING');
  }
} else {
  log('Airtable non configuré ou clés par défaut détectées. Mode simulation actif pour Airtable.', 'WARNING');
}

// Helper pour enregistrer dans Airtable
async function insertLeadIntoAirtable(leadData) {
  if (!airtableBase) {
    log(`[SIMULATION AIRTABLE] Lead enregistré : ${JSON.stringify(leadData)}`);
    return { id: 'rec_simulated_id' };
  }

  const tableName = process.env.AIRTABLE_TABLE_NAME || 'Prospects';
  try {
    const record = await airtableBase(tableName).create([
      {
        fields: {
          'Nom': leadData.client_name || 'Inconnu',
          'Téléphone': leadData.client_phone || '',
          'Courriel': leadData.client_email || '',
          'Adresse': leadData.project_address || '',
          'Type de Travaux': leadData.project_type || '',
          'Date Rendez-vous': leadData.appointment_date || '',
          'Heure Rendez-vous': leadData.appointment_time || '',
          'Statut': leadData.is_urgent ? 'Urgent' : 'Nouveau',
          'Notes': leadData.urgency_details || leadData.summary || '',
          'Date de création': new Date().toISOString().split('T')[0]
        }
      }
    ]);
    log(`Lead inséré dans Airtable avec l'ID: ${record[0].id}`);
    return record[0];
  } catch (err) {
    log(`Erreur lors de l'insertion dans Airtable: ${err.message}`, 'ERROR');
    throw err;
  }
}

// 3. Google Calendar
let calendar = null;
const serviceAccountPath = path.join(__dirname, '../crendential.JSON.json');

if (fs.existsSync(serviceAccountPath)) {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: serviceAccountPath,
      scopes: ['https://www.googleapis.com/auth/calendar'],
    });
    calendar = google.calendar({ version: 'v3', auth });
    log('Google Calendar initialisé avec Compte de Service ! (crendential.JSON.json)');
  } catch (err) {
    log(`Erreur d'initialisation de Google Calendar (Compte de Service) : ${err.message}`, 'WARNING');
  }
} else if (
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_REFRESH_TOKEN &&
  process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here'
) {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    oauth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    log('Google Calendar initialisé avec OAuth2 (Refresh Token) !');
  } catch (err) {
    log(`Erreur d'initialisation de Google Calendar (OAuth2) : ${err.message}`, 'WARNING');
  }
} else {
  log('Google Calendar non configuré. Mode simulation actif pour Google Calendar.', 'WARNING');
}

// Helper pour réserver dans le calendrier
async function bookCalendarAppointment(leadData) {
  if (!calendar) {
    log(`[SIMULATION CALENDAR] Création du rendez-vous le ${leadData.appointment_date} à ${leadData.appointment_time}`);
    return { id: 'evt_simulated_id' };
  }

  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
  const summary = `Estimation: ${leadData.client_name} - ${leadData.project_type || 'Rénovation'}`;
  const description = `Rendez-vous qualifié par Véronique (Réceptionniste IA).
Nom du client: ${leadData.client_name}
Téléphone: ${leadData.client_phone}
Courriel: ${leadData.client_email}
Adresse des travaux: ${leadData.project_address}
Type de projet: ${leadData.project_type}
Urgence: ${leadData.is_urgent ? 'OUI 🚨' : 'NON'}
Notes additionnelles: ${leadData.urgency_details || ''}`;

  // Extraction propre des heures et minutes pour éviter les décalages de fuseau horaire du serveur (ex. UTC sur Railway/Render)
  const timeStr = leadData.appointment_time || '10:00';
  const [hours, minutes] = timeStr.split(':').map(Number);
  
  // Formatage des dates/heures au format local sans offset pour que Google Calendar applique la timezone 'America/Montreal'
  const startDateTimeStr = `${leadData.appointment_date}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
  
  // Calcul de la fin (15 minutes plus tard)
  let endHours = hours;
  let endMinutes = minutes + 15;
  if (endMinutes >= 60) {
    endMinutes -= 60;
    endHours += 1;
  }
  let endDay = leadData.appointment_date;
  if (endHours >= 24) {
    endHours -= 24;
    // Cas extrêmement rare d'un rendez-vous à minuit qui passe au jour suivant
    const dateObj = new Date(`${leadData.appointment_date}T00:00:00`);
    dateObj.setDate(dateObj.getDate() + 1);
    endDay = dateObj.toISOString().split('T')[0];
  }
  const endDateTimeStr = `${endDay}T${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}:00`;

  const event = {
    summary: summary,
    description: description,
    start: {
      dateTime: startDateTimeStr,
      timeZone: 'America/Montreal',
    },
    end: {
      dateTime: endDateTimeStr,
      timeZone: 'America/Montreal',
    },
    location: leadData.project_address || '',
    attendees: leadData.client_email ? [{ email: leadData.client_email }] : [],
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 }, // Rappel 24h avant
        { method: 'popup', minutes: 60 }      // Rappel 1h avant
      ],
    },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: calendarId,
      resource: event,
    });
    log(`Événement calendrier créé avec succès. ID: ${response.data.id}`);
    return response.data;
  } catch (err) {
    log(`Erreur de création dans Google Calendar: ${err.message}`, 'ERROR');
    throw err;
  }
}

// ==========================================
// 🛣️ ROUTES DE L'APPLICATION
// ==========================================

// 1. Route de Santé (Health Check)
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      server: 'running',
      twilio: twilioClient ? 'active' : 'simulated',
      airtable: airtableBase ? 'active' : 'simulated',
      google_calendar: calendar ? 'active' : 'simulated'
    }
  });
});

// 2. Route de test SMS
app.post('/test-sms', async (req, res) => {
  const { to, message } = req.body;
  if (!to || !message) {
    return res.status(400).json({ error: 'Champs manquants (to, message)' });
  }

  const success = await sendSMS(to, message);
  if (success) {
    res.json({ status: 'success', message: 'SMS envoyé ou simulé !' });
  } else {
    res.status(500).json({ error: "Échec de l'envoi du SMS via Twilio. Vérifiez vos logs." });
  }
});

// 3. Webhook Bland AI (Traitement après appel téléphonique)
app.post('/webhook/bland-ai', async (req, res) => {
  log(`Requête webhook reçue de Bland AI`, 'WEBHOOK');
  const payload = req.body;

  // Affichage du payload en dev
  if (process.env.NODE_ENV === 'development') {
    console.log(JSON.stringify(payload, null, 2));
  }

  // Extraire les variables d'analyse de l'appel
  const callId = payload.call_id;
  const callerNumber = payload.phone_number;
  const analysis = payload.analysis || {};
  
  const leadData = {
    client_name: analysis.client_name || 'Client Inconnu',
    client_phone: analysis.client_phone || callerNumber,
    client_email: analysis.client_email || '',
    project_address: analysis.project_address || '',
    project_type: analysis.project_type || 'Demande de soumission',
    appointment_date: analysis.appointment_date || '',
    appointment_time: analysis.appointment_time || '',
    is_urgent: analysis.is_urgent === true || analysis.is_urgent === 'true',
    urgency_details: analysis.urgency_details || '',
    summary: payload.summary || 'Appel de routine'
  };

  log(`Traitement de l'appel de : ${leadData.client_name} (Tél: ${leadData.client_phone})`);

  try {
    // Étape A: Enregistrement dans la base de données Airtable
    let airtableRecord = null;
    try {
      airtableRecord = await insertLeadIntoAirtable(leadData);
    } catch (airtableErr) {
      log(`Étape Airtable manquée : ${airtableErr.message}`, 'WARNING');
    }

    // Étape B: Réservation de rendez-vous dans Google Calendar si spécifié
    let calendarEvent = null;
    if (leadData.appointment_date) {
      try {
        calendarEvent = await bookCalendarAppointment(leadData);
      } catch (calendarErr) {
        log(`Étape Google Calendar manquée : ${calendarErr.message}`, 'WARNING');
      }
    }

    // Étape C: Notifications par SMS (via Twilio)
    if (leadData.is_urgent) {
      // 🚨 Alerte urgence immédiate au propriétaire
      const ownerMessage = `🚨 NEXUS URGENT: Appel d'urgence reçu chez ${process.env.BUSINESS_NAME || 'Uprising'}!
Client: ${leadData.client_name}
Tél: ${leadData.client_phone}
Description: ${leadData.urgency_details || leadData.summary}
Adresse: ${leadData.project_address}`;
      
      if (process.env.OWNER_PHONE_NUMBER) {
        await sendSMS(process.env.OWNER_PHONE_NUMBER, ownerMessage);
      }
    } else {
      // 📅 Confirmation de rendez-vous au client
      if (leadData.client_phone) {
        let clientMessage = `Bonjour ${leadData.client_name}, Véronique de ${process.env.BUSINESS_NAME || 'Uprising Construction'}. `;
        if (leadData.appointment_date) {
          clientMessage += `Votre rendez-vous d'estimation est planifié le ${leadData.appointment_date} à ${leadData.appointment_time}. Un estimateur passera à l'adresse: ${leadData.project_address}. Merci et bonne journée!`;
        } else {
          clientMessage += `Nous avons bien reçu votre demande de projet pour : ${leadData.project_type}. Un de nos spécialistes vous contactera très rapidement pour planifier une rencontre. Bonne journée!`;
        }
        await sendSMS(leadData.client_phone, clientMessage);
      }

      // Notification simple de lead au propriétaire
      if (process.env.OWNER_PHONE_NUMBER) {
        const ownerMessage = `💼 Nouveau Prospect Qualifié !
Nom: ${leadData.client_name}
Projet: ${leadData.project_type}
Rencontre: ${leadData.appointment_date || 'À planifier'} ${leadData.appointment_time || ''}`;
        await sendSMS(process.env.OWNER_PHONE_NUMBER, ownerMessage);
      }
    }

    // Répondre avec succès à Bland AI
    res.status(200).json({
      status: 'success',
      message: 'Appel traité avec succès',
      data: {
        airtable_record_id: airtableRecord ? airtableRecord.id : null,
        calendar_event_id: calendarEvent ? calendarEvent.id : null
      }
    });

  } catch (globalErr) {
    log(`Erreur fatale lors du traitement du webhook: ${globalErr.message}`, 'ERROR');
    res.status(500).json({ error: 'Erreur interne de traitement' });
  }
});

// Lancer l'écoute sur le port configuré seulement hors tests
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    log(`========================================================`);
    log(`🚀 Serveur Réceptionniste IA démarré sur le port ${PORT}`);
    log(`👉 URL de santé : http://localhost:${PORT}/health`);
    log(`👉 URL de Webhook Bland AI : http://localhost:${PORT}/webhook/bland-ai`);
    log(`========================================================`);
  });
}

module.exports = app; // Exporter pour les tests
