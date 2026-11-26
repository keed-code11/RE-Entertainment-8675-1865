 # Local business preview

> Historical preview notes. The Supabase staging update now locks `/admin`, replaces local product overrides with shared catalogue reads/writes, and adds provider-based sign-in forms. See `SUPABASE-STAGING.md` for current status and setup.

The current version is a credential-free UI preview, explicitly requested after the production plan was approved. It is not production commerce.

- Open `/admin` to edit existing product names, ZAR prices, sizes, per-size stock and replace image galleries. Changes apply to the storefront in this browser and other same-origin tabs. Product data remains unconfirmed.
- Images support JPEG/PNG/WebP, resize to a maximum 1000-pixel side and fit existing frames. Uploaded images and edits live in browser storage, not a server. Storage limits apply.
- `/sign-in` previews Google and phone authentication; buttons are disabled. No user account or SMS is created.
- `/checkout` shows cart and delivery UI but cannot create an order or take payment.
- `/reviews` saves local test reviews/private feedback. These are not verified purchases. Admin can hide/show test submissions without changing their text.
- Shipping defaults (PAXI R100 / owner delivery R80) are illustrative, not researched quotes or approved rates. Policies are drafts, not approved legal terms.
- `/admin` is deliberately unprotected for preview. Never deploy this as a live business admin or store real customer information here.

Firebase, Paystack, email, protected roles, persistent orders, fulfilment, refunds and exports remain deferred until service setup and credentials are supplied. Use `DEPLOY-NODE-VERCEL.md` for existing Node/Vercel commands, but do not treat deployment as a production launch.