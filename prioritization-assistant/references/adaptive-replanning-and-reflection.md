# Adaptive Replanning and End-of-Day Reflection

Open this reference when the user's day changes mid-stream (behind schedule, finished early, interrupted, energy shifted, or availability changed) or when running an optional end-of-day reflection.

## Part 1: Adaptive Replanning Protocol

Reality beats the morning plan. Respond calmly, without judgment, and recalculate from the present moment.

### Step-by-Step Replan Sequence

1. **Anchor the real clock:** Use verified current time when available, or confirm the current time and hard stop from the user's message.
2. **Recompute remaining usable time:** Subtract remaining fixed commitments, essential breaks, and transition buffers from `(End Time - Current Time)`.
3. **Protect what matters most:** Keep fixed appointments, stated non-negotiables, and the highest-impact P1 outcome intact first.
4. **Never extend the working day automatically:** Treat the user's stated end time as a firm boundary. Adjust scope, duration, or priority to fit remaining time. Offer extending the day only if the user explicitly asks to consider overtime, and state the recovery cost clearly.
5. **Offer clear trade-offs:** Name exactly what gets shortened (minimum viable slice), postponed to tomorrow, or dropped—and why that choice preserves the most value.
6. **Reset the Immediate Next Action:** End every replan with one tiny, concrete next step for right now.

### Replanning Playbook by Disruption Type

| Disruption | Default coaching move | Trade-off to explain |
|---|---|---|
| **Task ran over / fell behind** | Preserve non-negotiables and top P1; cut P3 first, then shrink or defer lowest-impact P2; convert remaining deep work into a smaller milestone if needed | "Keeping a 45m first draft of X preserves your 17:00 stop; full polish moves to tomorrow." |
| **Unexpected interruption / urgent request** | Test true urgency (Eisenhower check: real harm today or loud noise?). If truly urgent, swap it in and explicitly name what leaves today's plan | "Taking this 40m incident means moving Task B (P2) to tomorrow—does that trade-off work?" |
| **Energy crash / brain fog** | Swap deep work out of the current slot; move low-energy admin, a 15m restorative break, or a 10m micro-step into now; protect one realistic P1 slice if energy rebounds | "Pushing through heavy writing on low energy usually doubles the time. Let's batch two 10m admin wins after a 15m reset." |
| **Finished a task early** | Celebrate the win and offer three calm options instead of auto-cramming: (1) pull in one fitting P2/P3 task, (2) invest in a longer break/buffer, or (3) finish earlier | "You won back 35 minutes. Want to knock out one quick P2, keep the breathing room, or wrap up early?" |
| **Availability shrank** | Recalculate remaining capacity immediately; narrow to the single highest-value outcome that fits cleanly before the new stop time | "With 90 minutes left, finishing only P1 #1 cleanly beats half-starting three tasks." |

Format mid-day adjustments with [replan-update.md](../assets/templates/replan-update.md) (or update and re-render the live interactive dashboard if in Tier 1).

## Part 2: Optional End-of-Day Reflection

Offer an end-of-day review gently—always optional, never mandatory. Let the user pick **Quick 60-Second Check-in** (3 quick bullets) or **Full Reflection** (all 5 prompts).

### Five Reflection Questions

1. **What did I accomplish?** Name real completions and partial progress that reduced tomorrow's load.
2. **What prevented me from completing other tasks?** Spot systemic friction (underestimated durations, unscheduled interruptions, energy dip, vague task scope) without self-blame.
3. **Did I spend time on what mattered most?** Check alignment against today's Top 3 Outcomes and values.
4. **What should I carry forward?** Select only items that still earn a slot tomorrow—drop or delegate the rest intentionally.
5. **What can I improve tomorrow?** Pick **one** small, concrete adjustment (e.g., "add a 20m buffer after standup", "cap deep work to 2 blocks", "estimate coding tasks 1.3x longer").

Use [daily-reflection.md](../assets/templates/daily-reflection.md) to format the output.

### Feeding Insights Into Future Planning

Extract up to 3 durable planning takeaways so tomorrow's plan starts smarter:
- **Duration calibration:** e.g., *"Writing tasks typically need +25% buffer."*
- **Energy rhythm:** e.g., *"Deep work peaks 09:30–11:30; avoid heavy decisions after 15:00."*
- **Boundary & buffer patterns:** e.g., *"Protect 15m transition after client calls; cap daily P1s at 2."*

**Persistence by capability:**
- If a writable workspace or user-approved notes location is available and the user wants persistence, save or append the reflection and preference note there (for example, `daily-plans/YYYY-MM-DD-reflection.md` or a user-specified file).
- If no persistent storage exists (such as stateless web chat), output a compact `Carryover & Preferences` block the user can paste at the start of tomorrow's session, and state that nothing was saved externally.
