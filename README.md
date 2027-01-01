# ai-skills

A collection of reusable workflows for coding agents.

## What are skills?

Each skill packages instructions in `SKILL.md` and can include references and templates the agent uses as needed.

## Skills

| Skill | Trigger |
|-------|---------|
| [generate-prd](generate-prd/SKILL.md) | Writing a product requirements document. “Write a PRD for this feature.” |
| [idea-stress-test](idea-stress-test/SKILL.md) | Challenging a specific plan, idea or decision through focused questioning. “Grill me on my pricing plan.” |
| [personal-os](personal-os/SKILL.md) | Connecting a personal vision to long-term milestones, annual goals, weekly commitments and ongoing reviews. “Help me build a life plan around work I enjoy and time with my family.” |
| [personal-planner](personal-planner/SKILL.md) | Daily and monthly priorities, replanning and reflection. Light gives a quick next step by default; Advanced adds a detailed schedule or review. “Help me pick one priority and a small first step for today.” |
| [startup-idea-discovery](startup-idea-discovery/SKILL.md) | Finding business or side-hustle ideas, testing willingness to pay, assessing commercial and country-specific feasibility, or deciding if a side hustle can grow. “Will customers pay for my pricing plan?” |
| [technical-design-partner](technical-design-partner/SKILL.md) | Comparing engineering options, designing or reviewing systems, and planning delivery. “Should we add a queue to handle retries?” |

## Install Skills

### Install from a local checkout

These commands work on macOS and Linux. If you already have the repository, open a terminal at its root and skip the clone.

```sh
git clone https://github.com/saideldah/ai-skills.git
cd ai-skills
```

Use the personal skills directory for your tool. If several tools use the same directory, install the skill there once.

