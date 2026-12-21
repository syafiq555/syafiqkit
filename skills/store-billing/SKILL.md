---
name: store-billing
description: >
  App subscriptions and top-ups via Play, App Store, RevenueCat. Phrases: "in-app purchase",
  "Play billing", "RevenueCat webhook". Not Stripe.
---

# Store Billing

The store takes the money, RevenueCat tracks it, and your server decides what the user may spend. Every bug in this area is the server believing something that isn't true: a webhook body, a client's "I paid", an empty read, a plan it can't parse. So one rule runs through all of it: **the server's view of a purchase comes from one place, RevenueCat's REST API, read whole, and every other signal only says "go read it".**

Worked example: Insighter (Laravel 13 + Flutter, Google Play, RevenueCat Pro), 📖 `references/worked-example.md`. Read the pitfalls before building anything: 📖 `references/pitfalls.md`. Facts marked *unverified* there were not tested against a real purchase.

## Before writing code: three decisions that are permanent

- **Product shape.** On Google Play, tiers of one plan (Standard, Plus) are base plans of ONE subscription product (`plan` with base plans `standard`, `plus`), not separate products. Separate products make an upgrade a second subscription unless every switch passes a replacement mode. Product ids can't be renamed once a build is uploaded, so decide before the console work.
- **What is spent.** Hours, credits, seats: write the order of spend down (free allowance, then plan, then top-up) and the reset rule (each renewal date, not the 1st of the month).
- **Restore behaviour.** RevenueCat's "transfer" moves purchases to whichever account restores, taking them from the other; the app must say so before restoring.

## The server, in order

1. **State:** plan columns on the user (product, period start and end, grace end, renews, status, last synced), a grants table for consumables keyed by store transaction id, and an events table with a unique event id. One class writes all of them inside a row lock on the user.
2. **Read:** a client for `GET /v1/subscribers/{app_user_id}` with a secret key and an explicit timeout. The writer applies the whole subscriber: pick the highest active plan by its `expires_date` and grace end, grant each listed consumable once, revoke grants no longer listed.
3. **Entitlement:** spend decisions use an `entitledTier()` computed from period end and grace end rather than the stored tier, because a stored tier keeps a lapsed plan spending after a missed expiry.
4. **Webhook:** verify the HMAC signature (opt-in on RevenueCat's side, so switch it on; fail closed when the secret is unset), store the event and queue a sync for every user id it names (aliases, transfers) in ONE transaction, answer 200 for unknown ids, and read entitlements by re-syncing from the store, since the body is informative only (a `PRODUCT_CHANGE` body would show a change not yet in effect).
5. **Refresh endpoint:** the app calls it right after a purchase or restore so the plan shows at once; same sync, 503 when the store can't be read.
6. **Poller:** hourly, re-sync users whose period and grace have passed and users whose latest event is newer than their last sync.
7. **Sandbox:** test purchases are ignored unless a setting turns them on, for internal testing only.

## The app

- Link the store SDK's customer to your account id at every sign-in and out, one call at a time, and refuse to buy or restore while the SDK names someone else.
- After a purchase, call the refresh endpoint and say "done" only when the returned user shows the new plan or balance; otherwise "the store took the payment, it will show shortly". A downgrade takes effect at renewal: say when.
- A plan switch passes the old plan as `product:basePlan` with a replacement mode (prorated for an upgrade, deferred for a downgrade); without one, Play sells a second subscription. The App Store needs no code: products in one subscription group switch on their own.
- The paywall shows the store's own price string (largest figure), the renewal and cancel terms without an extra tap, restore, and links to terms and privacy. Keep the purchase sheet from being dismissed mid-purchase.
- Keep the SDK switched off (no login, no customer id sent) until the privacy page names the billing provider.

## Tests that catch the real failures

Signature refused (wrong secret, stale timestamp, missing), duplicate event id, unknown id, a transfer naming two users, highest plan wins, cancelled stays until its end, lapsed reads free, grace keeps the plan, refund ends it, consumable granted once and revoked when gone, an empty read never downgrades a hand-granted plan, an unreadable plan key changes nothing, refresh 503 leaves the plan, the poller picks only due users. On the app: purchase confirmed only by the server, back-out is not an error, plan switch passes the replacement, restore asks first.

## Testing a purchase and shipping test builds on Play

A purchase test needs its own build: an app that keeps purchases behind a compile-time switch ships no SDK key until the switch is flipped, whatever `--dart-define` passed it. That build goes only to the internal track or internal app sharing: a closed or open track's testers pay real money. The tester must be ticked under License testing, an account setting separate from the tester list. A brand-new app is "Item not found" in the Play Store app until reviewed, and Play's automatic protection blocks a sideloaded copy, so use internal app sharing or a Play Store emulator. Releases go out from the terminal with `scripts/play_release.py` (build, version bump, upload, publish; refuses purchase builds on the wrong track). Drive Play Console, Google Cloud and Google Groups yourself in the browser; hand over only a password, a CAPTCHA or an upload too big for the browser tool, and ask before anything that publishes. 📖 `references/play-testing.md` before the first test purchase or test upload, its `#app-setup-forms` before filling the setup forms that gate a closed test's review, and its `#send-for-review` before sending the closed test to Google.

For screens, run `uiux` before the first paywall edit; for the console steps (Play payments profile, products, license testers, notifications), the worked example lists them in order.
