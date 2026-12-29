# Kashmir Looms 2.0 portfolio deployment checklist

## Current scope

- The illustrated starter catalogue supports browsing, wishlisting, bag management and a clearly labelled sample checkout. Sample orders are stored in the visitor's browser only. They do not appear in Supabase or the store account, and no payment or delivery occurs.
- The separate database-backed demo checkout and admin screens require the store schema, shipping configuration and authorized test accounts. Their full operation has not been verified against the existing Supabase project.
- Existing Supabase authentication, profiles, addresses and contact enquiries are retained. No production SQL or deployment was performed during this work.
- Original textile illustrations are included. Replace them with approved product photography if the portfolio presentation requires photographs.

## Before deploying

1. Confirm the local project is connected to the intended GitHub repository. No Git worktree was detected in this workspace. Review changes and the ignored files before committing. Do not commit environment files.
2. In the existing Vercel project, configure the existing Supabase URL and public key for the intended environment. Keep the service-role key in server-only environment variables. Confirm the Supabase authentication site URL and redirect URLs match the intended preview or production hostname.
3. Choose whether the portfolio will use the browser-only sample journey or the database-backed demo. The latter needs independent review of the staged SQL drafts and explicit approval before applying any database changes. Verify the catalogue, inventory, shipping rules, orders and related dependencies in the existing project.
4. Confirm authorized admin and customer test accounts are available. Test sign-in, registration, password reset, profile and address editing, contact submissions, and authorized admin management using designated test data only.
5. Check product images, responsive layouts, navigation, form errors and success states on desktop and mobile. Test the sample checkout and, if enabled after approval, the database-backed checkout and order history.
6. Run the checks below, then create a Vercel preview and repeat the checks there when deployment is authorized.

## Local checks

```sh
npx tsc --noEmit --incremental false
npm run lint
npm run build
```

## Remaining limitations

Browser-only sample orders do not sync between devices or appear in the admin dashboard. Existing database-backed management requires the reviewed schema and test data. No live payment processing is enabled. The staged SQL files are review drafts and must not be applied without independent review and approval.
