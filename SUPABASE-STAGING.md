# RE Entertainment — Supabase and Paystack staging setup

## Status
Supabase public and server keys authenticated successfully against the staging project. The Paystack test secret authenticated to the read-only transactions endpoint. No payment was created, no SMS sent, and no live environment deployed. The staging Supabase project does not yet have the catalogue tables, and its Google and phone providers were disabled when checked.

The code now locks `/admin` behind Supabase Auth and an explicit user ID allowlist. Verified admins can edit the 24 bundled products' names, ZAR prices and per-size stock after the migration. Public catalogue polling will read shared changes approximately every five seconds while the tab is visible. Shared photo uploads, reviews, orders, refunds and shipping configuration do not yet have production integrations. Checkout stays disabled.

## 1. Apply the migration
In **your staging project's SQL Editor → New query**, paste the full contents of `supabase/migrations/202611260001_store_catalogue.sql` and click **Run**. It creates three service-only tables and an audited update function. Do not grant browser clients access to these tables or disable RLS. The bundled catalogue remains visible before the migration; no sample stock becomes purchasable.

A Supabase API secret is deliberately not used as a database migration credential. Run the migration under your own dashboard login; do not send your database password.

## 2. Enable Google and grant the owner role
1. Follow [Supabase's Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) to create a Google Cloud OAuth **Web application** client. Use the callback shown by Supabase (`https://<project-ref>.supabase.co/auth/v1/callback`) as Google's authorized redirect URI. If the OAuth app is in testing mode, add the owner as a test user.
2. Enter the client ID and secret in Supabase **Authentication → Sign In / Providers → Google**. Keep the OAuth secret there, not in Vite or chat.
3. In Supabase **Authentication → URL Configuration**, set the site URL to your staging origin. Add the exact staging URL with `/sign-in` and `/admin` to allowed redirects. Avoid broad wildcards. Use a stable Vercel staging URL for reliable testing.
4. Sign in once at `/admin` using the owner's Google account (`keedcode@gmail.com` for now). You should see access denied until the account is granted a role. Open **Authentication → Users** and confirm the correct identity. Copy its UUID and run this in the staging SQL Editor, replacing the quoted placeholder:

   ```sql
   insert into public.store_admins (user_id)
   values ('<verified-owner-user-uuid>'::uuid)
   on conflict do nothing;
   ```

5. Reload `/admin`. Use a second browser or tab to check that a changed name, price or size stock appears in the catalogue without opening admin. Verify that a normal signed-in account is denied. Grant the builder a separate verified UID only once a distinct account is confirmed.

## 3. Optional during staging: phone sign-in and sender email
- In Supabase, follow [Phone sign-in](https://supabase.com/docs/guides/auth/phone-login) and connect an SMS provider that supports delivery to South African `+27` numbers. Add provider credentials directly in Supabase. Review SMS costs, rate limits and abuse protection before exposing OTP publicly. Test send and verify separately; no SMS service has been enabled here.
- Set up a transactional provider such as Resend. Verify `reentertainment.co.za` using the provider's DNS records and confirm the mailbox or reply-to route for `team@reentertainment.co.za`. Sender verification does not itself create a mailbox. No email API key is needed until the order email integration is built.

## 4. Paystack: keep Test Mode on
- In [Paystack Test Mode](https://support.paystack.com/en/articles/2129922), keep using `sk_test_…`. No browser Paystack key is needed for the planned server-initialized hosted flow.
- **Leave the webhook field unset for now.** When the order and stock reservation flow is implemented and deployed, the planned staging webhook is `https://<staging-host>/api/webhooks/paystack`. Set it under **Settings → API Keys & Webhooks**, in **Test Mode only**, after the endpoint is verified reachable. The browser return URL is not the webhook and will never be trusted as proof of payment.
- Before live activation, check [South African compliance requirements](https://support.paystack.com/en/articles/2124418) and ensure the account settles in ZAR. Don't copy a live key into staging.

## 5. Vercel staging environment
Use the Node.js 24 setup in `DEPLOY-NODE-VERCEL.md`. In your Vercel project, scope the following to staging/Preview, then redeploy so the frontend receives the build-time values:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Staging project URL; public |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Staging publishable key; public |
| `SUPABASE_SECRET_KEY` | Server only; bypasses RLS |
| `PAYSTACK_SECRET_KEY` | Server only; test key reserved for the checkout integration |

Do not add `VITE_` to either secret. The local root `.env` is ignored by Git and not shipped in the source ZIP. `bun run dev` loads it automatically. For a direct Node 24 run after building: `node --env-file=.env --import tsx packages/web/src/node-server.ts` from the repo root.

## Still required before production
Implement persistent variant/order/reservation tables, verified Paystack webhook and transaction reconciliation, shared product image uploads, order fulfilment, refunds, verified reviews and emails. Confirm actual prices and stock, approved PAXI and owner delivery rates/coverage, VAT treatment and reviewed policies. On staging, verify auth, access control, end-to-end test payments, duplicate/late payments, refunds, and two buyers trying to reserve the last item. Only then set up separate production credentials and enable live checkout with owner approval.
