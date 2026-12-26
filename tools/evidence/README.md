# Read-only review pilot

Use the dedicated pilot/check-evidence worktree at 6335951 plus this directory only.
Before running, open the current authorized project register and read its linked project
decisions, the central working rules, quality requirements, automation standard and
project README. Resolve discrepancies first. Supply RULES_REPO (owner/repository)
and REVIEWED_REVISION (full reviewed main SHA) only in the operator environment.
Use an existing authorized local gh session. No private data belongs in CI.
The guard checks availability and revision, not human comprehension.

From the root with CPython 3.12.14 and gh 2.46.0, no added packages:

    python3 -B -m unittest discover -s tools/evidence
    python3 -B tools/evidence/report.py

For measurement only, compare.py repeats the live reads separately and grouped.
This historical example uses the previously verified checkout pair. A matching tree
and successful job names flag possible repetition only. Runtime dependencies, event
context and mandatory checks can differ. Never infer a merge checkout from a PR head.
No output authorizes cancellation, skipping, merging, release or notification changes.

The path classifier is advisory and unit-tested only. Preserve mandatory checks even
for docs. Unknown or shared files need full review. For playable changes require an
isolated private preview at the reviewed revision, portrait and landscape screenshots
at normal and large Aa where supported, visual and interaction review, offline recovery
and regressions. Missing evidence blocks acceptance. Keep signing and deployment separate.
Retire by removing this branch after review.
