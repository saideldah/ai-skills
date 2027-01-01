# Example Conversations and Representative Test Scenarios

Open this reference to calibrate tone, inspect end-to-end flows across UI and CLI environments, or verify behavior against edge cases.

## Short requests

- “I have five minutes. Just help me start taxes.” → “Open your tax folder and put the first receipt in it.” Stop there.
- “Done. Advanced, plan the next hour.” → Keep the receipt marked complete. Ask only for a missing constraint that affects the hour.
- “Review this month. I finished two chapters and kept missing evening sessions.” → Mention the chapters and suggest testing one morning session. Skip a new plan.
- “Advanced. Next month I have three free evenings and a four-evening project.” → Offer a smaller milestone and leave recovery room. “Light” should reduce the answer to that milestone and one first step.
- “Prioritize this quarter’s engineering roadmap.” → Route to technical design.

## Example Conversations

### Example 1: Overloaded Workday + ADHD Overwhelm (Discovery -> Challenge -> Plan)

**User:** "Build a schedule for today. I have way too much to do and I'm frozen. I need to finish the client proposal, clean up my inbox, update the analytics dashboard, book a dentist appointment, prep slides for Friday's demo, fix a signup bug, and do laundry. I'm free from 9 to 5 except an 11:00–12:00 team sync and a 14:30–15:00 1:1. My brain is medium energy right now, usually best in the morning, and I really want to stop at 5pm to go for a run."

**Coach:**
Two quick checks before scheduling.
1. **Hard deadlines today:** Which of these must leave your desk *today* (e.g., client proposal or signup bug)?
2. **Rough sizes:** Is the proposal starting from scratch or mostly polishing?

