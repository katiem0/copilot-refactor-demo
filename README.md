# Refactor at Scale

Relay is an incident command application for practicing safe modernization of legacy code with GitHub Copilot, small diffs, and fast test loops.

The application is fully interactive. Its policy engine in `src/domain/incidents.ts` is deliberately monolithic but protected by characterization tests, providing a realistic refactoring target without starting from broken code.

## Run the application

```bash
npm install
npm run dev
```

Open http://localhost:5173. You can search and filter incidents, acknowledge or resolve them, and complete recommended runbook steps.

## Validate changes

```bash
npm test
npm run lint
npm run build
```

## Refactoring resources

- `docs/REFACTORING-EXAMPLES.md` contains practical examples of diff-driven prompts and test loops.
- `.github/agents/` defines the Modernization Lead orchestrator, its read-only Legacy Risk Analyst subagent, and the read-only Legacy Risk Mapper and Diff Reviewer agents.
- `.github/prompts/` contains reusable Copilot prompts for discovery, characterization, extraction, and diff review.
- `.github/skills/refactor-at-scale/` sequences those prompts into one gated loop with recovery paths.
- `.github/copilot-instructions.md` defines project guardrails for agent-driven changes.

The examples build on GitHub's official [refactoring tutorial](https://docs.github.com/en/copilot/tutorials/refactor-code) and [Copilot cookbook refactoring collection](https://docs.github.com/en/copilot/tutorials/copilot-cookbook/refactor-code), then extend those practices with repository-level agents, subagents, and validation loops.
