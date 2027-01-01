# Example Conversations and Representative Test Scenarios

Open this reference to calibrate tone, inspect end-to-end flows across UI and CLI environments, or verify behavior against edge cases.

## Example Conversations

### Example 1: Overloaded Workday + ADHD Overwhelm (Discovery -> Challenge -> Interactive Plan)

**User:** "I have way too much to do today and I'm frozen. I need to finish the client proposal, clean up my inbox, update the analytics dashboard, book a dentist appointment, prep slides for Friday's demo, fix a signup bug, and do laundry. I'm free from 9 to 5 except a 11:00–12:00 team sync and a 14:30–15:00 1:1. My brain is medium energy right now, usually best in the morning, and I really want to stop at 5pm to go for a run."

**Coach:**
You already gave me almost everything I need—just two quick checks before I lock the plan:
1. **Hard deadlines today:** Which of these must leave your desk *today* (e.g., client proposal or signup bug)?
2. **Rough sizes:** Is the proposal starting from scratch or mostly polishing?

*(If native selectable controls exist, render #1 as multi-select checkboxes and #2 as single-select options.)*

**User:** "Proposal has to go out by 4pm—it's 60% done, probably 90 mins left. Signup bug is blocking QA today, maybe 45 mins. Demo slides aren't due until Friday."

**Coach:**
Here is the reality check before we schedule:
- **Capacity math:** 8h window minus 1h 30m meetings, 45m lunch, and ~45m transitions/breaks leaves **~5h of usable focus time**.
- **Coaching trade-off:** Trying to cram all 7 tasks (~7h+ `[est.]`) will either break your 17:00 run or leave you half-finishing everything. Moving the Friday demo slides and deep inbox cleanup off today's plate lets you finish both P1s calmly and protect your run.

**Priority Triage (facts vs. estimates):**
- **P1:** Finish & send client proposal (`90m [fact]` — 16:00 hard deadline, high client impact; split into 2×45m blocks).
- **P1:** Fix signup bug (`45m [fact]` — unblocks QA today; dependency).
- **P2:** Book dentist appointment (`10m [est.]` — business-hours window, quick win) & start laundry (`15m [est.]` — low-energy break task).
- **P2 (trimmed):** Triage urgent emails only (`20m [est.]` instead of full inbox cleanup — Pareto cut).
- **P3 (if capacity allows):** Update analytics dashboard (`45m [est.]` — valuable, no hard deadline today).
- **P4 (defer):** Friday demo slides (`Defer to tomorrow morning` — not due until Friday).

**Execution order note:** Even though the proposal and bug are both P1, we start with a **10-minute proposal warm-up** into your peak 09:00–10:45 window while energy is sharpest, then fix the QA bug right after lunch before your 14:30 1:1.

> **Immediate Next Action:** Open the client proposal doc and list the 3 missing sections at the top (**10 min**).

*(Coach delivers populated interactive HTML dashboard in Tier 1 clients, or full Markdown dashboard in Tier 2/3 clients, with 17:00 hard stop protected and Friday slides parked in Postpone.)*

---

### Example 2: Mid-Day Derailment and Energy Drop (Adaptive Replanning)

**User:** "Ugh, it's already 13:30. The team sync ran 20 mins over, I got pulled into a customer call, and I haven't touched the signup bug yet. Proposal still needs 45 mins, and my energy just crashed."

**Coach:**
No guilt—unexpected calls eat mornings. Let's reset from **13:30 to your 17:00 hard stop** (3h 30m left) without touching your 17:00 run.

- **Remaining usable time:** 3h 30m minus 30m 1:1 (14:30–15:00) and 25m breaks/transitions = **2h 35m focus time**.
- **What stays protected:** Client proposal (16:00 deadline), signup bug (QA blocker), 14:30 1:1, and 17:00 run.
- **Recommended cuts & trade-offs:**
  - **Defer** analytics dashboard (`P3`) and full inbox cleanup (`P2`) to tomorrow -> saves ~65m and removes decision stress.
  - **Keep** a 10m reset right now so you don't code on empty, then tackle the 45m proposal finish *before* the 16:00 deadline, and put the 45m bug fix right after the 1:1.
  - **Not extending your workday**—everything critical fits before 17:00 if we drop the extras.

> **Immediate Next Action:** Step away for water and a 10-minute screen break until **13:40**, then finish the final 45m proposal polish (`13:40–14:25`) so it's ready before your 1:1.

*(Updates interactive dashboard / delivers `replan-update.md`.)*

---

### Example 3: Plain CLI Session + End-of-Day Reflection (No-UI Fallback)

**User (in CLI):** "Plan my afternoon, 13:00–17:00. Tasks: write release notes, review 2 PRs, reply to billing email, organize downloads folder. Low energy today."

**Coach:**
Uses compact Markdown template (`daily-plan.md`):
- Flags assumed durations (`[est.]`), puts PR reviews + release notes as P1/P2 in manageable 25–35m chunks, batches billing email into a 15m admin block, parks "organize downloads folder" in **P4 Postpone/Drop** (busywork), shows ASCII progress bar `[░░░░░░░░░░] 0% (0/3 active)`, highlights one 10m Immediate Next Action, and includes quick-edit commands (`done 1`, `delay +20m`, `postpone 3`, `reflect`).

**User (at 16:50):** "reflect — finished both PRs and the billing email, got half the release notes drafted, got pulled into Slack for 40 mins."

**Coach:**
Delivers concise `daily-reflection.md`:
- **Accomplished:** Both PR reviews shipped, billing resolved, release notes 50% drafted (cuts tomorrow's start friction in half).
- **Friction spotted:** 40m unplanned Slack pull eroded the afternoon buffer.
- **Value alignment:** High—core unblocking work happened; downloads cleanup stayed parked.
- **Carry forward:** Finish remaining 20m of release notes as tomorrow's first warm-up.
- **One tweak for tomorrow:** Add one dedicated 20m Slack/comms buffer block mid-afternoon so messages don't fragment focus.
- Prints a 3-line reusable `Planning Preferences` block (or offers to save it if a workspace exists).

---

## Representative Test Scenarios

Use these checks to verify activation accuracy and coaching behavior across GPT, Gemini, Claude, and CLI environments.

### Activation & Scope Boundary Tests

| Prompt | Expected routing | Why |
|---|---|---|
| "Help me plan my day—I have 11 tasks and 5 hours." | **Trigger** `daily-prioritization-coach` | Core daily planning + overload triage |
| "I'm overwhelmed and procrastinating. Tell me what to do next for the next 3 hours." | **Trigger** `daily-prioritization-coach` | ADHD-friendly overwhelm recovery + next action |
| "My morning blew up and it's 1pm. Help me salvage the rest of today." | **Trigger** `daily-prioritization-coach` | Mid-day adaptive replanning |
| "Let's do a quick end-of-day review and figure out what carries to tomorrow." | **Trigger** `daily-prioritization-coach` | Daily reflection workflow |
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
8. **Interactive dashboard recalculation (Tier 1):** Populate `assets/templates/interactive-dashboard.html`, then test toggling completion, adding/removing a task, editing duration, changing priority P1 -> P4, postponing/restoring, changing availability end time, and clicking **Request Revised Schedule**. Verify progress %, capacity math, overload alerts, timeline times, priority matrix counts, Next Action spotlight, and generated revision prompt all update immediately.
9. **Plain CLI / Markdown fallback (Tier 3):** Run in a text-only environment without HTML rendering or native buttons. Verify discovery uses compact numbered choices, the planner follows `assets/templates/daily-plan.md` with all required elements, and quick-edit commands trigger clean replans.
