# Interactive views

Choose a visual for the decision in front of the user. For a personal plan or vision board, open the [standalone dashboard](../assets/templates/dashboard.html) in a local browser. Import the latest [private record](storage.md). The template starts empty. It uses no remote assets, integrations or background storage. Use fictional data in hosted previews.

For a local preview that cannot import files, use a temporary private copy. Replace only the literal `null` inside the script with ID `initial` with the validated record serialized as JSON. Escape every literal `<` in the serialized text as `\u003c` before embedding it. Never interpolate user input into executable code. A populated copy contains the private data. Avoid sharing it.

## Use the dashboard

- **Vision** — Build the statement, values and life dimension cards. Expand an aspiration to edit it or add a user-selected image. Use local JPEG, PNG or WebP under 3 MB. Offer a specific scene for each aspiration, grounded in the user's words. If image generation is available and authorized, use a description stripped of personal details and let the user choose the result. Otherwise offer a local photo or a short scene description. Compare scenarios, ratings, the ideal day and the 3-, 5- and 10-year milestones.
- **Annual** — Compare impact and effort. Inspect objectives by dimension, results, risks and blockers. Use Log progress in the goal details to add dated evidence. Progress measures distance from the baseline toward the target, including decreasing targets. A missing measurement or zero span gives no percentage.
- **Quarterly** — Inspect deadlines, outcomes, projects and monthly priorities. Use Connections to follow parents and dependencies. Choose the next milestone on evidence and capacity.
- **Week** — Select a date to view its Monday–Sunday week. Add a capacity record for the usable time after commitments and slack. Use the calendar to edit blocks. Protected time and scheduled work remain visible across dimensions so filtering cannot hide conflicts. Check overlapping blocks, excess minutes, energy and unscheduled work before confirming. Mark actions done with the checklist. Use the weekly review to record the next adjustment.
- **Habits** — Set a flexible number of days per week. Select a heatmap cell to log Done, Rest or Missed. Blank days are unknown. The streak counts consecutive Done days through today or yesterday. Review monthly totals before changing a target.
- **Finances** — Keep distinct currencies and goals separate. Use monthly flows for income, expenses, savings and obligations. Use dated balances for reserves and independence. Enter one consolidated balance per category and currency per date. Link a separate metric to a financial goal for progress.
- **Lifestyle** — Log experiences or optional measurements. Use consistent units per category. Review recent trends and the days logged this week. Keep notes on what the user enjoyed.
- **Journal** — Compare decisions, assumptions, alternatives and actual outcomes. Record reflections and review dates. A due date is a prompt for the next conversation.

Use the dimension filter, linked titles and Connections to move across horizons. Keep drafts and assumptions visible. Use text labels alongside 🟢 On track, 🟡 Needs attention, 🔴 At risk, ⚪ Not started and ✅ Completed. A status is a user judgment. An action completion alone does not establish progress toward an outcome.

**Export JSON after edits.** The browser controls the download location. Choose a private local folder and verify where the export landed. Reconcile it with the authoritative record before the next session. If downloads are unavailable, collect the changes in chat and provide a handoff. In text-only clients, show the smallest useful visual, such as a comparison table, linked outline, calendar, checklist or dated trend. Invite edits by ID and redraw the affected section.
