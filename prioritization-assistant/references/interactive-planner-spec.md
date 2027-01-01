# Interactive Planner and Multi-Provider Specification

Open this reference when delivering a daily planner, wiring interactive UI updates, or adapting discovery and output across AI clients (GPT/ChatGPT/Codex, Gemini/Gemini CLI/Antigravity, Claude/Claude.ai/Claude Code, Cursor, Copilot, Cline, Kiro, OpenCode, Devin Desktop, and plain terminal/chat tools).

## Capability Routing Matrix

Inspect what the active client supports and choose the richest tier that works cleanly:

| Tier | Client capability | Discovery interface | Planner interface |
|---|---|---|---|
| **Tier 1: Live Interactive UI** | Inline HTML widgets, interactive artifacts/canvas previews, or writing a local `.html` file the user can open in a browser (e.g., Claude Artifacts, ChatGPT Canvas/preview, Gemini Canvas, Antigravity HTML preview, IDE/browser preview) | Native selectable prompts/checkboxes when available; otherwise compact numbered choices | Populate [interactive-dashboard.html](../assets/templates/interactive-dashboard.html) by replacing the `INITIAL_PLAN` JSON payload (or render an equivalent zero-dependency single-file HTML view) plus a concise text summary with the **Immediate Next Action** |
| **Tier 2: Structured Prompts + Markdown** | Native multiple-choice/checkbox prompts without an HTML renderer (e.g., interactive coding-agent CLIs/IDEs) | Native single-select and multi-select controls for energy, window, and non-negotiables | Use [daily-plan.md](../assets/templates/daily-plan.md) with `- [ ]` checklists, ASCII progress bar, category tags, priority matrix, and quick-edit commands |
| **Tier 3: Plain Text / CLI** | Text-only chat or terminal (e.g., Gemini CLI, Codex CLI, headless terminals, web chat without canvas) | At most 2–3 compact numbered/checkbox prompts answerable in one line | Use [daily-plan.md](../assets/templates/daily-plan.md) with quick-edit text commands and copy-friendly state blocks |

Always pair a Tier 1 HTML artifact/file with a 3–5 line text anchor in chat stating the **Immediate Next Action**, **Top 3 Outcomes**, and any key coaching trade-off, so the user gets instant clarity even before clicking into the visual view.

## Interactive Discovery Adaptation

Keep discovery fast and low-friction:

- **With native interactive controls:** Present selectable chips/options for:
  1. Current energy (`High / Deep Focus`, `Steady / Moderate`, `Low / Scattered`, `Recovering / Protect Pace`)
  2. Active window & hard stop (common presets or custom `HH:MM–HH:MM`)
  3. Non-negotiables (multi-select checkboxes: `Real lunch break`, `Hard end-of-day stop`, `Movement / walk`, `Family / personal commitment`, `Medication / health routine`)
- **Without native interactive controls (text fallback):** Send one compact message:
  ```text
  Quick check so I can build a realistic plan (reply briefly, skip anything already clear):
  1. Tasks & rough times: what needs attention today?
  2. Window & fixed commitments: start–end time + meetings/deadlines?
  3. Energy right now: [1] High  [2] Moderate  [3] Low/scattered  [4] Running on fumes
  4. Non-negotiables & win condition: what must be protected, and what makes today feel like a win?
  ```
- **Skip completed fields:** Never re-ask facts already given in the prompt or verified from authorized context.

## Required Dashboard Components

Every planner—HTML or Markdown—must include all ten elements:

1. **Immediate Next Action spotlight:** One tiny, concrete 5–15 minute opening step highlighted at the top.
2. **Top 3 Outcomes:** Maximum three clear outcomes that define a successful day.
3. **Progress indicator:** Visual bar + completed/total active tasks + completed/planned focus minutes.
4. **Interactive completion checkboxes:** Live checkboxes in HTML; `- [ ]` / `- [x]` task lists in Markdown.
5. **Daily timeline with time blocks:** Chronological schedule showing fixed commitments, focus blocks, breaks, and transition buffers with start–end times and durations.
6. **Color-coded task categories:** Distinct accessible styling (and text badges for color-blind/CLI clarity) for `deep` (Deep Focus), `admin` (Admin/Comms), `personal` (Personal/Health), `meeting` (Fixed Commitment), and `break` (Break/Buffer).
7. **Estimated task durations:** Explicit minutes per task, clearly marking `[est.]` for coach estimates vs user-confirmed durations.
8. **Breaks and buffer time:** Visible transition buffers (5–15m) and restorative breaks built into the timeline, never hidden.
9. **Priority matrix:** Four-quadrant view synced with P1–P4 tasks (Important & Urgent / Important & Not Urgent / Urgent & Lower Impact / Defer or Drop) showing transparent reasoning.
10. **Postpone / Defer section:** Dedicated guilt-free parking list for P3/P4 or postponed tasks.

