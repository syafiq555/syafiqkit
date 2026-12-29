# Short posts: opening, rules, topics, and what to do after posting {#short-video}

For a film or carousel going to TikTok, Reels, Shorts or a Facebook feed. Read by `video` (screen films and AI films) and `stills`' carousel branch. A film sent to one client, a deck or a store listing needs none of it.

The craft comes from two creators' feeds (viralish, tudormorari.ai), read 24/12/2026. Their view counts are their own claims, so each rule below stands on its reason or a source.

## The opening {#opening}

Write three openings and keep the one that passes all four checks:

1. **The duh test.** If the viewer could answer "duh", the line states what they already believe. "Successful people protect their investments" fails; "this $20 piece of silk could save you $20,000" passes, because it has a specific stake and leaves the product unnamed.
2. **A feeling and one question.** Worry, surprise, hope or recognition, plus one thing the viewer now wants answered. The line, the picture or the first frame can carry either. Aim for the middle: name the concrete thing and hold back one piece. Across 8,977 headline tests a more concrete line won when the others were vague and lost when they were already very concrete (https://pmc.ncbi.nlm.nih.gov/articles/PMC11704130/, 2024, older; headlines, not video).
3. **The first three seconds, described as a picture.** "How to pass the slope test" describes the ending. "The car rolls back and the pole is right behind it" describes the opening. Keep asking what is seen in each next three seconds, and cut any stretch nobody would care about.
4. **Clear with the sound off.** The on-screen line and the first spoken line say the same thing, and the on-screen line can give the viewer a job ("watch the left mirror").

A fact people cannot see (weight, price, how hard it is) goes on screen as a label or prop, so the film starts inside the action instead of with an introduction.

**Where the answer goes.** Once the promised answer has been shown, the rest is dead time, so the main answer lands near the end and the film stops soon after. The stake is different: what this is about and why it matters is clear within about 6 seconds. A teaching film still gives something useful early (the first step, the common mistake) and saves the last piece. A viewer who waited for nothing does not trust the next one, so deliver inside the video what the opening promised.

**What holds the middle** is a visible risk: show early what could go wrong and to whom, then make the viewer wait to see. In a lesson the honest version is the learner's own risk (the line, the pole, the clock).

**The close** is one next step. A single step is clearer to show and to count; that more choices always drive people away is not proven (50 experiments, average effect near zero: https://econpapers.repec.org/RePEc:oup:jconrs:v:37:y:2010:i:3:p:409-425, 2010, older).

## Shapes to try {#shapes}

Options seen in one creator's Malay explainers (@himpunanceritalawak.com, 13/11 to 12/12/2026), untested by anyone else; the view counts are the creator's claim.

- **Open:** voice the viewer's wrong guess, then flip it with one physical fact after a short beat. Or ask a question comparing two like things and answer with a different subject ("not the train, the road"). Or, within five seconds of an unfamiliar object, put the viewer in a specific, slightly embarrassing moment with it.
- **Middle:** name the clever workarounds the viewer would try and knock each down with its mechanism. Show the easy form of a task, then the hard step that picture left out. Show both wrong extremes with their visible results, then one steady rule. Number the mistakes, each with a bright tag, and hold "why this exists" until after the list. After explaining a hidden cause, replay the failure with the quick fix in it. Reveal a cutaway one labelled part at a time and end on a cost the viewer can count.
- **Close:** return to the opening image with a new meaning, or end a comparison on one before-and-after pair naming who now does the work. Either can sit with the one next step.

## A loop the viewer doesn't notice {#loop}

Someone asking for a "loop" video usually means an edited film with many shots that really finishes, yet the viewer does not notice it has started again. One unbroken ride or a repeating animation reads as something else, so say which you mean to build and show the join in the plan before building (30/12/2026: two samples built to other readings were both refused).

What three looping shorts did (9 to 25 s; frames and auto-captions read, audio not heard; watched by one session, so a lead):

- **The last line is left open and the first line completes it**, spoken where the film has a voice and on screen where it has none, while the first line still works as a cold opening ("…and before I forget" into "here is…"; `youtube.com/shorts/9wafxM-vA0E`). An on-screen last line stays up to the final frame with no exit animation. With a voice-over, generate the last and first halves as one sentence in one take and cut it at the join, since a half read alone sounds finished. New lines for an earlier film use its provider and voice settings, and a paid voice needs the same yes as any paid send.
- **An ordinary cut carries one action or object across**: a hand lifts a potato puff, the next frame a hand holds puffs (`youtube.com/shorts/HE_rKC9B6BY`). The first and last frames need not match.
- **Nothing says it is over**: no thanks, follow ask, logo card or fade, and hardly any quiet at the join (the three had 0 to 0.6 s). Leave out a comment ask too, since it reads as a sign-off.
- **Cuts come often all through**, so the restart looks like the next shot.

**The sound does not wind down.** `score.py` ends every bed on a sting and fades the last 1.2 s, a real track included, so a loop needs the bed to run past the cut: with D the film's length, try `"duration": D+3, "ending": D+1, "groove": [0, D+1]` in `cues.json` and `-t D` on the `loudnorm` output, with D a whole number of bars so the beat restarts in time (read from the code, not yet run).

**A required logo, credit or licence line still has to be there.** A logo or credit sits small on screen all through; a licence line goes mid-film, or in the caption where its terms allow and the film is posted rather than sent as a file. A required end card that cannot move breaks the loop, so say so and let the user choose. A sent or embedded file loops only if its player repeats.

The film is done when the join reads as one moment. `ffmpeg -stream_loop 1 -i film.mp4 -vf "trim=start=S:duration=4,setpts=PTS-STARTPTS,fps=5,scale=270:-1,tile=5x4:padding=8" -frames:v 1 join.png`, with S the film's length less 2, makes the sheet a reviewer who has not seen the script judges, and `ffmpeg -stream_loop 2 -i film.mp4 -c copy thrice.mp4` the file the user watches and hears. No source found here shows a loop raises reach, so treat it as an experiment and read the retention graph.

## Rules to check before posting {#rules}

Read 24/12/2026, the later additions 26/12/2026. Platforms change these, so reopen the page when a post depends on one.

| Check | Rule |
|---|---|
| "Comment WORD and I'll send it" | Meta bans "requiring or claiming that users are required to engage with content (e.g., liking, sharing) before they are able to view or interact with promised content" (https://transparency.meta.com/policies/community-standards/spam/). The same page's like-gating line covers "likes, shares, follows, or any other public-facing form of engagement", and a comment is public. Many creators do it anyway, but a client's account does not take that risk (unenforced). Instead put the thing in the post, or say where to get it ("WhatsApp us, the number is in the profile"). Inviting a real answer ("A, B or C?") gates nothing |
| AI label on Facebook, Instagram, Threads | Meta "may require" it, with possible penalties, for photorealistic AI pictures or video **and for realistic-sounding AI audio, an AI-generated song included**. Cartoon, hand-drawn or painted looks are exempt as pictures (https://www.meta.com/help/artificial-intelligence/1783222608822690/). So an animated film with a lifelike AI narrator should carry the label: the exemption covers the drawing, not the voice. Instagram went further on 02/12/2026: realistic AI content posted without a label, photos included, is no longer recommended (MacRumors citing Instagram's creators blog, https://www.macrumors.com/2026/12/02/instagram-cracking-down-ai-content-labeling/) |
| AI label on TikTok | Required for "realistic-looking scenes or people" (https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity, effective 24/09/2026), and encouraged for anything wholly made with AI, cartoons included (https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content). A 3D film that could pass as real gets the label. TikTok also labels on its own, from Content Credentials (C2PA) and its invisible watermark as well as creator labels (https://newsroom.tiktok.com/helping-people-spot-and-understand-aigc-on-tiktok?lang=en-150, 10/07/2026) |
| AI label on YouTube | Required when AI content "seems realistic" and for AI music that is the main focus; a fully animated film needs no disclosure, though animated or non-music AI audio may still be labelled in the expanded description. YouTube may label by itself, and a label from C2PA metadata cannot be switched off. It says disclosure alone does not limit audience or earnings (https://support.google.com/youtube/answer/14328491) |
| Someone else's clip | TikTok keeps "unoriginal or reused material without anything new" off the For You feed (https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity); Facebook lowers accounts that mostly repost, and speed changes, borders or captions do not count as new (https://about.fb.com/news/2026/03/rewarding-original-creators-on-facebook/). Instagram stops recommending accounts that mostly post others' content to non-followers, photos and carousels included, and watermarks or minor crops are unlikely to make it original (one secondary report quoting Instagram's head, https://petapixel.com/2026/04/30/new-instagram-policies-target-reposted-content/, 30/04/2026) |
| Earning on YouTube | AI content from generic templates that looks mass-produced, without the creator's own insight, is not monetised; AI help with a script or a background is allowed (https://support.google.com/youtube/answer/1311392, changed 15/07/2025, older) |
| Shorts length | Square or vertical up to 3 minutes counts as a Short (uploads from 15/10/2024, older); over 1 minute with an active copyright claim it is blocked worldwide (https://support.google.com/youtube/answer/15424877) |

An unlabelled realistic film can be removed or restricted, so label when unsure. On TikTok a study found disclosure lowers engagement somewhat, and saying what a person did (the script, the instructor's checks) softens it (https://ssir.org/articles/entry/ai-disclosures-social-media-disengagement, Fall 2026). The person posting sets the label, so the handover message names which one to switch on.

## Topics {#topics}

An empty calendar fills from five places in the customer's trade, so draw two ideas from each:

| Place | Ask | A driving school's example |
|---|---|---|
| Pain | What frustrates them that they have not put into words? | "You passed the lessons and still froze at the slope" |
| Peculiar | What is odd or extreme in this trade? | The strangest reason a test was stopped |
| People | How do they see themselves? | Which kind of learner are you, brake or accelerator? |
| Play | Which joke or format fits? | A test sheet read out like a school report |
| Practical | What can they use today? | Set the mirror this way before you reverse |

An example that states a fact (a real test, a rule) needs the client's own case or a source before it is filmed.

Then two filters:

- **Could any other business have made this?** If so, rework it around something only this one knows, has or has seen. Views on borrowed material do not turn into customers.
- **Will the right people know it is for them?** Open on a feeling many share, then make the service and, for a local business, the town plain on screen and in the caption. Far-away views cannot buy. TikTok predicts each viewer's interest and uses their region (https://www.tiktok.com/safety/en/policies-and-engagement/recommendation-system?lang=en); whether naming a town changes reach is not stated there, so judge it by enquiries.

A popular clip in the trade is raw material for a reply, not a copy: name its mistake or myth, then add a figure, a case or a price only this business has. A dry lesson becomes watchable as a choice: "the car rolls back, what do you do first, A, B or C?"

## After posting {#after-posting}

Each film's numbers change the next one, so read the log's last few lines before a new script. A few days after posting, note four figures for each film in the project's posting log (its marketing task doc, else a `posts.md` beside the films): views, average watch time, the share who finished, and shares. TikTok says it predicts finishing, skipping, time spent, sharing and following, and names no top signal. For posts from followed accounts, Instagram lists as carousel inputs the swipes to the next card, cards viewed, whether it was reordered in feed and the card count, and for a photo's viewing time how much text is on it, with no weights (https://transparency.meta.com/features/explaining-ranking/ig-feed, updated 14/12/2026).

When two films on one topic and of one length differ widely in views, compare the packaging before the script: the skip rate and opening, whether the on-screen line matches the first spoken line, the delivery, and whether it is clear with the sound off (one creator's claim, unchecked: https://www.instagram.com/p/DgGYS7VyEog/, 23/11/2026).

The retention graph shows the second where viewers leave, so write down what is on screen there: one drop usually has one cause (a slow introduction, an answer given too early, a repeated point, a logo card). Change just that in the next film and log which, so the next graph can show whether it helped. The yardstick is the account's own films of similar length: no official benchmark was found for a good retention figure, so numbers such as "90% at six seconds" are not targets.

### Testing two openings {#testing-openings}

Worth it when the two openings are different ideas (another first picture or another question, not another wording) and the film will be reused or paid for. Viewers needed for each version, when about half are still watching at the point you compare (80% power, 5% significance):

| Real difference between the two | Viewers per version |
|---|---|
| 20 points (50% against 70%) | about 100 |
| 10 points (50% against 60%) | about 390 |
| 5 points (50% against 55%) | about 1,570 |

A small account can therefore see only big differences.

- **Instagram trial reels** go to non-followers first, with views, likes, comments and shares after about 24 hours (https://creators.instagram.com/blog/instagram-trial-reels, December 2024, older). A trial can be set to share itself with followers if its views in the first 72 hours are good, so choose that on purpose (https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers/, 10/12/2024, older). The creators blog post promises no retention figure, so the table applies only if the app shows you one; otherwise compare shares and likes per view. Who can use them was not readable, so look for the Trial switch in the app before planning on it.
- **TikTok's split test** lives in Ads Manager and is paid: obvious differences, at least 7 days, estimated power of 80% or more (https://ads.tiktok.com/help/article/split-test-best-practices).
- **Posting both** is the free route and the weakest: day, hour and sound differ too, so read it as a hint. TikTok replaces videos that are too similar within one person's feed, naming a shared sound as its example, so give them different sounds and some days apart.

Paid tests spend the client's money, so they wait for a yes with the amount named (unenforced).
