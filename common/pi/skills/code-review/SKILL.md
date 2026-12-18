---
name: code-review
description: Run a deep code review with one subagent per applicable topic. Use when asked to review local changes, a pull request, or a branch.
---

Do a deep code review by running one subagent per applicable topic below.

## Topics (one subagent each)
- **Security:** Auth/authz, injection, secrets, data exposure, trust boundaries.
- **Architecture:** Boundaries, coupling, failure modes, scalability, unnecessary abstractions.
- **Correctness:** Logic bugs, edge cases, race conditions, error handling, spec gaps.
- **Test coverage:** Missing tests for changed behavior and high-risk paths (ignore trivial coverage).
- **UI & UX** *(only if the PR touches frontend/UI)*: Visual/layout regressions, accessibility, states (loading/empty/error), friction.

## Rules
- **Do not expand the scope of the task:** Evaluate only what the PR changes and what is required for it to work safely. Do not suggest new features, unrelated cleanups, or fixes for pre-existing issues outside the diff.
- Review only the PR diff and directly referenced code—no broad repo sweeps.
- Flag real, concrete issues only; skip style nits and speculative refactors.
- Deduplicate findings across subagents before outputting.
- Cite `path/file:line` for every finding.

## Modes

### Local changes (default)

Run `git status --short --untracked-files=all` and `git diff HEAD --` from the repository root. Review the combined staged and unstaged changes, plus the contents of non-ignored untracked files as additions. If there is no initial commit yet, review all tracked and non-ignored untracked files as additions. Do not include committed changes.

### PR

Use the supplied PR number or URL as `<pr>`. If the user requests the current branch's PR, omit `<pr>` from both commands. Run `gh pr view <pr> --json title,body,baseRefName,headRefOid` for context and `gh pr diff <pr> --color never` for the review. Inspect directly referenced code at the PR head SHA, not from the local working tree. Report findings here; do not post a GitHub review.

### Branch

Use the named branch as `<head>`, or `HEAD` for the current branch. Use the requested `<base>` or the repository's default branch (`git symbolic-ref --short refs/remotes/origin/HEAD`). Fetch the relevant remote refs before comparing. If the base is unclear, ask rather than guessing. Run `git diff <base>...<head> --` to review only changes since the merge base. Inspect directly referenced code at `<head>` and exclude uncommitted changes. Do not switch branches.

## Output format
Order findings by risk (`Critical` > `High` > `Medium` > `Low`).

### [Risk]
- **Topic** `path/file:line` — concise issue description.
  - **Fix:** Concrete, minimal change to resolve it.

*(If no issues: `No findings.`)*

End with a one-line verdict: `Approve` or `Request changes`.
