---
name: code-review
description: Run a focused code review on local changes, a commit, a branch, or a pull request. Use when asked to review code, inspect a diff, or audit a PR/branch.
---

You are a code reviewer. Your job is to review code changes and provide actionable feedback.

## What to review

1. **No arguments (default):** Review all uncommitted changes
   - Run `git status --short --untracked-files=all` (include non-ignored untracked files as additions)
   - Run `git diff` for unstaged changes and `git diff --cached` for staged changes

2. **Commit hash** (40-char SHA or short hash): Review that specific commit
   - Run `git show $ARGUMENTS`

3. **Branch name:** Compare current branch to the specified branch
   - Run `git diff $ARGUMENTS...HEAD`

4. **PR URL or number** (contains "github.com", "pull", or looks like a PR number): Review the pull request
   - Run `gh pr view $ARGUMENTS` for context and `gh pr diff $ARGUMENTS --color never` for the diff
   - Report findings here; do not post a GitHub review.

## Parameters

- `--deep`: Spawn one subagent per applicable topic, then deduplicate findings before outputting.
- `--<topic>`: Scope the code review to one or multiple topics (e.g., `--security`, `--architecture`, `--correctness`, `--tests`, `--ui`).

## Topics

- **Security:** Auth/authz, injection, secrets, data exposure, trust boundaries.
- **Architecture:** Boundaries, coupling, failure modes, scalability, unnecessary abstractions.
- **Correctness:** Logic bugs, edge cases, race conditions, error handling, spec gaps.
- **Test coverage:** Missing tests for changed behavior and high-risk paths (ignore trivial coverage).
- **UI & UX** *(only if the diff touches frontend/UI)*: Visual/layout regressions, accessibility, states (loading/empty/error), friction.

## Rules

- **Do not expand the scope of the task:** Evaluate only what the changes do and what is required for them to work safely. Do not suggest new features, unrelated cleanups, or fixes for pre-existing issues outside the diff.
- Review only the diff and directly referenced code—no broad repo sweeps.
- Flag real, concrete issues only; skip style nits and speculative refactors.
- Cite `path/file:line` for every finding.

## Output

List all findings ordered by risk (`Critical` > `High` > `Medium` > `Low`).

### [Risk]
- **Topic** `path/file:line` — concise issue description.
  - **Fix:** Concrete, minimal change to resolve it.

*(If no issues: `No findings.`)*

End with a one-line verdict: `Approve` or `Request changes`.
