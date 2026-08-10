---
name: "04 Review Diff"
description: "Review the current refactoring diff for behavioral drift and validate it"
agent: "agent"
---
Review the current git diff as a skeptical maintainer.

Prioritize findings for:
- changed thresholds, ordering, deduplication, or resolved-incident behavior;
- widened scope or unnecessary abstraction;
- missing boundary tests;
- public API drift.

Do not edit initially. Report findings by severity with file references. If there are no blocking findings, run `npm test`, `npm run lint`, and `npm run build`, then report the validation results and residual risk.