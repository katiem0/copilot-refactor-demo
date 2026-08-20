---
name: refactor-at-scale
description: "Run the safe legacy modernization loop end to end: map risk with a read-only agent, characterize a boundary, extract one concept with the Modernization Lead and its read-only subagent, then review the diff with a fresh non-editing reviewer. Use for 'refactor at scale', 'modernize this legacy code', 'refactor safely', 'extract a policy', 'characterize this behavior', 'is this refactor safe to review', or any request to change legacy code without changing its behavior."
---

# Refactor at Scale

Run one behavior-preserving modernization iteration as a sequence of bounded stages with human gates between them.

This skill enforces the stops. It does not decide what to change. Every stage boundary exists because a specific failure mode lives there, and collapsing a boundary reintroduces that failure mode.

## What this skill is not

It is not an autopilot. It does not chain from analysis to a merged change while the human watches. If you find yourself running all four stages without a human answering a gate, the skill has failed at its only job.

More agents is not the goal. Bounded roles, minimum tools, and a reviewable diff are the goal.

## The loop

**Understand → Characterize → Change (repair in place while red) → Review → stop.**

Four prompts, five stages. The red-path repair is not a stage this skill dispatches; it is internal to stage 3.

| Stage | Surface | Tools | Ends with |
| --- | --- | --- | --- |
| 1. Map risk | `/01-map-legacy-risk` → **Legacy Risk Mapper** | read, search | Gate: human picks the boundary |
| 2. Characterize | `/02-characterize-boundary` → agent mode | edit tests only | Green focused test |
| 3. Extract | `/03-extract-small-diff` → **Modernization Lead** → **Legacy Risk Analyst** | read, search, edit, execute, agent | Green `npm test`, then stop |
| 4. Review | `/04-review-diff` → **Diff Reviewer**, fresh context | read, search, execute | Findings and validation evidence |
| 5. Decide | Human | — | Approve, revise, or discard |

## Stage 1 — Map risk

Run `/01-map-legacy-risk`. It selects **Legacy Risk Mapper**, which has no edit and no execute tool.

Confirm no files changed before continuing. If anything in the working tree moved during this stage, something other than the mapper made the change.

**Gate.** Present the mapper's ranked coverage gaps to the human as a numbered list and ask which boundary to pin. Do not pick for them.

This is the one judgment the skill must never automate. Which boundaries get pinned determines what the rest of the loop can protect, and that choice belongs to whoever owns the behavior. Carrying the list forward removes the retyping; choosing from it does not.

## Stage 2 — Characterize the boundary

Run `/02-characterize-boundary` with the human's selected boundary as the `boundary` input, phrased as neighboring values on both sides of the threshold.

Enforce:

- only the test file changes;
- the assertions discriminate one side of the boundary from the other;
- no snapshot of the full decision object;
- the focused test passes before continuing.

A characterization test passes the moment it is written. That is the correct starting state, not a mistake.

**Gate.** Ask the human which concept to extract. Offer the mapper's candidate first moves as options.

## Stage 3 — Extract one concept

Run `/03-extract-small-diff` with the selected concept. It selects **Modernization Lead**, which delegates to the read-only **Legacy Risk Analyst** before editing.

Confirm before the production edit that the analyst returned all five headings: `Contract`, `Risk-ranked invariants`, `Coverage gap`, `Smallest safe move`, and `Check that can falsify it`. If the lead skipped delegation, stop and require it.

While red: repair only this extraction in the same context and rerun the same focused check. Do not start a new agent to fix a failure, do not widen scope, and never adjust an expected value to turn a test green.

When green: the lead stops. Do not let it begin a second extraction.

**Gate.** Confirm the human wants the review to run.

## Stage 4 — Review the diff

Run `/04-review-diff` in a **new conversation**. It selects **Diff Reviewer**, which has no edit tool and reads `git diff` itself.

The fresh context is the control, not a formality. A reviewer holding the context that produced the diff will rationalize it, and a reviewer handed the author's summary is reviewing intent instead of effect.

Do not nest the reviewer under the Modernization Lead. A parent that selects what the reviewer sees is not being reviewed.

Findings come before the summary, ordered by severity, each grounded in a file. If there are no blockers, the reviewer runs `npm test`, `npm run lint`, and `npm run build` and reports the results as evidence.

## Stage 5 — Human decision

Read the diff yourself before reading any explanation of it. Then check the specific invariant that was stated in stage 3, not general reasonableness.

Confirm the changed files are limited to the characterization test and the one production file, and that the production diff is within budget.

If a diff surprises you, discard it and make the request more specific. Do not repair an unintended change in place; that is how one concept quietly becomes a rewrite.

Green tests are an input, not a release decision. For high-risk paths, name what else is required: integration tests, production traces, shadow execution, or staged rollout.

## Recovery

| Symptom | Response |
| --- | --- |
| A broad rewrite is proposed | Reduce to one extraction under the budget and name the test that would falsify it. Do not edit. |
| The lead skips the subagent | Stop before the production edit and require the analyst's structured findings first. |
| The analyst recommends edits | Treat its response as evidence only. The parent owns decisions, edits, commands, and gates. |
| Unrelated UI or CSS files changed | Reject those hunks, continue only in the domain file, rerun the focused test. |
| A test is red | Repair only the current slice and rerun the same check. Stop if it stays red. |
| The reviewer proposes fixes | It has no edit tool. Route findings back to stage 3 as a new bounded request. |

## Limits to state out loud

Characterization pins the behavior you captured. Everything you did not pin can change while the suite stays green.

Behavior preservation is a claim, not a proof. This loop makes a change reviewable and reversible. It does not show that the old and new code are equivalent for every input.

A fluent explanation is a hypothesis worth checking, not evidence. When an agent names a boundary value, read that line before writing a test that encodes it.
