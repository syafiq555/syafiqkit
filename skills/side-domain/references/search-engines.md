# Putting a public page into Google and Bing {#search-engines}

Run this once the project's public page is live on its final address and meant to be found (search hiding off). It needs the owner's own Google account, the one that owns the project's other Google services. Search Console and Bing both run on the account, so the person whose account it is does the clicks, or you do them in a browser signed in as that person. Proven on Insighter, 16/12/2026: about 15 minutes, most of it the deploy.

## Check the account first {#account}

A connected Chrome often holds several Google accounts, and a task doc's note about which one is signed in goes stale. Read the account button's label (`Google Account: <name> (<email>)`) before the first click, and pick the owner's personal account in every account chooser that follows. Signing in with Google or granting access is the owner's call: confirm it in the request before clicking Continue on a consent screen.

## 1. Add the site and get the tag {#tag}

**Search Console → Add a website → URL prefix** (the right-hand box), `https://<name>.<umbrella>/`, Continue. Use URL prefix, since Domain needs a DNS TXT record and covers every project under the umbrella.

Search Console tries a check by itself and then lists methods. Open **HTML tag**. The `<meta name="google-site-verification" content="...">` line sits in a textbox; the Chrome tool reads it from the page tree even while it is hidden, so nobody has to copy and paste. **Hold Verify until the tag is live (step 2).**

## 2. Put the tag on the live page before Verify {#deploy}

- Put the line in the home page's `<head>` as a literal, not behind an env value: the code is public by design, and Google re-checks it from time to time, so a value left empty later quietly ends the verification (and Bing's import with it).
- Add a feature test that asserts the exact tag on every language's home page. A redesign that drops it then fails the build instead of lapsing silently.
- Deploy, then `curl -s https://<name>.<umbrella>/ | grep -o 'google-site-verification" content="[^"]*"'` from this Mac. A pushed commit proves the code changed, not that the new image is serving. Only once curl shows it, press **Verify** → "Ownership verified".

## 3. Sitemap and indexing {#indexing}

- **Sitemaps** (left menu) → enter `sitemap.xml` → Submit → "Sitemap submitted successfully".
- **URL inspection**: type each page's full address into the property's top search box and press Enter. A hand-built `/search-console/inspect?...` URL opens a Google 404. Then **Request indexing**; a live test runs for about 30 seconds before "Indexing requested". Do each language page. Asking again does not move a page up the queue.
- A page already reading "Discovered - currently not indexed" right after the sitemap shows Google read the sitemap; it is not an error.

Indexing takes a few days to about two weeks. Note in the project's task doc a date to check that URL Inspection reads "URL is on Google".

## 4. Bing {#bing}

**bing.com/webmasters → Sign in → Google** (the owner's account) → **Import** under Google Search Console → Continue → choose the same account → allow "View Search Console data" (read-only) → tick the site → Import. Then the property's **Sitemaps** page should show the sitemap with status Success and pages found. No second tag is needed: Bing rides on Google's verification, and the owner can revoke its access in the Google Account's third-party connections.

An IndexNow key file in the site root (a `<key>.txt` holding the key) lets you tell Bing about a changed page at once (`POST https://api.indexnow.org/indexnow`, 202 means accepted); send it again after a page changes.

## 5. Record it {#record}

In the project's task doc: the property type and account (no address), that the tag must stay, the check date, and IndexNow's resend rule. In `CLAUDE.local.md`'s vendor table: which account owns Search Console and Bing.
