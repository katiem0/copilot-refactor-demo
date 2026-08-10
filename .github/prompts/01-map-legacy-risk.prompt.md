---
name: "01 Map Legacy Risk"
description: "Map a legacy function before refactoring it and identify the smallest safe first move"
agent: "ask"
---
Analyze [the incident policy engine](../../src/domain/incidents.ts) and its [characterization tests](../../src/domain/incidents.test.ts).

Do not edit files. Explain:
1. The observable contract and major decision paths.
2. The highest-risk behavior-preservation traps.
3. Gaps in characterization coverage, ranked by risk.
4. One extraction that would produce a reviewable first diff under 80 changed lines.

Ground every claim in the current code. Do not propose a broad rewrite.