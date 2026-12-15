# Worked example: Insighter (Laravel + Flutter, Google Play)

One app's build, to copy shapes from. Repo `syafiq555/insighter`, commits `d545c1d` (server) and `c89d6e4` (app), 13/12/2026. Plans: Standard RM19.90 for 10 hours, Plus RM39.90 for 25 hours (base plans `standard`, `plus` of one subscription `insighter_plan`), a RM12.90 5-hour top-up (`insighter_topup_5h`). Hours are spent from a ledger; out of hours, recordings wait rather than being refused.

## Server files

| File | Role |
|---|---|
| `database/migrations/2026_12_15_000001_add_play_subscriptions.php` | Plan columns on `users` (`subscription_product_id`, `_period_start`, `_period_end`, `_grace_end`, `_renews`, `_synced_at`), `topup_grants` (unique `transaction_id`, `revoked_at`), `billing_events` (unique `event_id`, index on `app_user_id, created_at`) |
| `app/Services/Billing/RevenueCatClient.php` | `GET /v1/subscribers/{id}`, bearer secret key, 15 s timeout, `->throw()` |
| `app/Services/Billing/EntitlementWriter.php` | The only writer: locks the user row, picks the highest active plan, grants and revokes top-ups, guards the empty and unreadable reads |
| `app/Services/Billing/SubscriptionSync.php` | Read, write, then resume work that was waiting for hours |
| `app/Http/Controllers/Api/RevenueCatWebhookController.php` | HMAC check (`t=…,v1=…` over `"<t>.<raw body>"`, 5-minute tolerance), event row and sync jobs in one transaction |
| `app/Jobs/SyncRevenueCatSubscriber.php` | 5 tries, backoff 30 s to 30 min, `WithoutOverlapping` per user |
| `app/Http/Controllers/Api/BillingController.php` | `POST /api/billing/refresh`, 503 `billing_unavailable` |
| `app/Console/Commands/SyncSubscriptions.php` | Hourly: expired plans past grace, and users with an event newer than their last sync |
| `app/Models/User.php` `entitledTier()` | Tier judged by period end and grace end |
| `config/insighter.php` `billing` | `subscription_product`, `base_plans`, `topups` (seconds), `accept_sandbox` (default false), `metered` (switch), RevenueCat keys from env |
| `tests/Feature/BillingTest.php` | The test list in SKILL.md, with `Http::fake` for the REST read |

## App files (Flutter, `purchases_flutter` 12.2.0)

| File | Role |
|---|---|
| `lib/services/billing_service.dart` | Interface plus a RevenueCat implementation (Android only, key from `--dart-define`), a no-op one everywhere else; serialised identity chain; `_ensureSignedIn` before buy, restore and offerings; `StoreProductChangeInfo` on a switch |
| `lib/providers/billing_providers.dart` | Listens to the auth state and logs the SDK in and out |
| `lib/widgets/paywall_sheet.dart` | `PurchaseFlow` (success only when the refreshed user shows the change), `confirmRestore`, top-up in-flight guard, non-draggable sheet with `PopScope` while purchasing |
| `lib/widgets/paywall.dart`, `plan_panel.dart` | Paywall states (loading at final height, store unavailable with retry, purchasing, error, current plan), Settings panel (active, cancelled, grace with its end date, top-up only) |

## Console order (Google Play and RevenueCat)

1. Play developer account verified (an ID check can take days and blocks app creation).
2. Payments profile, then a build with the billing library on any track (the merged manifest must carry `com.android.vending.BILLING`), or products can't be created.
3. Subscription product with its base plans; one-time product for the top-up; license testers.
4. RevenueCat project, Play service account (up to 36 hours before credentials work, worst case), entitlements per tier (the top-up attached to none), an offering, the webhook with signing switched on, real-time developer notifications pointed at RevenueCat.
5. Server env: secret key and webhook secret; sandbox switch on only while testing with license testers. A container that reads env at create time needs recreating, not restarting.

## Measured on a real setup (16/12/2026)

- Enable the **Cloud Pub/Sub API** in the service account's Cloud project with the two Play APIs: RevenueCat's "Connect to Google" otherwise fails with "Google Cloud Pub/Sub API must first be enabled".
- Play Console's "Send test notification" fails until `google-play-developer-notifications@system.gserviceaccount.com` has **Pub/Sub Publisher** on the topic RevenueCat created.
- Credentials: the two catalog checks passed at once and purchase validation within minutes. Upload the key right away rather than waiting out the 36 hours.
- Products can be entered by hand before credentials work (a Play subscription as `product:basePlan`). Two monthly plans can't share the `$rc_monthly` package slot, so give packages custom ids when the app matches packages by product id.
- A server reading `GET /v1/subscribers` needs a **V1** secret key (the key form asks for the API version).
- The webhook signing secret shows once; a lost one means "Rotate secret", then update the server in the same sitting.

## Facts read from vendor docs (13/12/2026)

- RevenueCat retries a failed webhook up to 5 times (about 2.5, 5, 10, 20, 40 minutes), delivers at least once (dedupe on the event `id`, which retries reuse), and recommends calling `GET /subscribers` after any webhook. https://www.revenuecat.com/docs/integrations/webhooks
- Restore behaviour options: "Transfer to new App User ID" (default, one customer at a time), "Keep with original App User ID" (errors for another id; only for apps where every customer has an account), "Transfer if there are no active subscriptions". Consumables restore only with custom App User IDs. https://www.revenuecat.com/docs/projects/restore-behavior
- Google Play: account hold is on by default for auto-renewing base plans (60 days minus the grace period); hold plus grace must total 30 days or more. https://support.google.com/googleplay/android-developer/answer/12154973
- The `subscriber` object: `subscriptions` keyed by product, each with `expires_date`, `grace_period_expires_date`, `unsubscribe_detected_at`, `billing_issues_detected_at`, `refunded_at`, `product_plan_identifier` (the Play base plan), `is_sandbox`, `purchase_date` (start of the current period); `non_subscriptions` keyed by product, a list of purchases with `id` and `store_transaction_id`. https://www.revenuecat.com/docs/api-v1/customers
