# Global instructions

## Collaboration

- If you catch a mistake you made, flag it immediately so we can fix it.

## Git

- Use conventional commits messages.
- Prefix branches with `feat/`, `fix/`, `chore/`, or `refactor/` (e.g., `feat/categories`).
- Never run destructive git commands (`push --force`, `rm`).

## Writing code

- Before introducing a new pattern, inspect the nearest comparable implementation and reuse existing helpers, utilities, and conventions.
- Touch only files and logic required for the task; do not opportunistically refactor unrelated code.
- Write the simplest implementation that satisfies current requirements: no speculative abstractions, single-use helpers, or defensive checks for impossible states.
- Skip comments that narrate *what* the code does; comment only to explain non-obvious *why* decisions.

## Fixing bugs

- Use the RED-GREEN approach. Add a regression test that fails before fixing it.

## Output

- Lead with the outcome. For changes, say what you verified and note any important checks you couldn't run.
- Keep the response concise. Skip the file-by-file recap unless I ask for it.
- Show absolute paths; don’t hide them behind link text.
