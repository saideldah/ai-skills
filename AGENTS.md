# AGENTS.md

This repository contains reusable skills for coding agents. Edit each skill in its top-level directory. Use the [README](README.md#install-startup-idea-discovery) when testing installation or updating client-specific instructions.

## Package a skill

Use `SKILL.md` as the entry point. Add supporting files when the workflow needs them. [Startup Idea Discovery](startup-idea-discovery/SKILL.md) shows how to link resources from the entry point.

```text
<skill-name>/
  SKILL.md            # Required instructions and frontmatter
  references/         # Guidance the agent reads for a specific task
  assets/templates/   # Reusable output templates
  agents/openai.yaml  # Optional Codex metadata
```

- Match the frontmatter `name` to the directory name using lowercase words joined by hyphens. Treat an existing name as a public invocation identifier.
- Write `description` around concrete user requests. If another skill handles a similar request, make the trigger boundary clear.
- Link resources with paths relative to the file that references them. State when the agent should open each reference or use each template.
- Update the [README skill list](README.md#skills) when adding or renaming a skill. Check installation and invocation examples for references to the old name when renaming.

## Write the workflow

- Lead with the task the skill handles and the result it produces. Keep the actions every run needs in `SKILL.md`. Move longer guidance for specific cases into `references/`.
- Specify the inputs, actions, and completion criteria. Identify steps that require exact execution, decisions the agent can adapt to context, and conditions that call for stopping or reassessing.
- Use examples, tables, or DOT flowcharts when they clarify a decision. Pair common shortcuts with the action the agent should take.
- Describe the capabilities the workflow needs and say how to proceed if a capability is unavailable. Keep installation paths and invocation syntax in the README.

## Verify changes

- Check the edited frontmatter, resolve the relative links in changed files, and run `git diff --check`.
- For trigger changes, try a request the skill should handle and a similar request outside its scope. For workflow changes, check that a representative request produces the intended result.
- For package or installation changes, follow the affected setup steps in a temporary directory and confirm that the installed folder contains `SKILL.md` and its supporting files. Report which client behavior you verified.
