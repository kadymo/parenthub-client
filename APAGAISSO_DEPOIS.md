## Frontend changes

### New Page – `become-seller/index.tsx`

- Form with fields: store name (required), description (optional), phone (optional).
- Uses `getAccessTokenSilently()` from Auth0 context to include Bearer token.
- Calls `POST /seller-applications`.
- Displays success message and redirects to profile after submission.
- Shows error message if request fails (e.g., pending request already exists).

### Route Registration (`routes.ts`)

- Added `route('become-seller', 'pages/become-seller/index.tsx')`.

### Profile Page Update (`profile.view.tsx`)

- Added a "Quero ser um vendedor" button that appears **only if** `user?.role === 'BUYER'`.
- Link redirects to `/become-seller`.

### Auth Context (`auth.context.tsx`)

- Exposed `getAccessTokenSilently()` in the `AuthContextType` and `AuthProvider` value.
- This allows any component to obtain a fresh token for API calls.

so this changed the the `auth.context` and the tests related.
