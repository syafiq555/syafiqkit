# Upstreaming a Consumer Finding

Reached **only** when `update-plugin` Step 0 returned `CONSUMER`. A consumer can't patch but can **file**: a GitHub issue notifies the maintainer, on the consumer's own identity, with no embedded token.

⚠️ **An issue is an outbound post under the user's own GitHub name, so ask first, then file: never file silently** (unenforced: no tool or hook gates `gh issue create`).

1. Check the channel is available: `gh auth status` (any authenticated account works; the repo is public).
2. Show the drafted report (skill · version · what went wrong · the rule that would fix it) and ask: *"File this as an issue to `syafiq555/syafiqkit`? You'd post as @<their-login>; nothing else is sent."*
3. On **yes**:
   ```bash
   gh issue create --repo syafiq555/syafiqkit --label skill-feedback \
     --title "<skill>: <one-line defect>" --body "<the report>"
   ```
   ⚠️ `gh label list --search` returns empty for a label that exists. Verify a label with `gh api repos/OWNER/REPO/labels/<name>`, and read an empty search result as "unknown", not "missing".
   
   Return the issue URL; the maintainer is notified by GitHub.
4. On **no**, or if `gh` is unauthenticated/absent → render the report in its own fenced block, labelled ("copy everything inside the fence below, nothing outside it"). 
   
   ⚠️ **The fence is the last element of your reply**, because the report's own last line could read as continuing into any trailing text. So the pointer to `github.com/syafiq555/syafiqkit/issues` goes above the label.

