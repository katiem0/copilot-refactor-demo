# Refactoring Examples

These examples demonstrate how to modernize legacy code with small, reviewable diffs and executable feedback. The target is `evaluateIncident` in `src/domain/incidents.ts`, but the patterns apply to other codebases.

The workflow builds on GitHub's official [Refactoring code with GitHub Copilot](https://docs.github.com/en/copilot/tutorials/refactor-code) tutorial: understand code before modifying it, ask Copilot for focused structural improvements, assess the proposed change, and verify that revised code runs correctly. The [Copilot cookbook refactoring collection](https://docs.github.com/en/copilot/tutorials/copilot-cookbook/refactor-code) provides additional scenarios including readability, lint repair, optimization, design patterns, business-logic separation, and cross-cutting concerns.

This repository extends that foundation for intermediate use with custom agents, a read-only subagent, explicit diff budgets, characterization tests, and human approval gates.

## The core loop

1. Map the current behavior before editing.
2. Delegate focused risk analysis to a read-only specialist when the change crosses multiple policies.
3. Add a characterization test for a risky boundary.
4. Request one behavior-preserving change with an explicit scope.
5. Run the cheapest relevant test immediately.
6. Inspect the diff and stop for human review before widening the change.

## Agents and subagents

This repository includes four custom agents under `.github/agents/`:

- **Legacy Risk Mapper** is a user-invocable read-only agent. It maps contracts, decision paths, and coverage gaps and cannot edit files or run commands.
- **Modernization Lead** is a user-invocable orchestration agent. It can read, search, edit, run checks, and delegate analysis.
- **Legacy Risk Analyst** is a hidden read-only subagent. It maps contracts, invariants, and test gaps for the lead but cannot edit files or run commands.
- **Diff Reviewer** is a user-invocable non-editing agent. It reads the git diff directly and runs validation commands, but has no edit tool and cannot resolve its own findings.

Read-only agents replace Ask mode for the analysis and review stages, which keeps explicit file context attached to the request while still preventing edits.

This separation keeps the analysis context focused and limits each specialist's capabilities to its role. The parent agent remains responsible for the edit-test-review loop and stops at a human approval gate before another concept moves.

Select **Modernization Lead** from the agent picker for an open-ended modernization request, or run `/03-extract-small-diff`, which selects it automatically.

## Running the whole loop

`.github/skills/refactor-at-scale/` packages the five stages, the human gates between them, and the recovery paths as one skill. Use it when you want the sequence enforced rather than remembered.

The skill never chooses which boundary to pin or which concept to extract. Those gates stay with the person who owns the behavior.

## Example 1: Map behavior without editing

Use the read-only **Legacy Risk Mapper** when you need understanding rather than generated changes.

This is the repository-scale equivalent of the official tutorial's recommendation to use Copilot to explain selected code before changing it. Here, both the implementation and tests are included so the explanation covers executable behavior as well as syntax.

```text
Analyze src/domain/incidents.ts and src/domain/incidents.test.ts.

Do not edit files. Identify:
- the observable contract of evaluateIncident;
- decision paths that can change output ordering or thresholds;
- missing characterization coverage, ranked by risk;
- one extraction that would fit in a diff under 80 changed lines.

Ground each claim in the current code. Do not propose a rewrite.
```

Useful output should identify concrete invariants such as escalation ordering, score clamping, exact threshold comparisons, and resolved-incident behavior.

## Example 2: Characterize a boundary

Characterization tests record current behavior before restructuring it. They do not imply that the behavior is ideal.

```text
Add characterization coverage for an incident exactly at its SLA threshold and one minute beyond it.

Constraints:
- Edit only src/domain/incidents.test.ts.
- Capture current behavior, including surprising behavior.
- Use the smallest fixture variation and assertion set that distinguishes the boundary.
- Run the single test file after editing.
- Stop when the focused test passes.
```

Prefer assertions that discriminate the boundary over broad snapshots. For example, test whether `minutesOpen === slaMinutes` creates a breach flag, then compare it with `minutesOpen === slaMinutes + 1`.

