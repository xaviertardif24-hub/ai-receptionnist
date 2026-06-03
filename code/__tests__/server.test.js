/**
 * Suite de tests pour le serveur Réceptionniste IA
 * Utilisation : npm test
 */

const request = require('supertest');
const app = require('../server');

describe('🧪 SUITE DE TESTS - RÉCEPTIONNISTE IA', () => {

  // Test de la route Santé
  describe('GET /health', () => {
    it('devrait retourner le statut "ok" et un code 200', async () => {
      const res = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(res.body).toHaveProperty('status');
      expect(res.body.status).toBe('ok');
      expect(res.body).toHaveProperty('services');
    });
  });

  // Test de la validation de SMS
  describe('POST /test-sms', () => {
    it('devrait retourner une erreur 400 si des paramètres manquent', async () => {
      const res = await request(app)
        .post('/test-sms')
        .send({})
        .expect(400);

      expect(res.body).toHaveProperty('error');
    });

    it('devrait passer avec succès si les paramètres sont complets (SMS simulé ou envoyé)', async () => {
      const res = await request(app)
        .post('/test-sms')
        .send({
          to: '+15145551234',
          message: 'Test automatique'
        })
        .expect(200);

      expect(res.body).toHaveProperty('status');
      expect(res.body.status).toBe('success');
    });
  });

  // Test du Webhook de Bland AI
  describe('POST /webhook/bland-ai', () => {
    it('devrait traiter avec succès le résumé de l\'appel simulé', async () => {
      const mockPayload = {
        call_id: "call_test_jest_999",
        phone_number: "+15145551234",
        direction: "inbound",
        summary: "Le client Xavier souhaite un sous-sol de rêve.",
        analysis: {
          client_name: "Xavier Test",
          client_phone: "+15145551234",
          client_email: "xavier.test@example.com",
          project_address: "999 rue Jest, Montréal",
          project_type: "Rénovation de sous-sol",
          appointment_date: "2026-05-30",
          appointment_time: "14:00",
          is_urgent: false
        }
      };

      const res = await request(app)
        .post('/webhook/bland-ai')
        .send(mockPayload)
        .expect(200);

      expect(res.body).toHaveProperty('status');
      expect(res.body.status).toBe('success');
      expect(res.body).toHaveProperty('data');
    });

    it('devrait traiter une urgence avec succès et envoyer l\'alerte appropriée', async () => {
      const mockPayloadUrgent = {
        call_id: "call_test_jest_emergency",
        phone_number: "+15145554321",
        direction: "inbound",
        summary: "Dégât d'eau critique en cours dans la salle de bain.",
        analysis: {
          client_name: "Mme Tremblay",
          client_phone: "+15145554321",
          client_email: "tremblay@example.com",
          project_address: "456 rue Laval, Laval",
          project_type: "Infiltration d'eau",
          is_urgent: true,
          urgency_details: "L'eau coule à travers le plafond du salon."
        }
      };

      const res = await request(app)
        .post('/webhook/bland-ai')
        .send(mockPayloadUrgent)
        .expect(200);

      expect(res.body).toHaveProperty('status');
      expect(res.body.status).toBe('success');
    });
  });
});
