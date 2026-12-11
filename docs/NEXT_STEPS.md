# Production completion checklist

1. Implement full dynamic field rendering from Attribute + CategoryAttribute configuration.
2. Add proper variant tables and variant-level inventory.
3. Add server-side product editing, category editing, and safe archive workflows.
4. Add customer authentication and account/order pages.
5. Integrate PayHere or OnePay using official merchant documentation, server-side signatures, idempotent callbacks and sandbox tests.
6. Add payment reconciliation for manual bank transfer.
7. Add shipping providers, delivery fees, tracking and returns.
8. Add validated media uploads (Cloudinary/S3), malware/type/size checks.
9. Add Zod schemas to every mutation and rate limiting to public endpoints.
10. Add audit log, backups, monitoring, tests and deployment hardening.
