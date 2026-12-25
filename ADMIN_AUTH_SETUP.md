# Admin authentication setup

Admin authentication runs in the Cloudflare Worker (`worker/index.js`) and stores accounts and sessions in D1. The React app does not contain admin credentials or grant admin access by itself.

## Provision Cloudflare resources

1. Install dependencies with `npm install`.
2. Authenticate Wrangler using `npx wrangler login`.
3. Create the production D1 database:

   ```powershell
   npx wrangler d1 create sk-tech-services-admin
   ```

4. Copy the returned database UUID into `database_id` in `wrangler.toml`.
5. Apply the schema:

   ```powershell
   npx wrangler d1 migrations apply sk-tech-services-admin --remote
   ```

6. Generate a unique bootstrap token of at least 32 characters and save it as a Worker secret. Do not commit the token:

   ```powershell
   $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
   $bytes = New-Object byte[] 48
   $rng.GetBytes($bytes)
   $token = [Convert]::ToBase64String($bytes)
   $token | npx wrangler secret put ADMIN_SETUP_TOKEN
   # Save $token in a password manager before clearing it; it is needed once for first-admin setup.
   $rng.Dispose()
   Remove-Variable token
   Remove-Variable bytes, rng
   ```

   Wrangler prompts for the secret value; provide the generated token when prompted. Keep a secure copy until initial admin setup is complete, then rotate or remove the Worker secret.

7. Build and deploy the Worker and static website together:

   ```powershell
   npm run build
   npx wrangler deploy
   ```

## Create the initial admin

Open `/admin/login` on the deployed Worker. When D1 is migrated and `ADMIN_SETUP_TOKEN` is configured, the page presents the one-time setup form. Supply the secret token, the administrator email, and a password of at least 12 characters. Setup is allowed only while the admin table is empty and can succeed once.

The Worker derives a salted PBKDF2-HMAC-SHA-256 password hash (600,000 iterations), stores only the salt and hash, rate-limits failed attempts, and issues a random opaque session in an `HttpOnly; Secure; SameSite=Strict` cookie. Sessions expire after eight hours. Logout deletes the server-side session. Admin page requests and admin API routes are checked in the Worker.

`ADMIN_SETUP_TOKEN` is the only required secret. The D1 binding is configured by `wrangler.toml`; replace its database ID with the UUID Cloudflare returns. No admin email or password is stored in source code or Worker variables. If the Worker, D1 binding, migration, or setup secret is missing, the UI reports that authentication is unavailable and does not sign in.

## Local development

Run the schema locally, then serve the built site through Wrangler so API requests use the Worker:

```powershell
npm run build
npx wrangler d1 migrations apply sk-tech-services-admin --local
npx wrangler dev
```

Set a local secret before first-admin setup. The `.dev.vars` file is git-ignored:

```powershell
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 48
$rng.GetBytes($bytes)
$token = [Convert]::ToBase64String($bytes)
Set-Content -Path .dev.vars -Value "ADMIN_SETUP_TOKEN=$token" -NoNewline
$rng.Dispose()
Remove-Variable token, bytes, rng
```

The existing Vite `npm run dev` server serves only the frontend and does not provide the admin API. Use Wrangler for end-to-end admin authentication tests.

The admin management sections remain read-only placeholders: the current project has no server-side customer, service, enquiry, or message data API. Do not expose the existing browser-local demo store as production admin data.
