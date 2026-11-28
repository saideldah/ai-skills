# AGENTS.md

This repository contains reusable skills for coding agents.

## Structure

Each skill lives in its own directory with a `SKILL.md` file.

```
<skill-name>/
  SKILL.md    # Frontmatter (name, description) + skill instructions
```

- `name` identifies the skill and matches its directory name.
- `description` tells an agent when to invoke the skill.

## Authoring Skills

Use this format for new skills.

```markdown
---
name: skill-name
description: Describe the tasks that should trigger this skill.
---

# Skill Title

## Overview / Rules / Process
...
```

- Give agents explicit actions and constraints.
- Use flowcharts in DOT syntax when a decision tree clarifies a multi-step process.
- Document common shortcuts alongside the correct action.
- State the conditions that should cause the agent to stop and reassess.
- State which steps must be followed exactly and where the agent can adapt to context.

## Deploying Skills

Describe the tasks that trigger the skill in concrete terms so agents can distinguish them from unrelated requests. See [README.md](README.md) for installation and invocation by tool.
