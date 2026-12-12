---
name: implement
description: Turn an explicit task into a ready spec, delegated implementation, independent review, and a portable HTML evidence report.
argument-hint: "[ticket ID or task]"
disable-model-invocation: true
---

# Implement

The parent session owns the spec, decisions, integration, and final verdict. Use the native `subagent` tool, not an external orchestrator. Commit, push, or open a PR only when explicitly asked for that action. Resolve bundled paths relative to this skill; use absolute paths in tool calls and briefs.

## 1. Establish readiness

Read the request appended after the skill, not the skill text itself.

- **Only a ticket ID** (e.g. `GSV-123`): retrieve it from the project's configured tracker. If inaccessible, ask for the ticket text including acceptance criteria. Never infer a task from an ID.
- **Other nonempty input:** use the whole instruction, resolving references from the conversation without expanding scope.
- **No argument:** use the task and constraints agreed in this conversation. If no clear task or multiple candidates, ask which to implement.

Inspect available ticket details, project instructions, docs, nearby implementations and tests before asking about requirements. Read `templates/spec.md` and keep a filled working copy in the parent session. Use one criterion per independently observable outcome. Specify what evidence must establish, not a sequence of actions.

**BLOCKED:** If a missing detail, conflict or plausible alternative changes scope, behavior or acceptance, record it and ask a focused question with a recommendation. Stop. No tests, product edits or implementation dispatches. For example, clarify automatic versus manual retry if both fit. Record answers in decisions and revise criteria before rechecking readiness.

**READY:** Every in-scope requirement has a testable criterion and evidence requirement, and no requirement questions remain. Decide routine implementation details yourself. If ambiguity emerges later, pause writers, reopen this gate and update the spec before resuming.

## 2. Implement and integrate

Follow project worktree rules. Record the absolute task-worktree path, initial status and fixed common diff base (normally the merge-base with the target branch). Preserve unrelated changes. For **every** dispatch set `cwd` to that absolute path, including on each entry in `tasks`. Isolated conversations share files.

Default to one `worker`. Use parallel writers only for independent, disjoint scopes. Send each a self-contained brief:

> Ready spec: [full text]. Implement [criterion IDs] in [absolute worktree]. Own only [files/modules]. Respect [constraints and existing patterns]. Run [expected checks]. For a bug, first reproduce the symptom with a failing regression test; capture its relevant failure before fixing and rerunning it. Stop and return any requirement ambiguity. Do not publish. Return changed paths, check commands and results, and remaining issues.

Wait for writers, reconcile changes and run the integrated checks. Record the version under test: HEAD plus an identifier for the actual working contents (e.g. digest of the binary diff against HEAD and the paths and contents of untracked task files). Exclude generated reports. Update it after changes.

## 3. Review the integrated version

Read `references/review-aspects.md`. Freeze product edits. Select aspects from the actual change and dispatch one fresh `reviewer` per selected aspect in a parallel `tasks` batch. Give all reviewers the same spec, absolute worktree, fixed base SHA, version and complete change list. Include staged, unstaged and committed changes (`git diff <base> --`) and explicitly list new untracked files for direct reading. Include the aspect brief and return contract.

Track rounds and results by aspect in the parent session. One batch is one round, **maximum five total**, including retries and evidence-triggered reviews. Missing, failed or incomplete reviews are outstanding, never passes. Deduplicate findings, distinguish required fixes from suggestions, and record dispositions. Delegate required fixes, reintegrate, then repeat correctness and every affected, newly relevant or missing review. Never reset the count. At the cap stop the loop; disclose outstanding findings, missing reviews and any unreviewed fixes. Do not call such work complete.

## 4. Verify independently and report

Use the project's artifact location, otherwise a fresh task-specific temporary directory. Create `evidence/index.html` and `evidence/assets/` there, separate from product files. Read `references/evidence.md` and `templates/evidence.html`. Dispatch a fresh `worker` that neither implemented nor reviewed this task, using only the evidence brief and its specified inputs. Keep product files frozen.

Open the generated report locally. Check every link, image and recording, match every criterion to the ready spec and verify each pass against actual evidence for the final version. Check the version again. If evidence is insufficient, request fresh independent verification or mark it `not verified`. Even if verification fails or the agent is unavailable, produce the report from the template with honest gaps and limitations. Include review blockers and missing checks in the overall result.

If verification requires a product fix, return to integration, rerun correctness and affected reviews within the same budget, then obtain fresh independent evidence for the new version. If rounds are exhausted, report the blocker instead of starting another cycle.

Lead with the outcome and give the absolute path to `index.html`, checks run, review status and remaining limitations. Declare done only if all criteria and required checks pass, required reviews cover the final changes, no blocking findings remain and the report checks out.
