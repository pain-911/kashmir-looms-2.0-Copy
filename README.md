# Kashmir Looms

A luxury Kashmiri fashion storefront and portfolio demonstration built with Next.js, TypeScript and Supabase. Checkout creates simulated orders. It does not collect payments or arrange real shipments.

## Run locally

1. Install Node.js 20.9 or newer and run `npm install`.
2. Copy `.env.example` to `.env.local` and configure the Supabase project URL and publishable key. The existing contact submission and demo order server routes also require the server-side service-role key. Keep it out of browser code and source control.
3. Run `npm run dev` and open [localhost](http://localhost:3000).

The existing account, address and contact functionality uses the current Supabase project. Use an isolated Supabase project for portfolio testing. Do not apply the demo draft to an existing project without reviewing its schema and access configuration.

## Demo data model

The proposed model is in `supabase/review/202612290004_demo_store.sql.draft`. The entire file is commented out and cannot be applied as a migration. It proposes eleven tables for the catalog, inventory, cart, wishlist, coupons, shipping, orders and order items, plus a transaction for simulated checkout. The existing profiles, addresses and enquiries are outside the draft.

Catalog and admin inputs use INR rupees. The order transaction converts amounts to integer paise, with generated rupee values for the existing order views. Shipping requires an active India rule, and coupons are optional. Stock is deducted when a simulated order is placed. No payment provider is contacted.

Before using a separate demo database, have the schema and database access configuration independently reviewed. The draft does not include access policies or a deployable migration. The checkout requires the reviewed `create_demo_order` function and the supporting tables. The project owner must approve and apply any database changes. Existing review drafts and migrations are retained for reference.

The admin dashboard provides product, inventory, coupon, shipping and order views. Order status progression is confirmed, processing, shipped and delivered. Cancellation and stock restoration are not yet implemented.

## Validation

```bash
npx tsc --noEmit --incremental false
npm run lint
npm run build
```

After the isolated database has been reviewed and set up, create a demo product and variant with stock, configure India shipping, and place an order using a test customer. Check the order in the customer account and admin dashboard, then advance its status and confirm the updated status appears in the account. Also check cart and wishlist persistence, address editing, coupon validation, out-of-stock handling and mobile layouts.
