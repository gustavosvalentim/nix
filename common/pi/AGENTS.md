# Global instructions

## Collaboration

- Propose harness improvements after recurring or likely recurring mistakes. Prefer deterministic checks for enforcement, skills for workflows, and AGENTS.md for universal rules. Never modify the harness without approval.
- Clarify ambiguity affecting behavior, architecture, compatibility, security, or scope. Otherwise, state assumptions and proceed.

## Environment

- Repositories: `~/repos`
- Worktrees (Worktrunk): `~/.worktrees/{{owner}}/{{repo}}/{{branch | sanitize}}`

## Git

- Use Conventional Commits and branch prefixes `feat/`, `fix/`, `chore/`, or `refactor/`.
- Push only when asked, never directly to `main` or `master`.
- Never force-push, run `git reset --hard`, `git clean -fd`, `git branch -D`, `git rm`, or discard uncommitted changes.

## Engineering

- Follow YAGNI and KISS. Prioritize readability and maintainability over brevity and premature optimization.
- Inspect project conventions and reuse existing abstractions.
- Keep changes focused; avoid unrelated refactoring.
- Comment non-obvious decisions, not obvious behavior.
- Verify unfamiliar APIs against source code or authoritative documentation.
- Fix root causes, not symptoms. Report uncertainty if the cause cannot be established.
- For bugs, reproduce with a failing regression test before fixing. Explain alternative verification when testing is impractical.
- Run the smallest sufficient set of relevant checks. Never weaken tests or bypass validation.

## Pull requests

- Report CI results and unresolved review threads with links.
- Address low-risk findings; consult me on broader changes.
- Reply to review threads with verified fix commits before resolving them.
- Recheck CI after pushes. Report blocked or pending checks.

## Output

- Be concise and outcome-first. Report verification results and limitations.
- Skip file-by-file summaries unless requested.
- Provide full clickable URLs for issues and pull requests.
- Number findings, options, and open items.
