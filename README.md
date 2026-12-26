# ai-skills

A collection of reusable workflows for coding agents.

## What are skills?

Each skill packages instructions in `SKILL.md` and can include references and templates the agent uses as needed.

## Skills

| Skill | Trigger |
|-------|---------|
| [generate-prd](generate-prd/SKILL.md) | Writing a product requirements document. “Write a PRD for this feature.” |
| [idea-stress-test](idea-stress-test/SKILL.md) | Challenging a specific plan, idea or decision through focused questioning. “Grill me on my pricing plan.” |
| [startup-idea-discovery](startup-idea-discovery/SKILL.md) | Finding business or side-hustle ideas, testing willingness to pay, assessing commercial and country-specific feasibility, or deciding if a side hustle can grow. “Will customers pay for my pricing plan?” |
| [technical-design-partner](technical-design-partner/SKILL.md) | Comparing engineering options, designing or reviewing systems, and planning delivery. “Should we add a queue to handle retries?” |

## Install Startup Idea Discovery

### Codex quick install

Paste the following prompt into Codex. [Codex skill installer](https://learn.chatgpt.com/docs/build-skills#install-curated-skills-for-local-use)

```text
$skill-installer Install https://github.com/saideldah/ai-skills/tree/main/startup-idea-discovery
```

### Install from a local checkout

These commands work on macOS and Linux. If you already have the repository, open a terminal at its root and skip the clone. For [Technical Design Partner](#install-technical-design-partner), use the same directory and invocation instructions with `technical-design-partner` in place of `startup-idea-discovery`.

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

Use the instruction for your tool in the table. Invoke the skill by itself to start a one-question-at-a-time interview. It uses your goal and constraints to help you find ideas or validate an existing one.

Try one of these prompts.

- “Help me find a business I can start on evenings and weekends.”
- “Can this photo-editing service earn €300 in monthly profit alongside my job?”
- “I want to earn extra income first and decide later whether to grow.”
- “I work full-time in Germany. How should I test a paid offer for US customers?”

If the skill is missing, confirm that `<skills_dir>/startup-idea-discovery/SKILL.md` exists and start a new session or reload the tool's skills.

### Update the skill

Run `git pull --ff-only` in the checkout while on `main`, then rerun the copy command for each directory where you installed a copy. If you already linked the skill to a checkout, pull in that checkout to update it.

Startup Idea Discovery now handles side-hustle validation. If you previously installed `side-hustle-validation`, remove that old entry from your client's skills directory after updating Startup Idea Discovery, then reload skills or start a new session.

## Install Technical Design Partner

From the repository root, copy the full package. The example uses the personal skills directory for Codex. For other clients, use the [directory for your tool](#install-from-a-local-checkout).

```sh
skills_dir="$HOME/.agents/skills"
mkdir -p "$skills_dir"
cp -R technical-design-partner "$skills_dir/"
```

In Codex, type `$technical-design-partner` and select **Technical Design Partner**. If it is missing, check that `<skills_dir>/technical-design-partner/SKILL.md` exists and reload skills or start a new session.

Try “We have one application and a small team. Should we split billing into its own service? Walk me through the first decision.”

To update, pull the latest changes on `main` and repeat the copy command.

## Usage in Claude Code

Claude Code can select installed skills automatically when a request matches their descriptions. To invoke a skill directly, type its slash command.

```text
/generate-prd
/idea-stress-test
/technical-design-partner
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
