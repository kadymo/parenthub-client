export const E2E_TOKEN = 'e2e-test-token';

export function expectBearerToken(
  headers: Record<string, string | string[] | undefined>
): void {
  const authorization = headers.authorization ?? headers.Authorization;
  expect(authorization).to.eq(`Bearer ${E2E_TOKEN}`);
}
