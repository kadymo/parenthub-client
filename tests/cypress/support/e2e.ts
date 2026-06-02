import './commands';

Cypress.on('uncaught:exception', (err) => {
  if (
    err.message.includes('Hydration failed') ||
    err.message.includes('mismatch')
  ) {
    return false;
  }
  return true;
});
