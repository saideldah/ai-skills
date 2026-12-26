# Decide where AI adds value

Start with the task, the cost of a wrong answer, and a measurable baseline. Split the workflow into steps. Use deterministic code for rules, authorization, calculations, and side effects wherever possible.

| Approach | Use when | Verify |
| --- | --- | --- |
| Fixed workflow | The sequence is known. A model may handle a bounded task such as extraction. | Validate outputs against a schema and business rules. Route ambiguous cases to review. |
| Agentic workflow | The next step depends on evidence gathered along the way. | Bound tool choices, steps, time, and spend. Test recovery from missing or conflicting evidence. |
| Autonomous agent | Delegating a goal improves a measured outcome and errors are containable. | Define authority, stop conditions, escalation, and how to interrupt or undo actions. |

## Bound the workflow

- Assign ownership of state, orchestration, and each handoff. Define tool inputs, outputs, permissions, timeouts, and side effects. Enforce least privilege outside the model. Require human approval for consequential actions and show the reviewer the evidence and proposed change.
- Treat retrieved content, tool results, and user input as untrusted. Test prompt injection and cross-tenant access. Keep secrets out of prompts and traces. Validate structured responses before use. Fail safely on invalid results. Bound retries to transient errors and prevent duplicate effects with idempotency keys.
- Compare models on the same representative cases. Version prompts, models, tools, and evaluation data together. Trace each answer to source evidence and the configuration used, with appropriate redaction and retention.
- Build a reviewed golden dataset with ordinary cases, edge cases, and adversarial inputs. Automate regression checks for task success, groundedness, unsafe actions, and abstention. Monitor tail latency, cost per successful task, retries, and human corrections. Set release and rollback thresholds.

## Justify each dependency

Compare building and buying against integration effort, privacy, operating cost, exit cost, and the team's ability to support the system. Test provider portability against actual tool and output contracts.

Require a measurable benefit before adding any of these components.

- Retrieval-augmented generation (RAG) when answers need current or private evidence. Compare against direct lookup.
- A vector database when semantic search improves retrieval quality enough to justify indexing and access-control overhead.
- An AI gateway when shared routing, policy, or cost controls justify another runtime dependency.
- Multiple agents when distinct authority or parallel work improves outcomes over a single orchestrator. Include coordination failures and extra latency in the comparison.