## Interactive Dashboard Controls and Recalculation Contract

When delivering Tier 1 interactive HTML (using [interactive-dashboard.html](../assets/templates/interactive-dashboard.html)), support all seven interactive actions with immediate client-side recalculation:

| User control | Immediate dependent updates |
|---|---|
| **Toggle task completion** | Updates progress bar %, completed task count, completed minutes, timeline item styling, and automatically advances the **Immediate Next Action** spotlight to the next incomplete step |
| **Add or remove task** | Recomputes Top 3 Outcomes eligibility, Priority Matrix quadrants, total planned minutes, capacity warning, and auto-reflows the daily timeline |
| **Adjust task duration** | Recomputes total planned minutes, remaining buffer/overload alert, and reflows downstream flexible timeline blocks around fixed commitments |
| **Change priority (P1–P4)** | Moves task across Priority Matrix and Postpone/Defer list, updates Top 3 Outcomes, and re-orders flexible timeline placement (P1 prioritized into open slots before P2/P3; P4 moves to Postpone list) |
| **Postpone / Restore task** | Moves task cleanly between active timeline and Postpone/Defer list; immediately frees or claims time in capacity math and reflows the schedule |
| **Change availability (start/end time) or fixed commitments** | Recalculates usable focus capacity, preserves fixed commitments, flags overflow without extending the end time, and reflows flexible blocks into valid windows |
| **Request Revised Schedule** | Compiles a structured, copy-ready summary of all edits (completed items, new/removed tasks, duration edits, postponed items, updated window, overload delta) so the user can paste or send it back to the AI coach in one click |

### `INITIAL_PLAN` JSON Contract

To populate [interactive-dashboard.html](../assets/templates/interactive-dashboard.html), replace only the `INITIAL_PLAN` object inside `<script>` with the user's real day data:

```json
{
  "dateLabel": "Thursday, Jan 1",
  "startTime": "09:00",
  "endTime": "17:00",
  "energy": "Moderate (peak 09:30–12:00)",
  "nonNegotiables": ["12:30 lunch break", "17:00 hard stop"],
  "topOutcomes": [
    "Ship the Q1 onboarding spec draft",
    "Unblock billing bug review",
    "Protect evening energy with 17:00 stop"
  ],
  "nextAction": {
    "taskId": "t1",
    "step": "Open spec doc and write 3 section headings (10m)"
  },
  "coachingNote": "You have 4h 30m of usable focus time after meetings and breaks. Two lower-impact admin items were moved to Postpone so your P1s fit calmly.",
  "commitments": [
    { "id": "c1", "title": "Team Standup", "start": "10:00", "end": "10:30", "category": "meeting" },
    { "id": "c2", "title": "Lunch & Reset", "start": "12:30", "end": "13:15", "category": "break" }
  ],
  "tasks": [
    {
      "id": "t1",
      "title": "Draft Q1 onboarding spec",
      "priority": "P1",
      "category": "deep",
      "duration": 60,
      "durationSource": "est",
      "energyFit": "high",
      "quadrant": "important-not-urgent",
      "rationale": "High impact on team launch; aligned with quarterly goal [fact].",
      "firstStep": "Open spec doc and write 3 section headings (10m)",
      "completed": false,
      "postponed": false
    }
  ]
}
```

Valid enum values:
- `priority`: `"P1" | "P2" | "P3" | "P4"`
- `category`: `"deep" | "admin" | "personal" | "meeting" | "break"`
- `durationSource`: `"fact" | "est"`
- `energyFit`: `"high" | "medium" | "low"`
- `quadrant`: `"important-urgent" | "important-not-urgent" | "urgent-not-important" | "defer-drop"`

Keep the HTML template strictly **zero-dependency** (inline CSS and vanilla JS, no external CDNs or fonts) so it renders reliably offline and inside sandboxed iframes across Claude Artifacts, ChatGPT Canvas, Gemini Canvas, Antigravity, and local browsers.

## Markdown / No-UI Fallback Commands

When operating in Tier 2 or Tier 3 (using [daily-plan.md](../assets/templates/daily-plan.md)), always include a 2-line quick-command footer so the user can update the schedule with minimal typing:

```text
Quick updates: `done 1` · `delay +30m` · `postpone 4` · `change 2 to 45m` · `energy low` · `end 16:30` · `add <task> <mins> <P1-P4>` · `reflect`
```

Whenever the user sends a quick update, immediately recalculate remaining time, progress bar, timeline blocks, and capacity math in the next response using [replan-update.md](../assets/templates/replan-update.md).
