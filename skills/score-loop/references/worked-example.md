# Worked example: a storefront scored against a client brief

The first run of this loop (2026-10-27), on a WooCommerce storefront built from a client's brief and a reference prototype. The user set it up with `/goal` ("run product reviewer agent and give score N/20, stop at 80–90%").

**Rubric.** Ten criteria, 0/1/2 each, taken from the brief: home page matches the brief; category pages put the banner first; product page has every requested part in the requested order; brand fonts and colours; the phone buying path; pricing truthfulness for each account type; accessibility; empty, error and missing-content states; whether staff can run it without a developer; SEO and performance basics.

**Round 1: 12/20.** The judge docked points for the footer's missing social icons and for sample testimonials. Both were inputs the client hadn't supplied yet, which no fix could move. The scoring conventions (judge the handling of missing client input, not its absence; recorded decisions and test data are not defects) were added for round 2, so round 1's number is not strictly comparable.

**A stale judge claim.** Round 1 said the footer column titles were still `h2`. One grep showed they had been changed to `<p>` an hour earlier; the judge had repeated an earlier audit instead of reading the template. It came off the list without a re-fix.

**The user's calls.** Two gaps changed what customers are told: the product page's guest price line, and whether to publish a placeholder privacy page so the footer could link it. Both went through one `AskUserQuestion` before the build round.

**Round 2: 16/20.** One builder fixed the add-to-cart feedback, tap targets, a default category banner, product states, the setup checklist and fallback meta descriptions. 16/20 is inside the 80–90% band, so the loop stopped. The report listed the four remaining one-point gaps (a phone-sized category banner, checklist links, two unlabelled gallery links, and a signed-in member seeing no price confirmation, which was the user's call), so the user could decide on a third round.

# Worked example: a user manual taken from 4.5 to 10

A colleague's run (reported 05/11/2026) on a 40-page user manual PDF. Judge persona: a new user who knows nothing about the app. Ten criteria, 0/1/2 each, reported out of 10.

**The stop rule was the user's, not the session's.** The user wanted "stop at 10". The session added its own plateau stop, which the user did not want, and the user extended the round cap twice, from 5 to 10 to 15.

**A phantom finding from an eyeballed threshold.** One criterion docked pages "more than 25% blank". The judge reported a page as 45% blank; measured between the margins it was 20%. Writing into the rubric how blank space is measured removed the finding.

**Fresh judges plateaued.** Rounds 5 to 10 sat at 8 to 9 out of 10: each new judge docked a different handful of points on the same PDF, so the score moved by one point either way without converging. Switching to one retained judge, resumed each round and told to re-check its own previous list, reached 10 in five more rounds. The cost is independence, so the switch is the user's call and the report names which judge produced each score.

**Claims checked against the source.** Before acting, the session caught a judge's wrong UI direction (it described a "side dot" where the app has a bottom handle), a warning from the screen capture tool read as a real app error, and a builder's claim about autosave that nothing had shown.

**One builder across rounds.** Reuse kept its file context; its report was still checked against the rendered PDF before each new score.

# Worked example: a design run with a retained and a fresh judge

A 12-round Autorentic design run (21/11/2026), scored out of 40. Fresh-only judges sat at 29–30 for seven rounds and reversed each other's asks: a button moved up, then down; "(optional)" labels removed, then asked back. The orchestrator kept a "settled across rounds" list by hand for each fresh brief.

**The pair.** With a retained judge beside one fresh judge, the retained line went 31, 33, 35, 37, 38 while fresh judges stayed near 31 by finding new small points. The mean, about 34.5, understated progress, which is why the skill now reports the two lines separately. The generated `product-reviewer` lacked `ToolSearch` and `SendMessage`, so it could not message fixes mid-review; the `agent-setup` template now grants both.

# Incident notes behind the rules

- **Plateau option (20/11/2026).** Fresh judges sat at 14 to 15/20 for four rounds. A research pass, with the project's design critique run in parallel, found the next real fixes, so a plateau now starts that research at once, unasked, and its findings sit beside the switch, extend or stop question.
- **Retained line converged first (21/11/2026).** It was the judge most likely to have grown lenient, so the band needs the fresh judge close behind in the same round.
- **Fresh judge never reached the band (03/12/2026).** Over six rounds of a two-surface screen run the retained judges sat at 18 to 19 from round 4 while each fresh judge, exploring pages the retained one never opened, scored 2 to 6 under them and peaked at 16. "Both at the band" could not be met, so the rule became retained at the band with the fresh score within 3 points; the fresh findings still fed every build.
- **Round 1 with two fresh judges (25/11/2026).** Both round-1 judges of a storefront run scored 18/20; round 2's retained judge then found a regression at 16.7.
- **Retained list not written down (29/11/2026).** Round 4's list was never saved, so round 5 restarted on two fresh judges. Save the list in the task doc each round.
- **Look picked by rule (19/11/2026).** Three foundation rounds on a look chosen by rule, and the user said "not polish". Settle the look from rendered screens before round 1.
- **Conventions added late (01/12/2026).** Four rounds of a 21-post loop failed claims that the website and help guides stated, and one judge measured lowercase letters as capitals for two rounds. Settle the allowed-facts rule before round 1.
- **Headroom on a TikTok explainer (28/11/2026).** Three judge rounds took it to 18 to 19/20 by fixing contrast, crops and wording. Every change the user valued came from his own prompts: a better look, livelier motion, diagrams that show the mechanism instead of icons that decorate it.
- **Caption rewrites as text (29/11/2026).** Six rewrites offered as text came back "show me first"; one side-by-side render on the real frame settled them.
- **Complaint mid-loop (27/11/2026).** Drawn previews were offered and came back "use design skills instead"; the rendered directions settled it in one pick. A login holding one queue showed a lone half-width tile, a capture-fixture artefact, which is why a state is judged on real data before building against it.
- **Builder told to run the loop (26/11/2026).** One builder kept a single judge of its own, another could not dispatch one, and the main session ran the loop on their screenshots. Builders capture and report; this session dispatches the judges.
- **Judge total not summed (22/11/2026).** A judge wrote 20/20 over criterion lines that summed to 19. Add the lines up before recording a score.
- **Polish after a picked direction (05/12/2026).** The user's complaint that the product components could "blend in better" sat inside the direction already chosen, so it went to `uiux` for case-study research, not a new pick. The user's words: "Uiux design research and skills", after being handed three prototypes to choose from.