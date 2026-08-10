---
name: "02 Characterize Boundary"
description: "Add one high-value characterization test at a risky legacy boundary"
agent: "agent"
argument-hint: "Boundary to characterize, for example SLA threshold equality"
---
Add characterization coverage for this boundary: ${input:boundary}.

Constraints:
- Edit only [the incident tests](../../src/domain/incidents.test.ts).
- Capture current behavior, even if it seems surprising.
- Add the smallest fixture variation and focused assertion set needed.
- Run the single test file after editing.
- Stop after the test passes and summarize the behavior that is now locked down.