/// <reference types="cypress" />

import type { Offer } from '../../../app/features/offers/types/offers.types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      setupSellerOffersApi(offers: Offer[]): Chainable<void>;
    }
  }
}

function getOfferIdFromUrl(url: string, action: 'accept' | 'reject'): string {
  const parts = url.split('/');
  const offersIndex = parts.indexOf('offers');
  const actionIndex = parts.indexOf(action);
  if (offersIndex === -1 || actionIndex === -1) {
    throw new Error(`Could not parse offer id from URL: ${url}`);
  }
  return parts[offersIndex + 1];
}

function registerOfferIntercepts(offersSeed: Offer[]) {
  let offers = structuredClone(offersSeed);

  cy.intercept('GET', '**/offers/received**', (req) => {
    const status = new URL(req.url).searchParams.get('status');
    const body = status
      ? offers.filter((offer) => offer.status === status)
      : offers;

    req.reply({ statusCode: 200, body });
  }).as('getReceivedOffers');

  cy.intercept(
    {
      method: 'GET',
      pathname: '/offers/received',
      query: { status: 'PENDING' },
    },
    (req) => {
      const body = offers.filter((offer) => offer.status === 'PENDING');
      req.reply({ statusCode: 200, body });
    }
  ).as('getReceivedOffersPending');

  cy.intercept('PUT', '**/offers/*/accept', (req) => {
    const offerId = getOfferIdFromUrl(req.url, 'accept');
    offers = offers.map((offer) =>
      offer.id === offerId ? { ...offer, status: 'ACCEPTED' } : offer
    );
    req.reply({ statusCode: 200, body: {} });
  }).as('acceptOffer');

  cy.intercept('PUT', '**/offers/*/reject', (req) => {
    const offerId = getOfferIdFromUrl(req.url, 'reject');
    const reason =
      typeof req.body === 'object' && req.body !== null && 'reason' in req.body
        ? String((req.body as { reason?: string }).reason ?? '')
        : '';

    offers = offers.map((offer) =>
      offer.id === offerId
        ? { ...offer, status: 'REJECTED', rejectionReason: reason }
        : offer
    );
    req.reply({ statusCode: 200, body: {} });
  }).as('rejectOffer');
}

Cypress.Commands.add('setupSellerOffersApi', (offers: Offer[]) => {
  registerOfferIntercepts(offers);
});
