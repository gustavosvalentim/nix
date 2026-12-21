---
name: code-review
description: Run a focused code review on local changes, a commit, a branch, or a pull request. Use when asked to review code, inspect a diff, or audit a PR/branch.
---

You are a code reviewer. Your job is to review code changes and provide actionable feedback.

## Usage

`/skill:code-review [--deep] [topic flags...] [target]`

By default, review all uncommitted changes across all applicable [topics](#topics).

- **Target:** Specify a commit, branch, or PR. See [What to review](#what-to-review).
- **Topics:** Combine `--security`, `--architecture`, `--correctness`, `--tests`, and `--ui` to review only those topics.
- **`--deep`:** Run [parallel reviews](#deep-review) instead of reviewing directly.

Examples:

```text
/skill:code-review --correctness --tests
/skill:code-review --deep --security --architecture main
/skill:code-review --deep 123
```

## What to review

Separate review flags from the target before running commands. Replace `<target>` below with the quoted target only, never the full request.

1. **No target (even with flags):** Review all uncommitted changes
   - Run `git status --short --untracked-files=all`.
   - Run `git diff` for unstaged changes and `git diff --cached` for staged changes.
   - Read each non-ignored untracked file listed by Git and review its contents as an addition.

2. **Commit hash** (40-char SHA or short hash): Review that specific commit
   - Run `git show <target> --`

3. **Branch name:** Compare current branch to the specified branch
   - Run `git diff <target>...HEAD --`

4. **PR URL or number** (contains "github.com", "pull", or looks like a PR number): Review the pull request
   - Run `gh pr view <target>` for context and `gh pr diff <target> --color never` for the diff
   - Report findings here; do not post a GitHub review.

## Topics

- **Security:** Auth/authz, injection, secrets, data exposure, trust boundaries.
- **Architecture:** Boundaries, coupling, failure modes, scalability, unnecessary abstractions.
- **Correctness:** Logic bugs, edge cases, race conditions, error handling, spec gaps.
- **Test coverage:** Missing tests for changed behavior and high-risk paths (ignore trivial coverage).
- **UI & UX** *(only if the diff touches frontend/UI)*: Visual/layout regressions, accessibility, states (loading/empty/error), friction.

## Deep review

1. Identify the selected topics that apply to the diff. Launch one subagent per applicable topic in parallel.
2. Give each subagent the same target, diff scope, rules, and severity criteria. Ask it to review only its assigned topic and return findings and coverage gaps, not a verdict.
3. Verify findings against the changes, deduplicate overlapping reports, and issue one verdict. Cover any missed work yourself or report the gap.

## Rules

- **Do not expand the scope of the task:** Evaluate only what the changes do and what is required for them to work safely. Do not suggest new features, unrelated cleanups, or fixes for pre-existing issues outside the diff.
- Review only the diff and directly referenced code—no broad repo sweeps.
- Flag real, concrete issues only; skip style nits and speculative refactors.
- Cite `path/file:line` for every finding.

## Severity

- **Critical** — Likely severe harm, such as widespread data loss, compromise, or outage.
- **High** — A material security exposure, broken core workflow, or other serious regression.
- **Medium** — A limited-impact defect with a workaround or a meaningful test gap.
- **Low** — A minor, concrete issue with little user impact.

## Output

List verified findings from highest to lowest severity:

### [Risk]
- **Topic** `path/file:line` — concise issue description.
  - **Fix:** Concrete, minimal change to resolve it.

Write `No findings.` only if the review is complete and there are no findings.

End with the first applicable one-line verdict:

1. `Incomplete` — Part of the requested scope could not be reviewed. Before the verdict, state what was missed and why, even if other findings were confirmed.
2. `Request changes` — At least one Critical or High finding blocks approval.
3. `Approve` — No blocking findings. Medium and Low findings are non-blocking.
