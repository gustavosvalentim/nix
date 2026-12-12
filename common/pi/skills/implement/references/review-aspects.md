# Integrated review

Select every matching aspect, one fresh reviewer each. Send this shared brief plus the selected row:

> Review [aspect] read-only against [ready spec] in [absolute worktree] at [version]. Inspect the complete diff from [base SHA] and read [untracked files] directly. Changed paths: [list]. Do not edit or build. For each finding give file:line, consequence, supporting evidence and affected criterion where applicable. Otherwise explicitly state “no findings”. List any coverage gaps or unavailable files; distinguish inference from observation.

| Aspect | When | Brief |
| --- | --- | --- |
| Correctness | Always | Map behavior to every criterion. Check regressions and edge cases. Would tests fail for the original symptom or a broken implementation? |
| Security | Permissions, inputs, sensitive data or trust boundaries changed | Trace the changed path to the actual enforcement point. Check unauthorized access, validation and disclosure there, not only in the UI. |
| UX | User journey changed | Assess discoverability, feedback, recovery without lost work and accessibility throughout the flow. |
| UI | Components, styles or layout changed | Compare with the design system or nearest comparable screen. Check states and layout. Separate code inspection from rendered observations; never claim to have seen an unrendered state. |
| Architecture | Boundary, shared abstraction, schema or public contract changed | Check compatibility, callers, migration impact and whether a simpler design meets the spec. |
