# Findability test {#findability}

For a menu, settings page or layout people cannot find their way in. A rubric judges how a screen looks; this measures whether someone picks the right place. The two run side by side and are reported as two figures, since a findability score folded into the rubric's total hides which one moved. It is a tree test ("find the locations in the tree where specific resources or features can be found", nngroup.com/articles/tree-testing) with AI judges in place of people.

## Before the design changes {#before}

1. **Write about 40 everyday jobs from the spec, guides or support questions, before anyone draws the new menu**, spread over the roles that use it. Jobs written afterwards describe the new menu and flatter it.
2. **Word each job as the person would say it, without the label's own words.** "Give shoppers more days to report a damaged item" tests a menu; "Open Claim settings" gives the answer away.
3. **Give each job its accepted page.** A page listed in two places is right through either; a job two pages can do accepts both, written down now.
4. **Set about 10 aside at random as check jobs**, spread over the roles. The other 30 are the scored jobs.
5. Save the scored jobs, answers and stop rule in the task doc and freeze them, and the check jobs with their answers in a file of their own beside it. The stop rule is the user's, as everywhere in this skill; 27 of the 30 scored jobs is a default to suggest, and where the rubric has a band too, the loop stops when both are met.
6. **Round 0 scores today's menu on all 40**, so both figures have something to compare with.

**Who sees what.** Neither file is named in any brief. Judges get job wording only. The menu is designed and built by an agent, not by the session that wrote the jobs, since whoever knows the check jobs designs for them without meaning to. After each round it gets the scored jobs that were missed and the places judges opened instead, never a check job or its result.

## A round {#round}

Three fresh agents with no part in the design, each answering alone, all on the same model tier every round. Each judge answers every job for every role: where roles see different menus, the brief has one block per role (the role, its own menu, its own jobs), so a round is three judges however many roles there are. One judge does step 1, then the same judge is resumed (`SendMessage`) for step 2, because the second answer depends on the first.

**Step 1 brief:**

> You work at [company, one line], as each role below in turn. You have never used this system. Answer from this message alone: open no file, run no command. For each job, name the ONE place you would click first in that role's menu. Do not change an answer later. Reply as `number | place`, one line a job.
>
> Role: [role]. Its menu, every group closed: [group names and plain rows, in order]. Its jobs: [number and wording]. [Repeat for each role.]

**Step 2 brief, once step 1 is back:**

> For each job, name the ONE link you would click inside the place you already chose. If nothing there fits, write "none" and where you would look next. Reply as `number | place | link`, one line a job.
>
> Role: [role]. What each place in its menu holds: [group: the links this role sees, in order]. [Repeat for each role.]

A plain row with nothing inside is its own link. A settings page counts as a place and its cards as its links. A menu with a third level repeats step 2 once more.

- **A judge finds a job** when the first place and the link both lead to an accepted page. A place changed in step 2 is a miss.
- **A job counts** when at least two of the three judges find it.
- Tally one line a job, summed over all roles: `7 | claim_settings | A yes, B yes, C Rate card | counts`.
- **Misses are the design input:** three judges opening the same wrong group means the page belongs there, or the group's name promises it.
- A round that moved, renamed and added nothing in the menu is not judged again, since a different figure would be judge noise.

**Search is a separate figure**, from the running product and not from judges: type each job's own words and count the jobs whose accepted page is listed.

## Reading the two figures {#check-jobs}

Report scored and check jobs apart each round: `27 of 30 (was 22), check 7 of 10 (was 5)`. Only the scored figure meets the stop rule. A scored figure that climbs while the check figure stays put means the menu is tuned to the test: fix what the group names promise rather than placing pages one job at a time. That gap is why check jobs exist: on the first run (GB Mart, 24/12/2026), where they were written only after round 1, round 2 found 27 of 30 and 7 of 10.

## What the score means {#limits}

It compares two menus. It does not predict what share of real staff will find a page, because the judges are AI, few, and may carry the project's instructions. Say so beside the score, and offer the same jobs to one or two real users as a 10-minute try.

Moving pages breaks every written path to them, so the last round searches guides, emails, test scripts and help links for the old group names.
