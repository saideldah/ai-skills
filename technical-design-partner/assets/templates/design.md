# <System> technical design

## Executive summary

<Business outcome, success measure, recommended scope, and main trade-off>

## Requirements and constraints

<Functional flows, measurable quality targets, team, budget, timeline, and exclusions. Distinguish MVP, pilot, production, and later needs.>

## Architecture

<Accepted decisions by ID. Label proposed details. Show system context, components, domain boundaries, service owners, and technology choices. Replace the example with the actual topology.>

```mermaid
flowchart LR
    Client --> Service
    Service --> Store[(Owned data)]
```

## Data and contracts

<Domain model, entity relationships, storage, ownership, consistency, and migration. Define API and event inputs, outputs, errors, authorization, and compatibility.>

## Processing workflows

<Sequence and workflow diagrams for critical paths, including failure and recovery.>

## Security and access control

<Trust boundaries, permissions, data protection, and controls>

## AI architecture

<Workflow boundaries, model and tool contracts, validation, human review, and evaluation>

## Infrastructure and operations

<Deployment, rollback, reliability targets, observability, recovery, cost estimates with inputs, and scaling triggers>

## Testing and developer experience

<Acceptance checks, automated tests, evaluations, repository structure, local workflow, and CI/CD gates>

## Architecture decision records

<Embed the relevant records with their current status and rationale.>

## Risks, assumptions, and open questions

<Impact, mitigation, owner, and evidence needed. Identify any blocked work.>
