---
name: "04 Review Diff"
description: "Review the current refactoring diff for behavioral drift and validate it"
agent: "Diff Reviewer"
---
Review the current git diff as a skeptical maintainer.

Read the diff yourself with `git diff`. Do not review a summary of the change in place of the change.

Prioritize findings for:
- changed thresholds, ordering, deduplication, or resolved-incident behavior;
- widened scope or unnecessary abstraction;
- missing boundary tests;
- public API drift.

Report findings by severity with file references. If there are no blocking findings, run `npm test`, `npm run lint`, and `npm run build`, then report the validation results and residual risk.

You have no edit tool. Report what you find and leave the decision to the human.