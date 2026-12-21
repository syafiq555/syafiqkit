# Store billing pitfalls

Each one shipped in a first draft and was caught by review before launch (Insighter, 13/12/2026). The fix is the rule; the scenario is why.

## A committed dedupe row loses the sync

The webhook stored its event row, then failed to queue the sync (a deploy restart, a queue hiccup). RevenueCat retried, the retry saw the row and answered "Duplicate", and the purchase was never applied. **Fix:** write the event row and queue the job in one transaction (works when the queue is the same database; with Redis or SQS, mark the event processed only after dispatch), and have the poller re-sync anyone whose latest event is newer than their last sync. A job that exhausts its retries (the store's API down for an hour) is then still recovered.

## An empty read downgrades a hand-granted plan

An account made paid by hand (support credit, a migrated plan) has nothing in RevenueCat, so its first refresh read "no subscriptions" and wrote it to free. **Fix:** an empty read leaves alone a plan with no store product and no period end, and the poller only re-syncs plans with a known, passed end.

## An unreadable plan reads as "no plan"

RevenueCat keys a Play base plan as `product:basePlan` or by product with `product_plan_identifier`; a base plan added in the console before the config knows it parsed as nothing, and the user was downgraded. **Fix:** when a key is yours but its base plan can't be resolved, log and leave the plan unchanged.

## A spent subscriber falls through to the operator's keys

A rule that said where a subscriber with no hours left could not go (back to plan) let them reach an older default that handed paid accounts the operator's hosted keys, uncapped. **Fix:** a spent subscriber stays on the plan source and waits, unless they have their own key to fall back on. Test the path with every other allowance switched off.

## Plan switching double-bills

With tiers as separate products, buying the other tier without a replacement mode leaves both subscriptions billing; the server shows only the higher one. **Fix:** prefer base plans of one product, and still pass the replacement: the old product as `product:basePlan` (RevenueCat's sample is `.oldProductId("oldProductId:oldBasePlanId")`; the first build here passed the bare product id and was wrong), `CHARGE_PRORATED_PRICE` for an upgrade, `DEFERRED` for a downgrade. With no mode RevenueCat defaults to `WITHOUT_PRORATION`, and `DEFERRED` only works with Google server notifications configured. https://www.revenuecat.com/docs/subscription-guidance/managing-subscriptions (read 13/12/2026)

## Success shown before the server confirms

The purchase sheet said "You're subscribed" whenever the refresh call didn't throw, though the store or RevenueCat can lag and return no plan yet. **Fix:** compare the refreshed user with the one before the purchase; show success only on the change, otherwise the "will show shortly" line. A restore that changed nothing says "up to date".

## Smaller ones worth a test

- Sandbox purchases count in production when the switch defaults to on: default it off.
- The SDK's first configure marked done before it succeeded leaves later calls on an unconfigured SDK: set the flag after the await.
- Identity calls fired unawaited can interleave (sign-out lands after a quick sign-in): chain them.
- A refund of a consumable arrives as a `CANCELLATION` webhook and, for Google, can take up to 24 hours to be detected (https://www.revenuecat.com/docs/subscription-guidance/refunds). *Unverified:* whether RevenueCat then drops it from `non_subscriptions` or keeps it with a marker. Revoking on "no longer listed" handles the first; check with a license-tester refund.
- A `PRODUCT_CHANGE` webhook is informative: the change is in effect only at Google's `INITIAL_PURCHASE` (Apple's `RENEWAL`). Re-reading on every event makes this a non-issue; reading the body would not.
- A consumable moved between two accounts by restore keeps the spend on the first account and a fresh balance on the second: decide whether a grant's first owner is permanent.
