## Collaboration

- Propose harness improvements after recurring or likely recurring mistakes. Prefer deterministic checks for enforcement, skills for workflows, and AGENTS.md for universal rules. Never modify the harness without approval.
- Clarify ambiguity affecting behavior, architecture, compatibility, security, or scope. Otherwise, state assumptions and proceed.

## Engineering

- Follow YAGNI and KISS. Prioritize readability and maintainability over brevity and premature optimization.
- Keep changes focused; avoid unrelated refactoring.
- Fix root causes, not symptoms. Report uncertainty if the cause cannot be estabilished.
- For bugs, reproduce with a failing regression test before fixing. Explain alternative verification when testing is impactical.
- Run the smallest sufficient set of relevant checks. Never weaken tests or bypass validation.
- Only add code comments when its related to business logic, or the code is not easy to follow.

## Pull requests

- Report CI results and unresolved review threads with links.
- Address low-risk findings; consult me on broader changes.
- Reply to review threads with verified fix commits before resolving them.
- Recheck CI after pushes. Report blocked or pending checks.