## Example 3: Extract one policy

Once the relevant behavior is covered, constrain Copilot to one concept and one production file.

The official tutorial demonstrates splitting a complex unit into focused functions while retaining a wrapper used by existing callers. This example applies the same compatibility principle by preserving the exported `evaluateIncident` entry point while extracting one internal policy.

```text
Extract the severity policy from evaluateIncident.

First delegate contract and risk analysis to the read-only Legacy Risk Analyst.
Use its findings to identify the smallest missing check and constrain the diff.

Preserve all public exports, output values, strings, thresholds, array ordering,
deduplication behavior, and score clamping.

Constraints:
- Change only src/domain/incidents.ts.
- Keep the production diff below 100 changed lines.
- Make one extraction, then run npm test immediately.
- If a test fails, repair only this extraction and rerun the same test.
- Stop for human review when tests pass and summarize the subagent evidence,
  diff, and residual risk.
```

Review the result for accidental redesign. A cleaner implementation is not behavior-preserving if it changes insertion order, exact customer messages, or equality at a threshold.

## Example 4: Repair a failed test locally

When validation fails, keep the repair focused on the current change.

```text
Explain the behavioral difference shown by this failing assertion.
Compare the pre-refactor and current control flow, then repair only the severity
extraction. Do not update the expected value or edit unrelated code. Rerun the
same focused test after the repair.
```

Avoid responding to a local failure with another broad refactor. The failed check should decide whether the current hypothesis is correct before more code moves.

## Example 5: Review the diff

Use Copilot as an additional reviewer, not as the source of approval. Run `/04-review-diff` in a new conversation so the reviewer does not carry the context that produced the change, or use the raw prompt below.

This implements the tutorial's guidance to assess Copilot's suggestion and check that revised code runs without errors and produces the correct result. The layered checks below add repository-specific evidence beyond the focused characterization test.

```text
Review the current git diff as a skeptical maintainer. Do not edit files.

Prioritize findings for:
- changed thresholds, ordering, deduplication, or resolved behavior;
- widened scope or unnecessary abstraction;
- missing boundary tests;
- public API drift.

Report findings by severity with file references. If there are no blocking
findings, recommend the narrowest remaining validation commands.
```

Then inspect the diff yourself and run the repository checks:

```bash
npm test
npm run lint
npm run build
```

## Reusable prompt structure

A diff-driven refactoring prompt should specify:

- **Context:** implementation, callers, tests, and relevant repository instructions.
- **Invariant:** behavior, APIs, ordering, messages, and thresholds that must remain stable.
- **Scope:** files or symbols that may change.
- **Budget:** one concept, a changed-line limit, or both.
- **Check:** the first command that can falsify the proposed change.
- **Stop condition:** when Copilot must pause and summarize rather than continue editing.

For intermediate agentic workflows, also specify:

- **Delegation:** which bounded research task belongs to a subagent.
- **Tool boundary:** capabilities each agent needs and capabilities it must not have.
- **Return contract:** the evidence the subagent must return to the parent.
- **Approval gate:** where the parent stops before beginning another iteration.

## Scaling the pattern

For larger migrations, repeat the same loop across independently reviewable concepts. Increase validation in proportion to risk: add integration tests at module boundaries, compare production traces where deterministic tests are insufficient, and use staged rollout or shadow execution when behavior is business-critical.

Use the [Copilot cookbook refactoring collection](https://docs.github.com/en/copilot/tutorials/copilot-cookbook/refactor-code) to select follow-on scenarios. For this application, the most relevant extensions are improving readability, fixing lint errors, decoupling business logic from UI components, and handling cross-cutting concerns. Apply the same context, invariant, scope, check, and stop-condition structure rather than treating those scenarios as broad rewrite requests.

## Official references

- [Refactoring code with GitHub Copilot](https://docs.github.com/en/copilot/tutorials/refactor-code)
- [Copilot cookbook: Refactor code](https://docs.github.com/en/copilot/tutorials/copilot-cookbook/refactor-code)