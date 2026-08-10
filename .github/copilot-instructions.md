# Relay modernization guardrails

- Treat `src/domain/incidents.ts` as behaviorally frozen legacy code unless the task explicitly changes policy.
- Preserve the exported `Incident`, `IncidentDecision`, `initialIncidents`, and `evaluateIncident` API contracts.
- Run `npm test` after each domain edit. Stop and explain before making another edit if a characterization test fails.
- Keep refactoring diffs small: one behavior-preserving concept per iteration and no unrelated UI changes.
- Prefer pure functions, named policy constants, and existing TypeScript patterns. Do not add a runtime dependency for the policy engine.
- For a production policy extraction, delegate contract and invariant analysis to the read-only **Legacy Risk Analyst** before editing. The parent agent owns decisions, edits, commands, and diff inspection.
- While validation is red, repair only the current concept and rerun the same focused check. When green, stop for human review before starting another concept.
- Before finishing, run `npm test`, `npm run lint`, and `npm run build`, then summarize changed files and any residual risk.