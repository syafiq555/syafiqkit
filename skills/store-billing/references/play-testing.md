# Testing purchases and shipping test builds on Google Play

Measured on Insighter (Flutter, RevenueCat, a personal Play account), 16/12/2026. Read before the first license-tester purchase or the first upload of a test build.

## A purchase-test build is a different build

An app that keeps purchases behind a compile-time switch (Flutter `const purchasesAvailable = false;` gating the SDK set-up) never contains the SDK key, whatever `--dart-define` passed it: the branch is dead code and the release compiler drops the string. A build "with the key" is then identical to one without. A purchase-test build flips the switch for that build only and is checked by looking for the key's bytes in `base/lib/arm64-v8a/libapp.so` inside the `.aab`.

That build goes only where every user is a license tester: the internal track or internal app sharing. A closed or open track reaches testers who are not license testers, and their purchases are real money. Closed-track builds keep purchases off; the release script refuses `--purchases` anywhere else and refuses a bundle containing the key on a track not meant for it.

## License testing is an account setting

Play Console > Manage developer account > License testing: tick the email list holding the tester's Gmail and save (it warns that the change affects every app on the account). Until then the payment sheet charges the tester's real card. The tick is separate from being on the internal-testing list.

## An unreviewed app cannot be installed from the Play Store app

A brand-new app whose store listing has not been reviewed shows "Item not found" in the Play Store app, even to an internal tester who accepted the invite and after clearing the Play Store's data. Two ways round it:

- **Internal app sharing** (`play_release.py sharing`): an upload gives an install link that the Play Store serves at once, with no review. Turn on internal app sharing in the device's Play Store settings first.
- **Sideload the Play-signed APK** (App bundle explorer > Downloads > Signed, universal APK, then `adb install`). Play's automatic protection (installer check, on by default when the app is created) answers that copy with "Get this app from Play" and the app never opens. Turning the check off (Protected with Play > Automatic protection > Manage) affects builds uploaded afterwards only, so it means a new upload, and it has to be turned back on, with a fresh upload, before public release.

A Play-signed copy carries Play's signing key, which is what Play Billing checks, so a purchase from a sideloaded Play-signed build works for a license tester.

## No Android phone: a Play Store emulator

The plain `google_apis` emulator image has no Play Store and cannot buy. Create one that can:

```
sdkmanager "system-images;android-35;google_apis_playstore;arm64-v8a"
echo no | avdmanager create avd -n Pixel_7_Play -k "system-images;android-35;google_apis_playstore;arm64-v8a" -d pixel_7
```

Then set `PlayStore.enabled=yes` (avdmanager writes `no`) and `hw.keyboard=yes` in `~/.android/avd/Pixel_7_Play.avd/config.ini`, start it, and open the Play Store. The user types the Google password; everything else (tapping Sign in, the email, installing, opening the app) can be driven with `adb shell input`.

## The Play Developer API

- **Never-published apps take only `draft` releases.** A commit with status `completed` fails with a message naming a "draft app"; the retry needs a fresh edit with the bundle uploaded again, since the failed edit is discarded. The draft is then rolled out by hand in Play Console.
- **A publish-only service account works within minutes.** Create it with its Cloud roles left empty, invite its email in Play Console > Users and permissions with "Release apps to testing tracks" on the one app (that permission also covers internal app sharing uploads). RevenueCat's service account, which needs financial permissions, can take up to 36 hours; this one did not.
- `bundles.list` in an edit shows only the active bundles, not every version ever uploaded.

## Test subscriptions

License-tester subscriptions renew every 5 minutes and lapse after about six renewals, so a test purchase also tests expiry: the user should fall back to no plan within about 30 minutes without anyone cancelling.

## The release script

`../scripts/play_release.py` builds a Flutter Android bundle, raises the version code in `pubspec.yaml`, uploads it and publishes (`internal`, `alpha`, `sharing`, `check`). It reads `play-release.json` in the app folder:

```json
{
  "package": "com.example.app",
  "service_account": "~/.android/app-play-publisher.json",
  "sdk_key_file": "~/.android/app-revenuecat-android-key",
  "sdk_key_define": "REVENUECAT_ANDROID_KEY",
  "purchases_file": "lib/config/billing_config.dart",
  "purchases_off": "const purchasesAvailable = false;",
  "purchases_on": "const purchasesAvailable = true;"
}
```

The key file and the service account live outside the repo. It runs on Python 3.10+ with `google-api-python-client` and `google-auth` installed, ideally in a venv of their own (`python3 -m venv ~/.venvs/play-publisher && ~/.venvs/play-publisher/bin/pip install google-api-python-client google-auth`). `check` is the only target safe to run without the user's go-ahead: the others publish.

## The setup forms before a closed test's review {#app-setup-forms}

Google will not review a closed or production release until the dashboard's "Finish setting up your app" list is complete: privacy policy, sign-in details, ads, content rating, target audience, data safety, government apps, financial features, health, trader status, category and contacts, store listing. Traps that cost time on a real run:

- **Order is enforced.** Sign in details must be saved before Target audience, and Target audience before Data safety will save (its draft keeps meanwhile).
- **Sign in details** refuses to add an account until "provide full access to all features" is ticked. Its "Google and trusted partner devices" testing switch is on by default: turn it off when automated runs on that login could spend a paid account (an app whose demo account carries real provider keys). The password is typed by the user, never by the agent.
- **Store settings' contact details** ask a second "Publish change?" confirm; without it nothing saves and no error shows. Reload the page to check any Play save.
- **Data safety:** a service provider processing data for you is not "shared". The deletion URL must answer 200 for a signed-out visitor.
- **Content rating** needs the IARC terms box ticked before the questions; a store that sells digital goods answers yes to purchases and gets an In-App Purchases label.
- **A `FOREGROUND_SERVICE_*` permission** gets its own App content declaration once the bundle is uploaded. Microphone needs "Background audio input" plus a YouTube link (unlisted works) to a screen recording showing the notification, the screen turning off and the recording still running on return. The agent can upload it itself: YouTube Studio's upload dialog has a hidden file input the browser tool's file upload fills; set "not made for kids" and Unlisted. A vertical video gets a `/shorts/` link, which Play accepted (fallback `youtube.com/watch?v=<id>`). A tick here with no Save is gone on leaving the page, so a doc saying "already ticked" proves nothing until a reload shows it.
- **The store listing** asks an AI-asset declaration on save; real screenshots and a drawn graphic are "Don't label".

## Sending the closed test for review {#send-for-review}

Every Save (a form, the closed-track release's "Preview and confirm") only queues the change on **Publishing overview**; a never-published app has no separate rollout click. Its "Submit N changes for review" sends everything queued at once, the track's full rollout included, and cannot be withdrawn, so list the queued rows (the page's Changes table) to the user and get their yes before clicking. The page opens with a three-slide intro tour to click through first. Google says review usually takes up to 7 days; with Managed publishing off, the release goes live on approval, and only then does the opt-in link work for testers.

## Who does the console work

Play Console, Google Cloud and Google Groups steps are browser work the agent drives itself. Hand over only what it may not or cannot do: a password, a CAPTCHA, an upload over the browser tool's size limit (drag from Finder, or use the script), and any step that publishes or sends something, which gets the user's yes first. Handing a click-by-click list back to the user made them ask "help me" three times in one night.
