# ai-skills

A collection of reusable workflows for coding agents.

## What are skills?

Each skill packages instructions in `SKILL.md` and can include references and templates the agent uses as needed.

## Skills

| Skill | Trigger |
|-------|---------|
| [generate-prd](generate-prd/SKILL.md) | Writing a PRD, planning a feature, or documenting requirements before implementation |
| [idea-stress-test](idea-stress-test/SKILL.md) | Stress-testing a plan or design ("grill me") |
| [side-hustle-validation](side-hustle-validation/SKILL.md) | Evaluating a side hustle alongside full-time work, including country-specific market, legal, tax, and operating feasibility |
| [startup-idea-discovery](startup-idea-discovery/SKILL.md) | Finding, comparing, or validating business ideas and assessing readiness for the next stage |

## Install Startup Idea Discovery

### Codex quick install

Paste the following prompt into Codex. [Codex skill installer](https://learn.chatgpt.com/docs/build-skills#install-curated-skills-for-local-use)

```text
$skill-installer Install https://github.com/saideldah/ai-skills/tree/main/startup-idea-discovery
```

### Install from a local checkout

These commands work on macOS and Linux. If you already have the repository, open a terminal at its root and skip the clone.

```sh
git clone https://github.com/saideldah/ai-skills.git
cd ai-skills
```

Use the personal skills directory for your tool. If several tools use the same directory, install the skill there once.

| Tool | `skills_dir` value | How to use the skill |
|------|--------------------|----------------------|
| Codex | `"$HOME/.agents/skills"` | Type `$startup-idea-discovery` and select **Startup Idea Discovery**. [Codex skills](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills) |
| Gemini CLI | `"$HOME/.agents/skills"` | Run `/skills reload` if the session is already open, then check `/skills list`. Ask Gemini to use `startup-idea-discovery` and approve activation when prompted. [Gemini CLI skills](https://geminicli.com/docs/cli/using-agent-skills/) |
| Google Antigravity | `"$HOME/.gemini/config/skills"` | Use `/startup-idea-discovery` in the App or CLI. In the IDE, check **Customizations** in the agent panel and ask the agent to use the skill. [Antigravity skills](https://antigravity.google/docs/skills#skills-by-surface) |
| Claude Code | `"$HOME/.claude/skills"` | Use `/startup-idea-discovery`. [Claude Code skills](https://code.claude.com/docs/en/skills) |
| Cline | `"$HOME/.cline/skills"` | Use `/startup-idea-discovery` in the Cline panel. [Cline skills](https://docs.cline.bot/customization/skills) |
| Cursor | `"$HOME/.agents/skills"` | Type `/` in local Agent chat and select `startup-idea-discovery`. [Cursor skills](https://cursor.com/docs/skills) |
| Devin Desktop (formerly Windsurf) | `"$HOME/.agents/skills"` | In a Devin Local session, use `/startup-idea-discovery`. [Devin Local skills](https://docs.devin.ai/desktop/devin-local/customizations#skills), [Devin Desktop](https://windsurf.com/editor) |
| GitHub Copilot (VS Code or CLI) | `"$HOME/.copilot/skills"` | In VS Code, select `/startup-idea-discovery` in Copilot chat. In Copilot CLI, check `/skills get startup-idea-discovery`, then ask Copilot to use it. [VS Code skills](https://code.visualstudio.com/docs/agent-customization/agent-skills), [Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) |
| Kiro (IDE or CLI) | `"$HOME/.kiro/skills"` | Use `/startup-idea-discovery` in chat. [Kiro skills](https://kiro.dev/docs/skills/) |
| OpenCode | `"$HOME/.agents/skills"` | Ask OpenCode to use the `startup-idea-discovery` skill. [OpenCode skills](https://opencode.ai/docs/skills/) |

From the repository root, set `skills_dir` to the value for your tool and copy the full folder, including its references and templates.

```sh
skills_dir="$HOME/.agents/skills"
mkdir -p "$skills_dir"
cp -R startup-idea-discovery "$skills_dir/"
```

### Try the skill

Use the instruction for your tool in the table. Then give the agent a small discovery task such as `Help me identify the riskiest assumption in my business idea and design a low-cost test.`

If the skill is missing, confirm that `<skills_dir>/startup-idea-discovery/SKILL.md` exists and start a new session or reload the tool's skills.

### Update the skill

Run `git pull --ff-only` in the checkout while on `main`, then rerun the copy command for each directory where you installed a copy. If you already linked the skill to a checkout, pull in that checkout to update it.

## Install Side Hustle Validation

From the repository root, copy the full folder. For other clients, use their `skills_dir` from the [local install table](#install-from-a-local-checkout).

```sh
skills_dir="$HOME/.agents/skills" # Codex
mkdir -p "$skills_dir"
cp -R side-hustle-validation "$skills_dir/"
```

In Codex, select `$side-hustle-validation`. In Claude Code, use `/side-hustle-validation`. Try `Evaluate selling personalised children's books in Canada while living in Germany and working full-time.` The skill begins with any missing discovery questions and uses current web research for the assessment.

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
description: When an agent should invoke this skill
---

# Skill Title

...instructions...
```

See [AGENTS.md](AGENTS.md) for authoring guidelines.
