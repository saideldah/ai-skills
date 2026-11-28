# Discovery framework

Adapt the [Idea Stage of Anthropic’s Founder’s Playbook](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup/idea-stage). Its problem-first hypotheses, competing explanations, behavioral interviews, and minimum-scope tests apply equally to a local service or a technology startup. The commercial assessment and workspace conventions below extend that method.

## Choose the next action

```dot
digraph discovery {
    node [shape=box];
    "Can existing evidence settle the decision?" [shape=diamond];
    "Could the missing evidence be found independently?" [shape=diamond];
    "Can one founder answer close the gap?" [shape=diamond];
    "Can a bounded experiment resolve it?" [shape=diamond];
    "Recommend a decision and record why";
    "Time-box research and reassess";
    "Ask one question";
    "Design the cheapest credible test";
    "State the unresolved risk and its effect";

    "Can existing evidence settle the decision?" -> "Recommend a decision and record why" [label="yes"];
    "Can existing evidence settle the decision?" -> "Could the missing evidence be found independently?" [label="no"];
    "Could the missing evidence be found independently?" -> "Time-box research and reassess" [label="yes"];
    "Could the missing evidence be found independently?" -> "Can one founder answer close the gap?" [label="no"];
    "Can one founder answer close the gap?" -> "Ask one question" [label="yes"];
    "Can one founder answer close the gap?" -> "Can a bounded experiment resolve it?" [label="no"];
    "Can a bounded experiment resolve it?" -> "Design the cheapest credible test" [label="yes"];
    "Can a bounded experiment resolve it?" -> "State the unresolved risk and its effect" [label="no"];
}
```

Use existing evidence to route directly to ideation, hypothesis work, independent research, interview synthesis, comparing options, experiment design, or assessment. Scale depth with the resources at stake. For research, specify the decision, evidence that could reverse it, and a time or source budget. Stop when the evidence is sufficient for the decision, the budget is spent, or more desk research has little chance of resolving the gap.

## Project records

Respect an existing project location and naming scheme. Otherwise use the active writable workspace. For a distinct idea, choose a stable, descriptive folder under `discovery/`. Match an existing project from the request and its status before creating a folder. If several plausible projects remain, ask which one to resume before editing any of them. During early brainstorming, maintain any cross-idea shortlist separately and create idea folders when an idea merits tracking. Keep evidence and decisions attached to their idea, including after major pivots. Record the previous and new hypothesis, or link separate workspaces if the business has materially changed.

Begin with status, then create only files that contain useful work. These are default paths and their reusable templates where applicable.

| Project file | Content or template |
|---|---|
| `00-status.md` | [Discovery status](../assets/templates/discovery-status.md) |
| `01-idea.md` | [Idea canvas](../assets/templates/idea-canvas.md) |
| `02-problem.md` | Problem hypothesis, observed impact, current workaround and open assumptions |
| `03-customer-profile.md` | Initial segment, buyer, user, early adopters and ways to reach them |
| `04-market-research.md` | Dated findings, TAM/SAM/SOM, uncertainties and sources |
| `05-competitors.md` | [Competitor analysis](../assets/templates/competitor-analysis.md) |
| `06-customer-discovery.md` | Interview index, batch syntheses and hypothesis revisions |
| `07-solution-concept.md` | Value proposition, alternatives and three critical assumptions |
| `08-business-model.md` | [Business model](../assets/templates/business-model.md) |
| `09-financial-viability.md` | Financial assumptions, scenarios, cash and time to first revenue |
| `10-assumptions-and-risks.md` | [Assumption register](../assets/templates/assumption-register.md) |
| `11-validation-experiments.md` | [Validation experiment](../assets/templates/validation-experiment.md) |
| `12-decision-log.md` | [Decision log](../assets/templates/decision-log.md) |
| `13-idea-stage-assessment.md` | [Idea Stage assessment](../assets/templates/idea-stage-assessment.md) |
| `evidence/interviews/` | [Customer interview](../assets/templates/customer-interview.md), one dated note per participant when source detail permits |
| `evidence/research/` | Dated source notes or supporting calculations as needed |
| `evidence/experiments/` | Dated experiment observations or results as needed |

On resume, load `00-status.md` first. Follow only the links relevant to the current decision, including the latest decision and highest-risk assumption. Check for new evidence, outdated facts, and differences between the status and underlying records. Preserve known constraints and proceed directly to the next useful action.

Use stable local IDs for assumptions, decisions, and tracked evidence so a later agent can trace the chain. For each material finding record the claim, evidence type, source or local path, source date or `unknown`, date checked, relevant segment/geography, and limitations. Cite support and counterevidence. A verified fact is directly traceable to its source, scoped to what it shows. A hypothesis is testable, an assumption is a provisional input, and an unknown is an unresolved gap. Keep these claim labels distinct from the validation states in the assumption register. `Validated` means a defined test met its threshold for a specific segment and use case. Preserve earlier negative and positive evidence when revising a finding.

Append important decisions with their rationale, alternatives, evidence and residual risk. When a decision changes, append a new entry referencing the previous ID and update the current status. Keep the status concise with three prioritized actions where available. Treat project files as the working record. If a writable workspace is unavailable, return a portable Markdown update the founder can save, including the intended project path and the exact changes. State that persistence could not be verified.
