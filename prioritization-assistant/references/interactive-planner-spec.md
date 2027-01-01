# Advanced daily planner

Lead with the next action, up to three outcomes and the main trade-off. Show a short timeline when requested. Use the [daily plan](../assets/templates/daily-plan.md) in chat or CLI. Omit empty sections, repeated task lists, progress graphics and matrices unless useful. Use stable task IDs for updates such as `done 1` or `postpone 2`. Accept ordinary language. For changes, show the affected blocks using the [replan template](../assets/templates/replan-update.md).

For an interactive plan, use the [dashboard](../assets/templates/interactive-dashboard.html) in a supported HTML preview or a requested local file. Keep the chat summary brief. The dashboard runs locally. Its revision button prepares text to copy back into chat. Use the latest edits and current time when revising. Checking off a task advances the remaining start to the local time if later when “Use current time on check” is enabled. Undo the checkmark to reverse that update, edit the remaining start to correct the current schedule, or uncheck “Use current time on check” (paused automatically when editing the start time after the hard stop) when planning ahead or catching up on earlier work. Removing a prerequisite leaves its dependents blocked until the user confirms the removed work is satisfied or unnecessary.

The dashboard uses same-day, uninterrupted tasks and 10-minute transitions between tasks in the same open gap. Reserve mandatory breaks, meeting transitions and contingency as explicit commitments. Give each task a unique ID. Use the same ID in dependency references. Generated IDs avoid existing IDs and unresolved references. The dashboard treats numeric IDs as strings. Keep the hard stop in the editable end time only. Use optional `earliestStart` and `deadline` (HH:MM) and `dependsOn` (array of prerequisite IDs); prerequisites automatically inherit tighter dependent deadlines and higher priorities. For a strict time slot, set both bounds. Prefer earlier deadlines and match flexible tasks to current energy within priority tiers. For a peak window, use explicit time bounds.

Check the resulting blocks against the user's constraints. If a valid schedule requires splitting, moving work between gaps, or more complex dependencies, adjust the input or give a text schedule. Flag unscheduled tasks separately from a shortage of minutes. When replanning, use the remaining window and remaining effort. Keep completed items for progress. Use `postponed: true` for optional tasks held in reserve.

### `INITIAL_PLAN` JSON Contract

To populate [interactive-dashboard.html](../assets/templates/interactive-dashboard.html), replace only the `INITIAL_PLAN` object inside `<script>` with the user's real day data:

```json
{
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
