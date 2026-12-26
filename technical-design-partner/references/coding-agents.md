# Design for coding agents

Start with the repository's existing conventions and a representative change. Can an agent locate the owner, understand the contract, run a focused check, and demonstrate the result without loading the entire system?

- Organize code around cohesive application or domain boundaries. Keep related tests and examples close. Expose explicit interfaces and validate inputs at runtime across trust boundaries.
- Put shared commands, conventions, and safety constraints in the root `AGENTS.md`. Use nested files for local differences. Link to canonical contracts and architecture decision records instead of copying them. Check which instructions the target client reads.
- Split work into small vertical changes with unique IDs, prerequisites, scope limits, and observable acceptance criteria. Give each task a reproducible example and a focused test command. Keep unrelated refactors out of the change.
- Match CI/CD checks to the risk. Exercise the changed behavior, failure paths, and integration boundaries. Include migration compatibility and rollback checks where relevant. Require review of the diff and evidence from actual runs. Compilation alone cannot establish correctness.
- In the handoff, specify how to demonstrate the slice, which checks block completion, and what to report if blocked. Keep deployment and external side effects within the user's authorization.
