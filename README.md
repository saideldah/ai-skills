# ai-skills

A collection of skills that guide Claude Code through structured workflows. Startup Idea Discovery also works in Codex.

## What are skills?

Skills are markdown files that define step-by-step processes for Claude Code to follow. When invoked, they replace ad-hoc behavior with a disciplined, opinionated workflow.

## Skills

| Skill | Trigger |
|-------|---------|
| [generate-prd](generate-prd/SKILL.md) | Writing a PRD, planning a feature, or documenting requirements before implementation |
| [idea-stress-test](idea-stress-test/SKILL.md) | Stress-testing a plan or design ("grill me") |
| [startup-idea-discovery](startup-idea-discovery/SKILL.md) | Finding, comparing, or validating business ideas and assessing readiness for the next stage |

## Install Startup Idea Discovery

### Codex quick install

Paste the following prompt into Codex. [Codex skill installer](https://learn.chatgpt.com/docs/build-skills#install-curated-skills-for-local-use)

```text
$skill-installer Install https://github.com/saideldah/ai-skills/tree/main/startup-idea-discovery
```

### Install from a local checkout

These commands work on macOS and Linux. Skip the clone if you already have the repository and open a terminal in the checkout instead. Keep the checkout in a permanent location because the skill links point to it.

```sh
git clone https://github.com/saideldah/ai-skills.git
cd ai-skills
```

For Codex, run the following from the repository root. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

```sh
mkdir -p "$HOME/.agents/skills"
ln -s "$(pwd -P)/startup-idea-discovery" "$HOME/.agents/skills/"
```

For Claude Code, run the following from the repository root. [Claude Code skill locations](https://code.claude.com/docs/en/skills#choose-where-skills-load)

```sh
mkdir -p "$HOME/.claude/skills"
ln -s "$(pwd -P)/startup-idea-discovery" "$HOME/.claude/skills/"
```

Each link points to the entire skill folder, including its references and templates. To update a linked install, run `git pull --ff-only` in the checkout while on `main`.

### Try the skill

In Codex, type `$startup-idea-discovery` in the prompt and select **Startup Idea Discovery**. In Claude Code, type `/startup-idea-discovery`. If the skill is missing, restart your client and check that `SKILL.md` is inside `startup-idea-discovery` in your client's skills directory.

Add a request such as `Help me identify the riskiest assumption in my business idea and design a low-cost test.`

## Usage in Claude Code

Claude Code can select installed skills automatically when a request matches their descriptions. To invoke a skill directly, type its slash command.

```text
/generate-prd
/idea-stress-test
```

## Adding a Skill

1. Create a new directory: `<skill-name>/`
2. Add a `SKILL.md` with frontmatter and instructions:

```markdown
---
name: skill-name
description: When Claude should trigger this skill
---

# Skill Title

...instructions...
```

See [CLAUDE.md](CLAUDE.md) for authoring guidelines.
