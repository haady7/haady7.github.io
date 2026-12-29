# FieldStock

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/haady7/haady7.github.io/tree/main/fieldstock-cloudflare)

A small single-business inventory app. The Worker serves the frontend and the API on one origin. D1 holds inventory, staff access records and a revision log. The local demo never uploads its contents.

## First deployment

1. Use the deploy link and choose your Cloudflare Free account. Allow Cloudflare to copy this folder to a new repository. Select a new D1 database bound as DB.
2. For OWNER_KEY, use a password manager to generate a private 32-character random string with letters and digits. This is your FieldStock login. Never use an API token or commit a real password. If setup skips the prompt, add OWNER_KEY as a Worker secret under Settings, Variables and Secrets and redeploy.
3. Keep the deploy command as `npm run deploy`. It applies migrations before publishing. Use the URL shown in Workers & Pages. Never use a GitHub source preview to enter codes.
4. Sign in with OWNER_KEY. Under Team, create a viewer or editor code for each person and send it privately. Anyone with the code can access that role. Revoking a code blocks future requests. Changing the owner secret does not change staff codes.
5. Use Sync for others' changes. If a save conflicts, sync and review before retrying. Sign out or refresh after use. Use Export backup regularly. The JSON file is a snapshot, not an automatic restore. No sign-in or account from ChatGPT is required.

For local testing copy .dev.vars.example to .dev.vars, set an independent owner key, then run npm install and npm run dev. The static site is prebuilt. Its editable source is in frontend. To rebuild, run npm install and npm run build within frontend. The Worker uses the same ledger.ts as the frontend.

The free tier has quotas. Responses load the full inventory, so monitor rows read and CPU as the business grows. Invoices support up to 35 lines. The server records changes by user and validates stock. Staff with editor access can change business records, but only the owner manages staff and business settings.
