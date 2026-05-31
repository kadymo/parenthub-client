describe('Seller Offers Flow', () => {
  beforeEach(() => {
    // Ignore hydration mismatch errors
    Cypress.on('uncaught:exception', (err) => {
      if (err.message.includes('Hydration failed') || err.message.includes('mismatch')) {
        return false;
      }
      return true;
    });

    // In a real scenario, we would need to bypass Auth0
    // For this mock-based task, we assume the user is already logged in as a seller
    // or the app is configured to use mock auth in e2e mode.
    cy.visit('/dashboard/offers');
  });

  it('should display the list of received offers', () => {
    cy.contains('PROPOSTAS RECEBIDAS').should('be.visible');
    cy.contains('Alice Johnson').should('be.visible');
    cy.contains('Bob Smith').should('be.visible');
  });

  it('should filter offers by status', () => {
    cy.contains('Pendentes').click();
    cy.contains('Alice Johnson').should('be.visible');
    cy.contains('Charlie Brown').should('not.exist');
  });

  it('should allow accepting a pending offer', () => {
    // Find the first "Aceitar" button and click it
    cy.contains('button', 'Aceitar').first().click();
    
    // Check if the status changed to ACCEPTED
    cy.contains('ACCEPTED').should('be.visible');
  });

  it('should allow rejecting a pending offer with a reason', () => {
    // Click "Recusar" on an offer
    cy.contains('button', 'Recusar').first().click();
    
    // Type a reason
    cy.get('textarea').type('Não tenho disponibilidade no momento.');
    
    // Confirm rejection
    cy.contains('button', 'Confirmar Recusa').click();
    
    // Check if the status changed to REJECTED and reason is displayed
    cy.contains('REJECTED').should('be.visible');
    cy.contains('Motivo: Não tenho disponibilidade no momento.').should('be.visible');
  });
});