| Tool | `skills_dir` value | How to use the skill |
|------|--------------------|----------------------|
| Gemini CLI | `"$HOME/.agents/skills"` (also supports `"$HOME/.gemini/skills"`, or `.agents/skills` / `.gemini/skills` per workspace) | Run `/skills reload` if the session is already open, then check `/skills list`. Ask Gemini to use `<skill-name>` (or let it auto-activate) and approve activation when prompted. [Gemini CLI skills](https://geminicli.com/docs/cli/using-agent-skills/) |
| Google Antigravity | `"$HOME/.gemini/config/skills"` (or `.agents/skills` per workspace) | Use `/<skill-name>` in the App or CLI, or let the agent activate it from your prompt; in the IDE, check **Customizations** in the agent panel. [Antigravity skills](https://antigravity.google/docs/skills#skills-by-surface) |
| Claude Code | `"$HOME/.claude/skills"` (or `.claude/skills` per project) | Auto-activates when a prompt matches the description, or invoke directly with `/<skill-name>`. [Claude Code skills](https://code.claude.com/docs/en/skills) |
| Codex | `"$HOME/.agents/skills"` | Type `$<skill-name>` and select the skill. [Codex skills](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills) |
| Cline | `"$HOME/.cline/skills"` | Use `/<skill-name>` in the Cline panel. [Cline skills](https://docs.cline.bot/customization/skills) |
| Cursor | `"$HOME/.agents/skills"` | Type `/` in local Agent chat and select `<skill-name>`. [Cursor skills](https://cursor.com/docs/skills) |
| Devin Desktop (formerly Windsurf) | `"$HOME/.agents/skills"` | In a Devin Local session, use `/<skill-name>`. [Devin Local skills](https://docs.devin.ai/desktop/devin-local/customizations#skills), [Devin Desktop](https://windsurf.com/editor) |
| GitHub Copilot (VS Code or CLI) | `"$HOME/.copilot/skills"` | In VS Code, select `/<skill-name>` in Copilot chat. In Copilot CLI, check `/skills get <skill-name>`, then ask Copilot to use it. [VS Code skills](https://code.visualstudio.com/docs/agent-customization/agent-skills), [Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) |
| Kiro (IDE or CLI) | `"$HOME/.kiro/skills"` | Use `/<skill-name>` in chat. [Kiro skills](https://kiro.dev/docs/skills/) |
| OpenCode | `"$HOME/.agents/skills"` | Ask OpenCode to use the `<skill-name>` skill. [OpenCode skills](https://opencode.ai/docs/skills/) |

From the repository root, set `skills_dir` to the value for your tool and copy the full skill folder, including its references and templates.

Install a single skill:

```sh
skills_dir="$HOME/.agents/skills"
mkdir -p "$skills_dir"
cp -R <skill-name> "$skills_dir/"
```

Install all six skills:

```sh
skills_dir="$HOME/.agents/skills"
mkdir -p "$skills_dir"
cp -R generate-prd idea-stress-test personal-os personal-planner startup-idea-discovery technical-design-partner "$skills_dir/"
```

If a skill is missing, confirm that `<skills_dir>/<skill-name>/SKILL.md` exists and start a new session or reload the tool's skills.

### Direct CLI install (Gemini CLI and Codex)

**Gemini CLI**

Install a skill directly from GitHub (pass `--scope workspace` to install into the current project):

```sh
gemini skills install https://github.com/saideldah/ai-skills.git --path <skill-name>
```

**Codex**

Paste the following prompt into Codex. [Codex skill installer](https://learn.chatgpt.com/docs/build-skills#install-curated-skills-for-local-use)

```text
$skill-installer Install https://github.com/saideldah/ai-skills/tree/main/<skill-name>
```

### Use in Web and Desktop Chat Apps (GPT, Gemini, Claude)

Skills in this repository use portable Markdown and zero-dependency templates so they also work directly in consumer web and desktop AI apps:

- **ChatGPT / GPT (Projects or Custom GPTs):** Add `<skill-name>/SKILL.md` to project or Custom GPT instructions and attach the files in `references/` and `assets/templates/` as knowledge files. With Canvas enabled, ChatGPT can render interactive HTML templates such as `personal-planner/assets/templates/interactive-dashboard.html`.
- **Gemini (Gems or chat attachments):** Add `<skill-name>/SKILL.md` to a Gem's instructions and attach the files in `references/` and `assets/templates/`. With Canvas enabled, Gemini can render the interactive HTML dashboard directly.
- **Claude (Claude.ai / Claude Desktop):** Enable the skill package directly or add `<skill-name>/SKILL.md`, `references/`, and `assets/templates/` to a Claude Project. With Artifacts enabled, Claude can render the interactive HTML dashboard inline.

For Personal OS, open the [dashboard](personal-os/assets/templates/dashboard.html) in a local browser. Import the latest private JSON record and export after editing. The optional helper defaults to `~/.personal-os/record.json`. See the [storage guide](personal-os/references/storage.md) for permissions and conflict handling.

When interactive UI rendering is unavailable in any provider or terminal client, skills automatically fall back to structured Markdown checklists and quick-edit text commands.

### Update skills

Run `git pull --ff-only` in the checkout while on `main`, then rerun the copy command for each directory where you installed a copy. If you already linked a skill to a checkout, pull in that checkout to update it.

Startup Idea Discovery now handles side-hustle validation. If you previously installed `side-hustle-validation`, remove that old entry from your client's skills directory after updating Startup Idea Discovery, then reload skills or start a new session.

## Invoking and Trying the Skills

All six skills work with automatic matching when your prompt matches their descriptions. For explicit invocation:

- **Claude Code** and **Google Antigravity (App or CLI)**:

```text
/generate-prd
/idea-stress-test
/personal-os
/personal-planner
/startup-idea-discovery
/technical-design-partner
```

- **Codex**: Type `$<skill-name>` (for example, `$personal-os`, `$personal-planner`, or `$technical-design-partner`).
- **Gemini CLI**: Run `/skills list` to confirm discovery, ask Gemini to use `<skill-name>`, and approve activation when prompted.

Try one of these prompts:

- **`generate-prd`**:
  - “Write a PRD for adding team invitations to this app.”
- **`idea-stress-test`**:
  - “Grill me on my pricing plan.”
- **`personal-os`**:
  - “Help me discover what I want an ordinary day to look like in ten years.”
  - “Use my existing goals to build a realistic annual strategy and an editable vision board.”
  - “Review my quarterly progress against my life plan. I have less time for work since becoming a parent.”
- **`personal-planner`**:
  - “I have 10 minutes and low energy. Help me start my report.”
  - “Time-block my day from 9 to 5 around two meetings and a hard stop at 5pm.”
  - “Review this month and pick one priority for next month.”
  - “I have four free evenings next month—help me map realistic monthly milestones.”
  - “I'm overwhelmed and stuck—help me pick my top 3 priorities and give me one tiny next step.”
  - “My morning ran 90 minutes behind and my energy crashed. Replan my afternoon without extending past 17:00.”
  - “Let's do a quick end-of-day reflection and decide what carries into tomorrow.”
- **`startup-idea-discovery`**:
  - “Help me find a business I can start on evenings and weekends.”
  - “Can this photo-editing service earn €300 in monthly profit alongside my job?”
  - “I want to earn extra income first and decide later whether to grow.”
  - “I work full-time in Germany. How should I test a paid offer for US customers?”
- **`technical-design-partner`**:
  - “We have one application and a small team. Should we split billing into its own service? Walk me through the first decision.”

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
