---
name: "03 Extract Small Diff"
description: "Perform one behavior-preserving extraction with a strict diff and test budget"
agent: "Modernization Lead"
argument-hint: "Concept to extract, for example severity policy"
---
Refactor this concept from [the incident policy engine](../../src/domain/incidents.ts): ${input:concept}.

Use the existing [characterization suite](../../src/domain/incidents.test.ts) as the behavioral contract.

Before editing, delegate behavior and risk analysis to the read-only **Legacy Risk Analyst** subagent. Use its findings to identify the smallest missing check and constrain the extraction.

Guardrails:
- Preserve public types, exports, output ordering, strings, thresholds, and score clamping.
- Change only `src/domain/incidents.ts` unless a failing test proves another file is required.
- Keep the production diff below 100 changed lines.
- Make one extraction, then run `npm test` immediately.
- If tests fail, repair only this extraction and rerun them.
- Stop for human review when tests pass. Show the subagent findings used, diff summary, and any behavior still difficult to reason about.