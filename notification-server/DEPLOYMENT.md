# Notification server deployment checklist

Status: development only. Do not enable public registration or cron yet.

1. Choose and verify a Web Push implementation in the Workers runtime. Test encryption, VAPID signing, Apple/Google/Mozilla endpoints, timeout behavior and HTTP status mapping.
2. Create a Cloudflare account and D1 database only with owner approval. Review current plan limits and billing settings.
3. Apply schema.sql and scheduler-state.sql to a dedicated test database.
4. Copy wrangler.example.toml to wrangler.toml and replace the database ID. Verify registration rate-limit binding. Keep cron disabled.
5. Generate a dedicated test VAPID key pair. Store VAPID_PRIVATE_KEY as a Worker secret; never commit it. Configure VAPID_PUBLIC_KEY and VAPID_SUBJECT.
6. Connect the Worker scheduled export to createScheduledHandler using the verified Web Push implementation. Test concurrent invocations and cursor progress.
7. Deploy a test Worker; verify registration, authorization, rate limits, deletion and redacted logs. Verify actual delivery on iOS and Android.
8. Configure the preview client with the test Worker URL and public key. Keep notification credentials outside household ledger backups.
9. Enable test cron only after the above checks. Verify timezone, duplicate suppression, delivery latency and failure handling.
10. Review privacy notice, deletion behavior, costs and operational limits before enabling production.

Rollback: disable cron and registration, keep the existing household ledger untouched. Never delete the database without owner approval.

Known limitations: IP rate limits are not proof of identity; ambiguous send failures can suppress a reminder; bounded cursor scanning may delay delivery at scale. Exact push host compatibility and real D1 behavior remain unverified.
