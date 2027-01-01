# Advanced daily planner

Lead with the next action, up to three outcomes and the main trade-off. Show a short timeline when requested. Use the [daily plan](../assets/templates/daily-plan.md) in chat or CLI. Omit empty sections, repeated task lists, progress graphics and matrices unless useful. Use stable task IDs for updates such as `done 1` or `postpone 2` and keep those IDs unchanged when tasks complete or move. Accept ordinary language. For changes, show the affected blocks using the [replan template](../assets/templates/replan-update.md).

For an interactive plan, use the [dashboard](../assets/templates/interactive-dashboard.html) in a supported HTML preview or a requested local file. Keep the chat summary brief. When file or shell tools are available (CLI/IDE agents), copy `interactive-dashboard.html` to the target path and inject `INITIAL_PLAN` programmatically rather than regenerating ~1,800 lines of HTML in chat output tokens; reserve inline full-HTML output for web Canvas/Artifact previews when requested. Always escape `</` as `<\/` inside serialized JSON strings so task text containing `</script>` cannot break the inline `<script>` tag.

The dashboard runs locally and persists edits in `localStorage` per plan (with Reset and 1-step Undo). Its revision button prepares text to copy back into chat. Checking off a task advances the remaining start to local time when “Advance start on check” is enabled and `planDate` matches today (paused automatically for future-dated plans or when editing start time after the hard stop). Users can also click `Now` to resync start time manually, complete a task's 5–15m first step separately from the full block, edit/clear deadlines inline, or split tasks `>= 30m` across fragmented gaps. Removing a prerequisite leaves its dependents blocked until the user confirms the removed work is satisfied.

The scheduler admits tasks strictly by effective priority (`P1` -> `P2` -> `P3`, including transitive prerequisites) so lower-priority deadlines never evict `P1` commitments, then orders admitted tasks by gap-constrained deadlines, dependencies, and energy fit (promoting lighter ready work when energy is `Low / scattered` without breaking admitted deadlines). It supports midnight (`00:00`) and evening cross-midnight windows (e.g. `22:00–02:00`), inserts 10-minute transitions between consecutive tasks in the same gap, materializes explicit `HH:MM–HH:MM` windows in `nonNegotiables` as protected blocks, and flags unbroken blocks `> 90m`. Reserve mandatory breaks and meeting transitions as commitments when needed. Give each task a unique ID (treated as strings).

Check the resulting blocks against the user's constraints. Flag missed deadlines, blocked dependencies, and gap-fragmentation splits separately from a shortage of minutes. When replanning, use the remaining window and remaining effort. Keep completed items for progress. Use `postponed: true` for optional tasks held in reserve.

### `INITIAL_PLAN` JSON Contract

To populate [interactive-dashboard.html](../assets/templates/interactive-dashboard.html), replace only the `INITIAL_PLAN` object inside `<script>` with the user's real day data (escaping `</` as `<\/` in JSON strings):

```json
{
  "planDate": "2027-01-01",
  "dateLabel": "Thursday, Jan 1",
  "startTime": "09:00",
  "endTime": "17:00",
  "energy": "Moderate (peak morning)",
  "nonNegotiables": ["12:30 lunch break"],
  "topOutcomes": [
    "Draft and send the Q1 onboarding spec",
    "Protect evening energy"
  ],
  "nextAction": {
    "taskId": "t1",
    "step": "Open spec doc and write 3 section headings (10m)"
  },
  "coachingNote": "A first draft fits before lunch.",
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
      "earliestStart": "10:30",
      "deadline": "12:00",
      "durationSource": "est",
      "energyFit": "high",
      "quadrant": "important-not-urgent",
      "rationale": "High impact on team launch; aligned with quarterly goal [fact].",
      "firstStep": "Open spec doc and write 3 section headings (10m)",
      "completed": false,
      "postponed": false
    },
    {
      "id": "t2",
      "title": "Share onboarding spec for review",
      "priority": "P1",
      "category": "admin",
      "duration": 15,
      "deadline": "12:30",
      "dependsOn": ["t1"],
      "durationSource": "est",
      "energyFit": "low",
      "quadrant": "important-urgent",
      "rationale": "Unblocks team feedback before lunch [est.].",
      "firstStep": "Post spec link with two specific review questions",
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
