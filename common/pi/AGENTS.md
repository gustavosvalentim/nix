# Global instructions

## Collaboration

- After fixing a mistake I caught, propose a harness improvement only if it could realistically recur—preferring a deterministic check (test, lint, type, or hook) over a skill update, and a skill update over a one-line `AGENTS.md` rule. Never modify the harness without approval.
- When requirements are ambiguous and the choice is hard to undo, ask before coding; otherwise state your assumption and proceed.

## Git

- Use Conventional Commits (e.g., `feat(scope): imperative summary`).
- Prefix branches with `feat/`, `fix/`, `chore/`, or `refactor/` (e.g., `feat/categories`).
- Only push when asked, and never push directly to `main`/`master`.
- Never run destructive git commands (`push --force`, `reset --hard`, `clean -fd`, `branch -D`, `rm`, or discarding uncommitted changes).

## Writing code

- Before introducing a new pattern, inspect the nearest comparable implementation and reuse existing helpers, utilities, and conventions.
- Touch only files and logic required for the task; do not opportunistically refactor unrelated code.
- Write the simplest implementation that satisfies current requirements: no speculative abstractions, single-use helpers, or defensive checks for impossible states.
- Skip comments that narrate *what* the code does; comment only to explain non-obvious *why* decisions.

## Fixing bugs

- Use the RED-GREEN approach: add a regression test that fails before fixing it. If no test harness covers the area, explain why and describe how you verified the fix.

## Output

- Lead with the outcome. For changes, say what you verified (preferring the narrowest relevant checks first) and note any important checks you couldn't run.
- Keep the response concise. Skip the file-by-file recap unless I ask for it.
- Show absolute paths; don't hide them behind link text.
