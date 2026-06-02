import { expectBearerToken } from '../cypress/support/auth-helpers';

describe('Seller Offers Flow', () => {
  beforeEach(() => {
    cy.fixture('offers.json').then((offers) => {
      cy.setupSellerOffersApi(offers);
      cy.visit('/dashboard/offers');
      cy.wait('@getReceivedOffers')
        .its('request.headers')
        .then((headers) => {
          expectBearerToken(headers);
        });
    });
  });

  it('should display the list of received offers', () => {
    cy.contains('PROPOSTAS RECEBIDAS').should('be.visible');
    cy.contains('Alice Johnson').should('be.visible');
    cy.contains('Bob Smith').should('be.visible');
  });

  it('should filter offers by status', () => {
    cy.contains('button', 'Pendentes').click();

    cy.wait('@getReceivedOffersPending')
      .its('request.url')
      .should('include', 'status=PENDING');

    cy.contains('Alice Johnson').should('be.visible');
    cy.contains('Charlie Brown').should('not.exist');
  });

  it('should allow accepting a pending offer', () => {
    cy.contains('button', 'Aceitar').first().click();

    cy.wait('@acceptOffer')
      .its('request')
      .then((request) => {
        expectBearerToken(request.headers);
        expect(request.url).to.match(/\/offers\/1\/accept$/);
        expect(request.method).to.eq('PUT');
      });

    cy.wait('@getReceivedOffers');
    cy.contains('ACCEPTED').should('be.visible');
  });

  it('should allow rejecting a pending offer with a reason', () => {
    cy.contains('button', 'Recusar').first().click();

    cy.get('textarea').type('Não tenho disponibilidade no momento.');
    cy.contains('button', 'Confirmar Recusa').click();

    cy.wait('@rejectOffer')
      .its('request')
      .then((request) => {
        expectBearerToken(request.headers);
        expect(request.url).to.match(/\/offers\/1\/reject$/);
        expect(request.method).to.eq('PUT');
        expect(request.body).to.deep.eq({
          reason: 'Não tenho disponibilidade no momento.',
        });
      });

    cy.wait('@getReceivedOffers');
    cy.contains('REJECTED').should('be.visible');
    cy.contains('Motivo: Não tenho disponibilidade no momento.').should(
      'be.visible'
    );
  });
});