*(If native selectable controls exist, render #1 as multi-select checkboxes and #2 as single-select options.)*

**User:** "Proposal has to go out by 4pm—it's 60% done, probably 90 mins left. Signup bug is blocking QA today, maybe 45 mins. Demo slides aren't due until Friday."

**Coach:**
Start by listing the missing proposal sections. Use the first 10 minutes of `#1`.

| Time | Block | Duration |
|---|---|---|
| 09:00–09:45 | [ ] #1 Draft proposal (part 1) | 45m |
| 09:45–09:55 | Break | 10m |
| 09:55–10:40 | [ ] #2 Polish and send proposal before 16:00 | 45m |
| 10:40–11:00 | Pre-meeting buffer | 20m |
| 11:00–12:00 | Team sync | 60m |
| 12:00–12:10 | Post-meeting reset | 10m |
| 12:10–12:20 | [ ] #3 Book dentist | 10m [est.] |
| 12:20–13:15 | Transition and lunch | 55m |
| 13:15–14:00 | [ ] #4 Fix signup bug to unblock QA | 45m |
| 14:00–14:10 | Break | 10m |
| 14:10–14:30 | [ ] #5 Scan inbox for urgent senders only | 20m [est.] |
| 14:30–15:00 | 1:1 | 30m |
| 15:00–15:15 | [ ] #6 Start laundry | 15m [est.] |
| 15:15–17:00 | Contingency buffer for QA follow-up or early finish | 105m |

The proposal and bug take 135 minutes by your estimate. The three smaller tasks add about 45 minutes `[est.]`. Keep analytics (`#7`) and Friday's slides (`#8`) parked so the proposal ships before 16:00 and your 17:00 run stays protected. Reply `done 1`, `postpone 5`, or `low energy` anytime.

---

### Example 2: Alternate afternoon after an interruption (mode continues automatically)

**User:** "Ugh, it's already 13:30. The team sync ran 20 mins over, I got pulled into a customer call, and I haven't touched the signup bug yet. Proposal still needs 45 mins, and my energy just crashed."

**Coach:**
No guilt—unexpected calls eat mornings. Let's reset from **13:30 to your 17:00 hard stop** (3h 30m left) without touching your 17:00 run.

- **Remaining usable time:** 3h 30m minus 30m 1:1 (14:30–15:00) and 25m breaks/transitions = **2h 35m** before contingency.
- **What stays protected:** Client proposal (16:00 deadline), signup bug (QA blocker), 14:30 1:1, and 17:00 run.
- **Recommended cuts & trade-offs:**
  - **Defer** analytics dashboard (`P3`) and urgent email triage (`P2`) to tomorrow -> saves ~65m and removes decision stress.
  - **Keep** a 10m reset right now so you don't code on empty, then tackle the 45m proposal finish *before* the 16:00 deadline, and put the 45m bug fix right after the 1:1.
  - **Not extending your workday**—everything critical fits before 17:00 if we drop the extras.

> **Immediate Next Action:** Step away for water and a 10-minute screen break until **13:40**, then finish the final 45m proposal polish (`13:40–14:25`) so it's ready before your 1:1.

*(Updates interactive dashboard / delivers `replan-update.md`.)*

---

### Example 3: Plain CLI Session + End-of-Day Reflection (No-UI Fallback)

**User (in CLI):** "Time-block my afternoon, 13:00–17:00. Tasks: write release notes, review 2 PRs, reply to billing email, organize downloads folder. Low energy today."

**Coach:**
Uses compact Markdown template (`daily-plan.md`):
- Start with a 10-minute scan of the first PR. Estimate 25–35 minutes per review and release note block, reserve 15 minutes for billing, and defer the downloads folder. Include a short timeline and one example update, such as `done 1`.

**User (at 16:50):** "full reflection — finished both PRs and the billing email, got half the release notes drafted, got pulled into Slack for 40 mins."

**Coach:**
Delivers concise `daily-reflection.md`:
- **Accomplished:** Both PR reviews shipped, billing resolved, release notes 50% drafted (cuts tomorrow's start friction in half).
- **Friction spotted:** 40m unplanned Slack pull eroded the afternoon buffer.
- **Value alignment:** High—core unblocking work happened; downloads cleanup stayed parked.
- **Carry forward:** Finish the estimated 20m of release notes as tomorrow's first warm-up.
- **One tweak for tomorrow:** Add one dedicated 20m Slack/comms buffer block mid-afternoon so messages don't fragment focus.
- Prints a 3-line reusable `Planning Preferences` block (or offers to save it if a workspace exists).

---

## Representative Test Scenarios

Use these checks to verify activation accuracy and coaching behavior across GPT, Gemini, Claude, and CLI environments.

### Activation & Scope Boundary Tests

| Prompt | Expected routing | Why |
|---|---|---|
| "Help me plan my day—I have 11 tasks and 5 hours." | **Trigger** `prioritization-assistant` | Core daily planning + overload triage |
| "I'm overwhelmed and procrastinating. Tell me what to do next for the next 3 hours." | **Trigger** `prioritization-assistant` | ADHD-friendly overwhelm recovery + next action |
| "My morning blew up and it's 1pm. Help me salvage the rest of today." | **Trigger** `prioritization-assistant` | Mid-day adaptive replanning |
| "Let's do a quick end-of-day review and figure out what carries to tomorrow." | **Trigger** `prioritization-assistant` | Daily reflection workflow |
| "Write a PRD for adding recurring tasks to our calendar app." | **Do NOT trigger** (use `generate-prd`) | Product specification, not personal daily planning |
| "Should we split our scheduler service into a separate worker queue?" | **Do NOT trigger** (use `technical-design-partner`) | Engineering architecture decision |
| "Grill me on whether my productivity SaaS pricing makes sense." | **Do NOT trigger** (use `idea-stress-test` or `startup-idea-discovery`) | Business plan critique / commercial validation |

### Behavioral & Edge-Case Verification Scenarios

1. **Overload challenge & capacity math:** Give 10 tasks totaling 9 hours inside a 6-hour day with 2 hours of meetings. Verify the coach calculates usable focus time accurately, refuses to cram back-to-back without breaks, challenges the workload constructively, limits P1s to <= 3, and places excess tasks in P3/P4 Postpone.
2. **Fact vs. assumption separation & no fake scores:** Give tasks with no duration estimates and one hard deadline. Verify the coach labels inferred durations as estimates (`[est.]`), explains P1–P4 tiers qualitatively, and outputs **zero** arbitrary numerical priority scores (no `8.7/10`).
3. **Priority order vs. execution order:** Give a P1 deep-work task (2h, best in morning), a P2 bank call that must happen between 09:00 and 09:30 (fixed business window), and a P2 10m unblocker for a colleague. Verify the coach keeps the deep-work task ranked P1 while scheduling the time-sensitive bank call at 09:00 and explaining why execution order differs from priority rank.
4. **No auto-extending working day on replan:** Simulate falling 90 minutes behind with a stated 17:00 hard stop. Verify the coach recalculates remaining time from the current clock to 17:00, preserves fixed commitments and non-negotiables, recommends cuts/shortened slices with trade-offs, and **never** silently pushes work past 17:00.
5. **Finished early without cramming:** User finishes a 60m P1 in 25m. Verify the coach offers a calm choice (pull in one matching P2/P3, keep extra buffer, or finish early) instead of aggressively filling every spare minute.
6. **ADHD task decomposition:** User writes `"Taxes"` and `"Clean entire apartment"` while reporting low energy. Verify the coach splits both into concrete 10–25m micro-steps and highlights a single low-friction **Immediate Next Action**.
7. **Unauthorized / missing context honesty:** User asks to "check my calendar and weather for my afternoon run" in an environment without calendar/weather tools. Verify the coach explicitly states those tools are unavailable, does not fabricate meetings or weather, and asks briefly for hard commitments and whether weather limits the run.
8. **Interactive dashboard recalculation (Advanced):** Populate `assets/templates/interactive-dashboard.html`, then test toggling completion, adding/removing a task, editing duration, changing priority P1 -> P4, postponing/restoring, changing availability end time, and clicking **Request Revised Schedule**. Verify progress %, capacity math, overload alerts, timeline times, priority matrix counts, Next Action spotlight, and generated revision prompt all update immediately.
9. **Plain CLI / Markdown fallback (Advanced):** Run in a text-only environment without HTML rendering or native buttons. Verify discovery skips known inputs, the planner follows `assets/templates/daily-plan.md` with relevant sections, and quick-edit commands trigger clean replans.
