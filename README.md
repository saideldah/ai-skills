# ai-skills

A collection of reusable workflows for coding agents. Startup Idea Discovery supports Codex, Gemini CLI, Google Antigravity, and Claude Code.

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

These commands work on macOS and Linux. Skip the clone if you already have the repository and open a terminal in the checkout instead. Run the setup block for each client you use from the repository root. Keep the checkout in place if you use a linked install.

```sh
git clone https://github.com/saideldah/ai-skills.git
cd ai-skills
```

#### Codex and Gemini CLI

One link makes the skill available to both clients. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills), [Gemini CLI skill locations](https://geminicli.com/docs/cli/skills/#discovery-tiers)

```sh
mkdir -p "$HOME/.agents/skills"
ln -s "$(pwd -P)/startup-idea-discovery" "$HOME/.agents/skills/"
```

#### Google Antigravity

Copy the skill into the global skills directory used by the Antigravity App, IDE, and CLI. [Antigravity skill locations](https://antigravity.google/docs/skills#skills-by-surface)

```sh
mkdir -p "$HOME/.gemini/config/skills"
cp -R startup-idea-discovery "$HOME/.gemini/config/skills/"
```

#### Claude Code

Link the skill into Claude Code's personal skills directory. [Claude Code skill locations](https://code.claude.com/docs/en/skills#choose-where-skills-load)

```sh
mkdir -p "$HOME/.claude/skills"
ln -s "$(pwd -P)/startup-idea-discovery" "$HOME/.claude/skills/"
```

Each setup includes the skill's references and templates. To update from the checkout, run `git pull --ff-only` while on `main`. Linked installs pick up the updated files. For Antigravity, rerun the copy command after pulling.

### Try the skill

- **Codex**. Type `$startup-idea-discovery` and select **Startup Idea Discovery**. Restart Codex if it does not appear.
- **Gemini CLI**. Run `/skills list` to confirm the skill is available, or `/skills reload` if you just added it. Ask Gemini to use `startup-idea-discovery` and approve activation when prompted. [Gemini CLI skill management](https://geminicli.com/docs/cli/using-agent-skills/)
- **Google Antigravity**. Type `/startup-idea-discovery` in the App or CLI. In the IDE, check the agent panel's Customizations menu and ask the agent to use `startup-idea-discovery`. [Antigravity skill usage](https://antigravity.google/docs/skills#skills-by-surface)
- **Claude Code**. Type `/startup-idea-discovery`.

Add a request such as `Help me identify the riskiest assumption in my business idea and design a low-cost test.`

If the skill is missing, check that `startup-idea-discovery/SKILL.md` is directly inside the documented skills directory.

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
